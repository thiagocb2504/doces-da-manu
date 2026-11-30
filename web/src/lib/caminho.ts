/**
 * Prefixo do site quando ele não fica na raiz do domínio — no GitHub Pages o endereço é
 * usuario.github.io/<repositório>/. Definido no build por NEXT_PUBLIC_BASE_PATH (ex.: "/doces-da-manu");
 * vazio localmente e nos testes.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Caminho de um arquivo de /public com o prefixo do site: caminho("/img/x.webp") → "/doces-da-manu/img/x.webp". */
export function caminho(arquivo: string, base: string = BASE_PATH): string {
  return `${base}${arquivo}`;
}
