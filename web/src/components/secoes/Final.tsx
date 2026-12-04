"use client";

import { motion, useAnimation } from "motion/react";
import { type RefObject, useEffect, useRef } from "react";
import { siInstagram } from "simple-icons";
import { BotaoWhatsApp } from "@/components/BotaoWhatsApp";
import { Inclina } from "@/components/Inclina";
import { Profundidade } from "@/components/Profundidade";
import { Peca3D } from "@/components/Peca3D";
import { Titulo } from "@/components/Titulo";
import { INSTAGRAM_URL } from "@/lib/contato";
import { TEXTOS } from "@/lib/conteudo";
import { motionTokens } from "@/lib/movimento";
import { caminho } from "@/lib/caminho";

/** Pulso discreto no botão; para com a aba escondida (motion-advanced, regra 2). */
function usePulso() {
  const controles = useAnimation();
  useEffect(() => {
    const pulsar = () =>
      controles.start({
        scale: [1, motionTokens.scale.pop, 1],
        transition: {
          duration: 2.4,
          repeat: Infinity,
          repeatDelay: 1.2,
          ease: "easeInOut",
        },
      });
    const aoMudarVisibilidade = () => {
      if (document.visibilityState === "hidden") controles.stop();
      else void pulsar();
    };
    void pulsar();
    document.addEventListener("visibilitychange", aoMudarVisibilidade);
    return () => {
      controles.stop();
      document.removeEventListener("visibilitychange", aoMudarVisibilidade);
    };
  }, [controles]);
  return controles;
}

/** O vídeo de fundo só baixa e toca quando a seção chega perto da tela; pausa quando sai. */
function useVideoPerto(video: RefObject<HTMLVideoElement | null>) {
  useEffect(() => {
    const el = video.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) void el.play().catch(() => {});
        else el.pause();
      },
      { rootMargin: "200px 0px" },
    );
    observador.observe(el);
    return () => observador.disconnect();
  }, [video]);
}

/** `ano` vem da página (componente de servidor): fica fixo no build, igual no HTML e no navegador. */
export function Final({ ano }: { ano: number }) {
  const pulso = usePulso();
  const video = useRef<HTMLVideoElement>(null);
  useVideoPerto(video);

  return (
    <section
      id="final"
      className="no-escuro flex min-h-svh flex-col bg-chocolate text-creme"
    >
      <div className="wrap grid flex-1 items-center gap-12 py-28 lg:grid-cols-12 lg:gap-x-8">
        <div className="lg:col-span-7">
          <h2 className="titulo-secao text-[3rem] sm:text-6xl lg:text-[5.5rem]">
            <Titulo texto={TEXTOS.final.titulo} fundo="escuro" />
          </h2>
          <p className="mt-8 max-w-md text-lg"><Profundidade como="span" eixo="texto" className="block">{TEXTOS.final.texto}</Profundidade></p>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <motion.div animate={pulso} className="origin-center">
              <BotaoWhatsApp variante="principal">
                {TEXTOS.final.botao}
              </BotaoWhatsApp>
            </motion.div>
            {/* Par do botão principal: mesmo formato, altura e pulso, só contorno */}
            <motion.div animate={pulso} className="origin-center">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="botao-contorno min-h-12 gap-2.5 px-6 text-base"
              >
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="size-5"
                  fill="currentColor"
                >
                  <path d={siInstagram.path} />
                </svg>
                <span>{TEXTOS.final.instagram}</span>
              </a>
            </motion.div>
            {/* brigadeiro para girar com o dedo ou o mouse */}
            <Peca3D cena="brigadeiro-arrastavel" reserva="foto-13" className="size-28 sm:size-32" />
          </div>
        </div>

        {/* Vídeo vertical da mesa de doces, numa moldura do tamanho dele (nítido, como um Reels) */}
        <Profundidade
          lado="direita"
          className="mx-auto w-full max-w-xs lg:col-span-4 lg:col-start-9 lg:max-w-none motion-reduce:hidden"
        >
          <Inclina className="aspect-[9/16] overflow-hidden rounded-[2rem] bg-chocolate-claro">
            <video
              ref={video}
              aria-hidden="true"
              className="size-full object-cover"
              muted
              loop
              playsInline
              preload="none"
            >
              <source src={caminho("/video/mesa.mp4")} type="video/mp4" />
            </video>
          </Inclina>
        </Profundidade>
      </div>

      <footer className="wrap">
        <div className="flex flex-col gap-2 border-t border-creme/15 py-6 text-sm text-caramelo-claro sm:flex-row sm:justify-between">
          <span>
            © {ano} {TEXTOS.marca}
          </span>
          <span>{TEXTOS.comoEncomendar.regiao}</span>
        </div>
      </footer>
    </section>
  );
}
