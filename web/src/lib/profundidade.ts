// Profundidade 3D ligada à rolagem: a foto entra girada e deitada, fica reta no meio da tela
// e sai girando um pouco para o outro lado. Valores em graus (giro e tombo) e escala (recuo).
export const PROFUNDIDADE = {
  giro: 14, // rotateY máximo na entrada
  tombo: 7, // rotateX máximo na entrada (topo para trás)
  recuo: 0.9, // escala na entrada
  mesa: 22, // rotateX da esteira e dos títulos entrando (deitados como uma mesa)
  texto: 14, // rotateX dos parágrafos entrando (mais de leve, para continuar legível)
  saida: 0.45, // a saída é mais suave que a entrada
  parado: 0.15, // trecho no meio da tela em que tudo fica reto
  perspectiva: 1100, // px
} as const;

export type Eixo = "lado" | "mesa" | "texto";

/**
 * `progresso`: 0 quando o elemento começa a entrar por baixo, 0,5 no meio da tela, 1 quando sai por cima.
 * `lado`: 1 gira com a borda esquerda para frente, -1 o contrário (espelha a foto do outro lado da grade).
 */
export function profundidadeNaRolagem(progresso: number, lado: 1 | -1, eixo: Eixo = "lado") {
  const d = Math.min(1, Math.max(-1, (progresso - 0.5) / 0.5));
  const k = Math.max(0, (Math.abs(d) - PROFUNDIDADE.parado) / (1 - PROFUNDIDADE.parado));
  const suave = k * k * (3 - 2 * k);
  const forca = d < 0 ? suave : -suave * PROFUNDIDADE.saida;
  const quanto = Math.abs(forca);

  return {
    rotateY: eixo === "lado" ? lado * PROFUNDIDADE.giro * forca : 0,
    rotateX: (eixo === "lado" ? PROFUNDIDADE.tombo : PROFUNDIDADE[eixo]) * forca,
    scale: 1 - (1 - PROFUNDIDADE.recuo) * quanto,
  };
}
