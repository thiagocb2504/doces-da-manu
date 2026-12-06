// Contas do varal de bandeirinhas da seção Festas e do balanço (pêndulo) da maçã pendurada nele.

export type Ponto = { x: number; y: number };
export type Trecho = { de: Ponto; ctrl: Ponto; ate: Ponto };

const ALTURA_PREGO = 18; // px do topo da seção
const TRECHO_MAX = 420; // px: trechos maiores ganham um prego no meio

/**
 * Varal de ponta a ponta da seção, preso em pregos e caindo um pouco no meio de cada trecho (curvas
 * quadráticas). Um dos pregos fica em `xMaca`: é dali que a maçã fica pendurada.
 */
export function montarVaral(largura: number, xMaca: number) {
  const pregos: number[] = [];
  const dividir = (de: number, ate: number) => {
    const n = Math.max(1, Math.ceil((ate - de) / TRECHO_MAX));
    for (let i = 0; i < n; i++) pregos.push(de + ((ate - de) * i) / n);
  };
  dividir(-20, xMaca);
  dividir(xMaca, largura + 20);
  pregos.push(largura + 20);
  const trechos: Trecho[] = [];
  for (let i = 0; i < pregos.length - 1; i++) {
    const a = pregos[i];
    const b = pregos[i + 1];
    const barriga = Math.min(48, (b - a) * 0.13);
    trechos.push({
      de: { x: a, y: ALTURA_PREGO },
      ctrl: { x: (a + b) / 2, y: ALTURA_PREGO + barriga * 2 }, // a curva desce até a metade disso
      ate: { x: b, y: ALTURA_PREGO },
    });
  }
  const caminho =
    `M${trechos[0].de.x} ${trechos[0].de.y}` +
    trechos.map((t) => ` Q${t.ctrl.x} ${t.ctrl.y} ${t.ate.x} ${t.ate.y}`).join("");
  return { trechos, caminho, prego: { x: xMaca, y: ALTURA_PREGO } };
}

/** Bandeirinhas a cada `espaco` px pela corda, de pé (penduradas) e um pouco inclinadas com ela. */
export function bandeirinhas(varal: ReturnType<typeof montarVaral>, espaco = 56) {
  const saida: Array<{ x: number; y: number; angulo: number }> = [];
  for (const t of varal.trechos) {
    const n = Math.max(1, Math.round((t.ate.x - t.de.x) / espaco));
    for (let i = 0; i < n; i++) {
      const s = (i + 0.5) / n;
      const u = 1 - s;
      const x = u * u * t.de.x + 2 * u * s * t.ctrl.x + s * s * t.ate.x;
      const y = u * u * t.de.y + 2 * u * s * t.ctrl.y + s * s * t.ate.y;
      if (Math.abs(x - varal.prego.x) < 34) continue; // o espaço do barbante da maçã
      const dx = 2 * u * (t.ctrl.x - t.de.x) + 2 * s * (t.ate.x - t.ctrl.x);
      const dy = 2 * u * (t.ctrl.y - t.de.y) + 2 * s * (t.ate.y - t.ctrl.y);
      saida.push({ x, y, angulo: (Math.atan2(dy, dx) * 180) / Math.PI });
    }
  }
  return saida;
}

/** Pêndulo da maçã (graus). */
export type Pendulo = { angulo: number; velocidade: number };
export const PENDULO_MAX = 12;

/** A rolagem (px/s) dá um tranco: rolar para baixo joga a maçã para trás (a página sobe). */
export function empurrarPendulo(p: Pendulo, velocidadeRolagem: number): Pendulo {
  const tranco = Math.max(-60, Math.min(60, -velocidadeRolagem * 0.06));
  return { angulo: p.angulo, velocidade: p.velocidade + tranco };
}

/** Um passo do pêndulo: mola para o meio com atrito (vai parando aos poucos). */
export function passoPendulo(p: Pendulo, dt: number): Pendulo {
  const mola = 18; // 1/s²: período de ~1,5 s
  const atrito = 1.6;
  let velocidade = p.velocidade + (-mola * p.angulo - atrito * p.velocidade) * dt;
  let angulo = p.angulo + velocidade * dt;
  if (Math.abs(angulo) > PENDULO_MAX) {
    angulo = Math.sign(angulo) * PENDULO_MAX;
    velocidade *= -0.3;
  }
  if (Math.abs(angulo) < 1e-4 && Math.abs(velocidade) < 1e-3) return { angulo: 0, velocidade: 0 };
  return { angulo, velocidade };
}

/**
 * Quanto é noite em Festas (0..1) conforme a página passa pela seção (0 = entrando por baixo, 1 = saindo
 * por cima): escurece no começo, fica noite no meio e amanhece na saída.
 */
export function noiteDaFesta(progresso: number): number {
  const suave = (a: number, b: number, x: number) => {
    const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return k * k * (3 - 2 * k);
  };
  return suave(0.22, 0.45, progresso) * (1 - suave(0.74, 0.92, progresso));
}
