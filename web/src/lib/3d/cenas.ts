// Cenas das peças 3D do site (cada uma monta no palco e devolve a função que desmonta).
import { Cylinder, Mesh, Program, Transform } from "ogl";
import { aleatorio } from "../calda";
import { ABERTURA_TAMPA, DOCES_3D, anguloTampa, cartaoDaVez, type Doce3D } from "../doces3d";
import { LUZ_CHOCOLATE } from "../luzChocolate";
import { rgb } from "./materiais";
import { brigadeiro, caixa as modeloCaixa, doce, maca as modeloMaca } from "./modelos";
import { criarPalco, type Quadro } from "./palco";

export type NomeCena = "brigadeiro-arrastavel" | "doce-da-vez" | "maca" | "caixa" | "granulado";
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

function marcarGiro(caixa: HTMLElement, giro: number) {
  const texto = giro.toFixed(2);
  if (caixa.dataset.giro !== texto) caixa.dataset.giro = texto;
}

function cenaBrigadeiroArrastavel(caixa: HTMLElement) {
  const palco = criarPalco(caixa, { sombra: { ...SOMBRA_DOCE, forca: 0.55, cor: 0x1c0f08 }, arrastar: true });
  const grupo = brigadeiro(palco.gl);
  grupo.setParent(palco.cena);
  palco.aoDesenhar((q) => {
    const giro = (q.reduzir ? GIRO_PARADO : q.tempo * 0.25) + q.arrasto;
    posar(grupo, q, giro);
    marcarGiro(caixa, giro);
  });
  return palco.destruir;
}

/** Ajuste de tamanho e altura de cada doce no palco (a maçã tem palito, a caixa é larga). */
const AJUSTE: Record<Doce3D, { escala: number; y: number }> = {
  brigadeiro: { escala: 1, y: 0.1 },
  beijinho: { escala: 0.95, y: 0.05 },
  amendoim: { escala: 1, y: 0.1 },
  "morango-do-amor": { escala: 0.78, y: 0.15 },
  pote: { escala: 0.95, y: 0.0 },
  caixas: { escala: 0.95, y: 0.05 },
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
    posar(suporte, q, giro, AJUSTE[atual].y);
  });
  return palco.destruir;
}

function cenaMaca(caixa: HTMLElement) {
  const palco = criarPalco(caixa, {
    camera: { posicao: [0, 1.0, 5.6], alvo: [0, 0.2, 0] },
    sombra: { y: -1.12, tamanho: 2.8, forca: 0.35 },
  });
  const grupo = modeloMaca(palco.gl);
  grupo.setParent(palco.cena);
  const rolar = giroDaRolagem();
  palco.aoDesenhar((q) => {
    const giro = q.reduzir ? GIRO_PARADO : q.tempo * 0.3 + rolar(q) * 0.6;
    posar(grupo, q, giro, 0);
    marcarGiro(caixa, giro);
  });
  return palco.destruir;
}

function cenaCaixa(caixa: HTMLElement) {
  const palco = criarPalco(caixa, {
    camera: { fov: 32, posicao: [0, 2.3, 4.8], alvo: [0, -0.05, 0] },
    sombra: { y: -0.34, tamanho: 4.2, forca: 0.35 },
  });
  const { grupo, tampa } = modeloCaixa(palco.gl);
  grupo.setParent(palco.cena);
  palco.aoDesenhar((q) => {
    const angulo = q.reduzir ? ABERTURA_TAMPA : anguloTampa(q.rolagem);
    tampa.rotation.x = -angulo;
    grupo.rotation.y = -0.42 + q.mouseX * 0.12 + (q.reduzir ? 0 : Math.sin(q.tempo * 0.6) * 0.05);
    grupo.rotation.x = q.mouseY * 0.06;
    const texto = angulo.toFixed(2);
    if (caixa.dataset.tampa !== texto) caixa.dataset.tampa = texto;
  });
  return palco.destruir;
}

// granulado caindo: muitos granulados (instâncias) caindo e girando; a posição é toda calculada no
// shader a partir do tempo, então a CPU não faz nada por quadro
const VERT_GRANULADO = /* glsl */ `
attribute vec3 position;
attribute vec3 normal;
attribute vec3 aBase;   // x (-0,5..0,5 da largura), y (0..1 da altura), z (profundidade)
attribute vec3 aEixo;
attribute vec3 aVel;    // queda, giro, tom
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform mat3 normalMatrix;
uniform float uTempo;
uniform float uDesloc;
uniform vec2 uMundo;    // largura e altura visíveis no plano z = 0
varying vec3 vNormal;
varying vec3 vPos;
varying float vTom;
varying float vLonge;
vec4 quat(vec3 eixo, float a) { return vec4(normalize(eixo) * sin(a * 0.5), cos(a * 0.5)); }
vec3 girar(vec3 v, vec4 q) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() {
  float z = aBase.z;
  float alcance = 1.0 + (-z) * 0.18;              // mais longe, a tela "pega" mais mundo
  float altura = uMundo.y * alcance + 0.6;
  float y = mod(aBase.y * altura - uTempo * aVel.x - uDesloc * (0.6 + aVel.x), altura) - altura * 0.5;
  vec3 centro = vec3(aBase.x * uMundo.x * alcance, -y, z);
  vec4 q = quat(aEixo, uTempo * aVel.y + aVel.z * 6.28);
  vNormal = normalize(normalMatrix * girar(normal, q));
  vec4 mv = modelViewMatrix * vec4(girar(position, q) + centro, 1.0);
  vPos = mv.xyz;
  vTom = aVel.z;
  vLonge = clamp((-z) / 3.0, 0.0, 1.0);
  gl_Position = projectionMatrix * mv;
}`;

const FRAG_GRANULADO = /* glsl */ `
precision highp float;
varying vec3 vNormal;
varying vec3 vPos;
varying float vTom;
varying float vLonge;
uniform vec3 uFundo;
${LUZ_CHOCOLATE}
void main() {
  vec3 base = vTom > 0.84 ? vec3(0.976, 0.773, 0.153) : mix(vec3(0.14, 0.075, 0.043), vec3(0.42, 0.25, 0.14), vTom / 0.84);
  vec3 c = iluminar(base, normalize(vNormal), normalize(-vPos), 0.35, 36.0);
  // longe some no fundo (profundidade)
  gl_FragColor = vec4(mix(c, uFundo, vLonge * 0.65), 0.9 - vLonge * 0.6);
}`;

function cenaGranulado(caixa: HTMLElement) {
  const palco = criarPalco(caixa, { camera: { fov: 40, posicao: [0, 0, 6], alvo: [0, 0, 0] }, dprMax: 1.5 });
  // pouco e pequeno: textura de fundo, não chuva
  const qtd = window.innerWidth < 640 ? 26 : 55;
  const sorteio = aleatorio(91);
  const base = new Float32Array(qtd * 3);
  const eixo = new Float32Array(qtd * 3);
  const vel = new Float32Array(qtd * 3);
  for (let i = 0; i < qtd; i++) {
    base.set([sorteio() - 0.5, sorteio(), -3 + sorteio() * 4], i * 3);
    eixo.set([sorteio() - 0.5, sorteio() - 0.5, sorteio() - 0.5 + 0.01], i * 3);
    vel.set([0.08 + sorteio() * 0.14, 0.3 + sorteio() * 0.9, sorteio()], i * 3);
  }
  const program = new Program(palco.gl, {
    vertex: VERT_GRANULADO,
    fragment: FRAG_GRANULADO,
    transparent: true,
    uniforms: {
      uTempo: { value: 0 },
      uDesloc: { value: 0 },
      uMundo: { value: [8, 4.4] },
      uFundo: { value: rgb(0xf6f6f6) },
    },
  });
  new Mesh(palco.gl, {
    geometry: new Cylinder(palco.gl, {
      radiusTop: 0.013,
      radiusBottom: 0.013,
      height: 0.075,
      radialSegments: 6,
      attributes: {
        aBase: { instanced: 1, size: 3, data: base },
        aEixo: { instanced: 1, size: 3, data: eixo },
        aVel: { instanced: 1, size: 3, data: vel },
      },
    }),
    program,
    frustumCulled: false,
  }).setParent(palco.cena);

  let desloc = 0;
  let ultimoY = window.scrollY;
  palco.aoDesenhar((q) => {
    const altura = 2 * 6 * Math.tan((40 * Math.PI) / 360);
    program.uniforms.uMundo.value = [altura * palco.camera.aspect, altura];
    // a rolagem empurra os granulados (como se a página passasse por eles)
    const y = window.scrollY;
    if (!q.reduzir) desloc += (y - ultimoY) * 0.003;
    ultimoY = y;
    program.uniforms.uTempo.value = q.reduzir ? 0 : q.tempo;
    program.uniforms.uDesloc.value = desloc;
    const texto = (q.tempo + desloc).toFixed(2);
    if (caixa.dataset.queda !== texto) caixa.dataset.queda = texto;
  });
  return palco.destruir;
}

export const CENAS: Record<NomeCena, (caixa: HTMLElement, opcoes: OpcoesCena) => () => void> = {
  "brigadeiro-arrastavel": cenaBrigadeiroArrastavel,
  "doce-da-vez": cenaDoceDaVez,
  maca: cenaMaca,
  caixa: cenaCaixa,
  granulado: cenaGranulado,
};
