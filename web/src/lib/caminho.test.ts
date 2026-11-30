import { describe, expect, it } from "vitest";
import { caminho } from "./caminho";
import { caminhoImagem } from "./imagens";

describe("caminho", () => {
  it("sem prefixo (local), devolve o caminho como está", () => {
    expect(caminho("/img/abelha-112.webp", "")).toBe("/img/abelha-112.webp");
  });

  it("no GitHub Pages, põe o nome do repositório na frente", () => {
    expect(caminho("/img/abelha-112.webp", "/doces-da-manu")).toBe("/doces-da-manu/img/abelha-112.webp");
  });

  it("as imagens usam o prefixo (vazio nos testes locais)", () => {
    expect(caminhoImagem("foto-13", 800, "webp")).toBe("/img/foto-13-800.webp");
  });
});
