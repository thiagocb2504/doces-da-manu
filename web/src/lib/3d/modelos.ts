// Doces das peças 3D: fotos da Manu (geradas com IA por ela) desenhadas numa placa no palco, com relevo
// (brigadeiro, beijinho, amendoim) ou planas, como são (os demais).
import { Mesh, Plane, Texture, Transform, type OGLRenderingContext } from "ogl";
import { caminho } from "../caminho";
import type { Doce3D } from "../doces3d";
import { materialFoto, materialFotoRelevo } from "./materiais";

/**
 * Doce de foto: `virar(rad)` vira a placa (o relevo muda a perspectiva, como um objeto). Nas fotos
 * planas (`plana`) não vira nada: a foto aparece exatamente como é, só flutua.
 */
export type DoceDeFoto = Transform & { virar: (angulo: number) => void; plana: boolean };

// fotos (e relevos) gerados por scripts/recortar-doce.py a partir de fotos/3d/<doce>.webp|png;
// proporcao = largura / altura do recorte. Sem relevo: foto plana, de frente para a câmera.
type DoceFotografado = "brigadeiro" | "beijinho" | "amendoim" | "morango-do-amor" | "pote" | "caixas" | "maca";
const FOTOS: Record<DoceFotografado, { proporcao: number; relevo: boolean }> = {
  brigadeiro: { proporcao: 604 / 585, relevo: true },
  beijinho: { proporcao: 607 / 596, relevo: true },
  amendoim: { proporcao: 606 / 604, relevo: true },
  "morango-do-amor": { proporcao: 768 / 754, relevo: false },
  pote: { proporcao: 768 / 613, relevo: false },
  caixas: { proporcao: 670 / 611, relevo: false },
  maca: { proporcao: 413 / 660, relevo: false }, // maçã do amor de Festas
};

/** A câmera do palco olha um pouco de cima: este ângulo deixa a placa de frente para ela (sem deformar). */
const DE_FRENTE = -Math.atan2(1.4 - -0.2, 5.0);

function texturaDe(gl: OGLRenderingContext, arquivo: string, aoCarregar?: (img: HTMLImageElement) => void) {
  const textura = new Texture(gl, { generateMipmaps: false });
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    textura.image = img;
    textura.needsUpdate = true;
    aoCarregar?.(img);
  };
  img.src = caminho(arquivo);
  return textura;
}

/**
 * Doce de foto (gerada com IA pela dona do site). Com relevo, a foto fica sobre uma placa que salta para
 * a frente onde o doce é mais perto (bola) e fica atrás na forminha, e vira de leve, sem dar a volta.
 * Sem relevo, é a foto plana, de frente para a câmera: aparece sem nenhuma deformação.
 */
export function doceDeFoto(gl: OGLRenderingContext, qual: DoceFotografado): DoceDeFoto {
  const f = FOTOS[qual];
  const cor = texturaDe(gl, `/img/3d/${qual}.webp`);
  let programa;
  if (f.relevo) {
    programa = materialFotoRelevo(gl, cor, null, 0.38);
    const p = programa;
    p.uniforms.tRelevo.value = texturaDe(gl, `/img/3d/${qual}-relevo.png`, (img) => {
      p.uniforms.uPasso.value = [1 / img.width, 1 / img.height];
    });
  } else {
    programa = materialFoto(gl, cor);
  }
  // o maior lado da foto plana cabe no palco; as de relevo têm o mesmo enquadramento (altura 2)
  const altura = f.relevo ? 2.0 : 2.1 / Math.max(1, f.proporcao);
  const segmentos = f.relevo ? 160 : 1;
  const placa = new Mesh(gl, {
    geometry: new Plane(gl, {
      width: altura * f.proporcao,
      height: altura,
      widthSegments: segmentos,
      heightSegments: segmentos,
    }),
    program: programa,
  });
  placa.position.y = -0.72 + altura / 2; // o doce encosta no chão
  placa.rotation.x = f.relevo ? -0.3 : DE_FRENTE;
  const giro = new Transform();
  placa.setParent(giro);
  const grupo = new Transform() as DoceDeFoto;
  giro.setParent(grupo);
  grupo.plana = !f.relevo;
  grupo.virar = (angulo) => {
    if (f.relevo) giro.rotation.y = angulo;
  };
  return grupo;
}

/** Monta o doce de cada cartão de "Nossos doces". */
export function doce(gl: OGLRenderingContext, qual: Doce3D): Transform {
  switch (qual) {
    default:
      return doceDeFoto(gl, qual);
  }
}
