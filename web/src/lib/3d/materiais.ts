// Materiais das peças 3D (GLSL): a sombra macia no chão e as fotos dos doces (com relevo ou planas).
import { Program, type OGLRenderingContext } from "ogl";

/** 0xRRGGBB → [r, g, b] (0..1) */
export const rgb = (hex: number) => [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];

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

export function materialSombra(gl: OGLRenderingContext, cor = 0x573e2c, forca = 0.4) {
  return new Program(gl, {
    vertex: VERT_SOMBRA,
    fragment: FRAG_SOMBRA,
    transparent: true,
    depthWrite: false,
    uniforms: { uCor: { value: rgb(cor) }, uForca: { value: forca } },
  });
}

// foto em relevo: a foto do doce desenhada sobre uma placa que salta para a frente conforme o mapa de
// profundidade (bola na frente, forminha atrás). Ao virar, a perspectiva muda como num objeto de verdade;
// um brilho leve, calculado pelo relevo, acompanha a virada.
const VERT_FOTO = /* glsl */ `
attribute vec3 position;
attribute vec2 uv;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform sampler2D tRelevo;
uniform float uProfundidade;
varying vec2 vUv;
varying vec3 vPos;
void main() {
  vUv = uv;
  float z = texture2D(tRelevo, uv).r * uProfundidade;
  vec4 mv = modelViewMatrix * vec4(position.xy, position.z + z, 1.0);
  vPos = mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;

const FRAG_FOTO = /* glsl */ `
precision highp float;
uniform sampler2D tCor;
uniform sampler2D tRelevo;
uniform vec2 uPasso;      // 1 pixel da textura
uniform float uProfundidade;
uniform mat3 normalMatrix;
varying vec2 vUv;
varying vec3 vPos;
void main() {
  vec4 c = texture2D(tCor, vUv);
  if (c.a < 0.02) discard;
  // normal pelo relevo, para um brilho que acompanha a virada
  float dx = texture2D(tRelevo, vUv + vec2(uPasso.x, 0.0)).r - texture2D(tRelevo, vUv - vec2(uPasso.x, 0.0)).r;
  float dy = texture2D(tRelevo, vUv + vec2(0.0, uPasso.y)).r - texture2D(tRelevo, vUv - vec2(0.0, uPasso.y)).r;
  vec3 n = normalize(normalMatrix * normalize(vec3(-dx * uProfundidade * 60.0, -dy * uProfundidade * 60.0, 1.0)));
  vec3 l = normalize(vec3(0.5, 0.8, 0.6));
  vec3 v = normalize(-vPos);
  float esp = pow(max(dot(n, normalize(l + v)), 0.0), 40.0) * 0.18;
  float luz = 0.93 + 0.1 * max(dot(n, l), 0.0);
  gl_FragColor = vec4(c.rgb * luz + esp, c.a);
}`;

// foto plana: a foto como é, sem luz nem brilho (só recorta o fundo transparente)
const VERT_PLANA = /* glsl */ `
attribute vec3 position;
attribute vec2 uv;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAG_PLANA = /* glsl */ `
precision highp float;
uniform sampler2D tCor;
varying vec2 vUv;
void main() {
  vec4 c = texture2D(tCor, vUv);
  if (c.a < 0.02) discard;
  gl_FragColor = c;
}`;

export function materialFoto(gl: OGLRenderingContext, cor: unknown) {
  return new Program(gl, {
    vertex: VERT_PLANA,
    fragment: FRAG_PLANA,
    transparent: true,
    cullFace: false as unknown as number,
    uniforms: { tCor: { value: cor } },
  });
}

export function materialFotoRelevo(gl: OGLRenderingContext, cor: unknown, relevo: unknown, profundidade: number) {
  return new Program(gl, {
    vertex: VERT_FOTO,
    fragment: FRAG_FOTO,
    transparent: true,
    cullFace: false as unknown as number,
    uniforms: {
      tCor: { value: cor },
      tRelevo: { value: relevo },
      uPasso: { value: [1 / 600, 1 / 600] },
      uProfundidade: { value: profundidade },
    },
  });
}
