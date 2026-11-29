"use client";

import { motion, useAnimation } from "motion/react";
import { useEffect } from "react";
import { siInstagram } from "simple-icons";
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

/** `ano` vem da página (componente de servidor): fica fixo no build, igual no HTML e no navegador. */
export function Final({ ano }: { ano: number }) {
  const pulso = usePulso();

  return (
    <section id="final" className="flex min-h-svh flex-col bg-chocolate text-creme">
      <div className="wrap grid flex-1 items-center gap-12 py-24 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
        <div>
          <h2 className="text-4xl leading-tight sm:text-5xl">{TEXTOS.final.titulo}</h2>
          <p className="mt-6 max-w-md text-lg">{TEXTOS.final.texto}</p>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <motion.div animate={pulso} className="origin-center">
              <BotaoWhatsApp variante="principal">{TEXTOS.final.botao}</BotaoWhatsApp>
            </motion.div>
            {/* Par do botão principal: mesmo formato, altura e pulso, só contorno */}
            <motion.div animate={pulso} className="origin-center">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="botao-contorno min-h-12 gap-2.5 px-6 text-base"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="currentColor">
                  <path d={siInstagram.path} />
                </svg>
                <span>{TEXTOS.final.instagram}</span>
              </a>
            </motion.div>
          </div>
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
