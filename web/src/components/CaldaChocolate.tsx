"use client";

import { type RefObject, useEffect, useRef } from "react";

type Props = {
  /** o elemento com o texto do título (a calda é desenhada por cima dele) */
  alvo: RefObject<HTMLElement | null>;
  fundo: "claro" | "escuro";
  semente: number;
  /** título da abertura: só monta depois de a página carregar (não atrasa o primeiro desenho) */
  tardio?: boolean;
};

const PERTO = "200px 0px";
const LONGE = "600px 0px";

/**
 * Calda de chocolate 3D por cima das letras (enfeite, escondido dos leitores de tela).
 * Monta quando o título chega perto da tela e desmonta quando fica longe, para nunca haver muitos
 * desenhos WebGL ao mesmo tempo. Sem WebGL2, não aparece nada e a letra fica na cor sólida.
 */
export function CaldaChocolate({ alvo, fundo, semente, tardio = false }: Props) {
  const caixa = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = caixa.current;
    const texto = alvo.current;
    if (!el || !texto) return;
    let desmontar: (() => void) | undefined;
    let montando = false;
    let perto = false;
    let vivo = true;

    const tirar = () => {
      desmontar?.();
      desmontar = undefined;
    };
    const montar = async () => {
      if (desmontar || montando) return;
      montando = true;
      try {
        await document.fonts.ready;
        const { criarCenaCalda } = await import("@/lib/cenaCalda");
        if (!vivo || !perto) return;
        const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const tirarCena = await criarCenaCalda(texto, el, { fundo, semente, reduzir });
        // saiu de perto (ou desmontou) enquanto montava: desfaz na hora
        if (!vivo || !perto) tirarCena();
        else desmontar = tirarCena;
      } catch {
        // sem WebGL2: fica só a letra
      } finally {
        montando = false;
      }
    };

    const chegou = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        perto = true;
        void montar();
      },
      { rootMargin: PERTO },
    );
    const saiu = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) return;
        perto = false;
        tirar();
      },
      { rootMargin: LONGE },
    );
    const observar = () => {
      if (!vivo) return;
      chegou.observe(texto);
      saiu.observe(texto);
    };
    // título da abertura: espera a página terminar de carregar e um momento livre do navegador
    let ocioso = 0;
    let espera = 0;
    const depoisDeCarregar = () => {
      if (typeof window.requestIdleCallback === "function") ocioso = window.requestIdleCallback(observar, { timeout: 1500 });
      else espera = setTimeout(observar, 200) as unknown as number; // Safari antigo
    };
    if (!tardio) observar();
    else if (document.readyState === "complete") depoisDeCarregar();
    else window.addEventListener("load", depoisDeCarregar, { once: true });

    return () => {
      vivo = false;
      window.removeEventListener("load", depoisDeCarregar);
      if (ocioso) window.cancelIdleCallback(ocioso);
      clearTimeout(espera);
      chegou.disconnect();
      saiu.disconnect();
      tirar();
    };
  }, [alvo, fundo, semente, tardio]);

  return <span ref={caixa} data-calda aria-hidden="true" className="pointer-events-none absolute top-0 left-0" />;
}
