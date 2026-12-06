// Contas do coração que a abelha da abertura desenha em volta de "coração" (funções puras).

export type Ponto = { x: number; y: number };

/**
 * Pontos de um coração que preenche a caixa dada, começando na covinha de cima e indo no sentido do
 * relógio; termina passando um pouquinho do começo (como quem fecha o desenho à mão).
 */
export function pontosDoCoracao(caixa: { x: number; y: number; largura: number; altura: number }, n = 120): Ponto[] {
  // coração clássico: x = 16 sen³t, y = -(13 cos t - 5 cos 2t - 2 cos 3t - cos 4t)
  const cru: Ponto[] = [];
  const voltas = 1.06;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI * 2 * voltas;
    cru.push({
      x: 16 * Math.sin(t) ** 3,
      y: -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)),
    });
  }
  // a caixa do coração inteiro (uma volta completa) define a escala
  const volta = cru.slice(0, Math.round(n / voltas) + 1);
  const minX = Math.min(...volta.map((p) => p.x));
  const maxX = Math.max(...volta.map((p) => p.x));
  const minY = Math.min(...volta.map((p) => p.y));
  const maxY = Math.max(...volta.map((p) => p.y));
  return cru.map((p) => ({
    x: caixa.x + ((p.x - minX) / (maxX - minX)) * caixa.largura,
    y: caixa.y + ((p.y - minY) / (maxY - minY)) * caixa.altura,
  }));
}

export function caminhoSvg(pontos: Ponto[]): string {
  return pontos.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
}
