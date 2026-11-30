"use client";

import { useEffect, useRef, useState } from "react";
import FlexCarousel from "@/components/FlexCarousel";
import { Imagem } from "@/components/Imagem";
import { ALT_FOTOS_FESTAS, FOTOS_FESTAS, TITULOS_FESTAS } from "@/lib/conteudo";
import { caminho } from "@/lib/caminho";

const ITENS = FOTOS_FESTAS.map((foto) => ({
  src: caminho(`/img/${foto}-800.webp`),
  alt: ALT_FOTOS_FESTAS[foto],
  title: TITULOS_FESTAS[foto],
}));

/** Esteira: devagar o bastante para ver cada foto (~7 s para atravessar a tela). */
const VELOCIDADE_ESTEIRA = 40; // px por segundo

/**
 * Carrossel das festas (FlexCarousel, WebGL2) andando como esteira, sem parar com o mouse em cima.
 * Só monta quando a seção chega perto da tela (as fotos não pesam na abertura) e,
 * sem WebGL2, mostra uma faixa simples de fotos que se rola com o dedo.
 */
export function CarrosselFestas() {
  const caixa = useRef<HTMLDivElement>(null);
  const [perto, setPerto] = useState(false);
  const [semWebgl, setSemWebgl] = useState(false);
  const [celular, setCelular] = useState(false);

  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return;
        setSemWebgl(!document.createElement("canvas").getContext("webgl2"));
        setCelular(window.matchMedia("(max-width: 639px)").matches);
        setPerto(true);
        observador.disconnect();
      },
      { rootMargin: "400px 0px" },
    );
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  return (
    <div ref={caixa} className="h-[52svh] min-h-[20rem] w-full text-chocolate sm:h-[min(72svh,38rem)] sm:min-h-[26rem]">
      {perto && !semWebgl && (
        <FlexCarousel
          items={ITENS}
          ariaLabel="Fotos dos doces e da barraca"
          preset="liquid"
          intro="rise"
          fit="portrait"
          cardHeight={celular ? 0.74 : 0.62}
          // fotos coladas, sem espaço em branco entre elas (cantos retos para não sobrar "dentes")
          gap={0}
          radius={0}
          squeeze={0}
          // Sem borrão: o "arco-íris" da lente (dispersão) espalhava a imagem onde a fileira curva.
          // A curvatura fica um pouco mais suave; o efeito de vidro continua.
          dispersion={0}
          // no celular a tela estreita exagera a curva: fica mais suave
          bend={celular ? 0.12 : 0.26}
          conveyor={VELOCIDADE_ESTEIRA}
          onUnsupported={() => setSemWebgl(true)}
          captureWheel={false}
          captions
          // o CSS do componente usa overscroll-behavior: contain, que segura a rolagem da página
          style={{ overscrollBehavior: "auto" }}
        />
      )}
      {perto && semWebgl && (
        <div className="flex h-full snap-x items-center gap-4 overflow-x-auto px-5 sm:px-8">
          {FOTOS_FESTAS.map((foto) => (
            <div key={foto} className="aspect-[3/4] h-[80%] shrink-0 snap-center overflow-hidden rounded-2xl">
              <Imagem nome={foto} alt={ALT_FOTOS_FESTAS[foto]} sizes="40vw" className="size-full object-cover" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
