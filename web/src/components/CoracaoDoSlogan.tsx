"use client";

import { type RefObject, useEffect, useRef, useState } from "react";
import { frenteDe } from "@/lib/abelhas";
import { type Ponto, caminhoSvg, pontosDoCoracao } from "@/lib/coracao";

type Props = {
  /** o título da abertura (o coração contorna a palavra em itálico dele) */
  titulo: RefObject<HTMLElement | null>;
  /** a abelhinha pousada no fim do slogan: é ela que desenha */
  abelha: RefObject<HTMLImageElement | null>;
};

const DURACAO = 3600; // ms: vai até o coração, contorna e volta
const IDA = 0.14;
const VOLTA = 0.86;
const COR = "#e2453c";

/**
 * Depois que a abelha da abertura pousa, ela decola, contorna "coração" deixando um rastro pontilhado
 * em forma de coração e volta para o lugar; o coração se enche de leve. Uma vez por visita. Com
 * movimento reduzido, o coração já aparece desenhado e a abelha não sai do lugar.
 */
export function CoracaoDoSlogan({ titulo, abelha }: Props) {
  const [desenho, setDesenho] = useState<{ d: string; comprimento: number } | null>(null);
  const traco = useRef<SVGPathElement>(null);
  const recheio = useRef<SVGPathElement>(null);
  const desenhoSvg = useRef<SVGSVGElement>(null);
  const pontos = useRef<Ponto[]>([]);
  const [pronto, setPronto] = useState(false);

  // geometria: coração em volta da palavra em itálico (refeita se a tela mudar)
  useEffect(() => {
    const h1 = titulo.current;
    if (!h1) return;
    const medir = () => {
      const palavra = h1.querySelector("em");
      if (!palavra) return;
      const t = h1.getBoundingClientRect();
      const r = palavra.getBoundingClientRect();
      // a palavra fica na parte larga do coração: abaixo da covinha de cima (24% da altura) e acima de
      // onde ele afina para a ponta; o coração passa um pouco das letras em todos os lados
      const caixa = {
        x: r.left - t.left - r.width * 0.25,
        y: r.top - t.top - r.height * 0.5,
        largura: r.width * 1.5,
        altura: r.height * 2.1,
      };
      const p = pontosDoCoracao(caixa, 140);
      pontos.current = p;
      let comprimento = 0;
      for (let i = 1; i < p.length; i++) comprimento += Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y);
      setDesenho({ d: caminhoSvg(p), comprimento });
    };
    void document.fonts.ready.then(medir);
    const obs = new ResizeObserver(medir);
    obs.observe(h1);
    return () => obs.disconnect();
  }, [titulo]);

  // o voo: espera a abelha pousar, decola, contorna e volta (uma vez)
  useEffect(() => {
    const bee = abelha.current;
    const h1 = titulo.current;
    const linha = traco.current;
    const cheio = recheio.current;
    const svg = desenhoSvg.current;
    if (!desenho || pronto || !bee || !h1 || !linha || !cheio || !svg) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // sem voo: o coração já aparece desenhado
      linha.style.strokeDashoffset = "0";
      cheio.style.opacity = "1";
      svg.dataset.coracao = "pronto";
      return;
    }
    let cancelado = false;
    let espera: ReturnType<typeof setTimeout>;
    const animacoes: Animation[] = [];
    const voar = () => {
      if (cancelado) return;
      const p = pontos.current;
      const t = h1.getBoundingClientRect();
      const b = bee.getBoundingClientRect();
      const repouso = { x: b.left + b.width / 2 - t.left, y: b.top + b.height / 2 - t.top };
      // distância acumulada: a abelha anda em velocidade constante, junto com o rastro
      const dist = [0];
      for (let i = 1; i < p.length; i++) dist.push(dist[i - 1] + Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y));
      const total = dist[dist.length - 1];
      let anterior = 12;
      const virar = (a: number) => {
        while (a - anterior > 180) a -= 360;
        while (a - anterior < -180) a += 360;
        anterior = a;
        return a;
      };
      const quadro = (q: Ponto, angulo: number, offset: number): Keyframe => ({
        offset,
        transform: `translate(${(q.x - repouso.x).toFixed(1)}px, ${(q.y - repouso.y).toFixed(1)}px) rotate(${angulo.toFixed(1)}deg)`,
      });
      const quadros: Keyframe[] = [{ offset: 0, transform: "translate(0px, 0px) rotate(12deg)" }];
      const passo = Math.max(1, Math.floor(p.length / 60));
      for (let i = 0; i < p.length; i += passo) {
        const prox = p[Math.min(i + 1, p.length - 1)];
        const ant = p[Math.max(i - 1, 0)];
        const angulo = virar(frenteDe({ x: prox.x - ant.x, y: prox.y - ant.y }));
        quadros.push(quadro(p[i], angulo, IDA + (VOLTA - IDA) * (dist[i] / total)));
      }
      quadros.push({ offset: 1, transform: `translate(0px, 0px) rotate(${virar(12)}deg)` });
      animacoes.push(bee.animate(quadros, { duration: DURACAO, easing: "ease-in-out" }));
      animacoes.push(
        linha.animate([{ strokeDashoffset: desenho.comprimento }, { strokeDashoffset: 0 }], {
          duration: DURACAO * (VOLTA - IDA),
          delay: DURACAO * IDA,
          easing: "ease-in-out",
          fill: "forwards",
        }),
      );
      animacoes.push(
        cheio.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: DURACAO * VOLTA, fill: "forwards" }),
      );
      svg.dataset.coracao = "desenhando";
      void animacoes[0].finished.then(() => {
        if (cancelado) return;
        svg.dataset.coracao = "pronto";
        setPronto(true);
      }, () => {});
    };
    // espera a entrada da abelha (CSS) terminar e um respiro
    void Promise.all(bee.getAnimations().map((a) => a.finished))
      .catch(() => {})
      .then(() => {
        espera = setTimeout(voar, 700);
      });
    return () => {
      cancelado = true;
      clearTimeout(espera);
    };
  }, [desenho, pronto, abelha, titulo]);

  if (!desenho) return null;
  return (
    <svg ref={desenhoSvg} aria-hidden="true" data-coracao className="pointer-events-none absolute top-0 left-0 -z-[1] size-full overflow-visible">
      <defs>
        {/* o rastro aparece aos poucos: uma linha cheia que se desenha serve de máscara para o pontilhado */}
        <mask id="mascara-coracao" maskUnits="userSpaceOnUse" x="-9999" y="-9999" width="19998" height="19998">
          <path
            ref={traco}
            d={desenho.d}
            fill="none"
            stroke="white"
            strokeWidth={10}
            strokeLinecap="round"
            strokeDasharray={desenho.comprimento}
            strokeDashoffset={pronto ? 0 : desenho.comprimento}
          />
        </mask>
      </defs>
      <path ref={recheio} d={desenho.d} fill={COR} fillOpacity={0.13} style={{ opacity: pronto ? 1 : 0 }} />
      <path
        d={desenho.d}
        fill="none"
        stroke={COR}
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray="0.1 9"
        mask="url(#mascara-coracao)"
      />
    </svg>
  );
}
