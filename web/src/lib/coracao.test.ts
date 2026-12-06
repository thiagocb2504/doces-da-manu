import { describe, expect, it } from "vitest";
import { caminhoSvg, pontosDoCoracao } from "./coracao";

describe("pontosDoCoracao", () => {
  const caixa = { x: 100, y: 50, largura: 200, altura: 120 };
  const p = pontosDoCoracao(caixa, 120);

  it("contorna a caixa pedida (a palavra fica dentro do coração)", () => {
    const xs = p.map((q) => q.x);
    const ys = p.map((q) => q.y);
    expect(Math.min(...xs)).toBeCloseTo(100, 0);
    expect(Math.max(...xs)).toBeCloseTo(300, 0);
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(50 - 0.5);
    expect(Math.max(...ys)).toBeCloseTo(170, 0);
  });

  it("começa no meio de cima (a covinha) e termina passando um pouco dele, como desenho à mão", () => {
    expect(p[0].x).toBeCloseTo(200, 0);
    const ultimo = p[p.length - 1];
    expect(ultimo.x).toBeGreaterThan(200); // passou do começo
  });

  it("a ponta fica embaixo, no meio", () => {
    const maisBaixo = p.reduce((a, b) => (b.y > a.y ? b : a));
    expect(maisBaixo.x).toBeCloseTo(200, -1);
  });

  it("vira um path de SVG", () => {
    expect(caminhoSvg(p).startsWith(`M${p[0].x.toFixed(1)} ${p[0].y.toFixed(1)}`)).toBe(true);
  });
});
