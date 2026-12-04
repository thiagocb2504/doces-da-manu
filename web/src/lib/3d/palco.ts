// Palco das peças 3D: renderer, câmera, sombra macia no chão e o ciclo de desenho. Cuida do que toda
// peça precisa: só desenhar com a peça na tela e a aba aberta, acompanhar o tamanho da caixa, saber
// quanto a página rolou por ela, o mouse e o arrasto (quando a peça é de girar). Com movimento reduzido,
// não anima: desenha uma vez e de novo só quando a rolagem ou o tamanho mudam.
import { Camera, Mesh, Plane, Renderer, Transform, type OGLRenderingContext } from "ogl";
import { materialSombra } from "./materiais";

export type Quadro = {
  tempo: number; // s desde que montou
  dt: number;
  rolagem: number; // 0 = a peça entrando por baixo, 1 = saindo por cima
  mouseX: number; // -1..1, posição do mouse em relação à peça (proporcional à tela)
  mouseY: number;
  arrasto: number; // giro acumulado pelo arrasto (rad), com inércia
  reduzir: boolean;
};

export type OpcoesPalco = {
  camera?: { fov?: number; posicao?: [number, number, number]; alvo?: [number, number, number] };
  sombra?: { y: number; tamanho: number; forca?: number; cor?: number } | false;
  arrastar?: boolean;
  dprMax?: number;
};

export type Palco = {
  gl: OGLRenderingContext;
  cena: Transform;
  camera: Camera;
  /** chamado antes de cada desenho */
  aoDesenhar: (fn: (q: Quadro) => void) => void;
  /** pede um desenho (útil com movimento reduzido) */
  pedir: () => void;
  destruir: () => void;
};

export function criarPalco(caixa: HTMLElement, opcoes: OpcoesPalco = {}): Palco {
  const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new Renderer({
    dpr: Math.min(window.devicePixelRatio || 1, opcoes.dprMax ?? 2),
    alpha: true,
    antialias: true,
  });
  const gl = renderer.gl;
  if (!gl) throw new Error("sem WebGL");
  gl.clearColor(0, 0, 0, 0);
  const canvas = gl.canvas as HTMLCanvasElement;
  canvas.style.cssText = "display:block;width:100%;height:100%";
  if (opcoes.arrastar) canvas.style.cursor = "grab";
  caixa.appendChild(canvas);

  const cam = opcoes.camera ?? {};
  const camera = new Camera(gl, { fov: cam.fov ?? 30 });
  camera.position.set(...(cam.posicao ?? [0, 1.4, 5.0]));
  camera.lookAt(cam.alvo ?? [0, -0.2, 0]);

  const cena = new Transform();
  if (opcoes.sombra) {
    const s = opcoes.sombra;
    const sombra = new Mesh(gl, {
      geometry: new Plane(gl, { width: s.tamanho, height: s.tamanho }),
      program: materialSombra(gl, s.cor, s.forca),
    });
    sombra.rotation.x = -Math.PI / 2;
    sombra.position.y = s.y;
    sombra.setParent(cena);
  }

  const quadro: Quadro = { tempo: 0, dt: 0, rolagem: 0, mouseX: 0, mouseY: 0, arrasto: 0, reduzir };
  const desenhos: Array<(q: Quadro) => void> = [];
  let alvoX = 0;
  let alvoY = 0;
  let velocidade = 0; // do arrasto (rad/s)
  let arrastando = false;
  let ultimoX = 0;
  let ultimoT = 0;

  const rolagem = () => {
    const r = caixa.getBoundingClientRect();
    return Math.min(1, Math.max(0, (window.innerHeight - r.top) / (window.innerHeight + r.height)));
  };

  const desenhar = () => {
    quadro.rolagem = rolagem();
    for (const fn of desenhos) fn(quadro);
    renderer.render({ scene: cena, camera });
    caixa.dataset.pronto = "1";
  };

  let id = 0;
  let anterior = 0;
  let naTela = false;
  let pedido = 0;

  const passo = (agora: number) => {
    const dt = Math.min(0.1, (agora - anterior) / 1000);
    anterior = agora;
    quadro.dt = dt;
    quadro.tempo += dt;
    const suave = (taxa: number) => 1 - Math.exp(-dt * taxa);
    quadro.mouseX += (alvoX - quadro.mouseX) * suave(5);
    quadro.mouseY += (alvoY - quadro.mouseY) * suave(5);
    if (!arrastando) {
      quadro.arrasto += velocidade * dt;
      velocidade *= Math.exp(-dt * 2.2); // inércia: vai parando aos poucos
    }
    desenhar();
    id = requestAnimationFrame(passo);
  };
  const ligar = () => {
    if (reduzir) return pedir();
    if (id || !naTela || document.hidden) return;
    anterior = performance.now();
    id = requestAnimationFrame(passo);
  };
  const desligar = () => {
    cancelAnimationFrame(id);
    id = 0;
  };
  const pedir = () => {
    if (id || pedido) return;
    pedido = requestAnimationFrame(() => {
      pedido = 0;
      desenhar();
    });
  };

  const redimensionar = () => {
    const { width, height } = caixa.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height);
    camera.perspective({ aspect: width / height });
    pedir();
  };

  const aoMoverMouse = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || reduzir) return;
    const r = caixa.getBoundingClientRect();
    alvoX = ((e.clientX - (r.left + r.width / 2)) / window.innerWidth) * 2;
    alvoY = ((e.clientY - (r.top + r.height / 2)) / window.innerHeight) * 2;
  };
  const aoRolar = () => {
    if (reduzir && naTela) pedir();
  };

  // arrastar para girar (mouse ou dedo; no dedo, só o arrasto de lado: o de cima para baixo rola a página)
  const aoApertar = (e: PointerEvent) => {
    arrastando = true;
    ultimoX = e.clientX;
    ultimoT = performance.now();
    velocidade = 0;
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = "grabbing";
  };
  const aoArrastar = (e: PointerEvent) => {
    if (!arrastando) return;
    const agora = performance.now();
    const giro = ((e.clientX - ultimoX) / Math.max(caixa.clientWidth, 1)) * Math.PI * 1.6;
    quadro.arrasto += giro;
    velocidade = giro / Math.max((agora - ultimoT) / 1000, 1 / 120);
    ultimoX = e.clientX;
    ultimoT = agora;
    if (reduzir) pedir();
  };
  const aoSoltar = () => {
    arrastando = false;
    canvas.style.cursor = "grab";
    if (reduzir) velocidade = 0;
  };

  const tamanho = new ResizeObserver(redimensionar);
  tamanho.observe(caixa);
  const visivel = new IntersectionObserver(([e]) => {
    naTela = e.isIntersecting;
    if (naTela) ligar();
    else desligar();
  });
  visivel.observe(caixa);
  const aoMudarAba = () => (document.hidden ? desligar() : ligar());
  window.addEventListener("pointermove", aoMoverMouse, { passive: true });
  window.addEventListener("scroll", aoRolar, { passive: true });
  document.addEventListener("visibilitychange", aoMudarAba);
  if (opcoes.arrastar) {
    canvas.addEventListener("pointerdown", aoApertar);
    canvas.addEventListener("pointermove", aoArrastar);
    canvas.addEventListener("pointerup", aoSoltar);
    canvas.addEventListener("pointercancel", aoSoltar);
  }
  redimensionar();

  return {
    gl,
    cena,
    camera,
    aoDesenhar: (fn) => desenhos.push(fn),
    pedir,
    destruir: () => {
      desligar();
      cancelAnimationFrame(pedido);
      tamanho.disconnect();
      visivel.disconnect();
      window.removeEventListener("pointermove", aoMoverMouse);
      window.removeEventListener("scroll", aoRolar);
      document.removeEventListener("visibilitychange", aoMudarAba);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
      delete caixa.dataset.pronto;
    },
  };
}
