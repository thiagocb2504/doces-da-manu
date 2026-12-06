import { describe, expect, it } from "vitest";
import { RAIO_DESVIO, desvioDoMouse, frenteDe, noVoo, pontoDePouso, paraDentroDaAbelha } from "./abelhas";

describe("desvioDoMouse", () => {
  it("longe do mouse (ou sem mouse) a abelha segue o caminho", () => {
    expect(desvioDoMouse({ x: 0, y: 0 }, null)).toEqual({ x: 0, y: 0 });
    expect(desvioDoMouse({ x: 0, y: 0 }, { x: RAIO_DESVIO + 1, y: 0 })).toEqual({ x: 0, y: 0 });
  });

  it("perto, foge para o lado oposto ao mouse; quanto mais perto, mais longe", () => {
    const perto = desvioDoMouse({ x: 100, y: 100 }, { x: 130, y: 100 }); // mouse à direita
    const maisPerto = desvioDoMouse({ x: 100, y: 100 }, { x: 110, y: 100 });
    expect(perto.x).toBeLessThan(0);
    expect(Math.abs(perto.y)).toBeLessThan(1e-9);
    expect(Math.abs(maisPerto.x)).toBeGreaterThan(Math.abs(perto.x));
    expect(Math.abs(maisPerto.x)).toBeLessThanOrEqual(RAIO_DESVIO);
  });

  it("mouse em cima da abelha: foge mesmo assim (para cima)", () => {
    const d = desvioDoMouse({ x: 50, y: 50 }, { x: 50, y: 50 });
    expect(Math.hypot(d.x, d.y)).toBeGreaterThan(0);
  });
});

describe("paraDentroDaAbelha", () => {
  it("o desvio na tela vira o deslocamento dentro da abelha girada (que gira junto)", () => {
    // girada 90°: o "para a direita" da tela é o "para cima" (y negativo) de dentro
    const v = paraDentroDaAbelha({ x: 10, y: 0 }, Math.PI / 2);
    expect(v.x).toBeCloseTo(0);
    expect(v.y).toBeCloseTo(-10);
    const sem = paraDentroDaAbelha({ x: 3, y: 4 }, 0);
    expect(sem).toEqual({ x: 3, y: 4 });
  });
});

describe("frenteDe", () => {
  it("a abelha da logo olha para cima: 0 subindo, 90° indo para a direita", () => {
    expect(frenteDe({ x: 0, y: -1 })).toBeCloseTo(0);
    expect(frenteDe({ x: 1, y: 0 })).toBeCloseTo(90);
    expect(frenteDe({ x: 0, y: 1 })).toBeCloseTo(180);
  });
});

describe("noVoo", () => {
  const de = { x: 0, y: 200 };
  const para = { x: 300, y: 100 };
  it("sai do começo, chega no fim e faz uma curva por cima no meio", () => {
    expect(noVoo(de, para, 0).x).toBeCloseTo(0);
    expect(noVoo(de, para, 1).y).toBeCloseTo(100);
    const meio = noVoo(de, para, 0.5);
    expect(meio.y).toBeLessThan((de.y + para.y) / 2); // arco para cima
  });

  it("de frente para onde vai", () => {
    const p = noVoo(de, para, 0.5);
    const q = noVoo(de, para, 0.52);
    const esperado = frenteDe({ x: q.x - p.x, y: q.y - p.y });
    expect(Math.abs(p.angulo - esperado)).toBeLessThan(8);
  });
});

describe("pontoDePouso", () => {
  it("usa as frações do elemento (data-pouso) e cai no meio-topo sem elas", () => {
    const caixa = { left: 100, top: 200, width: 200, height: 100 };
    expect(pontoDePouso(caixa, "0.5 0.2")).toEqual({ x: 200, y: 220 });
    expect(pontoDePouso(caixa, "")).toEqual({ x: 200, y: 230 });
  });
});
