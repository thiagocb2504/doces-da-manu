import { describe, expect, it } from "vitest";
import { type Corpo, empurrar, passoFisica } from "./fisica";

const caixa = { largura: 400, chao: 300 };
const corpo = (x: number, y: number, r = 20): Corpo => ({ x, y, vx: 0, vy: 0, r, angulo: 0 });

const simular = (corpos: Corpo[], segundos: number) => {
  for (let t = 0; t < segundos * 60; t++) passoFisica(corpos, 1 / 60, caixa);
};

describe("passoFisica", () => {
  it("o docinho cai e para em cima do chão", () => {
    const c = [corpo(200, 0)];
    simular(c, 3);
    expect(c[0].y).toBeCloseTo(caixa.chao - 20, 0);
    expect(Math.abs(c[0].vy)).toBeLessThan(1);
  });

  it("não sai pelos lados", () => {
    const c = [{ ...corpo(10, 100), vx: -500 }, { ...corpo(390, 100), vx: 500 }];
    simular(c, 2);
    expect(c[0].x).toBeGreaterThanOrEqual(20 - 0.5);
    expect(c[1].x).toBeLessThanOrEqual(380 + 0.5);
  });

  it("um em cima do outro: empilham sem se atravessar", () => {
    const c = [corpo(200, 200), corpo(201, 100), corpo(199, 0)];
    simular(c, 5);
    for (let i = 0; i < c.length; i++)
      for (let j = i + 1; j < c.length; j++)
        expect(Math.hypot(c[i].x - c[j].x, c[i].y - c[j].y)).toBeGreaterThan(40 * 0.9);
    c.forEach((k) => expect(k.y).toBeLessThanOrEqual(caixa.chao - 20 + 0.5));
  });

  it("rola: andando para o lado, gira na mesma direção", () => {
    const c = [{ ...corpo(100, caixa.chao - 20), vx: 200 }];
    passoFisica(c, 1 / 60, caixa);
    passoFisica(c, 1 / 60, caixa);
    expect(c[0].angulo).toBeGreaterThan(0);
  });
});

describe("empurrar", () => {
  it("joga para longe quem está perto do ponto, e não mexe em quem está longe", () => {
    const c = [corpo(110, 100), corpo(300, 100)];
    empurrar(c, { x: 100, y: 100 }, 60, 400);
    expect(c[0].vx).toBeGreaterThan(0);
    expect(c[0].vy).toBeLessThan(0); // sempre dá uma subidinha
    expect(c[1].vx).toBe(0);
    expect(c[1].vy).toBe(0);
  });
});
