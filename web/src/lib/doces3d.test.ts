import { describe, expect, it } from "vitest";
import { DOCES } from "./conteudo";
import {
  ABERTURA_TAMPA,
  DOCES_3D,
  anguloTampa,
  cartaoDaVez,
  gerarEscorridos,
  perfilMaca,
  pontosNaSuperficie,
  raioNoPerfil,
  quadradoRedondo,
  torno,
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

describe("anguloTampa", () => {
  it("fechada no começo, aberta no fim, e só abre (nunca volta) no caminho", () => {
    expect(anguloTampa(0)).toBe(0);
    expect(anguloTampa(1)).toBeCloseTo(ABERTURA_TAMPA);
    let antes = -1;
    for (let p = 0; p <= 1; p += 0.05) {
      const a = anguloTampa(p);
      expect(a).toBeGreaterThanOrEqual(antes);
      antes = a;
    }
  });

  it("valores fora de 0..1 ficam no limite", () => {
    expect(anguloTampa(-2)).toBe(0);
    expect(anguloTampa(5)).toBeCloseTo(ABERTURA_TAMPA);
  });
});

describe("torno", () => {
  // cilindro de raio 1 entre y = -1 e y = 1
  const g = torno(
    [
      [1, -1],
      [1, 1],
    ],
    8,
  );

  it("gira o perfil em volta do eixo: (segmentos + 1) vértices por ponto do perfil", () => {
    expect(g.posicoes.length).toBe(2 * 9 * 3);
    expect(g.normais.length).toBe(g.posicoes.length);
    expect(Math.max(...g.indices)).toBeLessThan(2 * 9);
    expect(g.indices.length).toBe(8 * 6);
  });

  it("os pontos ficam no raio do perfil e as normais apontam para fora", () => {
    for (let i = 0; i < g.posicoes.length; i += 3) {
      const [x, , z] = [g.posicoes[i], g.posicoes[i + 1], g.posicoes[i + 2]];
      expect(Math.hypot(x, z)).toBeCloseTo(1, 5);
      const [nx, ny, nz] = [g.normais[i], g.normais[i + 1], g.normais[i + 2]];
      expect(Math.hypot(nx, ny, nz)).toBeCloseTo(1, 5);
      expect(nx * x + nz * z).toBeGreaterThan(0.99);
    }
  });
});

describe("perfilMaca", () => {
  it("vai de baixo para cima, mais larga no meio e afundada em cima e embaixo (o jeito de maçã)", () => {
    const p = perfilMaca();
    expect(p[0][1]).toBeLessThan(p[p.length - 1][1]);
    const maior = Math.max(...p.map(([r]) => r));
    expect(p[0][0]).toBeLessThan(maior * 0.3);
    expect(p[p.length - 1][0]).toBeLessThan(maior * 0.3);
    const meio = p.reduce((a, b) => (b[0] > a[0] ? b : a));
    expect(meio[1]).toBeGreaterThan(p[0][1]);
    expect(meio[1]).toBeLessThan(p[p.length - 1][1]);
  });
});

describe("quadradoRedondo", () => {
  it("é 1 nos lados e passa de 1 nas quinas arredondadas (caixinha quadrada de cantos redondos)", () => {
    expect(quadradoRedondo(0, 6)).toBeCloseTo(1);
    expect(quadradoRedondo(Math.PI / 2, 6)).toBeCloseTo(1);
    expect(quadradoRedondo(Math.PI / 4, 6)).toBeCloseTo(Math.SQRT2 * 2 ** (-1 / 6));
  });

  it("o torno aceita a forma: o raio de cada ponto é multiplicado por ela", () => {
    const g = torno(
      [
        [1, 0],
        [1, 1],
      ],
      8,
      () => 2,
    );
    for (let i = 0; i < g.posicoes.length; i += 3) expect(Math.hypot(g.posicoes[i], g.posicoes[i + 2])).toBeCloseTo(2, 5);
  });
});

describe("raioNoPerfil", () => {
  const perfil: Array<[number, number]> = [
    [0, -1],
    [1, 0],
    [0.5, 1],
  ];
  it("interpola o raio na altura pedida e fica no limite fora do perfil", () => {
    expect(raioNoPerfil(perfil, -0.5)).toBeCloseTo(0.5);
    expect(raioNoPerfil(perfil, 0.5)).toBeCloseTo(0.75);
    expect(raioNoPerfil(perfil, 5)).toBeCloseTo(0.5);
  });
});

describe("gerarEscorridos", () => {
  const perfil = perfilMaca();
  const qtd = 7;
  const g = gerarEscorridos(perfil, qtd, 3, { yInicio: 0.5, comprimento: [0.3, 0.9], raio: 0.06 });

  it("cada escorrido é um tubo de anéis e os índices são válidos", () => {
    expect(g.posicoes.length % 3).toBe(0);
    expect(g.normais.length).toBe(g.posicoes.length);
    expect(Math.max(...g.indices)).toBeLessThan(g.posicoes.length / 3);
    expect(g.indices.length % 3).toBe(0);
  });

  it("os escorridos ficam colados na maçã: nada dentro dela, nada longe demais", () => {
    for (let i = 0; i < g.posicoes.length; i += 3) {
      const [x, y, z] = [g.posicoes[i], g.posicoes[i + 1], g.posicoes[i + 2]];
      const r = Math.hypot(x, z);
      expect(y).toBeLessThanOrEqual(0.5 + 0.15);
      expect(r).toBeLessThanOrEqual(raioNoPerfil(perfil, y) + 0.06 * 2.5);
    }
  });
});

describe("pontosNaSuperficie", () => {
  const perfil = perfilMaca();
  const p = pontosNaSuperficie(perfil, 200, 9, 0.3, 0.75);

  it("os pontos ficam na superfície, na faixa de altura pedida", () => {
    expect(p.posicoes.length).toBe(200 * 3);
    expect(p.rotacoes.length).toBe(200 * 4);
    for (let i = 0; i < 200; i++) {
      const [x, y, z] = [p.posicoes[i * 3], p.posicoes[i * 3 + 1], p.posicoes[i * 3 + 2]];
      expect(y).toBeGreaterThanOrEqual(0.3 - 1e-6);
      expect(y).toBeLessThanOrEqual(0.75 + 1e-6);
      expect(Math.hypot(x, z)).toBeCloseTo(raioNoPerfil(perfil, y), 4);
    }
  });
});
