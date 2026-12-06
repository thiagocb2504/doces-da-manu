import { describe, expect, it } from "vitest";
import { QUADROS_CAIXA, arquivoDoQuadro, quadroDaCaixa } from "./caixaQueAbre";

describe("quadroDaCaixa", () => {
  it("fechada ao entrar, aberta depois do meio, e só abre (nunca volta) enquanto desce", () => {
    expect(quadroDaCaixa(0)).toBe(0);
    expect(quadroDaCaixa(0.1)).toBe(0);
    expect(quadroDaCaixa(0.7)).toBe(QUADROS_CAIXA - 1);
    expect(quadroDaCaixa(1)).toBe(QUADROS_CAIXA - 1);
    let antes = -1;
    for (let p = 0; p <= 1; p += 0.02) {
      const q = quadroDaCaixa(p);
      expect(q).toBeGreaterThanOrEqual(antes);
      antes = q;
    }
  });

  it("fora de 0..1 fica no limite", () => {
    expect(quadroDaCaixa(-3)).toBe(0);
    expect(quadroDaCaixa(9)).toBe(QUADROS_CAIXA - 1);
  });

  it("o arquivo de cada quadro tem dois dígitos", () => {
    expect(arquivoDoQuadro(0)).toBe("/img/caixa/caixa-00.webp");
    expect(arquivoDoQuadro(39)).toBe("/img/caixa/caixa-39.webp");
  });
});
