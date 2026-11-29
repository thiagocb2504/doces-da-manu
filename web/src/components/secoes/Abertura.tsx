"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { siInstagram } from "simple-icons";
import { BotaoWhatsApp } from "@/components/BotaoWhatsApp";
import GradientText from "@/components/GradientText";
import { Imagem } from "@/components/Imagem";
import { INSTAGRAM_URL } from "@/lib/contato";
import { ALT_FOTOS_FESTAS, SLOGAN, TEXTOS } from "@/lib/conteudo";
import { GRADIENTE_CLARO, GRADIENTE_ESCURO, GRADIENTE_MOVIMENTO } from "@/lib/gradientes";

const PALAVRAS = SLOGAN.split(" ");

/** true no computador (≥ 1024 px). Começa true para bater com o HTML exportado. */
function useTelaGrande() {
  const [grande, setGrande] = useState(true);
  useEffect(() => {
    const consulta = window.matchMedia("(min-width: 64rem)");
    const atualizar = () => setGrande(consulta.matches);
    atualizar();
    consulta.addEventListener("change", atualizar);
    return () => consulta.removeEventListener("change", atualizar);
  }, []);
  return grande;
}

/**
 * A entrada da abertura é CSS puro (classes entrada-* do globals.css): começa no primeiro desenho
 * da página, sem esperar o JavaScript, para o texto principal aparecer cedo no celular (LCP).
 * A aproximação da imagem com a rolagem continua no Motion.
 */
export function Abertura() {
  const secao = useRef<HTMLElement>(null);
  const reduzir = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: secao, offset: ["start start", "end start"] });
  // A imagem se aproxima enquanto a abertura sai da tela. Valor ligado à rolagem: o MotionConfig
  // não o alcança, então o movimento reduzido é checado aqui (só no navegador, sem divergência).
  const escala = useTransform(scrollYProgress, [0, 1], [1, reduzir ? 1 : 1.18]);
  const telaGrande = useTelaGrande();

  return (
    <section
      id="abertura"
      ref={secao}
      data-enter
      className="relative isolate flex min-h-svh flex-col overflow-hidden"
    >
      {/* Barraca: fundo inteiro no celular, metade direita no computador. A foto é a capa
          (carrega primeiro); o vídeo entra por cima quando chega. */}
      <div className="absolute inset-0 -z-10 overflow-hidden lg:inset-y-0 lg:right-0 lg:left-1/2">
        <motion.div className="relative size-full" style={{ scale: escala }}>
          <Imagem
            nome="foto-06"
            alt={ALT_FOTOS_FESTAS["foto-06"]}
            sizes="(min-width: 1024px) 50vw, max(100vw, 75svh)"
            prioridade
            className="size-full object-cover"
          />
          <video
            aria-hidden="true"
            className="absolute inset-0 size-full object-cover motion-reduce:hidden"
            autoPlay
            muted
            loop
            playsInline
            poster="/img/foto-06-800.webp"
          >
            <source src="/video/barraca.mp4" type="video/mp4" />
          </video>
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-chocolate via-chocolate/60 to-chocolate/20 lg:hidden" />
      </div>

      <header className="wrap flex items-center justify-between py-5">
        {/* eslint-disable-next-line @next/next/no-img-element -- export estático */}
        <img
          src="/img/logo-manu-320.webp"
          alt="Logo da Manu Doces Gourmet"
          width={58}
          height={60}
          className="entrada-logo h-14 w-auto drop-shadow-sm"
        />
        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Instagram da Manu"
          className="flex size-11 items-center justify-center rounded-full text-creme drop-shadow transition-transform hover:-translate-y-0.5"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6" fill="currentColor">
            <path d={siInstagram.path} />
          </svg>
        </a>
      </header>

      <div className="wrap grid flex-1 items-end pb-14 lg:grid-cols-2 lg:items-center lg:pb-24">
        <div className="text-creme lg:pr-10 lg:text-chocolate">
          <h1 className="relative w-fit text-[3.4rem] leading-[0.92] tracking-[-0.035em] sm:text-7xl lg:text-[5.5rem] xl:text-[6.5rem]">
            {/* Texto contínuo (sem uma animação por palavra): o recorte do gradiente no texto não
                alcança palavras animadas em camadas próprias — elas sumiriam. A entrada é do título inteiro. */}
            <GradientText
              className="entrada-titulo"
              colors={telaGrande ? GRADIENTE_CLARO : GRADIENTE_ESCURO}
              {...GRADIENTE_MOVIMENTO}
            >
              {PALAVRAS.slice(0, -1).join(" ")} <em>{PALAVRAS[PALAVRAS.length - 1]}</em>
            </GradientText>
            {/* A abelhinha voa um trecho curto e pousa no fim do slogan */}
            {/* eslint-disable-next-line @next/next/no-img-element -- export estático */}
            <img
              src="/img/abelha-112.webp"
              alt=""
              aria-hidden="true"
              width={56}
              height={39}
              className="entrada-abelha absolute -top-7 right-0 w-12 sm:-top-9 sm:w-14 lg:-right-6"
            />
          </h1>

          <div className="entrada-texto mt-8 max-w-md">
            <p className="text-lg text-creme lg:text-chocolate">{TEXTOS.abertura.chamada}</p>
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
