// Caixinha da Manu que abre com a rolagem: quadros (fotos) do vídeo dela, de fechada a aberta.

/** Quantos quadros há em public/img/caixa (caixa-00 = fechada … caixa-39 = aberta). */
export const QUADROS_CAIXA = 40;

export const arquivoDoQuadro = (i: number) => `/img/caixa/caixa-${String(i).padStart(2, "0")}.webp`;

/**
 * Qual quadro mostrar conforme a página rola pela caixinha (0 = entrando por baixo, 1 = saindo por cima):
 * fechada no começo, abre aos poucos no meio do caminho e fica aberta. Volta a fechar ao rolar para cima.
 */
export function quadroDaCaixa(progresso: number, total = QUADROS_CAIXA): number {
  const k = Math.min(1, Math.max(0, (progresso - 0.15) / 0.5));
  return Math.round(k * k * (3 - 2 * k) * (total - 1));
}
