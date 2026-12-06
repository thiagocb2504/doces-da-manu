import { describe, expect, it } from "vitest";
import { PENDULO_MAX, bandeirinhas, empurrarPendulo, montarVaral, noiteDaFesta, passoPendulo } from "./varal";

describe("montarVaral", () => {
  const varal = montarVaral(1400, 800);

  it("cobre a largura toda e tem um prego exatamente onde a maçã fica pendurada", () => {
    expect(varal.trechos[0].de.x).toBeLessThan(0);
    expect(varal.trechos[varal.trechos.length - 1].ate.x).toBeGreaterThan(1400);
    expect(varal.trechos.some((t) => t.ate.x === 800)).toBe(true);
    expect(varal.prego).toEqual({ x: 800, y: varal.trechos[0].de.y });
  });

  it("os trechos emendam e cada um cai no meio (barriga do varal)", () => {
    varal.trechos.forEach((t, i) => {
      if (i > 0) expect(t.de).toEqual(varal.trechos[i - 1].ate);
      expect(t.ctrl.y).toBeGreaterThan(t.de.y);
    });
  });

  it("o path do SVG começa no primeiro prego", () => {
    expect(varal.caminho.startsWith(`M${varal.trechos[0].de.x} ${varal.trechos[0].de.y}`)).toBe(true);
  });
});

describe("bandeirinhas", () => {
  const varal = montarVaral(1400, 800);
  const b = bandeirinhas(varal, 56);

  it("ficam penduradas ao longo do varal, sem encostar na maçã", () => {
    expect(b.length).toBeGreaterThan(15);
    b.forEach((f) => expect(Math.abs(f.x - 800)).toBeGreaterThan(30));
  });

  it("acompanham a inclinação da corda (que é pouca)", () => {
    b.forEach((f) => expect(Math.abs(f.angulo)).toBeLessThan(35));
  });
});

describe("pêndulo", () => {
  it("parado e sem empurrão, fica parado", () => {
    const e = passoPendulo({ angulo: 0, velocidade: 0 }, 1 / 60);
    expect(e).toEqual({ angulo: 0, velocidade: 0 });
  });

  it("um empurrão (rolagem) faz balançar e ele volta devagar ao meio, sem passar do limite", () => {
    let e = empurrarPendulo({ angulo: 0, velocidade: 0 }, 400);
    let maior = 0;
    for (let i = 0; i < 600; i++) {
      e = passoPendulo(e, 1 / 60);
      maior = Math.max(maior, Math.abs(e.angulo));
      expect(Math.abs(e.angulo)).toBeLessThanOrEqual(PENDULO_MAX + 1e-9);
    }
    expect(maior).toBeGreaterThan(2);
    expect(Math.abs(e.angulo)).toBeLessThan(0.3);
  });

  it("rolar para baixo e para cima empurra para lados opostos", () => {
    const desce = passoPendulo(empurrarPendulo({ angulo: 0, velocidade: 0 }, 300), 0.05);
    const sobe = passoPendulo(empurrarPendulo({ angulo: 0, velocidade: 0 }, -300), 0.05);
    expect(Math.sign(desce.angulo)).toBe(-Math.sign(sobe.angulo));
  });
});

describe("noiteDaFesta", () => {
  it("dia ao entrar, noite no meio da seção e amanhece na saída", () => {
    expect(noiteDaFesta(0)).toBe(0);
    expect(noiteDaFesta(0.1)).toBe(0);
    expect(noiteDaFesta(0.6)).toBe(1);
    expect(noiteDaFesta(1)).toBe(0);
    expect(noiteDaFesta(0.35)).toBeGreaterThan(0);
    expect(noiteDaFesta(0.35)).toBeLessThan(1);
  });
});
