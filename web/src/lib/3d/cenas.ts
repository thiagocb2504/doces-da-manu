// Cenas das peças 3D do site (cada uma monta no palco e devolve a função que desmonta).
import { Transform } from "ogl";
import {
  DOCES_3D,
  balanco,
  cartaoDaVez,
  type Doce3D,
} from "../doces3d";
import { doce, doceDeFoto, type DoceDeFoto } from "./modelos";
import { criarPalco, type Quadro } from "./palco";

export type NomeCena = "doce-da-vez" | "maca";
export type OpcoesCena = { cartoes?: string };

const GIRO_OCIOSO = 0.35; // rad/s
const GIRO_ROLAGEM = Math.PI * 1.5; // rad do começo ao fim da passagem pela tela
const INCLINACAO_MOUSE = 0.35; // rad
const GIRO_PARADO = 0.6; // ângulo fixo com movimento reduzido
const SOMBRA_DOCE = { y: -0.62, tamanho: 2.8 };

/** Giro que segue a rolagem sem saltos (começa onde a rolagem está). */
function giroDaRolagem() {
  let giro = Number.NaN;
  return (q: Quadro) => {
    const alvo = q.rolagem * GIRO_ROLAGEM;
    giro = Number.isNaN(giro) ? alvo : giro + (alvo - giro) * (1 - Math.exp(-q.dt * 8));
    return giro;
  };
}

/** Pose comum dos doces: gira, inclina na direção do mouse e flutua de leve. */
function posar(grupo: Transform, q: Quadro, giro: number, alturaBase = 0.1) {
  grupo.rotation.y = giro;
  grupo.rotation.x = 0.1 + q.mouseY * INCLINACAO_MOUSE * 0.5;
  grupo.rotation.z = -q.mouseX * INCLINACAO_MOUSE * 0.5;
  grupo.position.y = alturaBase + (q.reduzir ? 0 : Math.sin(q.tempo * 1.4) * 0.035);
}

/**
 * Pose do doce de foto: vira pouco (balanço curto: virar muito a foto deforma a forminha), acompanha o
 * mouse só de leve e flutua. Nunca tomba para o lado: o doce fica sempre em pé.
 */
function posarFoto(grupo: DoceDeFoto, q: Quadro, virada: number, caixa: HTMLElement, alturaBase = 0) {
  grupo.virar(virada + q.mouseX * 0.06);
  // foto plana: nada de girar (giraria a foto, deformando); só flutua
  grupo.rotation.set(grupo.plana ? 0 : q.mouseY * 0.05, 0, 0);
  grupo.position.y = alturaBase + (q.reduzir ? 0 : Math.sin(q.tempo * 1.4) * 0.035);
  caixa.dataset.foto = "1";
}

/** Ajuste de tamanho e altura de cada doce no palco (a maçã tem palito, a caixa é larga). */
const AJUSTE: Record<Doce3D, { escala: number; y: number }> = {
  brigadeiro: { escala: 0.86, y: -0.02 },
  beijinho: { escala: 0.86, y: -0.02 },
  amendoim: { escala: 0.86, y: -0.02 },
  "morango-do-amor": { escala: 0.8, y: -0.02 }, // as folhas sobem: um pouco menor para não encostar no alto
  pote: { escala: 0.86, y: -0.02 },
  caixas: { escala: 0.86, y: -0.02 },
};

function cenaDoceDaVez(caixa: HTMLElement, opcoes: OpcoesCena) {
  const palco = criarPalco(caixa, { sombra: SOMBRA_DOCE });
  const modelos = new Map<Doce3D, Transform>();
  const pegar = (qual: Doce3D) => {
    let m = modelos.get(qual);
    if (!m) {
      m = new Transform();
      doce(palco.gl, qual).setParent(m);
      modelos.set(qual, m);
    }
    return m;
  };
  const suporte = new Transform();
  suporte.setParent(palco.cena);
  let atual: Doce3D = DOCES_3D[0];
  let modelo = pegar(atual);
  modelo.setParent(suporte);
  caixa.dataset.doce = atual;
  let troca = 1; // 0..1: 0 = trocando agora (encolhido), 1 = inteiro
  let extraGiro = 0;
  const rolar = giroDaRolagem();

  const indice = () => {
    const cartoes = opcoes.cartoes ? document.querySelectorAll<HTMLElement>(opcoes.cartoes) : [];
    return cartaoDaVez(
      Array.from(cartoes, (c) => c.getBoundingClientRect().top),
      window.innerHeight,
    );
  };

  palco.aoDesenhar((q) => {
    const alvo = DOCES_3D[Math.min(DOCES_3D.length - 1, indice())];
    if (alvo !== atual) {
      atual = alvo;
      modelo.setParent(null);
      modelo = pegar(atual);
      modelo.setParent(suporte);
      caixa.dataset.doce = atual;
      troca = q.reduzir ? 1 : 0;
      extraGiro = Math.PI;
    }
    // entra crescendo e girando rápido, com um leve passar do tamanho (como quem pula na mão)
    troca = Math.min(1, troca + q.dt / 0.45);
    const t = troca;
    const pulo = 1 + Math.sin(t * Math.PI) * 0.12;
    const escala = AJUSTE[atual].escala * (1 - Math.pow(1 - t, 3)) * pulo;
    suporte.scale.set(escala, escala, escala);
    extraGiro *= Math.exp(-q.dt * 4);
    const giro = q.reduzir ? GIRO_PARADO : q.tempo * GIRO_OCIOSO + rolar(q) * 0.4 + extraGiro;
    const foto = (modelo.children[0] as DoceDeFoto | undefined)?.virar ? (modelo.children[0] as DoceDeFoto) : null;
    if (foto) {
      // foto em relevo: em vez de dar a volta, balança devagar de um lado para o outro
      posarFoto(foto, q, q.reduzir ? 0 : balanco(giro), caixa);
      suporte.rotation.set(0, 0, 0);
      suporte.position.y = AJUSTE[atual].y;
    } else {
      delete caixa.dataset.foto;
      posar(suporte, q, giro, AJUSTE[atual].y);
    }
  });
  return palco.destruir;
}

/** Maçã do amor de Festas: a foto da Manu, plana e de frente (sem deformar), flutuando de leve. */
function cenaMaca(caixa: HTMLElement) {
  // a foto é alta (palito): um pouco mais baixa no quadro para caber inteira, com a sombra no pé
  const escala = 0.95;
  const base = -0.2;
  const palco = criarPalco(caixa, { sombra: { y: -0.72 * escala + base, tamanho: 2.8, forca: 0.35 } });
  const grupo = doceDeFoto(palco.gl, "maca");
  grupo.scale.set(escala, escala, escala);
  grupo.setParent(palco.cena);
  palco.aoDesenhar((q) => posarFoto(grupo, q, 0, caixa, base));
  return palco.destruir;
}

export const CENAS: Record<NomeCena, (caixa: HTMLElement, opcoes: OpcoesCena) => () => void> = {
  "doce-da-vez": cenaDoceDaVez,
  maca: cenaMaca,
};
