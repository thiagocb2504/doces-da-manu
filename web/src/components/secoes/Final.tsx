"use client";

import { motion, useAnimation } from "motion/react";
import { useEffect } from "react";
import { BotaoWhatsApp } from "@/components/BotaoWhatsApp";
import { Imagem } from "@/components/Imagem";
import { INSTAGRAM_URL } from "@/lib/contato";
import { TEXTOS } from "@/lib/conteudo";
import { motionTokens } from "@/lib/movimento";

/** Pulso discreto no botão; para com a aba escondida (motion-advanced, regra 2). */
function usePulso() {
  const controles = useAnimation();
  useEffect(() => {
    const pulsar = () =>
      controles.start({
        scale: [1, motionTokens.scale.pop, 1],
        transition: { duration: 2.4, repeat: Infinity, repeatDelay: 1.2, ease: "easeInOut" },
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

export function Final() {
  const pulso = usePulso();
  const ano = new Date().getFullYear();

  return (
    <section id="final" className="flex min-h-svh flex-col bg-chocolate text-creme">
      <div className="wrap grid flex-1 items-center gap-12 py-24 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="text-5xl leading-tight sm:text-6xl lg:text-7xl">{TEXTOS.final.titulo}</h2>
          <p className="mt-6 max-w-md text-lg text-caramelo-claro">{TEXTOS.final.texto}</p>
          <motion.div animate={pulso} className="mt-10 inline-block origin-left">
            <BotaoWhatsApp variante="grande">{TEXTOS.final.botao}</BotaoWhatsApp>
          </motion.div>
          <p className="mt-8">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center font-medium text-mel underline decoration-mel/40 underline-offset-4 transition-colors hover:decoration-mel"
            >
              {TEXTOS.final.instagram}
            </a>
          </p>
        </div>

        <div className="mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-[2rem] lg:mr-0">
          <Imagem
            nome="foto-10"
            alt="Brigadeiros de chocolate em formato de ovinho, cobertos de granulado"
            sizes="(min-width: 1024px) 30vw, 90vw"
            className="size-full object-cover"
          />
        </div>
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
