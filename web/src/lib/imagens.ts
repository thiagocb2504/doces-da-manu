import { caminho } from "./caminho";

export const LARGURAS = [400, 800, 1200] as const;

export type FormatoImagem = "avif" | "webp";

export function caminhoImagem(nome: string, largura: number, formato: FormatoImagem): string {
  return caminho(`/img/${nome}-${largura}.${formato}`);
}

// Proporção altura/largura das fotos originais (a maioria 3:4; foto-05 quadrada; 09, 10, 14 e 15 em 9:16).
const PROPORCAO: Record<string, number> = {
  "foto-05": 1,
  "foto-09": 16 / 9,
  "foto-10": 16 / 9,
  "foto-14": 16 / 9,
  "foto-15": 16 / 9,
  "foto-16": 1600 / 1229,
  "foto-17": 1066 / 1600,
  "foto-20": 1066 / 1600,
  "foto-18": 1066 / 1600,
  "foto-19": 1066 / 1600,
};

/** Largura e altura da versão de 800 px, para o navegador reservar o espaço antes de a foto chegar. */
export function dimensoes(nome: string): { width: number; height: number } {
  const proporcao = PROPORCAO[nome] ?? 4 / 3;
  return { width: 800, height: Math.round(800 * proporcao) };
}

export function srcSet(nome: string, formato: FormatoImagem): string {
  return LARGURAS.map((l) => `${caminhoImagem(nome, l, formato)} ${l}w`).join(", ");
}
