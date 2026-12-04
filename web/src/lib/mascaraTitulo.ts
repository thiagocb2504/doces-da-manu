// Máscara das letras de um título, desenhada a partir do próprio DOM: cada caractere é medido
// (Range.getClientRects) e desenhado na mesma posição, com a fonte computada do pai dele.
// O DOM é a fonte da verdade: espaçamento entre letras, quebras de linha e o itálico já vêm certos.
// Chame depois de document.fonts.ready.
import { CALDA, mapaDaLetra, suavizarAlfa } from "./calda";

export type Mascara = {
  /** letras na resolução do aparelho: branco nas comuns, vermelho no itálico (G = 0 marca o itálico) */
  alfa: HTMLCanvasElement;
  /** mapaDaLetra na resolução do aparelho (distâncias em px do aparelho) */
  dados: Uint8Array;
  /** letra desfocada (relevo da calda), um byte por pixel do aparelho */
  relevo: Uint8Array;
  /** tamanho em px CSS (o canvas na página) */
  largura: number;
  altura: number;
  /** tamanho em px do aparelho (texturas e desenho) */
  larguraPx: number;
  alturaPx: number;
  emPx: number;
  /** quantas linhas o título tem */
  faixas: number;
};

/** raio do desfoque que dá o volume da letra de chocolate, em em */
const RAIO_RELEVO = 0.05;

type Caractere = { ch: string; fonte: string; italico: boolean; x: number; topo: number; alturaCaixa: number };

function caracteres(texto: HTMLElement, origem: DOMRect): Caractere[] {
  const lista: Caractere[] = [];
  const andar = document.createTreeWalker(texto, NodeFilter.SHOW_TEXT);
  const faixa = document.createRange();
  for (let no = andar.nextNode(); no; no = andar.nextNode()) {
    const pai = no.parentElement;
    if (!pai || pai.closest("[data-calda]")) continue;
    const estilo = getComputedStyle(pai);
    const fonte = `${estilo.fontStyle} ${estilo.fontWeight} ${estilo.fontSize} ${estilo.fontFamily}`;
    const conteudo = no.textContent ?? "";
    for (let i = 0; i < conteudo.length; i++) {
      const ch = conteudo[i];
      if (!ch.trim()) continue;
      faixa.setStart(no, i);
      faixa.setEnd(no, i + 1);
      const r = faixa.getClientRects()[0];
      if (!r) continue;
      lista.push({
        ch,
        fonte,
        italico: !!pai.closest("em"),
        x: r.left - origem.left,
        topo: r.top - origem.top,
        alturaCaixa: r.height,
      });
    }
  }
  return lista;
}

/**
 * Faixas [início, fim) de cada linha do título, cobrindo toda a altura da máscara. A divisa fica um pouco
 * abaixo da linha de base de cada linha (30% do caminho até a próxima): com entrelinha apertada, as caixas
 * das linhas se sobrepõem e cortariam a base das letras de cima.
 */
function faixasDasLinhas(bases: number[], emPx: number, altura: number): Array<[number, number]> {
  const linhas: number[] = [];
  for (const b of bases) if (!linhas.some((l) => Math.abs(l - b) < emPx * 0.5)) linhas.push(b);
  linhas.sort((a, b) => a - b);
  const divisas = linhas.slice(0, -1).map((b, i) => Math.round(b + (linhas[i + 1] - b) * 0.3));
  return linhas.map((_, i) => [i === 0 ? 0 : divisas[i - 1], i === linhas.length - 1 ? altura : divisas[i]]);
}

/**
 * Mede as letras sem as inclinações 3D da rolagem: tira por um instante o transform dos ancestrais
 * (inline; nada é pintado no meio) e devolve. Sem isso, a máscara sairia torta se o título estivesse girado.
 */
function semInclinacao<T>(texto: HTMLElement, medir: () => T): T {
  const guardados: Array<[HTMLElement, string]> = [];
  for (let el: HTMLElement | null = texto; el; el = el.parentElement) {
    if (getComputedStyle(el).transform === "none") continue;
    guardados.push([el, el.style.transform]);
    el.style.transform = "none";
  }
  try {
    return medir();
  } finally {
    for (const [el, antes] of guardados) el.style.transform = antes;
  }
}

/** Devolve a vez ao navegador entre as etapas pesadas (nenhuma tarefa longa travando a página). */
const pausa = () => new Promise<void>((r) => setTimeout(r, 0));

/** Mede (na hora, para não pegar a página mudando no meio) e calcula a máscara em etapas, com pausas. */
export async function desenharMascara(texto: HTMLElement, dpr: number): Promise<Mascara> {
  const { origem, lista } = semInclinacao(texto, () => {
    const caixa = texto.getBoundingClientRect();
    return { origem: caixa, lista: caracteres(texto, caixa) };
  });
  const emPx = parseFloat(getComputedStyle(texto).fontSize);
  const largura = Math.max(1, Math.ceil(texto.offsetWidth || origem.width));
  const altura = Math.max(1, Math.ceil((texto.offsetHeight || origem.height) + CALDA.folgaBaixo * emPx));

  const larguraPx = Math.ceil(largura * dpr);
  const alturaPx = Math.ceil(altura * dpr);
  const alfa = document.createElement("canvas");
  alfa.width = larguraPx;
  alfa.height = alturaPx;
  const ctx = alfa.getContext("2d", { willReadFrequently: true })!;
  ctx.scale(dpr, dpr);
  ctx.textBaseline = "alphabetic";
  const bases: number[] = [];
  for (const c of lista) {
    ctx.font = c.fonte;
    ctx.fillStyle = c.italico ? "#f00" : "#fff";
    const m = ctx.measureText(c.ch);
    // a caixa do caractere no DOM tem a altura de ascendente + descendente da fonte, centrada na linha
    const conteudo = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
    const base = c.topo + (c.alturaCaixa - conteudo) / 2 + m.fontBoundingBoxAscent;
    bases.push(base);
    ctx.fillText(c.ch, c.x, base);
  }

  await pausa();
  const rgba = ctx.getImageData(0, 0, larguraPx, alturaPx).data;
  const so = new Uint8ClampedArray(larguraPx * alturaPx);
  for (let i = 0; i < so.length; i++) so[i] = rgba[i * 4 + 3];
  const linhas = faixasDasLinhas(bases, emPx, altura);
  const faixas = (linhas.length ? linhas : [[0, altura] as [number, number]]).map(
    ([a, b]) => [Math.round(a * dpr), Math.round(b * dpr)] as [number, number],
  );
  await pausa();
  const dados = mapaDaLetra(so, larguraPx, alturaPx, faixas);
  await pausa();
  const raioRelevo = Math.max(1, Math.round(RAIO_RELEVO * emPx * dpr));
  const relevo = suavizarAlfa(so, larguraPx, alturaPx, raioRelevo);
  return { alfa, dados, relevo, largura, altura, larguraPx, alturaPx, emPx, faixas: faixas.length };
}
