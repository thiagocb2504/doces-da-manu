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


/** Quanto a foto em relevo vira para cada lado no balanço (rad): pouco, para o volume convencer. */
export const BALANCO = 0.16;

/** Balanço calmo de um lado para o outro: o "giro" de uma foto (não dá a volta inteira, não tem o outro lado). */
export function balanco(angulo: number, amplitude = BALANCO): number {
  return amplitude * Math.sin(angulo);
}
