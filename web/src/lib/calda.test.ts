import { describe, expect, it } from "vitest";
import { mapaDaLetra, suavizarAlfa } from "./calda";

describe("mapaDaLetra", () => {
  // grade 4 × 6: a coluna 1 tem letra nas linhas 1, 2 e 3
  const L = 4;
  const A = 6;
  const alfa = new Uint8ClampedArray(L * A);
  for (const y of [1, 2, 3]) alfa[y * L + 1] = 255;
  const px = (mapa: Uint8Array, x: number, y: number) => Array.from(mapa.slice((y * L + x) * 4, (y * L + x) * 4 + 4));
  const mapa = mapaDaLetra(alfa, L, A);

  it("dentro da letra: distância até o topo dela (para encher de cima para baixo)", () => {
    expect(px(mapa, 1, 1)).toEqual([255, 0, 0, 0]);
    expect(px(mapa, 1, 3)).toEqual([255, 2, 0, 0]);
  });

  it("abaixo da base da letra: distância até a base (onde o pingo pendura)", () => {
    expect(px(mapa, 1, 4)).toEqual([0, 3, 0, 1]);
    expect(px(mapa, 1, 5)).toEqual([0, 4, 0, 2]);
  });

  it("acima da letra ou numa coluna vazia não há nada para encher nem pendurar", () => {
    expect(px(mapa, 1, 0)).toEqual([0, 255, 0, 255]);
    expect(px(mapa, 0, 0)).toEqual([0, 255, 0, 255]);
  });

  it("o pingo pendura só abaixo do último traço da linha, não no vão do 'o'", () => {
    const a = new Uint8ClampedArray(L * A);
    for (const y of [1, 2, 4]) a[y * L + 1] = 255;
    const m = mapaDaLetra(a, L, A);
    expect(px(m, 1, 3)).toEqual([0, 2, 0, 255]); // vão entre os traços
    expect(px(m, 1, 5)).toEqual([0, 4, 0, 1]); // abaixo do último traço
  });

  it("cada linha do título tem o próprio número e recomeça a contagem", () => {
    const a = new Uint8ClampedArray(L * A);
    a[1 * L + 1] = 255;
    a[4 * L + 1] = 255;
    const m = mapaDaLetra(a, L, A, [
      [0, 3],
      [3, 6],
    ]);
    expect(px(m, 1, 2)).toEqual([0, 1, 0, 1]);
    expect(px(m, 1, 3)).toEqual([0, 255, 1, 255]);
    expect(px(m, 1, 4)).toEqual([255, 0, 1, 0]);
  });

  it("as distâncias param em 255", () => {
    const alta = mapaDaLetra(new Uint8ClampedArray(300).fill(255), 1, 300);
    expect(alta[299 * 4 + 1]).toBe(255);
  });
});

describe("suavizarAlfa", () => {
  it("o miolo de uma letra grande fica cheio e a beirada fica pela metade (relevo do chanfro)", () => {
    const L = 40;
    const alfa = new Uint8ClampedArray(L * L);
    for (let y = 10; y < 30; y++) for (let x = 10; x < 30; x++) alfa[y * L + x] = 255;
    const s = suavizarAlfa(alfa, L, L, 2);
    expect(s.length).toBe(L * L);
    expect(s[20 * L + 20]).toBe(255);
    expect(s[20 * L + 10]).toBeGreaterThan(90);
    expect(s[20 * L + 10]).toBeLessThan(170);
    expect(s[20 * L + 2]).toBe(0);
  });

  it("raio zero devolve a própria letra", () => {
    const alfa = new Uint8ClampedArray([0, 255, 128, 0]);
    expect(Array.from(suavizarAlfa(alfa, 2, 2, 0))).toEqual([0, 255, 128, 0]);
  });
});
