"use client";

import { useEffect, useRef } from "react";
import { caminho } from "@/lib/caminho";

type Ponto = [number, number]; // fração da largura e da altura da tela (fora de 0..1 = fora da tela)

type Abelha = {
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

function circulo(cx: number, cy: number, rx: number, ry: number): Ponto[] {
  return Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });
}

function oito(cx: number, cy: number, rx: number, ry: number): Ponto[] {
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
function quadros(abelha: Abelha, w: number, h: number): Keyframe[] {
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

/**
 * Abelhas da logo voando atrás do conteúdo, cada uma no seu caminho (diagonal, subindo,
 * em círculo, em oito, em zigue-zague). Só `transform`, animado pelo navegador
 * (Web Animations); os caminhos são refeitos quando a tela muda de tamanho.
 * Somem para quem pede menos movimento (CSS e aqui).
 */
export function AbelhasVoando() {
  const camada = useRef<HTMLDivElement>(null);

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
    return () => {
      clearTimeout(espera);
      window.removeEventListener("resize", aoRedimensionar);
      animacoes.forEach((a) => a.cancel());
    };
  }, []);

  return (
    <div ref={camada} data-abelhas aria-hidden="true" className="abelhas">
      {ABELHAS.map((a, i) => (
        <div
          key={i}
          className={`abelha-voo ${a.soComputador ? "max-sm:hidden" : ""}`}
          style={{ width: a.tamanho, height: a.tamanho }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- export estático; arquivo de 5 KB já usado na abertura */}
          <img src={caminho("/img/abelha-112.webp")} alt="" width={112} height={78} />
        </div>
      ))}
    </div>
  );
}
