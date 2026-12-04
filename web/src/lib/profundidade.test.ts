import { describe, expect, it } from "vitest";
import { PROFUNDIDADE, profundidadeNaRolagem } from "./profundidade";

describe("profundidadeNaRolagem", () => {
  it("no meio da tela a foto fica reta e no tamanho cheio", () => {
    const meio = profundidadeNaRolagem(0.5, 1);
    expect(meio.rotateY).toBeCloseTo(0);
    expect(meio.rotateX).toBeCloseTo(0);
    expect(meio.scale).toBeCloseTo(1);
  });

  it("perto do meio continua reta (tem um trecho parado, para ver a foto)", () => {
    expect(profundidadeNaRolagem(0.45, 1).rotateY).toBeCloseTo(0);
    expect(profundidadeNaRolagem(0.55, -1).rotateY).toBeCloseTo(0);
  });

  it("entrando por baixo, gira para o lado pedido e deita para trás", () => {
    const esquerda = profundidadeNaRolagem(0, 1);
    const direita = profundidadeNaRolagem(0, -1);
    expect(esquerda.rotateY).toBeCloseTo(PROFUNDIDADE.giro);
    expect(direita.rotateY).toBeCloseTo(-PROFUNDIDADE.giro);
    expect(esquerda.rotateX).toBeCloseTo(PROFUNDIDADE.tombo);
    expect(esquerda.scale).toBeCloseTo(PROFUNDIDADE.recuo);
  });

  it("saindo por cima, o giro é mais suave que na entrada", () => {
    const entrada = profundidadeNaRolagem(0, 1);
    const saida = profundidadeNaRolagem(1, 1);
    expect(Math.sign(saida.rotateY)).toBe(-1);
    expect(Math.abs(saida.rotateY)).toBeLessThan(Math.abs(entrada.rotateY));
  });

  it("valores fora de 0..1 não passam do limite", () => {
    expect(profundidadeNaRolagem(-3, 1)).toEqual(profundidadeNaRolagem(0, 1));
    expect(profundidadeNaRolagem(9, 1)).toEqual(profundidadeNaRolagem(1, 1));
  });

  it("o eixo 'mesa' só deita (a esteira vem subindo como uma mesa)", () => {
    const mesa = profundidadeNaRolagem(0, 1, "mesa");
    expect(mesa.rotateY).toBeCloseTo(0);
    expect(mesa.rotateX).toBeCloseTo(PROFUNDIDADE.mesa);
  });

  it("o eixo 'texto' só deita, mais de leve que a esteira", () => {
    const texto = profundidadeNaRolagem(0, 1, "texto");
    expect(texto.rotateY).toBeCloseTo(0);
    expect(texto.rotateX).toBeCloseTo(PROFUNDIDADE.texto);
    expect(PROFUNDIDADE.texto).toBeLessThan(PROFUNDIDADE.mesa);
  });
});
