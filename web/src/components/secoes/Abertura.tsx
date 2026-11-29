"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { type CSSProperties, useRef } from "react";
import { BotaoWhatsApp } from "@/components/BotaoWhatsApp";
import { Imagem } from "@/components/Imagem";
import { ALT_FOTOS_FESTAS, SLOGAN, TEXTOS } from "@/lib/conteudo";

const PALAVRAS = SLOGAN.split(" ");

/**
 * A entrada da abertura é CSS puro (classes entrada-* do globals.css): começa no primeiro desenho
 * da página, sem esperar o JavaScript, para o texto principal aparecer cedo no celular (LCP).
 * A aproximação da foto com a rolagem continua no Motion.
 */
export function Abertura() {
  const secao = useRef<HTMLElement>(null);
  const reduzir = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: secao, offset: ["start start", "end start"] });
  // A foto se aproxima enquanto a abertura sai da tela. Valor ligado à rolagem: o MotionConfig
  // não o alcança, então o movimento reduzido é checado aqui (só no navegador, sem divergência).
  const escala = useTransform(scrollYProgress, [0, 1], [1, reduzir ? 1 : 1.18]);

  return (
    <section
      id="abertura"
      ref={secao}
      data-enter
      className="relative isolate flex min-h-svh items-end overflow-hidden lg:items-center"
    >
      {/* Foto: fundo inteiro no celular, metade direita no computador */}
      <div className="absolute inset-0 -z-10 overflow-hidden lg:inset-y-0 lg:right-0 lg:left-1/2">
        <motion.div className="size-full" style={{ scale: escala }}>
          <Imagem
            nome="foto-06"
            alt={ALT_FOTOS_FESTAS["foto-06"]}
            sizes="(min-width: 1024px) 50vw, max(100vw, 75svh)"
            prioridade
            className="size-full object-cover"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-chocolate via-chocolate/55 to-chocolate/10 lg:hidden" />
      </div>

      <div className="wrap grid pt-28 pb-12 lg:grid-cols-2 lg:py-24">
        <div className="max-w-xl text-creme lg:pr-12 lg:text-chocolate">
          {/* eslint-disable-next-line @next/next/no-img-element -- export estático */}
          <img
            src="/img/logo-manu-320.webp"
            alt="Logo da Manu Doces Gourmet"
            width={160}
            height={166}
            className="entrada-logo mb-8 w-24 drop-shadow-sm sm:w-32 lg:w-40"
          />

          <h1 className="relative w-fit text-[2.6rem] leading-[1.05] sm:text-6xl lg:text-7xl">
            {PALAVRAS.map((palavra, i) => (
              <span
                key={palavra + i}
                className="entrada-palavra inline-block"
                style={{ "--i": i } as CSSProperties}
              >
                {palavra}
                {i < PALAVRAS.length - 1 ? "\u00a0" : ""}
              </span>
            ))}
            {/* A abelhinha voa um trecho curto e pousa no fim do slogan */}
            {/* eslint-disable-next-line @next/next/no-img-element -- export estático */}
            <img
              src="/img/abelha-112.webp"
              alt=""
              aria-hidden="true"
              width={56}
              height={39}
              className="entrada-abelha absolute -top-6 right-0 w-11 sm:-top-8 sm:w-14 lg:-right-4"
            />
          </h1>

          <div className="entrada-texto">
            <p className="mt-6 max-w-md text-lg text-creme lg:text-chocolate">{TEXTOS.abertura.chamada}</p>
            <BotaoWhatsApp variante="principal" className="mt-8">
              {TEXTOS.abertura.botao}
            </BotaoWhatsApp>
            <p className="mt-5 text-sm font-medium text-creme lg:text-chocolate">{TEXTOS.abertura.fato}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
