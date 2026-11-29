"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { BotaoWhatsApp } from "@/components/BotaoWhatsApp";
import { Imagem } from "@/components/Imagem";
import { ALT_FOTOS_FESTAS, SLOGAN, TEXTOS } from "@/lib/conteudo";
import { motionTokens, springs } from "@/lib/movimento";

const PALAVRAS = SLOGAN.split(" ");
const ATRASO_TEXTO = 0.45; // depois da logo

export function Abertura() {
  const secao = useRef<HTMLElement>(null);
  const reduzir = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: secao, offset: ["start start", "end start"] });
  // A foto se aproxima enquanto a abertura sai da tela; parada para quem pede menos movimento.
  const escala = useTransform(scrollYProgress, [0, 1], [1, reduzir ? 1 : 1.18]);

  return (
    <section
      id="abertura"
      ref={secao}
      data-enter
      className="relative isolate flex min-h-svh items-end overflow-hidden lg:items-center"
    >
      {/* Foto: fundo inteiro no celular, metade direita no computador */}
      <div className="absolute inset-0 -z-10 lg:inset-y-0 lg:right-0 lg:left-1/2">
        <motion.div className="size-full" style={{ scale: escala }}>
          <Imagem
            nome="foto-06"
            alt={ALT_FOTOS_FESTAS["foto-06"]}
            sizes="(min-width: 1024px) 50vw, 100vw"
            prioridade
            className="size-full object-cover"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-chocolate via-chocolate/55 to-chocolate/10 lg:hidden" />
      </div>

      <div className="wrap grid pt-28 pb-12 lg:grid-cols-2 lg:py-24">
        <div className="max-w-xl text-creme lg:pr-12 lg:text-chocolate">
          <motion.img
            src="/img/logo-manu.png"
            alt="Logo da Manu Doces Gourmet"
            width={160}
            height={166}
            className="mb-8 w-24 drop-shadow-sm sm:w-32 lg:w-40"
            initial={{ opacity: 0, rotate: reduzir ? 0 : -120, scale: reduzir ? 1 : 0.6 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            transition={springs.gentle}
          />

          <h1 className="relative w-fit text-[2.6rem] leading-[1.05] sm:text-6xl lg:text-7xl">
            {PALAVRAS.map((palavra, i) => (
              <motion.span
                key={palavra + i}
                className="inline-block"
                initial={{ opacity: 0, y: reduzir ? 0 : motionTokens.distance.lg }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: motionTokens.duration.slow,
                  ease: motionTokens.easing.smooth,
                  delay: reduzir ? 0 : ATRASO_TEXTO + i * motionTokens.stagger,
                }}
              >
                {palavra}
                {i < PALAVRAS.length - 1 ? " " : ""}
              </motion.span>
            ))}
            {/* A abelhinha voa um trecho curto e pousa no fim do slogan */}
            <motion.img
              src="/img/abelha.png"
              alt=""
              aria-hidden="true"
              width={56}
              height={39}
              className="absolute -top-6 right-0 w-11 sm:-top-8 sm:w-14 lg:-right-4"
              initial={{ opacity: 0, x: reduzir ? 0 : -220, y: reduzir ? 0 : 90, rotate: reduzir ? 0 : -25 }}
              animate={
                reduzir
                  ? { opacity: 1 }
                  : { opacity: [0, 1, 1, 1], x: [-220, -120, -40, 0], y: [90, -10, 30, 0], rotate: [-25, 10, -8, 12] }
              }
              transition={{ duration: 1.6, ease: "easeInOut", delay: ATRASO_TEXTO + 0.2 }}
            />
          </h1>

          <motion.div
            initial={{ opacity: 0, y: reduzir ? 0 : motionTokens.distance.md }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: motionTokens.duration.slow,
              ease: motionTokens.easing.smooth,
              delay: reduzir ? 0 : ATRASO_TEXTO + 0.4,
            }}
          >
            <p className="mt-6 max-w-md text-lg text-creme/90 lg:text-caramelo">{TEXTOS.abertura.chamada}</p>
            <BotaoWhatsApp variante="principal" className="mt-8">
              {TEXTOS.abertura.botao}
            </BotaoWhatsApp>
            <p className="mt-5 text-sm font-medium text-creme/80 lg:text-caramelo">{TEXTOS.abertura.fato}</p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
