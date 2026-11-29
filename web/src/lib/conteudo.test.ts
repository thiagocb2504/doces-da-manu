import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DOCES, FOTOS_FESTAS, HISTORIA, PASSOS, SLOGAN } from "./conteudo";

describe("conteúdo do site", () => {
  it("lista os doces na ordem da especificação", () => {
    expect(DOCES.map((d) => d.foto)).toEqual([
      "foto-13",
      "foto-09",
      "foto-14",
      "foto-12",
      "foto-02",
      "foto-04",
    ]);
  });

  it("não mostra nenhum preço", () => {
    const fonte = readFileSync("src/lib/conteudo.ts", "utf8");
    expect(fonte).not.toMatch(/R\$\s*\d/);
  });

  it("explica que a encomenda pode ser entregue ou retirada", () => {
    expect(PASSOS).toHaveLength(3);
    expect(PASSOS[2].texto).toContain("entrega");
    expect(PASSOS[2].texto).toContain("retirada");
  });

  it("usa o slogan exato da marca", () => {
    expect(SLOGAN).toBe("Doces que aquecem o coração");
  });

  it("marca a história da Manu como provisória", () => {
    expect(HISTORIA.provisoria).toBe(true);
  });

  it("usa as fotos da barraca na seção de festas", () => {
    expect(FOTOS_FESTAS).toEqual(["foto-08", "foto-12", "foto-05", "foto-01", "foto-02", "foto-14", "foto-03"]);
  });
});
