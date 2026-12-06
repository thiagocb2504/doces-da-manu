import { describe, expect, it } from "vitest";
import { DOCES } from "./conteudo";
import {
  BALANCO,
  balanco,
  DOCES_3D,
  cartaoDaVez,
} from "./doces3d";

describe("DOCES_3D", () => {
  it("tem um modelo 3D para cada doce do cardápio, na mesma ordem", () => {
    expect(DOCES_3D).toEqual(DOCES.map((d) => d.id));
  });
});

describe("cartaoDaVez", () => {
  const tela = 1000; // cartões presos a 12% (120 px), cada um 22 px abaixo do anterior

  it("antes da pilha prender, é o primeiro", () => {
    expect(cartaoDaVez([600, 1400, 2200], tela)).toBe(0);
  });

  it("é o último cartão que já chegou no lugar dele na pilha", () => {
    expect(cartaoDaVez([120, 142, 900], tela)).toBe(1);
    expect(cartaoDaVez([120, 142, 164], tela)).toBe(2);
  });

  it("um cartão quase chegando já conta (folga), longe ainda não", () => {
    expect(cartaoDaVez([120, 142 + 50, 900], tela)).toBe(1);
    expect(cartaoDaVez([120, 142 + 300, 900], tela)).toBe(0);
  });
});

describe("balanco", () => {
  it("vira devagar de um lado para o outro, sem passar da amplitude", () => {
    expect(balanco(0)).toBeCloseTo(0);
    expect(balanco(Math.PI / 2)).toBeCloseTo(BALANCO);
    expect(balanco(-Math.PI / 2)).toBeCloseTo(-BALANCO);
    for (let a = -20; a <= 20; a += 0.37) expect(Math.abs(balanco(a))).toBeLessThanOrEqual(BALANCO + 1e-9);
  });
});
