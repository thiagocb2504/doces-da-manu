"use client";

import { useEffect, useRef } from "react";
import { caminho } from "@/lib/caminho";
import { QUADROS_CAIXA, arquivoDoQuadro, quadroDaCaixa } from "@/lib/caixaQueAbre";

const PERTO = "600px 0px";
const LARGURA = 720;
const ALTURA = 405;

/**
 * Caixinha da Manu (fotos do vídeo dela) que abre conforme a página rola, como a tampa de uma caixa de
 * verdade; rolando para cima, fecha de novo. O fundo das fotos é branco e some no fundo da página
 * (multiplicar). Os quadros só baixam quando a caixinha chega perto e são desenhados já decodificados
 * num canvas: trocar o `src` de uma imagem a cada quadro faz piscar. Com movimento reduzido, já aparece
 * aberta.
 */
export function CaixaAbrindo({ className = "" }: { className?: string }) {
  const caixa = useRef<HTMLDivElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const foto = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = caixa.current;
    const canvas = tela.current;
    const img = foto.current;
    const ctx = canvas?.getContext("2d");
    if (!el || !canvas || !img || !ctx) return;
    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const quadros: Array<HTMLImageElement | undefined> = [];
    let desenhado = -1;
    const desenhar = (i: number) => {
      const q = quadros[i];
      if (!q || i === desenhado) return;
      ctx.drawImage(q, 0, 0, LARGURA, ALTURA); // a foto cobre o canvas inteiro: nada some entre um e outro
      desenhado = i;
      el.dataset.quadro = String(i);
      if (canvas.hidden) {
        canvas.hidden = false;
        img.hidden = true; // a primeira foto (do HTML) sai só quando o canvas já tem desenho
      }
    };

    let pedido = 0;
    const alvo = () => {
      if (reduzir) return QUADROS_CAIXA - 1;
      const r = el.getBoundingClientRect();
      return quadroDaCaixa((window.innerHeight - r.top) / (window.innerHeight + r.height));
    };
    const atualizar = () => {
      pedido = 0;
      let i = alvo();
      while (i > 0 && !quadros[i]) i--; // quadro ainda baixando: fica no último que já chegou
      desenhar(i);
    };
    const aoRolar = () => {
      if (!pedido) pedido = requestAnimationFrame(atualizar);
    };

    const baixar = (i: number) => {
      const q = new Image();
      q.src = caminho(arquivoDoQuadro(i));
      void q
        .decode()
        .then(() => {
          quadros[i] = q;
          aoRolar();
        })
        .catch(() => {});
    };

    let baixando = false;
    const perto = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) {
          window.removeEventListener("scroll", aoRolar);
          return;
        }
        if (!reduzir) window.addEventListener("scroll", aoRolar, { passive: true });
        if (baixando) return aoRolar();
        baixando = true;
        if (reduzir) return baixar(QUADROS_CAIXA - 1);
        for (let i = 0; i < QUADROS_CAIXA; i++) baixar(i);
      },
      { rootMargin: PERTO },
    );
    perto.observe(el);
    return () => {
      perto.disconnect();
      window.removeEventListener("scroll", aoRolar);
      cancelAnimationFrame(pedido);
    };
  }, []);

  const visual =
    "size-full object-contain mix-blend-multiply [mask-image:radial-gradient(ellipse_at_50%_55%,black_55%,transparent_90%)]";
  return (
    <div ref={caixa} aria-hidden="true" data-caixa-abrindo data-pouso="0.5 0.3" className={`aspect-video ${className}`}>
      <canvas ref={tela} width={LARGURA} height={ALTURA} hidden className={visual} />
      {/* eslint-disable-next-line @next/next/no-img-element -- export estático; some quando o canvas desenha */}
      <img
        ref={foto}
        src={caminho(arquivoDoQuadro(0))}
        alt=""
        width={LARGURA}
        height={ALTURA}
        loading="lazy"
        className={visual}
      />
    </div>
  );
}
