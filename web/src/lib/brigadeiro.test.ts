import { describe, expect, it } from "vitest";
import { BRIGADEIRO, gerarForminha, gerarGranulado } from "./brigadeiro";

describe("gerarGranulado", () => {
  const g = gerarGranulado(300, 7);

  it("gera a quantidade pedida de granulados", () => {
    expect(g.posicoes.length).toBe(300 * 3);
    expect(g.rotacoes.length).toBe(300 * 4);
    expect(g.tons.length).toBe(300);
  });

  it("cada granulado fica na superfície da bola, acima da forminha", () => {
    for (let i = 0; i < 300; i++) {
      const [x, y, z] = [g.posicoes[i * 3], g.posicoes[i * 3 + 1], g.posicoes[i * 3 + 2]];
      expect(Math.hypot(x, y, z)).toBeCloseTo(BRIGADEIRO.raio, 5);
      expect(y).toBeGreaterThan(BRIGADEIRO.alturaMinimaGranulado);
    }
  });

  it("as rotações são quatérnios unitários e deitam o granulado na superfície", () => {
    for (let i = 0; i < 300; i++) {
      const [qx, qy, qz, qw] = [g.rotacoes[i * 4], g.rotacoes[i * 4 + 1], g.rotacoes[i * 4 + 2], g.rotacoes[i * 4 + 3]];
      expect(Math.hypot(qx, qy, qz, qw)).toBeCloseTo(1, 5);
      // eixo do granulado = (0,1,0) girado por q; precisa ser tangente (perpendicular à normal)
      const eixo = [2 * (qx * qy - qw * qz), 1 - 2 * (qx * qx + qz * qz), 2 * (qy * qz + qw * qx)];
      const p = [g.posicoes[i * 3], g.posicoes[i * 3 + 1], g.posicoes[i * 3 + 2]];
      const cos = (eixo[0] * p[0] + eixo[1] * p[1] + eixo[2] * p[2]) / BRIGADEIRO.raio;
      expect(Math.abs(cos)).toBeLessThan(1e-4);
    }
  });

  it("os tons ficam entre 0 e 1", () => {
    for (const t of g.tons) {
      expect(t).toBeGreaterThanOrEqual(0);
      expect(t).toBeLessThanOrEqual(1);
    }
  });

  it("a mesma semente dá o mesmo brigadeiro", () => {
    expect(gerarGranulado(300, 7)).toEqual(g);
    expect(gerarGranulado(300, 8).posicoes).not.toEqual(g.posicoes);
  });
});

describe("gerarForminha", () => {
  const f = gerarForminha({ segmentos: 96, aneis: 6, pregas: 24 });

  it("tem posição e normal por vértice e índices válidos", () => {
    const vertices = f.posicoes.length / 3;
    expect(f.normais.length).toBe(f.posicoes.length);
    expect(f.indices.length % 3).toBe(0);
    expect(Math.max(...f.indices)).toBeLessThan(vertices);
  });

  it("abre para cima: a boca é mais larga que o fundo", () => {
    let raioFundo = 0;
    let raioBoca = 0;
    for (let i = 0; i < f.posicoes.length; i += 3) {
      const r = Math.hypot(f.posicoes[i], f.posicoes[i + 2]);
      const y = f.posicoes[i + 1];
      if (Math.abs(y - BRIGADEIRO.forminha.fundo) < 1e-6) raioFundo = Math.max(raioFundo, r);
      if (Math.abs(y - BRIGADEIRO.forminha.boca) < 1e-6) raioBoca = Math.max(raioBoca, r);
    }
    expect(raioBoca).toBeGreaterThan(raioFundo);
  });

  it("tem pregas: o raio da boca ondula", () => {
    const raios: number[] = [];
    for (let i = 0; i < f.posicoes.length; i += 3) {
      if (Math.abs(f.posicoes[i + 1] - BRIGADEIRO.forminha.boca) < 1e-6) raios.push(Math.hypot(f.posicoes[i], f.posicoes[i + 2]));
    }
    expect(Math.max(...raios) - Math.min(...raios)).toBeGreaterThan(0.02);
  });

  it("as normais são unitárias", () => {
    for (let i = 0; i < f.normais.length; i += 3) {
      expect(Math.hypot(f.normais[i], f.normais[i + 1], f.normais[i + 2])).toBeCloseTo(1, 4);
    }
  });
});
