// Modelos dos doces, montados com formas simples (esfera, cilindro, caixa, torno): cada função devolve
// um grupo (Transform) centrado, com cerca de 2 unidades de altura, pronto para pôr no palco.
import { Box, Cylinder, Geometry, Mesh, Plane, Sphere, Texture, Transform, type OGLRenderingContext } from "ogl";
import { gerarForminha, gerarGranulado } from "../brigadeiro";
import { aleatorio } from "../calda";
import { caminho } from "../caminho";
import { gerarEscorridos, perfilMaca, pontosNaSuperficie, quadradoRedondo, torno, type Doce3D } from "../doces3d";
import {
  materialCaramelo,
  materialConfeitos,
  materialCor,
  materialEtiqueta,
  materialPedacos,
  materialVidro,
} from "./materiais";

type Malha = { posicoes: Float32Array; normais: Float32Array; indices: Uint16Array | Uint32Array };
const geometria = (gl: OGLRenderingContext, m: Malha) =>
  new Geometry(gl, {
    position: { size: 3, data: m.posicoes },
    normal: { size: 3, data: m.normais },
    index: { data: m.indices },
  });

type Pedacos = "granulado" | "coco" | "amendoim";

function geometriaPedaco(gl: OGLRenderingContext, tipo: Pedacos, extra: Record<string, unknown>) {
  const attributes = extra as never;
  if (tipo === "granulado")
    return new Cylinder(gl, { radiusTop: 0.028, radiusBottom: 0.028, height: 0.17, radialSegments: 6, attributes });
  // fiapo de coco ralado: fininho e curto
  if (tipo === "coco") return new Box(gl, { width: 0.026, height: 0.1, depth: 0.01, attributes });
  // amendoim picado: pedacinho irregular de poucas faces
  return new Sphere(gl, { radius: 0.062, widthSegments: 5, heightSegments: 3, attributes });
}

/** Forminha de papel pregueada, dourada como a logo. */
export function forminha(gl: OGLRenderingContext, cor = 0xeb9a3a, brilho = 0.8) {
  const f = gerarForminha({ segmentos: 160, aneis: 8, pregas: 28 });
  return new Mesh(gl, {
    geometry: new Geometry(gl, {
      position: { size: 3, data: f.posicoes },
      normal: { size: 3, data: f.normais },
      index: { data: f.indices },
    }),
    program: materialCor(gl, { cor, brilho, dureza: 30, duplo: true }),
  });
}

type OpcoesBola = {
  corBola: number;
  brilho: number;
  dureza: number;
  pedacos: Pedacos;
  qtd: number;
  corA: number;
  corB: number;
  escala: [number, number];
  semente: number;
  camada?: number;
  forminha?: { cor: number; brilho: number };
};

/** Docinho de bola na forminha, coberto de pedacinhos. */
function bolaNaForminha(gl: OGLRenderingContext, o: OpcoesBola) {
  const grupo = new Transform();
  new Mesh(gl, {
    geometry: new Sphere(gl, { radius: 1, widthSegments: 64, heightSegments: 40 }),
    program: materialCor(gl, { cor: o.corBola, brilho: o.brilho, dureza: o.dureza, bola: true }),
  }).setParent(grupo);
  const g = gerarGranulado(o.qtd, o.semente);
  new Mesh(gl, {
    geometry: geometriaPedaco(gl, o.pedacos, {
      aPos: { instanced: 1, size: 3, data: g.posicoes },
      aRot: { instanced: 1, size: 4, data: g.rotacoes },
      aTom: { instanced: 1, size: 1, data: g.tons },
    }),
    program: materialPedacos(gl, {
      corA: o.corA,
      corB: o.corB,
      escala: o.escala,
      // coco e amendoim são foscos; só o granulado tem brilho
      brilho: o.pedacos === "granulado" ? 0.35 : 0.04,
      dureza: o.pedacos === "granulado" ? 40 : 12,
      claro: o.pedacos === "coco" ? 0.55 : o.pedacos === "amendoim" ? 0.2 : 0,
      camada: o.camada ?? 0,
    }),
  }).setParent(grupo);
  forminha(gl, o.forminha?.cor, o.forminha?.brilho).setParent(grupo);
  return grupo;
}

export function brigadeiro(gl: OGLRenderingContext, qtd = 700) {
  return bolaNaForminha(gl, {
    corBola: 0x3a2215,
    brilho: 0.18,
    dureza: 18,
    pedacos: "granulado",
    qtd,
    corA: 0x24130b,
    corB: 0x5c3520,
    escala: [1, 1],
    semente: 11,
  });
}

export function beijinho(gl: OGLRenderingContext, qtd = 1100) {
  const grupo = bolaNaForminha(gl, {
    corBola: 0xf1e8d6,
    brilho: 0.12,
    dureza: 14,
    pedacos: "coco",
    qtd,
    corA: 0xfffdf8,
    corB: 0xf1e7d4,
    escala: [0.6, 1.2],
    semente: 23,
  });
  // cravinho espetado no alto
  const cravo = new Transform();
  cravo.position.y = 1.02;
  cravo.setParent(grupo);
  const marrom = materialCor(gl, { cor: 0x3b2416, brilho: 0.2, dureza: 20 });
  const haste = new Mesh(gl, { geometry: new Cylinder(gl, { radiusTop: 0.03, radiusBottom: 0.02, height: 0.22 }), program: marrom });
  haste.position.y = 0.05;
  haste.setParent(cravo);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const ponta = new Mesh(gl, { geometry: new Sphere(gl, { radius: 0.045, widthSegments: 8, heightSegments: 6 }), program: marrom });
    ponta.position.set(Math.cos(a) * 0.055, 0.17, Math.sin(a) * 0.055);
    ponta.setParent(cravo);
  }
  return grupo;
}

/** Brigadeiro de amendoim: coberto de amendoim picado bem juntinho, em forminha de papel marrom. */
export function amendoim(gl: OGLRenderingContext, qtd = 1500) {
  return bolaNaForminha(gl, {
    corBola: 0x9a6a3c,
    brilho: 0.15,
    dureza: 14,
    pedacos: "amendoim",
    qtd,
    corA: 0xf4e2b8,
    corB: 0xc9965a,
    escala: [0.7, 1.6],
    semente: 37,
    camada: 0.06,
    forminha: { cor: 0x3a2416, brilho: 0.25 },
  });
}

/** Maçã do amor: maçã torneada na calda vermelha que escorre pelos lados, granulado colorido no alto,
 * o verdinho da maçã aparecendo no cabo, palito e a calda empoçada no pé. */
export function maca(gl: OGLRenderingContext) {
  const grupo = new Transform();
  const perfil = perfilMaca(40);
  const calda = materialCaramelo(gl, 0xb3121f);
  const fruta = new Mesh(gl, { geometry: geometria(gl, torno(perfil, 96)), program: calda });
  fruta.scale.set(0.95, 0.88, 0.95);
  fruta.setParent(grupo);
  // calda escorrendo (tubos colados na maçã, engordando numa gota na ponta)
  new Mesh(gl, {
    geometry: geometria(gl, gerarEscorridos(perfil, 13, 7, { yInicio: 0.42, comprimento: [0.35, 1.15], raio: 0.075 })),
    program: calda,
  }).setParent(fruta);
  // granulado colorido no alto (onde a calda ainda está grossa)
  const g = pontosNaSuperficie(perfil, 320, 17, 0.28, 0.72);
  new Mesh(gl, {
    geometry: new Cylinder(gl, {
      radiusTop: 0.026,
      radiusBottom: 0.026,
      height: 0.12,
      radialSegments: 6,
      attributes: {
        aPos: { instanced: 1, size: 3, data: g.posicoes },
        aRot: { instanced: 1, size: 4, data: g.rotacoes },
        aTom: { instanced: 1, size: 1, data: g.tons },
      },
    }),
    program: materialConfeitos(gl),
  }).setParent(fruta);
  // o verdinho da maçã aparecendo em volta do palito
  const topo = new Mesh(gl, {
    geometry: new Cylinder(gl, { radiusTop: 0.2, radiusBottom: 0.24, height: 0.04, radialSegments: 24 }),
    program: materialCor(gl, { cor: 0x9cc24a, brilho: 0.5, dureza: 30 }),
  });
  topo.position.y = 0.76 * 0.88;
  topo.setParent(grupo);
  // poça de calda no pé, com a borda irregular, e uma gotinha solta
  const borda = (a: number) => 1 + 0.12 * Math.sin(3 * a + 1) + 0.07 * Math.sin(5 * a + 2) + 0.04 * Math.sin(9 * a);
  const poca = torno(
    [
      [0, -0.86],
      [0.7, -0.86],
      [0.98, -0.84],
      [1.06, -0.8],
      [0.9, -0.76],
      [0.0, -0.74],
    ],
    128,
    borda,
  );
  const caldaClara = materialCaramelo(gl, 0xd8401c);
  new Mesh(gl, { geometry: geometria(gl, poca), program: caldaClara }).setParent(grupo);
  const gotinha = new Mesh(gl, { geometry: new Sphere(gl, { radius: 0.09, widthSegments: 16, heightSegments: 10 }), program: caldaClara });
  gotinha.position.set(1.18, -0.83, 0.45);
  gotinha.scale.set(1, 0.45, 1);
  gotinha.setParent(grupo);
  // palito de madeira
  const palito = new Mesh(gl, {
    geometry: new Cylinder(gl, { radiusTop: 0.045, radiusBottom: 0.05, height: 1.4, radialSegments: 12 }),
    program: materialCor(gl, { cor: 0xd8b98a, brilho: 0.1, dureza: 10 }),
  });
  palito.position.y = 1.15;
  palito.setParent(grupo);
  grupo.position.y = -0.25;
  const centro = new Transform();
  grupo.setParent(centro);
  return centro;
}

/** Morango do amor: morango coberto de calda vermelha bem brilhante (as sementinhas aparecem por baixo),
 * folhinhas verdes na base e o palito espetado nelas. Fica de ponta para cima, como no balcão. */
export function morango(gl: OGLRenderingContext) {
  const corpo = new Transform();
  const perfil: Array<[number, number]> = [
    [0, -1.05],
    [0.12, -1.0],
    [0.34, -0.8],
    [0.56, -0.42],
    [0.72, 0.0],
    [0.8, 0.32],
    [0.78, 0.55],
    [0.62, 0.72],
    [0.32, 0.8],
    [0, 0.81],
  ];
  const fruta = new Mesh(gl, { geometry: geometria(gl, torno(perfil, 96)), program: materialCaramelo(gl, 0xc0101c) });
  fruta.scale.set(1, 1, 0.88); // um pouco achatado, jeito de coração
  fruta.setParent(corpo);
  // sementinhas aparecendo por baixo da calda
  const s = pontosNaSuperficie(perfil, 150, 29, -0.95, 0.6);
  new Mesh(gl, {
    geometry: new Sphere(gl, {
      radius: 0.028,
      widthSegments: 6,
      heightSegments: 4,
      attributes: {
        aPos: { instanced: 1, size: 3, data: s.posicoes },
        aRot: { instanced: 1, size: 4, data: s.rotacoes },
        aTom: { instanced: 1, size: 1, data: s.tons },
      },
    }),
    program: materialPedacos(gl, { corA: 0xe0a83c, corB: 0x9c1a16, brilho: 0.6, dureza: 50, escala: [0.6, 1.1] }),
  }).setParent(fruta);
  // folhinhas (cálice) abertas em volta da base
  const verde = materialCor(gl, { cor: 0x3f7a2a, brilho: 0.25, dureza: 20 });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.2;
    const folha = new Transform();
    folha.rotation.y = -a;
    folha.position.y = 0.76;
    folha.setParent(corpo);
    const lamina = new Mesh(gl, { geometry: new Sphere(gl, { radius: 1, widthSegments: 12, heightSegments: 8 }), program: verde });
    lamina.scale.set(0.5, 0.035, 0.17 + (i % 2) * 0.04);
    lamina.position.x = 0.42;
    lamina.rotation.z = 0.25 + (i % 3) * 0.1; // abertas para fora, como um colarinho em volta da base
    lamina.setParent(folha);
  }
  // palito saindo do meio das folhas
  const palito = new Mesh(gl, {
    geometry: new Cylinder(gl, { radiusTop: 0.04, radiusBottom: 0.045, height: 1.1, radialSegments: 12 }),
    program: materialCor(gl, { cor: 0xd8b98a, brilho: 0.1, dureza: 10 }),
  });
  palito.position.y = 1.3;
  palito.setParent(corpo);
  // de ponta para cima: as folhas e o palito ficam embaixo
  corpo.rotation.z = Math.PI;
  const centro = new Transform();
  corpo.setParent(centro);
  return centro;
}

/** Selo redondo com a logo da Manu (etiqueta de papel), deitado para colar em cima de tampas. */
export function seloManu(gl: OGLRenderingContext, tamanho: number) {
  const textura = new Texture(gl, { generateMipmaps: false });
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    textura.image = img;
    textura.needsUpdate = true;
  };
  img.src = caminho("/img/logo-manu-320.webp");
  const selo = new Mesh(gl, {
    geometry: new Plane(gl, { width: tamanho, height: tamanho }),
    program: materialEtiqueta(gl, textura),
  });
  selo.rotation.x = -Math.PI / 2;
  return selo;
}

/** Caixinha transparente da Manu (quadrada, de cantos redondos) com bolo de tapioca e o selo da logo. */
export function pote(gl: OGLRenderingContext) {
  const grupo = new Transform();
  const forma = (a: number) => quadradoRedondo(a, 6);
  // bolo de tapioca: bloco cremoso, um pouco abaulado em cima
  const bolo = torno(
    [
      [0, -0.46],
      [0.82, -0.46],
      [0.88, -0.4],
      [0.9, 0.08],
      [0.86, 0.2],
      [0.6, 0.25],
      [0, 0.26],
    ],
    96,
    forma,
  );
  new Mesh(gl, { geometry: geometria(gl, bolo), program: materialCor(gl, { cor: 0xf4ecdc, brilho: 0.18, dureza: 16 }) }).setParent(grupo);
  // grãozinhos de tapioca e coco por cima
  const sorteio = aleatorio(41);
  const qtd = 520;
  const pos = new Float32Array(qtd * 3);
  const rot = new Float32Array(qtd * 4);
  const tons = new Float32Array(qtd);
  for (let i = 0; i < qtd; i++) {
    const a = sorteio() * Math.PI * 2;
    const r = Math.sqrt(sorteio()) * 0.8 * forma(a);
    pos.set([Math.cos(a) * r, 0.25 - (r > 0.6 ? (r - 0.6) * 0.2 : 0), Math.sin(a) * r], i * 3);
    rot.set([0, 0, 0, 1], i * 4);
    tons[i] = sorteio();
  }
  const graos = new Mesh(gl, {
    geometry: new Sphere(gl, {
      radius: 0.04,
      widthSegments: 6,
      heightSegments: 4,
      attributes: {
        aPos: { instanced: 1, size: 3, data: pos },
        aRot: { instanced: 1, size: 4, data: rot },
        aTom: { instanced: 1, size: 1, data: tons },
      },
    }),
    program: materialPedacos(gl, { corA: 0xfffaf0, corB: 0xeadcc0, brilho: 0.35, dureza: 30, escala: [0.6, 1.3], claro: 0.35 }),
  });
  graos.setParent(grupo);
  // bandeja e tampa de plástico transparente (desenhadas por último)
  const plastico = materialVidro(gl);
  const bandeja = torno(
    [
      [0, -0.5],
      [0.88, -0.5],
      [0.92, -0.46],
      [0.98, 0.3],
      [1.05, 0.32],
      [1.07, 0.36],
    ],
    96,
    forma,
  );
  new Mesh(gl, { geometry: geometria(gl, bandeja), program: plastico }).setParent(grupo);
  const tampa = torno(
    [
      [1.09, 0.33],
      [1.1, 0.38],
      [1.04, 0.44],
      [0.95, 0.47],
      [0.92, 0.53],
      [0, 0.54],
    ],
    96,
    forma,
  );
  new Mesh(gl, { geometry: geometria(gl, tampa), program: plastico }).setParent(grupo);
  // selo da Manu em cima da tampa
  const selo = seloManu(gl, 1.15);
  selo.position.y = 0.545;
  selo.setParent(grupo);
  const centro = new Transform();
  grupo.setParent(centro);
  return centro;
}

/** Caixa de doces com tampa (gire `tampa.rotation.x` para abrir) e seis docinhos dentro. */
export function caixa(gl: OGLRenderingContext) {
  const grupo = new Transform();
  const L = 2.2; // largura
  const P = 1.5; // profundidade
  const A = 0.62; // altura
  const e = 0.05; // espessura
  const papel = materialCor(gl, { cor: 0x4a2c1c, brilho: 0.25, dureza: 18 });
  const dentro = materialCor(gl, { cor: 0xe9d9bd, brilho: 0.1, dureza: 10 });
  const ouro = materialCor(gl, { cor: 0xd9a13a, brilho: 0.9, dureza: 40 });
  const parede = (w: number, h: number, d: number, x: number, y: number, z: number, prog = papel) => {
    const m = new Mesh(gl, { geometry: new Box(gl, { width: w, height: h, depth: d }), program: prog });
    m.position.set(x, y, z);
    m.setParent(grupo);
    return m;
  };
  parede(L, e, P, 0, -A / 2, 0); // fundo
  parede(L - 2 * e, e * 0.5, P - 2 * e, 0, -A / 2 + e * 0.6, 0, dentro); // forro
  parede(L, A, e, 0, 0, P / 2); // frente
  parede(L, A, e, 0, 0, -P / 2); // trás
  parede(e, A, P, -L / 2, 0, 0); // lados
  parede(e, A, P, L / 2, 0, 0);
  parede(L + 0.002, 0.12, e + 0.004, 0, 0, P / 2 + 0.001, ouro); // faixa dourada na frente

  // seis docinhos: brigadeiro, beijinho e amendoim alternados
  const fazer = [brigadeiro, beijinho, amendoim];
  for (let i = 0; i < 6; i++) {
    const d = fazer[i % 3](gl, 220);
    d.scale.set(0.27, 0.27, 0.27);
    d.position.set(-0.68 + (i % 3) * 0.68, -A / 2 + 0.24, i < 3 ? -0.33 : 0.33);
    d.rotation.y = i * 1.3;
    d.setParent(grupo);
  }

  // tampa com dobradiça na borda de trás
  const tampa = new Transform();
  tampa.position.set(0, A / 2, -P / 2);
  tampa.setParent(grupo);
  const placa = new Mesh(gl, { geometry: new Box(gl, { width: L + 0.06, height: e, depth: P + 0.06 }), program: papel });
  placa.position.set(0, e / 2, P / 2);
  placa.setParent(tampa);
  const aba = new Mesh(gl, { geometry: new Box(gl, { width: L + 0.06, height: 0.18, depth: e }), program: papel });
  aba.position.set(0, -0.06, P + 0.03);
  aba.setParent(tampa);
  const fita = new Mesh(gl, { geometry: new Box(gl, { width: 0.16, height: e + 0.01, depth: P + 0.07 }), program: ouro });
  fita.position.set(0, e / 2, P / 2);
  fita.setParent(tampa);
  // logo da Manu no meio da tampa, por cima da fita (vai junto quando a tampa abre)
  const logo = seloManu(gl, 1.25);
  logo.position.set(0, e + 0.008, P / 2);
  logo.setParent(tampa);
  return { grupo, tampa };
}

/** Monta o doce de cada cartão de "Nossos doces". */
export function doce(gl: OGLRenderingContext, qual: Doce3D): Transform {
  switch (qual) {
    case "brigadeiro":
      return brigadeiro(gl);
    case "beijinho":
      return beijinho(gl);
    case "amendoim":
      return amendoim(gl);
    case "morango-do-amor":
      return morango(gl);
    case "pote":
      return pote(gl);
    case "caixas": {
      const { grupo, tampa } = caixa(gl);
      tampa.rotation.x = -1.2;
      grupo.scale.set(0.75, 0.75, 0.75);
      return grupo;
    }
  }
}
