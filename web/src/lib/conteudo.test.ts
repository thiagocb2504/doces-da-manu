import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DOCES, FOTOS_FESTAS, HISTORIA, PASSOS, SLOGAN } from "./conteudo";

describe("conteúdo do site", () => {
  it("lista os doces na ordem da especificação", () => {
    expect(DOCES.map((d) => d.foto)).toEqual([
      "foto-13",
      "foto-09",
      "foto-14",
      "foto-16",
      "foto-20",
      "foto-18",
    ]);
  });

  it("o cartão 04 é o Morango do amor (é o que aparece na foto)", () => {
    expect(DOCES[3]).toMatchObject({ id: "morango-do-amor", nome: "Morango do amor" });
    expect(DOCES[3].alt).toMatch(/morango/i);
  });

  it("o cartão 05 mostra o bolo de tapioca na caixinha da Manu", () => {
    expect(DOCES[4].foto).toBe("foto-20");
    expect(DOCES[4].alt).toMatch(/bolo de tapioca/i);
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

  it("não usa a foto dos morangos no palito (a Manu não gosta)", () => {
    expect([...DOCES.map((d) => d.foto), ...FOTOS_FESTAS]).not.toContain("foto-12");
  });

  it("usa o slogan exato da marca", () => {
    expect(SLOGAN).toBe("Doces que aquecem o coração");
  });

  it("marca a história da Manu como provisória", () => {
    expect(HISTORIA.provisoria).toBe(true);
  });

  it("usa as fotos da barraca na seção de festas", () => {
    expect(FOTOS_FESTAS).toEqual(["foto-08", "foto-19", "foto-05", "foto-01", "foto-02", "foto-14", "foto-03"]);
  });
});
