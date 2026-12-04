// Contas dos títulos de chocolate (funções puras; a cena em cenaCalda.ts só desenha).
// Medidas em frações do tamanho da fonte (em), para crescer junto com o título.
export const CALDA = {
  folgaBaixo: 0.12, // área abaixo do título para a sombra macia
} as const;

/** Gerador pseudoaleatório com semente (mulberry32): o mesmo desenho em todo carregamento. */
export function aleatorio(semente: number) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Mapa da letra, um pixel RGBA por pixel (na resolução do aparelho):
 * - R = 255 dentro da letra;
 * - G = distância até o topo da letra naquela coluna, na linha do título (para encher de cima para baixo);
 *   255 acima da letra ou numa coluna vazia;
 * - B = número da linha do título (`faixas`, [início, fim) em px);
 * - A = distância abaixo da base do último traço da linha naquela coluna (onde o pingo pendura); 0 dentro
 *   da letra, 255 acima dela ou nos vãos entre traços.
 * Distâncias limitadas a 255.
 */
export function mapaDaLetra(
  alfa: Uint8ClampedArray,
  largura: number,
  altura: number,
  faixas: Array<[number, number]> = [[0, altura]],
): Uint8Array {
  const mapa = new Uint8Array(largura * altura * 4);
  const teto = (valor: number) => Math.min(255, Math.round(valor));
  faixas.forEach(([inicio, fim], faixa) => {
    const y0 = Math.max(0, inicio);
    const y1 = Math.min(altura, fim);
    for (let x = 0; x < largura; x++) {
      let ultimo = -1; // última linha de letra nesta coluna, nesta faixa
      for (let y = y1 - 1; y >= y0; y--)
        if (alfa[y * largura + x] >= 128) {
          ultimo = y;
          break;
        }
      let topo = -1;
      for (let y = y0; y < y1; y++) {
        const dentro = alfa[y * largura + x] >= 128;
        if (dentro && topo < 0) topo = y;
        const o = (y * largura + x) * 4;
        mapa[o] = dentro ? 255 : 0;
        mapa[o + 1] = topo < 0 ? 255 : teto(y - topo);
        mapa[o + 2] = faixa;
        mapa[o + 3] = dentro ? 0 : ultimo >= 0 && y > ultimo ? teto(y - ultimo) : 255;
      }
    }
  });
  return mapa;
}

/**
 * Letra desfocada (desfoque de caixa em 3 passes, quase gaussiano): vira o relevo da calda,
 * meio-alto na borda da letra e cheio no miolo. Fora da imagem conta como vazio.
 */
export function suavizarAlfa(alfa: Uint8ClampedArray, largura: number, altura: number, raio: number): Uint8Array {
  if (raio <= 0) return Uint8Array.from(alfa);
  let a = Float32Array.from(alfa);
  let b = new Float32Array(a.length);
  const janela = 2 * raio + 1;
  const passe = (de: Float32Array, para: Float32Array, horizontal: boolean) => {
    const linhas = horizontal ? altura : largura;
    const n = horizontal ? largura : altura;
    const indice = (linha: number, k: number) => (horizontal ? linha * largura + k : k * largura + linha);
    for (let linha = 0; linha < linhas; linha++) {
      let soma = 0;
      for (let k = -raio; k <= raio; k++) if (k >= 0 && k < n) soma += de[indice(linha, k)];
      for (let k = 0; k < n; k++) {
        para[indice(linha, k)] = soma / janela;
        const sai = k - raio;
        const entra = k + raio + 1;
        if (sai >= 0) soma -= de[indice(linha, sai)];
        if (entra < n) soma += de[indice(linha, entra)];
      }
    }
  };
  for (let i = 0; i < 3; i++) {
    passe(a, b, true);
    passe(b, a, false);
  }
  const saida = new Uint8Array(a.length);
  for (let i = 0; i < a.length; i++) saida[i] = Math.min(255, Math.round(a[i]));
  return saida;
}
