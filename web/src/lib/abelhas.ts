// Contas das abelhas que reagem ao mouse (funções puras; quem mexe nelas é o AbelhasVoando).

export type Vetor = { x: number; y: number };

/** Até quantos px do mouse a abelha percebe e desvia. */
export const RAIO_DESVIO = 140;
/** Mouse parado por este tempo (ms): uma abelha vem pousar num doce. */
export const ESPERA_POUSO = 2800;

/**
 * Quanto a abelha (centro na tela) foge do mouse: para o lado oposto, mais forte quanto mais perto,
 * até o raio inteiro. Longe do raio (ou sem mouse) não desvia.
 */
export function desvioDoMouse(abelha: Vetor, mouse: Vetor | null, raio = RAIO_DESVIO): Vetor {
  if (!mouse) return { x: 0, y: 0 };
  let dx = abelha.x - mouse.x;
  let dy = abelha.y - mouse.y;
  const dist = Math.hypot(dx, dy);
  if (dist >= raio) return { x: 0, y: 0 };
  if (dist < 1e-6) [dx, dy] = [0, -1]; // em cima dela: sobe
  const d = dist < 1e-6 ? 1 : dist;
  const k = 1 - dist / raio;
  const forca = raio * k * (2 - k) * 0.9; // sai rápido do começo e desacelera
  return { x: (dx / d) * forca, y: (dy / d) * forca };
}

/**
 * A abelha já está girada pelo caminho (ângulo em rad): um deslocamento na tela vira, dentro dela, o
 * mesmo vetor girado ao contrário.
 */
export function paraDentroDaAbelha(v: Vetor, angulo: number): Vetor {
  if (angulo === 0) return { x: v.x, y: v.y };
  const c = Math.cos(-angulo);
  const s = Math.sin(-angulo);
  return { x: v.x * c - v.y * s, y: v.x * s + v.y * c };
}

/** Ângulo (graus) da abelha da logo, que olha para cima, indo na direção v: 0 = subindo, 90 = direita. */
export function frenteDe(v: Vetor): number {
  return (Math.atan2(v.x, -v.y) * 180) / Math.PI;
}

/**
 * Voo de um ponto a outro em arco (curva que sobe no meio, como abelha de verdade), t de 0 a 1;
 * devolve onde ela está e para onde olha.
 */
export function noVoo(de: Vetor, para: Vetor, t: number): Vetor & { angulo: number } {
  const dist = Math.hypot(para.x - de.x, para.y - de.y);
  const ctrl = { x: (de.x + para.x) / 2, y: Math.min(de.y, para.y) - Math.max(40, dist * 0.35) };
  const u = 1 - t;
  const x = u * u * de.x + 2 * u * t * ctrl.x + t * t * para.x;
  const y = u * u * de.y + 2 * u * t * ctrl.y + t * t * para.y;
  const tx = 2 * u * (ctrl.x - de.x) + 2 * t * (para.x - ctrl.x);
  const ty = 2 * u * (ctrl.y - de.y) + 2 * t * (para.y - ctrl.y);
  return { x, y, angulo: frenteDe({ x: tx, y: ty }) };
}

/** Onde pousar num elemento: `data-pouso="fx fy"` (frações da caixa); sem isso, no meio, a 30% do topo. */
export function pontoDePouso(caixa: { left: number; top: number; width: number; height: number }, fracoes: string) {
  const [fx, fy] = fracoes.trim() ? fracoes.trim().split(/\s+/).map(Number) : [0.5, 0.3];
  return { x: caixa.left + caixa.width * fx, y: caixa.top + caixa.height * fy };
}
