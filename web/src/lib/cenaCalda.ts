// Títulos de chocolate (OGL / WebGL2): a letra inteira vira chocolate estufado e brilhante, com uma
// sombra macia no fundo. A CPU mede as letras (mascaraTitulo.ts); o shader dá volume a partir da letra
// desfocada e acende com a mesma luz do brigadeiro. Ao aparecer, a letra se enche de cima para baixo;
// cheia, o desenho para (nada fica rodando à toa). Com o mouse perto, o chocolate afunda onde ele passa
// e um brilho acompanha o ponteiro (desenha só enquanto o mouse mexe).
import { Mesh, Program, Renderer, Texture, Triangle } from "ogl";
import { LUZ_CHOCOLATE } from "./luzChocolate";
import { desenharMascara } from "./mascaraTitulo";

export type OpcoesCalda = { fundo: "claro" | "escuro"; semente: number; reduzir: boolean };

const CORES = {
  // chocolate meio amargo; o itálico em chocolate caramelo (o destaque de hoje)
  claro: { cor: [0.25, 0.135, 0.08], italico: [0.5, 0.29, 0.12], sombra: [0.34, 0.24, 0.17], brilho: 0.9, dureza: 42 },
  // chocolate branco; o itálico em caramelo claro
  escuro: { cor: [0.95, 0.88, 0.74], italico: [0.93, 0.66, 0.26], sombra: [0.1, 0.05, 0.02], brilho: 0.45, dureza: 28 },
} as const;

const ENCHER = 1.3; // s para a letra se encher de chocolate

const VERTICE = /* glsl */ `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const FRAGMENTO = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tAlfa;
uniform sampler2D tDados;
uniform sampler2D tRelevo;
uniform vec2 uTamanho;
uniform float uEm;
uniform float uEnche;   // até onde a letra já se encheu (px a partir do topo dela)
uniform float uSombraForca;
uniform vec3 uCor;
uniform vec3 uCorItalico;
uniform vec3 uCorSombra;
uniform float uBrilho;
uniform float uDureza;
uniform vec2 uMouse;      // onde está o mouse (px do aparelho, y para baixo)
uniform float uMouseForca; // 0 = longe, 1 = em cima do título
${LUZ_CHOCOLATE}

// a letra no ponto p (px do aparelho, y para baixo): devolve a altura do volume (px),
// quanto o pixel está coberto e o tom (0 = letra comum, 1 = itálico)
float forma(vec2 p, out float cob, out float tom) {
  vec2 uv = p / uTamanho;
  vec4 d = texture2D(tDados, uv) * 255.0;
  vec4 letraTex = texture2D(tAlfa, uv);
  float temTopo = 1.0 - step(254.5, d.g);
  float enche = temTopo * smoothstep(uEnche + 1.0, uEnche - 1.0, d.g);
  cob = letraTex.a * enche;
  tom = 1.0 - letraTex.g;
  // volume estufado a partir da letra desfocada
  float altura = sqrt(clamp((texture2D(tRelevo, uv).r - 0.3) / 0.7, 0.0, 1.0)) * 0.09 * uEm * cob;
  // chocolate mole: afunda onde o mouse passa
  float dm = length(p - uMouse) / (0.55 * uEm);
  return altura * (1.0 - 0.6 * uMouseForca * exp(-dm * dm));
}

void main() {
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uTamanho;
  float cob, tom, c, t;
  float h = forma(p, cob, tom);

  // sombra macia no fundo, um pouco abaixo da letra
  vec2 uvSombra = (p - vec2(0.0, 0.06 * uEm)) / uTamanho;
  float sombra = texture2D(tRelevo, uvSombra).r * 0.28 * uSombraForca;
  vec4 base = vec4(uCorSombra, sombra);

  if (cob > 0.002) {
    // normal pela inclinação da altura (px por px)
    float dx = forma(p + vec2(1.0, 0.0), c, t) - forma(p - vec2(1.0, 0.0), c, t);
    float dy = forma(p + vec2(0.0, 1.0), c, t) - forma(p - vec2(0.0, 1.0), c, t);
    vec3 n = normalize(vec3(-dx * 0.5, dy * 0.5, 1.0));
    vec3 cor = iluminar(mix(uCor, uCorItalico, tom), n, vec3(0.0, 0.0, 1.0), uBrilho, uDureza);
    // brilho que segue o mouse: a luz vem dele, como numa barra de chocolate
    vec3 luzMouse = normalize(vec3((uMouse - p) / (2.5 * uEm) * vec2(1.0, -1.0), 0.9));
    cor += vec3(1.0, 0.95, 0.85) * 0.55 * uMouseForca * pow(max(dot(n, normalize(luzMouse + vec3(0.0, 0.0, 1.0))), 0.0), 36.0);
    // reflexo largo e macio no alto do volume (cara de chocolate derretido)
    cor += vec3(1.0, 0.96, 0.9) * 0.18 * smoothstep(0.55, 0.95, n.y * 0.6 + clamp(h / (0.09 * uEm), 0.0, 1.0) * 0.5);
    float a = cob + base.a * (1.0 - cob);
    base = vec4((cor * cob + base.rgb * base.a * (1.0 - cob)) / max(a, 0.0001), a);
  }
  gl_FragColor = base;
}`;

/**
 * Monta o título de chocolate dentro de `caixa`, por cima de `texto`, em etapas (sem travar a página).
 * Lança erro sem WebGL2. Devolve a função que desmonta.
 */
export async function criarCenaCalda(texto: HTMLElement, caixa: HTMLElement, opcoes: OpcoesCalda): Promise<() => void> {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const renderer = new Renderer({ dpr, alpha: true, webgl: 2, premultipliedAlpha: false, antialias: false });
  const gl = renderer.gl;
  if (!gl || !renderer.isWebgl2) throw new Error("sem WebGL2");
  gl.clearColor(0, 0, 0, 0);
  const canvas = gl.canvas as HTMLCanvasElement;
  canvas.style.position = "absolute";
  canvas.style.left = "0";
  canvas.style.top = "0";
  caixa.appendChild(canvas);

  const textura = (filtro: number, extra: Partial<ConstructorParameters<typeof Texture>[1]> = {}) =>
    new Texture(gl, { generateMipmaps: false, flipY: false, minFilter: filtro, magFilter: filtro, ...extra });
  const tAlfa = textura(gl.LINEAR);
  const tDados = textura(gl.NEAREST, { image: new Uint8Array(4), width: 1, height: 1 });
  const tRelevo = textura(gl.LINEAR, {
    image: new Uint8Array(1),
    width: 1,
    height: 1,
    format: gl.LUMINANCE,
    internalFormat: gl.LUMINANCE,
    unpackAlignment: 1,
  });

  const cores = CORES[opcoes.fundo];
  const program = new Program(gl, {
    vertex: VERTICE,
    fragment: FRAGMENTO,
    transparent: true,
    depthTest: false,
    uniforms: {
      tAlfa: { value: tAlfa },
      tDados: { value: tDados },
      tRelevo: { value: tRelevo },
      uTamanho: { value: [1, 1] },
      uEm: { value: 16 },
      uEnche: { value: 0 },
      uSombraForca: { value: 0 },
      uCor: { value: cores.cor },
      uCorItalico: { value: cores.italico },
      uCorSombra: { value: cores.sombra },
      uBrilho: { value: cores.brilho },
      uDureza: { value: cores.dureza },
      uMouse: { value: [-9999, -9999] },
      uMouseForca: { value: 0 },
    },
  });
  const malha = new Mesh(gl, { geometry: new Triangle(gl), program });

  let alturaLetra = 255; // maior distância do topo até a base das letras (px)
  let versao = 0;

  let desmontado = false;
  let pedidoMascara = 0;
  /** Refaz a máscara; se outra for pedida no meio (a tela mudou de novo), a antiga é descartada. */
  const refazer = async () => {
    const meu = ++pedidoMascara;
    const m = await desenharMascara(texto, dpr);
    if (desmontado || meu !== pedidoMascara) return false;
    renderer.setSize(m.largura, m.altura);
    tAlfa.image = m.alfa;
    tAlfa.needsUpdate = true;
    tDados.image = m.dados;
    tRelevo.image = m.relevo;
    for (const t of [tDados, tRelevo]) {
      t.width = m.larguraPx;
      t.height = m.alturaPx;
      t.needsUpdate = true;
    }
    alturaLetra = 0;
    for (let i = 0; i < m.dados.length; i += 4) if (m.dados[i] === 255) alturaLetra = Math.max(alturaLetra, m.dados[i + 1]);
    program.uniforms.uTamanho.value = [m.larguraPx, m.alturaPx];
    program.uniforms.uEm.value = m.emPx * dpr;
    caixa.dataset.versao = String(++versao);
    return true;
  };

  let tempo = opcoes.reduzir ? ENCHER : 0;
  const suave = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

  const desenhar = () => {
    const enche = suave(tempo / ENCHER);
    program.uniforms.uEnche.value = enche * (alturaLetra + 2);
    program.uniforms.uSombraForca.value = enche;
    renderer.render({ scene: malha });
    if (enche >= 1) caixa.dataset.escorrido = "1";
    caixa.dataset.pronto = "1";
  };

  let quadro = 0;
  let anterior = 0;
  let naTela = false;

  // mouse: a força sobe quando ele chega perto do título e desce quando sai (suave)
  let forca = 0;
  let forcaAlvo = 0;
  const passo = (agora: number) => {
    // relógio de verdade (quadros lentos não atrasam); saltos grandes, como voltar de outra aba, são cortados
    const dt = Math.min(0.25, (agora - anterior) / 1000);
    tempo += dt;
    anterior = agora;
    forca += (forcaAlvo - forca) * (1 - Math.exp(-dt * 8));
    if (Math.abs(forcaAlvo - forca) < 0.004) forca = forcaAlvo;
    program.uniforms.uMouseForca.value = forca;
    desenhar();
    quadro = tempo < ENCHER || forca !== forcaAlvo ? requestAnimationFrame(passo) : 0;
  };
  const ligar = () => {
    if ((tempo >= ENCHER && forca === forcaAlvo) || quadro || !naTela || document.hidden) return;
    anterior = performance.now();
    quadro = requestAnimationFrame(passo);
  };
  const aoMoverMouse = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || opcoes.reduzir || !naTela) return;
    const r = canvas.getBoundingClientRect();
    const em = program.uniforms.uEm.value / dpr; // px de tela
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const fora = Math.max(0, -x, x - r.width, -y, y - r.height); // distância até a caixa do título
    forcaAlvo = Math.max(0, 1 - fora / (1.5 * em));
    program.uniforms.uMouse.value = [x * dpr, y * dpr];
    caixa.dataset.mouse = forcaAlvo > 0 ? "1" : "";
    if (forcaAlvo > 0 || forca > 0) {
      // um quadro já, para acompanhar o mouse sem esperar o laço
      if (!quadro) {
        anterior = performance.now();
        quadro = requestAnimationFrame(passo);
      }
    }
  };
  window.addEventListener("pointermove", aoMoverMouse, { passive: true });
  const desligar = () => {
    cancelAnimationFrame(quadro);
    quadro = 0;
  };

  let ultimaLargura = texto.offsetWidth;
  await refazer();
  desenhar();

  const tamanho = new ResizeObserver(() => {
    const agora = texto.offsetWidth;
    if (Math.abs(agora - ultimaLargura) < 0.5) return;
    ultimaLargura = agora;
    void refazer().then((ok) => ok && desenhar());
  });
  tamanho.observe(texto);
  const visivel = new IntersectionObserver(([e]) => {
    naTela = e.isIntersecting;
    if (naTela) ligar();
    else desligar();
  });
  visivel.observe(texto);
  const aoMudarAba = () => (document.hidden ? desligar() : ligar());
  document.addEventListener("visibilitychange", aoMudarAba);

  return () => {
    desmontado = true;
    desligar();
    tamanho.disconnect();
    visivel.disconnect();
    document.removeEventListener("visibilitychange", aoMudarAba);
    window.removeEventListener("pointermove", aoMoverMouse);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    canvas.remove();
    delete caixa.dataset.pronto;
    delete caixa.dataset.escorrido;
  };
}
