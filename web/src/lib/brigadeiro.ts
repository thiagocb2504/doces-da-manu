import { aleatorio } from "./calda";

// Geometria do brigadeiro 3D (Nossos doces): bola de raio 1 no centro, granulado deitado na
// superfície e forminha de papel pregueada. Funções puras: quem desenha são as cenas em 3d/.
export const BRIGADEIRO = {
  raio: 1,
  /** a parte de baixo da bola fica achatada dentro da forminha: sem granulado ali */
  alturaMinimaGranulado: -0.3,
  forminha: { fundo: -0.74, boca: -0.3, raioFundo: 0.7, raioBoca: 1.1, prega: 0.035 },
} as const;

/**
 * Granulado: `posicoes` (x,y,z) na superfície da bola, `rotacoes` (quatérnio x,y,z,w) que deitam o
 * eixo do granulado (o Y do cilindro) numa direção tangente qualquer, e `tons` (0..1) para variar a cor.
 */
export function gerarGranulado(quantidade: number, semente = 1) {
  const sorteio = aleatorio(semente);
  const posicoes = new Float32Array(quantidade * 3);
  const rotacoes = new Float32Array(quantidade * 4);
  const tons = new Float32Array(quantidade);
  const yMin = BRIGADEIRO.alturaMinimaGranulado;

  for (let i = 0; i < quantidade; i++) {
    // y uniforme numa calota = área uniforme (Arquimedes); um pouco acima do limite para não encostar nele
    const y = yMin + 0.001 + (1 - yMin - 0.001) * sorteio();
    const ang = sorteio() * Math.PI * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const n = [r * Math.cos(ang), y, r * Math.sin(ang)];
    posicoes.set([n[0] * BRIGADEIRO.raio, n[1] * BRIGADEIRO.raio, n[2] * BRIGADEIRO.raio], i * 3);

    // base tangente (t1, t2) e uma direção qualquer nela
    const a = Math.abs(n[1]) < 0.99 ? [0, 1, 0] : [1, 0, 0];
    let t1 = [a[1] * n[2] - a[2] * n[1], a[2] * n[0] - a[0] * n[2], a[0] * n[1] - a[1] * n[0]];
    const l1 = Math.hypot(t1[0], t1[1], t1[2]);
    t1 = t1.map((v) => v / l1);
    const t2 = [n[1] * t1[2] - n[2] * t1[1], n[2] * t1[0] - n[0] * t1[2], n[0] * t1[1] - n[1] * t1[0]];
    const phi = sorteio() * Math.PI * 2;
    const t = [0, 1, 2].map((k) => Math.cos(phi) * t1[k] + Math.sin(phi) * t2[k]);

    // quatérnio que leva (0,1,0) até t
    let q = t[1] < -0.999999 ? [1, 0, 0, 0] : [t[2], 0, -t[0], 1 + t[1]];
    const lq = Math.hypot(q[0], q[1], q[2], q[3]);
    q = q.map((v) => v / lq);
    rotacoes.set(q, i * 4);
    tons[i] = sorteio();
  }
  return { posicoes, rotacoes, tons };
}

type OpcoesForminha = { segmentos: number; aneis: number; pregas: number };

/** Forminha: parede pregueada que abre para cima (sem tampa) e o fundo. Desenhar dos dois lados. */
export function gerarForminha({ segmentos, aneis, pregas }: OpcoesForminha) {
  const { fundo, boca, raioFundo, raioBoca, prega } = BRIGADEIRO.forminha;
  const ponto = (theta: number, t: number) => {
    const base = raioFundo + (raioBoca - raioFundo) * Math.pow(t, 1.25);
    const r = base * (1 + prega * (0.4 + 0.6 * t) * Math.cos(pregas * theta));
    return [r * Math.cos(theta), fundo + (boca - fundo) * t, r * Math.sin(theta)];
  };

  const posicoes: number[] = [];
  const normais: number[] = [];
  const indices: number[] = [];
  const eps = 1e-4;

  for (let j = 0; j <= aneis; j++) {
    const t = j / aneis;
    for (let i = 0; i <= segmentos; i++) {
      const theta = (i / segmentos) * Math.PI * 2;
      const p = ponto(theta, t);
      const a = ponto(theta + eps, t);
      const b = ponto(theta, Math.min(1, t + eps));
      const c = ponto(theta, Math.max(0, t - eps));
      const dTheta = [a[0] - p[0], a[1] - p[1], a[2] - p[2]];
      const dT = [b[0] - c[0], b[1] - c[1], b[2] - c[2]];
      let n = [
        dT[1] * dTheta[2] - dT[2] * dTheta[1],
        dT[2] * dTheta[0] - dT[0] * dTheta[2],
        dT[0] * dTheta[1] - dT[1] * dTheta[0],
      ];
      if (n[0] * p[0] + n[2] * p[2] < 0) n = n.map((v) => -v); // para fora
      const l = Math.hypot(n[0], n[1], n[2]);
      posicoes.push(...p);
      normais.push(n[0] / l, n[1] / l, n[2] / l);
    }
  }
  const porAnel = segmentos + 1;
  for (let j = 0; j < aneis; j++) {
    for (let i = 0; i < segmentos; i++) {
      const a = j * porAnel + i;
      const b = a + porAnel;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }

  // fundo: um leque a partir do centro
  const centro = posicoes.length / 3;
  posicoes.push(0, fundo, 0);
  normais.push(0, -1, 0);
  for (let i = 0; i <= segmentos; i++) {
    const p = ponto((i / segmentos) * Math.PI * 2, 0);
    posicoes.push(...p);
    normais.push(0, -1, 0);
  }
  for (let i = 0; i < segmentos; i++) indices.push(centro, centro + 1 + i + 1, centro + 1 + i);

  return {
    posicoes: new Float32Array(posicoes),
    normais: new Float32Array(normais),
    indices: new Uint16Array(indices),
  };
}
