"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";
import { BotaoWhatsApp } from "@/components/BotaoWhatsApp";
import { Imagem } from "@/components/Imagem";
import { ALT_FOTOS_FESTAS, FOTOS_FESTAS, TEXTOS } from "@/lib/conteudo";
import { MENSAGENS } from "@/lib/contato";

/**
 * A faixa de fotos anda para o lado enquanto a seção fica presa na tela,
 * como uma bandeirinha de festa. Com movimento reduzido (variantes motion-reduce do CSS,
 * iguais no HTML exportado e no navegador) vira uma faixa que se rola com o dedo.
 */
export function FestasEventos() {
  const secao = useRef<HTMLElement>(null);
  const faixa = useRef<HTMLDivElement>(null);
  const reduzir = useReducedMotion();
  const [distancia, setDistancia] = useState(0);

  useLayoutEffect(() => {
    const medir = () => {
      const el = faixa.current;
      if (el) setDistancia(Math.max(0, el.scrollWidth - window.innerWidth));
    };
    medir();
    window.addEventListener("resize", medir);
    return () => window.removeEventListener("resize", medir);
  }, []);

  const { scrollYProgress } = useScroll({ target: secao, offset: ["start start", "end end"] });
  // Valor ligado à rolagem: o MotionConfig não o alcança, então o movimento reduzido é checado aqui.
  const x = useTransform(scrollYProgress, [0.1, 0.9], [0, reduzir ? 0 : -distancia]);

  return (
    <section
      id="festas"
      ref={secao}
      className="relative h-[260svh] bg-superficie [overflow-x:clip] motion-reduce:h-auto motion-reduce:py-24"
    >
      <div className="sticky top-0 flex h-svh flex-col justify-center-safe overflow-hidden py-12 max-sm:[@media(max-height:740px)]:py-5 motion-reduce:static motion-reduce:h-auto motion-reduce:overflow-visible motion-reduce:py-0">
        <div className="wrap grid gap-6 max-sm:[@media(max-height:740px)]:gap-3 lg:grid-cols-2 lg:items-end lg:gap-16">
          <div>
            <p className="rotulo">{TEXTOS.festas.rotulo}</p>
            <h2 className="mt-4 text-4xl leading-tight sm:text-5xl max-sm:[@media(max-height:740px)]:mt-2 max-sm:[@media(max-height:740px)]:text-3xl">{TEXTOS.festas.titulo}</h2>
          </div>
          <div className="text-lg max-sm:[@media(max-height:740px)]:text-base">
            <p>{TEXTOS.festas.barraca}</p>
            <p className="mt-4 max-sm:[@media(max-height:740px)]:mt-2">{TEXTOS.festas.encomenda}</p>
            <BotaoWhatsApp variante="principal" mensagem={MENSAGENS.festa} className="mt-6 max-sm:[@media(max-height:740px)]:mt-4">
              {TEXTOS.festas.botao}
            </BotaoWhatsApp>
          </div>
        </div>

        <motion.div
          ref={faixa}
          style={{ x }}
          className="mt-10 max-sm:[@media(max-height:740px)]:mt-5 flex w-max gap-4 px-5 sm:gap-6 sm:px-8 lg:px-[max(2rem,calc((100vw-75rem)/2+2rem))] motion-reduce:w-auto motion-reduce:max-w-full motion-reduce:snap-x motion-reduce:overflow-x-auto motion-reduce:pb-4"
        >
          {FOTOS_FESTAS.map((foto) => (
            <div
              key={foto}
              className="aspect-[3/4] h-[34svh] max-sm:[@media(max-height:740px)]:h-[24svh] shrink-0 lg:h-[50svh] snap-start overflow-hidden rounded-2xl bg-chocolate/10 sm:h-[40svh]"
            >
              <Imagem
                nome={foto}
                alt={ALT_FOTOS_FESTAS[foto]}
                sizes="(min-width: 640px) 30vw, 60vw"
                className="size-full object-cover"
              />
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
