// Física bem simples para os docinhos que caem no Final: círculos com gravidade, chão, paredes e
// colisão entre eles (sem biblioteca). Funções puras sobre a lista de corpos (mudam os corpos).

export type Corpo = { x: number; y: number; vx: number; vy: number; r: number; angulo: number };
export type Caixa = { largura: number; chao: number };

const GRAVIDADE = 1800; // px/s²
const QUIQUE = 0.28; // quanto da velocidade volta ao bater
const ATRITO_CHAO = 0.9; // por quadro, no chão
const AR = 0.998;
const ITERACOES = 4;

/** Avança `dt` segundos: cai, bate no chão e nas paredes, um empurra o outro e rola. */
export function passoFisica(corpos: Corpo[], dt: number, caixa: Caixa) {
  for (const c of corpos) {
    c.vy += GRAVIDADE * dt;
    c.vx *= AR;
    c.vy *= AR;
    c.x += c.vx * dt;
    c.y += c.vy * dt;
  }
  for (let k = 0; k < ITERACOES; k++) {
    for (let i = 0; i < corpos.length; i++) {
      const a = corpos[i];
      for (let j = i + 1; j < corpos.length; j++) {
        const b = corpos[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        const minimo = a.r + b.r;
        const d2 = dx * dx + dy * dy;
        if (d2 >= minimo * minimo) continue;
        let d = Math.sqrt(d2);
        if (d < 1e-6) [dx, dy, d] = [0.01, -1, 1]; // em cima do outro: separa para cima
        const nx = dx / d;
        const ny = dy / d;
        // separa metade para cada um
        const sobra = (minimo - d) / 2;
        a.x -= nx * sobra;
        a.y -= ny * sobra;
        b.x += nx * sobra;
        b.y += ny * sobra;
        // troca a velocidade na direção do choque (com perda)
        const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (rel < 0) {
          const impulso = (-(1 + QUIQUE) * rel) / 2;
          a.vx -= impulso * nx;
          a.vy -= impulso * ny;
          b.vx += impulso * nx;
          b.vy += impulso * ny;
        }
      }
    }
    for (const c of corpos) {
      if (c.y > caixa.chao - c.r) {
        c.y = caixa.chao - c.r;
        if (c.vy > 0) c.vy = -c.vy * QUIQUE;
        if (Math.abs(c.vy) < 30) c.vy = 0;
        c.vx *= ATRITO_CHAO;
      }
      if (c.x < c.r) {
        c.x = c.r;
        if (c.vx < 0) c.vx = -c.vx * QUIQUE;
      }
      if (c.x > caixa.largura - c.r) {
        c.x = caixa.largura - c.r;
        if (c.vx > 0) c.vx = -c.vx * QUIQUE;
      }
    }
  }
  for (const c of corpos) c.angulo += (c.vx / c.r) * dt; // rola como roda
}

/** Empurra para longe os corpos a menos de `raio` do ponto, mais forte quanto mais perto. */
export function empurrar(corpos: Corpo[], ponto: { x: number; y: number }, raio: number, forca: number) {
  for (const c of corpos) {
    const dx = c.x - ponto.x;
    const dy = c.y - ponto.y;
    const d = Math.hypot(dx, dy);
    if (d >= raio + c.r) continue;
    const k = 1 - d / (raio + c.r);
    const nx = d < 1e-6 ? 0 : dx / d;
    const ny = d < 1e-6 ? -1 : dy / d;
    c.vx += nx * forca * k;
    c.vy += Math.min(ny, -0.35) * forca * k; // sempre dá uma subidinha
  }
}

/** Quase parados (todos): dá para desligar o desenho até alguém mexer. */
export function parados(corpos: Corpo[]) {
  return corpos.every((c) => Math.abs(c.vx) < 4 && Math.abs(c.vy) < 4);
}
