"use client";

import { useEffect, useRef } from "react";
import {
  ESPERA_POUSO,
  type Vetor,
  desvioDoMouse,
  noVoo,
  paraDentroDaAbelha,
  pontoDePouso,
} from "@/lib/abelhas";
import { caminho } from "@/lib/caminho";

export type Ponto = [number, number]; // fração da largura e da altura da tela (fora de 0..1 = fora da tela)

export type Abelha = {
  caminho: Ponto[];
  fechado?: boolean; // volta ao começo (círculo, oito) em vez de cruzar a tela
  duracao: number; // segundos para uma volta inteira
  inicio: number; // 0..1: onde do caminho começa ao abrir a página
  tamanho: number; // px
  soComputador?: boolean; // no celular voam só três
};

const ABELHAS: Abelha[] = [
  // Sobe na diagonal, do canto de baixo à esquerda ao de cima à direita
  { caminho: [[-0.1, 1.05], [0.3, 0.62], [0.55, 0.48], [0.8, 0.22], [1.1, -0.1]], duracao: 28, inicio: 0.35, tamanho: 44 },
  // Sobe quase reta, ziguezagueando
  { caminho: [[0.16, 1.1], [0.2, 0.76], [0.13, 0.52], [0.19, 0.26], [0.15, -0.1]], duracao: 32, inicio: 0.6, tamanho: 34, soComputador: true },
  // Dá voltas em círculo
  { caminho: circulo(0.74, 0.32, 0.11, 0.16), fechado: true, duracao: 18, inicio: 0.1, tamanho: 40 },
  // Faz um oito
  { caminho: oito(0.42, 0.72, 0.16, 0.12), fechado: true, duracao: 26, inicio: 0.5, tamanho: 46 },
  // Desce na diagonal, da direita para a esquerda
  { caminho: [[1.1, 0.08], [0.72, 0.34], [0.5, 0.28], [0.3, 0.66], [-0.1, 0.92]], duracao: 34, inicio: 0.2, tamanho: 30, soComputador: true },
  // Desce em zigue-zague pela direita
  { caminho: [[0.86, -0.1], [0.92, 0.24], [0.82, 0.46], [0.9, 0.7], [0.84, 1.1]], duracao: 30, inicio: 0.75, tamanho: 52, soComputador: true },
];

export function circulo(cx: number, cy: number, rx: number, ry: number): Ponto[] {
  return Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });
}

export function oito(cx: number, cy: number, rx: number, ry: number): Ponto[] {
  return Array.from({ length: 12 }, (_, i) => {
    const t = (i / 12) * Math.PI * 2;
    return [cx + rx * Math.sin(t), cy + ry * Math.sin(t) * Math.cos(t) * 2];
  });
}

/** Curva suave (Catmull-Rom) pelos pontos, em pixels da tela atual. */
function curva(pontos: Ponto[], fechado: boolean, w: number, h: number, passos = 24): Ponto[] {
  const p = pontos.map(([x, y]) => [x * w, y * h] as Ponto);
  const n = p.length;
  const pega = (i: number): Ponto =>
    fechado ? p[((i % n) + n) % n] : p[Math.min(Math.max(i, 0), n - 1)];
  const saida: Ponto[] = [];
  const trechos = fechado ? n : n - 1;
  for (let i = 0; i < trechos; i++) {
    const [p0, p1, p2, p3] = [pega(i - 1), pega(i), pega(i + 1), pega(i + 2)];
    for (let s = 0; s < passos; s++) {
      const t = s / passos;
      const t2 = t * t;
      const t3 = t2 * t;
      const c = (a: number, b: number, d: number, e: number) =>
        0.5 * (2 * b + (-a + d) * t + (2 * a - 5 * b + 4 * d - e) * t2 + (-a + 3 * b - 3 * d + e) * t3);
      saida.push([c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  saida.push(fechado ? saida[0] : p[n - 1]);
  return saida;
}

/** Quadros-chave com a abelha sempre de frente para onde voa, em velocidade constante. */
export function quadros(abelha: Abelha, w: number, h: number): Keyframe[] {
  const pts = curva(abelha.caminho, !!abelha.fechado, w, h);
  const distancias = [0];
  for (let i = 1; i < pts.length; i++) {
    distancias.push(distancias[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }
  const total = distancias[distancias.length - 1] || 1;
  const meia = abelha.tamanho / 2;
  let anterior = 0;
  return pts.map(([x, y], i) => {
    const [nx, ny] = pts[Math.min(i + 1, pts.length - 1)];
    const [px, py] = pts[Math.max(i - 1, 0)];
    // A abelha da logo olha para cima: 0° = subindo, 90° = indo para a direita.
    let angulo = (Math.atan2(nx - px, -(ny - py)) * 180) / Math.PI;
    while (angulo - anterior > 180) angulo -= 360; // sem dar uma volta inteira ao cruzar ±180°
    while (angulo - anterior < -180) angulo += 360;
    anterior = angulo;
    return {
      offset: distancias[i] / total,
      transform: `translate(${(x - meia).toFixed(1)}px, ${(y - meia).toFixed(1)}px) rotate(${angulo.toFixed(1)}deg)`,
    };
  });
}

const IDA_MS = 1700; // voo até o doce
const VOLTA_MS = 1200; // decola e volta para o caminho
const ANGULO_POUSADA = -18; // pousada, de leve de lado
const OPACIDADE_FUNDO = 0.45; // igual à das abelhas do fundo (CSS)
const TAMANHO_POUSADA = 54; // px: pequena ou grande no fundo, pousada fica bem à vista

type Pouso = {
  fase: "indo" | "pousada" | "voltando";
  abelha: number;
  alvo: HTMLElement;
  de: Vetor;
  inicio: number;
};

const suaviza = (t: number) => t * t * (3 - 2 * t);
const misturaAngulo = (a: number, b: number, t: number) => {
  let d = b - a;
  while (d > 180) d -= 360;
  while (d < -180) d += 360;
  return a + d * t;
};

/**
 * Abelhas da logo voando atrás do conteúdo, cada uma no seu caminho (diagonal, subindo,
 * em círculo, em oito, em zigue-zague). Só `transform`, animado pelo navegador
 * (Web Animations); os caminhos são refeitos quando a tela muda de tamanho.
 * Com mouse, elas reagem: desviam quando ele chega perto e, se ele fica parado um pouco, a abelha
 * mais perto de um doce na tela (`data-pouso`) vem para a frente e pousa nele; o mouse mexer (ou a
 * página rolar) faz ela decolar e voltar para o caminho.
 * Somem para quem pede menos movimento (CSS e aqui).
 */
export function AbelhasVoando() {
  const camada = useRef<HTMLDivElement>(null);
  const pousadora = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const elementos = Array.from(camada.current?.querySelectorAll<HTMLElement>(".abelha-voo") ?? []);
    let animacoes: Animation[] = [];

    const montar = () => {
      const progresso = animacoes.map((a) => Number(a.currentTime ?? 0));
      animacoes.forEach((a) => a.cancel());
      const { innerWidth: w, innerHeight: h } = window;
      animacoes = elementos.map((el, i) => {
        const abelha = ABELHAS[i];
        const duracao = abelha.duracao * 1000;
        const anim = el.animate(quadros(abelha, w, h), { duration: duracao, iterations: Infinity, easing: "linear" });
        anim.currentTime = progresso[i] ?? abelha.inicio * duracao;
        return anim;
      });
    };

    montar();
    let espera: ReturnType<typeof setTimeout>;
    const aoRedimensionar = () => {
      clearTimeout(espera);
      espera = setTimeout(montar, 200);
    };
    window.addEventListener("resize", aoRedimensionar);
    const pararReacoes = reagirAoMouse(elementos, pousadora.current);
    return () => {
      clearTimeout(espera);
      window.removeEventListener("resize", aoRedimensionar);
      pararReacoes();
      animacoes.forEach((a) => a.cancel());
    };
  }, []);

  return (
    <>
      <div ref={camada} data-abelhas aria-hidden="true" className="abelhas">
        {ABELHAS.map((a, i) => (
          <div
            key={i}
            className={`abelha-voo ${a.soComputador ? "max-sm:hidden" : ""}`}
            style={{ width: a.tamanho, height: a.tamanho }}
          >
            <div className="abelha-reacao">
              {/* eslint-disable-next-line @next/next/no-img-element -- export estático; arquivo de 5 KB já usado na abertura */}
              <img src={caminho("/img/abelha-112.webp")} alt="" width={112} height={78} />
            </div>
          </div>
        ))}
      </div>
      {/* a abelha que pousa nos doces voa na frente do conteúdo */}
      <div aria-hidden="true" className="abelhas abelhas-frente">
        <div ref={pousadora} data-abelha-pouso className="abelha-pousadora" hidden>
          {/* eslint-disable-next-line @next/next/no-img-element -- export estático; mesmo arquivo das outras */}
          <img src={caminho("/img/abelha-112.webp")} alt="" width={112} height={78} />
        </div>
      </div>
    </>
  );
}

/** Liga o desvio do mouse e o pouso nos doces (só com mouse de verdade). Devolve a função que desliga. */
function reagirAoMouse(elementos: HTMLElement[], pousadora: HTMLDivElement | null): () => void {
  if (!pousadora || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => {};
  const reacoes = elementos.map((el) => el.querySelector<HTMLElement>(".abelha-reacao")!);
  const desvios: Vetor[] = elementos.map(() => ({ x: 0, y: 0 }));
  let mouse: Vetor | null = null;
  let parado: ReturnType<typeof setTimeout> | undefined; // mouse parado: hora de pousar
  let pouso: Pouso | null = null;
  let atual = { x: 0, y: 0, angulo: 0, escala: 1, opacidade: OPACIDADE_FUNDO };
  let quadro = 0;
  let ultimo = 0;

  // onde a abelha está no caminho (sem o desvio) e para onde olha
  const naTrilha = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    if (!r.width) return null;
    const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, angulo: Math.atan2(m.b, m.a) };
  };

  const pontoNoAlvo = (p: Pouso) => {
    const ponto = pontoDePouso(p.alvo.getBoundingClientRect(), p.alvo.dataset.pouso ?? "");
    return { x: ponto.x, y: ponto.y - TAMANHO_POUSADA * 0.3 }; // as patinhas no doce
  };

  const crescer = (p: Pouso) => TAMANHO_POUSADA / ABELHAS[p.abelha].tamanho;

  const desenharPousadora = () => {
    const meia = ABELHAS[pouso!.abelha].tamanho / 2;
    pousadora.style.transform = `translate(${(atual.x - meia).toFixed(1)}px, ${(atual.y - meia).toFixed(1)}px) rotate(${atual.angulo.toFixed(1)}deg) scale(${atual.escala.toFixed(3)})`;
    pousadora.style.opacity = atual.opacidade.toFixed(2);
  };

  const tentarPousar = () => {
    const agora = performance.now();
    const alvos = Array.from(document.querySelectorAll<HTMLElement>("[data-pouso]")).filter((e) => {
      const r = e.getBoundingClientRect();
      return r.width > 0 && r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth;
    });
    let melhor: { abelha: number; alvo: HTMLElement; de: Vetor & { angulo: number }; dist: number } | null = null;
    for (const alvo of alvos) {
      const ponto = pontoDePouso(alvo.getBoundingClientRect(), alvo.dataset.pouso ?? "");
      for (let i = 0; i < elementos.length; i++) {
        const t = naTrilha(elementos[i]);
        if (!t || t.x < 0 || t.y < 0 || t.x > innerWidth || t.y > innerHeight) continue;
        const dist = Math.hypot(t.x - ponto.x, t.y - ponto.y);
        if (!melhor || dist < melhor.dist) melhor = { abelha: i, alvo, de: t, dist };
      }
    }
    if (!melhor) return void (parado = setTimeout(tentarPousar, 1500)); // nenhum doce na tela: tenta depois
    const { abelha, alvo, de } = melhor;
    const d = desvios[abelha];
    pouso = { fase: "indo", abelha, alvo, de: { x: de.x + d.x, y: de.y + d.y }, inicio: agora };
    atual = { ...pouso.de, angulo: (de.angulo * 180) / Math.PI, escala: 1, opacidade: OPACIDADE_FUNDO };
    reacoes[abelha].style.visibility = "hidden";
    pousadora.style.width = pousadora.style.height = `${ABELHAS[abelha].tamanho}px`;
    pousadora.dataset.estado = "indo";
    desenharPousadora();
    pousadora.hidden = false;
    ligar();
  };

  const decolar = (agora: number) => {
    if (!pouso || pouso.fase === "voltando") return;
    pouso = { ...pouso, fase: "voltando", de: { x: atual.x, y: atual.y }, inicio: agora };
    pousadora.dataset.estado = "voltando";
  };

  const passo = (agora: number) => {
    quadro = 0;
    const dt = Math.min(0.05, (agora - (ultimo || agora)) / 1000);
    ultimo = agora;
    const suave = 1 - Math.exp(-dt * 7);

    // 1) leituras (posições no caminho), 2) escritas: sem forçar o navegador a recalcular no meio
    const trilhas = elementos.map((el, i) => (pouso?.abelha === i ? null : naTrilha(el)));
    let mexendo = false;
    trilhas.forEach((t, i) => {
      if (!t) return;
      const alvo = desvioDoMouse(t, mouse);
      const d = desvios[i];
      d.x += (alvo.x - d.x) * suave;
      d.y += (alvo.y - d.y) * suave;
      const parado = Math.hypot(d.x, d.y) < 0.3 && !alvo.x && !alvo.y;
      if (parado) d.x = d.y = 0;
      else mexendo = true;
      const v = paraDentroDaAbelha(d, t.angulo);
      reacoes[i].style.transform = parado ? "" : `translate(${v.x.toFixed(1)}px, ${v.y.toFixed(1)}px)`;
    });

    if (pouso) {
      if (pouso.fase === "indo") {
        const t = Math.min(1, (agora - pouso.inicio) / IDA_MS);
        const e = suaviza(t);
        const v = noVoo(pouso.de, pontoNoAlvo(pouso), e);
        atual = {
          x: v.x,
          y: v.y,
          angulo: t > 0.8 ? misturaAngulo(v.angulo, ANGULO_POUSADA, (t - 0.8) / 0.2) : v.angulo,
          escala: 1 + (crescer(pouso) - 1) * e,
          opacidade: OPACIDADE_FUNDO + (1 - OPACIDADE_FUNDO) * e,
        };
        if (t >= 1) {
          pouso.fase = "pousada";
          pousadora.dataset.estado = "pousada";
        }
      } else if (pouso.fase === "pousada") {
        const p = pontoNoAlvo(pouso); // grudada no doce, respirando de leve
        atual = { ...atual, x: p.x, y: p.y + Math.sin(agora / 600) * 1.2, angulo: ANGULO_POUSADA };
      } else {
        const t = Math.min(1, (agora - pouso.inicio) / VOLTA_MS);
        const e = suaviza(t);
        const trilha = naTrilha(elementos[pouso.abelha]);
        const destino = trilha ?? pouso.de;
        const v = noVoo(pouso.de, destino, e);
        const anguloTrilha = trilha ? (trilha.angulo * 180) / Math.PI : v.angulo;
        atual = {
          x: v.x,
          y: v.y,
          angulo: t > 0.75 ? misturaAngulo(v.angulo, anguloTrilha, (t - 0.75) / 0.25) : v.angulo,
          escala: crescer(pouso) - (crescer(pouso) - 1) * e,
          opacidade: 1 - (1 - OPACIDADE_FUNDO) * e,
        };
        if (t >= 1) {
          reacoes[pouso.abelha].style.visibility = "";
          desvios[pouso.abelha] = { x: 0, y: 0 };
          pousadora.hidden = true;
          delete pousadora.dataset.estado;
          pouso = null;
        }
      }
      if (pouso) desenharPousadora();
    }

    if (mouse || mexendo || pouso) quadro = requestAnimationFrame(passo);
    else ultimo = 0;
  };
  function ligar() {
    if (!quadro) quadro = requestAnimationFrame(passo);
  }
  // qualquer movimento (mouse ou rolagem) faz a pousada decolar e recomeça a espera para pousar
  const mexeu = () => {
    decolar(performance.now());
    clearTimeout(parado);
    parado = setTimeout(tentarPousar, ESPERA_POUSO);
    ligar();
  };

  const aoMover = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    mouse = { x: e.clientX, y: e.clientY };
    mexeu();
  };
  const aoRolar = () => {
    if (parado !== undefined) mexeu(); // só depois que a pessoa usou o mouse
  };
  const aoSair = () => {
    mouse = null; // saiu da janela: nada para desviar (a pousada continua lá)
    ligar();
  };
  window.addEventListener("pointermove", aoMover, { passive: true });
  window.addEventListener("scroll", aoRolar, { passive: true });
  document.documentElement.addEventListener("pointerleave", aoSair);
  return () => {
    cancelAnimationFrame(quadro);
    clearTimeout(parado);
    window.removeEventListener("pointermove", aoMover);
    window.removeEventListener("scroll", aoRolar);
    document.documentElement.removeEventListener("pointerleave", aoSair);
  };
}
