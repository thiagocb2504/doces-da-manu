"use client";

import { type HTMLAttributes, useEffect, useRef, useState } from "react";
import { Imagem } from "@/components/Imagem";
import type { NomeCena, OpcoesCena } from "@/lib/3d/cenas";

type Props = HTMLAttributes<HTMLDivElement> & {
  cena: NomeCena;
  opcoes?: OpcoesCena;
  /** foto (de public/img) que aparece num círculo se o aparelho não tiver 3D */
  reserva?: string;
  [dado: `data-${string}`]: unknown;
};

const PERTO = "250px 0px";
const LONGE = "700px 0px";

/**
 * Peça 3D (enfeite, escondida dos leitores de tela). A cena e a biblioteca WebGL só baixam quando a peça
 * chega perto da tela, e a peça desmonta quando fica longe: nunca há muitos desenhos 3D ao mesmo tempo.
 * Só a peça de girar com o dedo recebe toques (e deixa a rolagem vertical com o navegador).
 */
export function Peca3D({ cena, opcoes = {}, reserva, className = "", ...resto }: Props) {
  const caixa = useRef<HTMLDivElement>(null);
  const [semWebgl, setSemWebgl] = useState(false);
  const arrastavel = cena === "brigadeiro-arrastavel";
  const cartoes = opcoes.cartoes;

  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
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
        const { CENAS } = await import("@/lib/3d/cenas");
        if (!vivo || !perto) return;
        desmontar = CENAS[cena](el, { cartoes });
      } catch {
        setSemWebgl(true);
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
    // nenhuma peça aparece na primeira tela: só começam depois de a página carregar E de a pessoa rolar
    // (ou tocar/teclar), num momento livre. Assim não disputam com o primeiro desenho da página.
    let ocioso = 0;
    let espera = 0;
    const GATILHOS = ["scroll", "pointerdown", "keydown"] as const;
    const observar = () => {
      if (!vivo) return;
      chegou.observe(el);
      saiu.observe(el);
    };
    const quandoLivre = () => {
      GATILHOS.forEach((g) => window.removeEventListener(g, quandoLivre));
      if (typeof window.requestIdleCallback === "function") ocioso = window.requestIdleCallback(observar, { timeout: 1000 });
      else espera = setTimeout(observar, 200) as unknown as number; // Safari antigo
    };
    const depoisDeCarregar = () => {
      if (window.scrollY > 0) return quandoLivre(); // a página já abriu rolada
      GATILHOS.forEach((g) => window.addEventListener(g, quandoLivre, { passive: true }));
    };
    if (document.readyState === "complete") depoisDeCarregar();
    else window.addEventListener("load", depoisDeCarregar, { once: true });
    return () => {
      vivo = false;
      window.removeEventListener("load", depoisDeCarregar);
      GATILHOS.forEach((g) => window.removeEventListener(g, quandoLivre));
      if (ocioso) window.cancelIdleCallback(ocioso);
      clearTimeout(espera);
      chegou.disconnect();
      saiu.disconnect();
      tirar();
    };
  }, [cena, cartoes]);

  return (
    <div
      ref={caixa}
      data-peca3d={cena}
      aria-hidden="true"
      className={`${arrastavel ? "touch-pan-y" : "pointer-events-none"} ${className}`}
      {...resto}
    >
      {semWebgl && reserva && <Imagem nome={reserva} alt="" sizes="16rem" className="size-full rounded-full object-cover" />}
    </div>
  );
}
