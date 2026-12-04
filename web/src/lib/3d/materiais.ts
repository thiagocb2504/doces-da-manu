// Materiais das peças 3D (GLSL): todos acendem com a luz do chocolate (luzChocolate.ts), a mesma do
// brigadeiro e dos títulos, para as peças parecerem do mesmo mundo.
import { Program, type OGLRenderingContext } from "ogl";
import { LUZ_CHOCOLATE } from "../luzChocolate";

/** 0xRRGGBB → [r, g, b] (0..1) */
export const rgb = (hex: number) => [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];

const MATRIZES = /* glsl */ `
attribute vec3 position;
attribute vec3 normal;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform mat3 normalMatrix;
varying vec3 vNormal;
varying vec3 vPos;`;

/** Bola feita à mão: ondulação leve e a base achatada dentro da forminha. */
const MOLDE = /* glsl */ `
vec3 molde(vec3 p) {
  p += normalize(p) * (sin(p.x * 7.0) * sin(p.y * 6.0 + 1.0) * sin(p.z * 8.0 + 2.0)) * 0.018;
  if (p.y < -0.55) p.y = -0.55 + (p.y + 0.55) * 0.35;
  return p;
}`;

const VERT_SIMPLES = /* glsl */ `${MATRIZES}
void main() {
  vNormal = normalize(normalMatrix * normal);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vPos = mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;

const VERT_BOLA = /* glsl */ `${MATRIZES}
${MOLDE}
void main() {
  vNormal = normalize(normalMatrix * normal);
  vec4 mv = modelViewMatrix * vec4(molde(position), 1.0);
  vPos = mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;

// pedacinhos (granulado, coco, amendoim) presos na superfície da bola, desenhados de uma vez (instâncias)
const VERT_PEDACOS = /* glsl */ `${MATRIZES}
attribute vec3 aPos;
attribute vec4 aRot;
attribute float aTom;
uniform vec2 uEscala;
uniform float uCamada; // empilha os pedacinhos (amendoim): cada um um pouco mais para fora
varying float vTom;
${MOLDE}
vec3 girar(vec3 v, vec4 q) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() {
  vTom = aTom;
  // cada pedacinho com tamanho e proporções próprios (nada de peças iguais)
  vec3 s = mix(uEscala.x, uEscala.y, fract(aTom * 13.7))
    * vec3(mix(0.8, 1.2, fract(aTom * 3.3)), mix(0.6, 1.1, fract(aTom * 7.1)), mix(0.8, 1.2, fract(aTom * 5.9)));
  vNormal = normalize(normalMatrix * girar(normal / s, aRot));
  vec3 p = girar(position * s, aRot) + molde(aPos) + normalize(aPos) * (0.012 + uCamada * fract(aTom * 9.1));
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vPos = mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;

const LUZ = /* glsl */ `
precision highp float;
varying vec3 vNormal;
varying vec3 vPos;
${LUZ_CHOCOLATE}`;

const FRAG_COR = /* glsl */ `${LUZ}
uniform vec3 uCor;
uniform float uBrilho;
uniform float uDureza;
uniform float uOpacidade;
void main() {
  vec3 n = normalize(vNormal);
  if (!gl_FrontFacing) n = -n;
  gl_FragColor = vec4(iluminar(uCor, n, normalize(-vPos), uBrilho, uDureza), uOpacidade);
}`;

const FRAG_PEDACOS = /* glsl */ `${LUZ}
uniform vec3 uCorA;
uniform vec3 uCorB;
uniform float uBrilho;
uniform float uDureza;
uniform float uClaro; // luz mais macia (coco: sem sombras duras nos fiapos)
varying float vTom;
void main() {
  vec3 base = mix(uCorA, uCorB, vTom);
  vec3 c = iluminar(base, normalize(vNormal), normalize(-vPos), uBrilho, uDureza);
  gl_FragColor = vec4(mix(c, base * 1.02, uClaro), 1.0);
}`;

// calda de açúcar da maçã do amor: vermelho fundo, brilho de vidro, reflexo largo e luz atravessando
// as bordas (translucidez fingida)
const FRAG_CARAMELO = /* glsl */ `${LUZ}
uniform vec3 uCor;
void main() {
  vec3 n = normalize(vNormal);
  if (!gl_FrontFacing) n = -n;
  vec3 v = normalize(-vPos);
  float nv = max(dot(n, v), 0.0);
  vec3 c = iluminar(uCor, n, v, 1.4, 90.0);
  vec3 l = normalize(vec3(0.5, 0.8, 0.6));
  c += vec3(1.0) * pow(max(dot(reflect(-l, n), v), 0.0), 18.0) * 0.35;          // reflexo largo
  c += vec3(1.0, 0.85, 0.85) * smoothstep(0.82, 0.9, n.y * 0.5 + 0.5) * 0.25;    // janela refletida no alto
  c += vec3(1.0, 0.25, 0.2) * pow(1.0 - nv, 2.0) * 0.35;                         // luz atravessando a borda
  gl_FragColor = vec4(c, 1.0);
}`;

// vidro do pote: quase transparente, mais visível nas bordas (fresnel) e com brilho
const FRAG_VIDRO = /* glsl */ `${LUZ}
void main() {
  vec3 n = normalize(vNormal);
  if (!gl_FrontFacing) n = -n;
  vec3 v = normalize(-vPos);
  float fres = pow(1.0 - max(dot(n, v), 0.0), 2.5);
  vec3 l = normalize(vec3(0.5, 0.8, 0.6));
  float esp = pow(max(dot(n, normalize(l + v)), 0.0), 80.0);
  gl_FragColor = vec4(vec3(0.97, 0.98, 1.0) * (0.6 + esp), 0.08 + fres * 0.45 + esp * 0.6);
}`;

const VERT_SOMBRA = /* glsl */ `
attribute vec3 position;
attribute vec2 uv;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAG_SOMBRA = /* glsl */ `
precision highp float;
uniform vec3 uCor;
uniform float uForca;
varying vec2 vUv;
void main() {
  float d = length(vUv - 0.5) * 2.0;
  gl_FragColor = vec4(uCor, (1.0 - smoothstep(0.15, 1.0, d)) * uForca);
}`;

type OpcoesCor = { cor: number; brilho?: number; dureza?: number; bola?: boolean; duplo?: boolean };

// granulado colorido (confeitos): cor sorteada de uma paleta alegre, com brilho de açúcar
const FRAG_CONFEITOS = /* glsl */ `${LUZ}
varying float vTom;
vec3 paleta(float t) {
  if (t < 0.16) return vec3(0.98, 0.45, 0.66);
  if (t < 0.32) return vec3(1.0, 0.85, 0.25);
  if (t < 0.48) return vec3(0.35, 0.65, 0.95);
  if (t < 0.64) return vec3(0.45, 0.82, 0.4);
  if (t < 0.8) return vec3(1.0, 0.55, 0.2);
  return vec3(0.98, 0.97, 0.94);
}
void main() {
  gl_FragColor = vec4(iluminar(paleta(vTom), normalize(vNormal), normalize(-vPos), 0.45, 30.0), 1.0);
}`;

// etiqueta de papel com a logo (textura com transparência), acesa de leve
const VERT_ETIQUETA = /* glsl */ `
attribute vec3 position;
attribute vec2 uv;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const FRAG_ETIQUETA = /* glsl */ `
precision highp float;
uniform sampler2D tMapa;
varying vec2 vUv;
void main() {
  vec4 c = texture2D(tMapa, vUv);
  if (c.a < 0.02) discard;
  gl_FragColor = vec4(c.rgb * 0.97, c.a);
}`;

/** Superfície lisa de uma cor (bola de doce com `bola`: ondulação feita à mão). */
export function materialCor(gl: OGLRenderingContext, { cor, brilho = 0.3, dureza = 24, bola = false, duplo = false }: OpcoesCor) {
  return new Program(gl, {
    vertex: bola ? VERT_BOLA : VERT_SIMPLES,
    fragment: FRAG_COR,
    uniforms: { uCor: { value: rgb(cor) }, uBrilho: { value: brilho }, uDureza: { value: dureza }, uOpacidade: { value: 1 } },
    ...(duplo ? { cullFace: false as unknown as number } : {}),
  });
}

/** Pedacinhos presos na bola (instâncias), entre duas cores, com tamanho variando entre `escala`. */
export function materialPedacos(
  gl: OGLRenderingContext,
  {
    corA,
    corB,
    brilho = 0.35,
    dureza = 40,
    escala = [1, 1],
    claro = 0,
    camada = 0,
  }: {
    corA: number;
    corB: number;
    brilho?: number;
    dureza?: number;
    escala?: [number, number];
    claro?: number;
    camada?: number;
  },
) {
  return new Program(gl, {
    vertex: VERT_PEDACOS,
    fragment: FRAG_PEDACOS,
    uniforms: {
      uCorA: { value: rgb(corA) },
      uCorB: { value: rgb(corB) },
      uBrilho: { value: brilho },
      uDureza: { value: dureza },
      uEscala: { value: escala },
      uClaro: { value: claro },
      uCamada: { value: camada },
    },
  });
}

export function materialCaramelo(gl: OGLRenderingContext, cor: number) {
  return new Program(gl, { vertex: VERT_SIMPLES, fragment: FRAG_CARAMELO, uniforms: { uCor: { value: rgb(cor) } } });
}

export function materialVidro(gl: OGLRenderingContext) {
  return new Program(gl, {
    vertex: VERT_SIMPLES,
    fragment: FRAG_VIDRO,
    transparent: true,
    depthWrite: false,
    cullFace: false as unknown as number,
  });
}

export function materialSombra(gl: OGLRenderingContext, cor = 0x573e2c, forca = 0.4) {
  return new Program(gl, {
    vertex: VERT_SOMBRA,
    fragment: FRAG_SOMBRA,
    transparent: true,
    depthWrite: false,
    uniforms: { uCor: { value: rgb(cor) }, uForca: { value: forca } },
  });
}

export function materialConfeitos(gl: OGLRenderingContext) {
  return new Program(gl, {
    vertex: VERT_PEDACOS,
    fragment: FRAG_CONFEITOS,
    uniforms: { uEscala: { value: [0.8, 1.2] }, uCamada: { value: 0 } },
  });
}

export function materialEtiqueta(gl: OGLRenderingContext, mapa: unknown) {
  return new Program(gl, {
    vertex: VERT_ETIQUETA,
    fragment: FRAG_ETIQUETA,
    transparent: true,
    cullFace: false as unknown as number,
    uniforms: { tMapa: { value: mapa } },
  });
}
