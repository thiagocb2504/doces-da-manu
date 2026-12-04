// Contas das peças 3D dos doces (funções puras; quem desenha é o palco em src/lib/3d/).

/** Um modelo 3D para cada doce do cardápio, na mesma ordem dos cartões de "Nossos doces". */
export const DOCES_3D = ["brigadeiro", "beijinho", "amendoim", "morango-do-amor", "pote", "caixas"] as const;
export type Doce3D = (typeof DOCES_3D)[number];

/**
 * Qual cartão da pilha está no topo: o último que já chegou no lugar dele (presos a `posicao` da altura
 * da tela, cada um `passo` px abaixo do anterior), com uma `folga` para trocar um pouco antes de encostar.
 */
export function cartaoDaVez(topos: number[], alturaTela: number, posicao = 0.12, passo = 22, folga = 60): number {
  let atual = 0;
  topos.forEach((topo, i) => {
    if (topo <= alturaTela * posicao + i * passo + folga) atual = i;
  });
  return atual;
}

/** Abertura máxima da tampa da caixa (rad, ~110°). */
export const ABERTURA_TAMPA = 1.9;

/** Ângulo da tampa conforme a página rola pela seção (0 = entrando, 1 = saindo): abre e fica aberta. */
export function anguloTampa(progresso: number): number {
  const k = Math.min(1, Math.max(0, (progresso - 0.15) / 0.55));
  return ABERTURA_TAMPA * k * k * (3 - 2 * k);
}

/**
 * Geometria de torno: gira um perfil [raio, y] (de baixo para cima) em volta do eixo Y.
 * Normais calculadas pela inclinação do perfil, apontando para fora. `forma` multiplica o raio conforme o
 * ângulo (ex.: quadradoRedondo, para caixinhas quadradas de cantos redondos).
 */
export function torno(perfil: Array<[number, number]>, segmentos: number, forma: (angulo: number) => number = () => 1) {
  const n = perfil.length;
  const porAnel = segmentos + 1;
  const posicoes = new Float32Array(n * porAnel * 3);
  const normais = new Float32Array(n * porAnel * 3);
  for (let i = 0; i < n; i++) {
    const [r, y] = perfil[i];
    const [ra, ya] = perfil[Math.max(0, i - 1)];
    const [rb, yb] = perfil[Math.min(n - 1, i + 1)];
    let nr = yb - ya;
    let ny = -(rb - ra);
    const l = Math.hypot(nr, ny) || 1;
    nr /= l;
    ny /= l;
    for (let j = 0; j <= segmentos; j++) {
      const a = (j / segmentos) * Math.PI * 2;
      const o = (i * porAnel + j) * 3;
      const f = forma(a);
      posicoes.set([r * f * Math.cos(a), y, r * f * Math.sin(a)], o);
      normais.set([nr * Math.cos(a), ny, nr * Math.sin(a)], o);
    }
  }
  const indices = new Uint16Array((n - 1) * segmentos * 6);
  let k = 0;
  for (let i = 0; i < n - 1; i++)
    for (let j = 0; j < segmentos; j++) {
      const a = i * porAnel + j;
      const b = a + porAnel;
      indices.set([a, b, a + 1, b, b + 1, a + 1], k);
      k += 6;
    }
  return { posicoes, normais, indices };
}

/** Perfil da maçã (de baixo para cima): mais larga um pouco acima do meio, afundada no cabo e no fundo. */
export function perfilMaca(pontos = 32): Array<[number, number]> {
  const perfil: Array<[number, number]> = [];
  for (let i = 0; i <= pontos; i++) {
    const t = i / pontos;
    const a = t * Math.PI;
    const s = Math.sin(a);
    let r = s * (1 + 0.12 * -Math.cos(a));
    let y = -Math.cos(a);
    const perto = 1 - Math.min(1, s / 0.4); // perto do eixo
    if (t > 0.5) y -= 0.24 * perto * perto * (3 - 2 * perto);
    else y += 0.12 * perto * perto * (3 - 2 * perto);
    r = Math.max(0, r);
    perfil.push([r, y]);
  }
  return perfil;
}

/** Quadrado de cantos redondos (superelipse): fator do raio no ângulo `a`. `n` maior = cantos mais vivos. */
export function quadradoRedondo(a: number, n = 6): number {
  return Math.pow(Math.pow(Math.abs(Math.cos(a)), n) + Math.pow(Math.abs(Math.sin(a)), n), -1 / n);
}

/** Raio de fora do perfil na altura `y` (onde o perfil passa por essa altura mais de uma vez, o maior). */
export function raioNoPerfil(perfil: Array<[number, number]>, y: number): number {
  let maior = -1;
  for (let i = 0; i < perfil.length - 1; i++) {
    const [r0, y0] = perfil[i];
    const [r1, y1] = perfil[i + 1];
    if ((y - y0) * (y - y1) > 0 || y0 === y1) continue;
    maior = Math.max(maior, r0 + ((r1 - r0) * (y - y0)) / (y1 - y0));
  }
  if (maior >= 0) return maior;
  const ys = perfil.map(([, py]) => py);
  return y < Math.min(...ys) ? perfil[ys.indexOf(Math.min(...ys))][0] : perfil[ys.indexOf(Math.max(...ys))][0];
}

/** Normal para fora da superfície torneada na altura y e ângulo a. */
function normalDoTorno(perfil: Array<[number, number]>, y: number, a: number) {
  const e = 0.01;
  const drdy = (raioNoPerfil(perfil, y + e) - raioNoPerfil(perfil, y - e)) / (2 * e);
  const l = Math.hypot(1, drdy);
  return [Math.cos(a) / l, -drdy / l, Math.sin(a) / l];
}

/** Quatérnio que leva o eixo Y até a direção t (unitária). */
function quaternioDeY(t: number[]) {
  let q = t[1] < -0.999999 ? [1, 0, 0, 0] : [t[2], 0, -t[0], 1 + t[1]];
  const l = Math.hypot(q[0], q[1], q[2], q[3]);
  q = q.map((v) => v / l);
  return q;
}

/**
 * Pontos sobre uma superfície torneada (granulado na maçã): `posicoes`, `rotacoes` que deitam o pedacinho
 * numa direção qualquer da superfície, e `tons` (0..1) para a cor.
 */
export function pontosNaSuperficie(perfil: Array<[number, number]>, qtd: number, semente: number, yMin: number, yMax: number) {
  let a = semente >>> 0;
  const sorteio = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const posicoes = new Float32Array(qtd * 3);
  const rotacoes = new Float32Array(qtd * 4);
  const tons = new Float32Array(qtd);
  for (let i = 0; i < qtd; i++) {
    const y = yMin + (yMax - yMin) * sorteio();
    const ang = sorteio() * Math.PI * 2;
    const r = raioNoPerfil(perfil, y);
    posicoes.set([r * Math.cos(ang), y, r * Math.sin(ang)], i * 3);
    const n = normalDoTorno(perfil, y, ang);
    const b = Math.abs(n[1]) < 0.99 ? [0, 1, 0] : [1, 0, 0];
    let t1 = [b[1] * n[2] - b[2] * n[1], b[2] * n[0] - b[0] * n[2], b[0] * n[1] - b[1] * n[0]];
    const l1 = Math.hypot(t1[0], t1[1], t1[2]);
    t1 = t1.map((v) => v / l1);
    const t2 = [n[1] * t1[2] - n[2] * t1[1], n[2] * t1[0] - n[0] * t1[2], n[0] * t1[1] - n[1] * t1[0]];
    const phi = sorteio() * Math.PI * 2;
    rotacoes.set(quaternioDeY([0, 1, 2].map((k) => Math.cos(phi) * t1[k] + Math.sin(phi) * t2[k])), i * 4);
    tons[i] = sorteio();
  }
  return { posicoes, rotacoes, tons };
}

type OpcoesEscorrido = { yInicio: number; comprimento: [number, number]; raio: number };

/**
 * Calda escorrendo pela lateral de uma superfície torneada: cada escorrido é um tubo colado na superfície
 * (meio enterrado), que desce da altura `yInicio`, engorda numa gota na ponta e fecha arredondado.
 */
export function gerarEscorridos(perfil: Array<[number, number]>, qtd: number, semente: number, o: OpcoesEscorrido) {
  const pts = pontosNaSuperficie(perfil, qtd * 2, semente, 0, 1).tons; // só para sortear números
  const ANEIS = 28;
  const LADOS = 12;
  const posicoes: number[] = [];
  const normais: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i < qtd; i++) {
    const ang = ((i + (pts[i * 2] - 0.5) * 0.6) / qtd) * Math.PI * 2;
    const L = o.comprimento[0] + (o.comprimento[1] - o.comprimento[0]) * pts[i * 2 + 1];
    const u = [Math.cos(ang), 0, Math.sin(ang)]; // para fora
    const v = [-Math.sin(ang), 0, Math.cos(ang)]; // de lado
    const base = posicoes.length / 3;
    for (let k = 0; k <= ANEIS; k++) {
      const t = k / ANEIS;
      const y = o.yInicio - t * L;
      // engorda na ponta (gota) e fecha arredondado no fim
      const gota = 0.8 + 0.6 * Math.min(1, Math.max(0, (t - 0.72) / 0.2));
      const fecha = t > 0.92 ? Math.sqrt(Math.max(0, 1 - ((t - 0.92) / 0.08) ** 2)) : 1;
      const rr = o.raio * gota * fecha;
      const centro = raioNoPerfil(perfil, y) + rr * 0.35;
      for (let j = 0; j <= LADOS; j++) {
        const f = (j / LADOS) * Math.PI * 2;
        const n = [Math.cos(f) * u[0] + Math.sin(f) * v[0], 0, Math.cos(f) * u[2] + Math.sin(f) * v[2]];
        posicoes.push(u[0] * centro + n[0] * rr, y, u[2] * centro + n[2] * rr);
        normais.push(n[0], 0, n[2]);
      }
    }
    for (let k = 0; k < ANEIS; k++)
      for (let j = 0; j < LADOS; j++) {
        const a = base + k * (LADOS + 1) + j;
        const b = a + LADOS + 1;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
  }
  return { posicoes: new Float32Array(posicoes), normais: new Float32Array(normais), indices: new Uint32Array(indices) };
}
