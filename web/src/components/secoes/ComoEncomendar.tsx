"use client";

import { motion } from "motion/react";
import { Imagem } from "@/components/Imagem";
import { Inclina } from "@/components/Inclina";
import { Profundidade } from "@/components/Profundidade";
import { Peca3D } from "@/components/Peca3D";
import { Titulo } from "@/components/Titulo";
import { PASSOS, TEXTOS } from "@/lib/conteudo";
import { motionTokens } from "@/lib/movimento";

const PASSO_ATRASO = 0.35; // cada passo acende depois do anterior, enquanto a linha se desenha

export function ComoEncomendar() {
  return (
    <section id="como-encomendar" className="py-28 lg:py-36">
      <div className="wrap grid items-start gap-12 lg:grid-cols-12 lg:gap-x-8">
        <div className="lg:col-span-6">
          <h2 className="titulo-secao">
            <Titulo texto={TEXTOS.comoEncomendar.titulo} />
          </h2>

          <motion.ol
            className="relative mt-12 space-y-9"
            initial="apagado"
            whileInView="aceso"
            viewport={{ once: true, margin: "-15% 0px" }}
          >
            {/* A linha que liga os passos se desenha de cima para baixo */}
            <svg
              aria-hidden="true"
              className="absolute top-6 bottom-6 left-6 w-1 -translate-x-1/2 overflow-visible"
              preserveAspectRatio="none"
              viewBox="0 0 2 100"
            >
              <motion.line
                x1="1"
                y1="0"
                x2="1"
                y2="100"
                stroke="var(--color-mel)"
                strokeWidth="2"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                variants={{ apagado: { pathLength: 0 }, aceso: { pathLength: 1 } }}
                transition={{ duration: PASSO_ATRASO * PASSOS.length, ease: motionTokens.easing.smooth }}
              />
            </svg>

            {PASSOS.map((passo, i) => (
              <li key={passo.titulo} className="relative flex gap-5">
                <motion.span
                  className="relative z-10 flex size-12 shrink-0 items-center justify-center rounded-full font-display text-xl"
                  variants={{
                    apagado: { backgroundColor: "#edeceb", color: "#836147" },
                    aceso: { backgroundColor: "#f9c527", color: "#563d2c" },
                  }}
                  transition={{ duration: motionTokens.duration.normal, delay: i * PASSO_ATRASO }}
                >
                  {i + 1}
                </motion.span>
                {/* cada passo vira para frente, como uma ficha, quando acende */}
                <motion.div
                  data-revela
                  style={{ transformPerspective: 600, transformOrigin: "50% 0%" }}
                  variants={{ apagado: { opacity: 0.35, rotateX: 55 }, aceso: { opacity: 1, rotateX: 0 } }}
                  transition={{ duration: motionTokens.duration.normal, delay: i * PASSO_ATRASO }}
                >
                  <h3 className="text-2xl">{passo.titulo}</h3>
                  <p className="mt-1 text-lg">{passo.texto}</p>
                </motion.div>
              </li>
            ))}
          </motion.ol>

          <p className="mt-10 font-medium text-chocolate">{TEXTOS.comoEncomendar.regiao}</p>
          {/* caixa de doces 3D: a tampa abre conforme a página rola */}
          <Peca3D cena="caixa" reserva="foto-18" className="mt-6 aspect-[4/3] w-full max-w-sm" />
        </div>

        <Profundidade lado="direita" className="lg:col-span-5 lg:col-start-8">
          <Inclina className="aspect-[4/5] max-h-[78svh] overflow-hidden rounded-[2rem] bg-superficie">
            <Imagem
              nome="foto-07"
              alt="Potes e caixinhas de doces da Manu prontos no balcão"
              sizes="(min-width: 1024px) 45vw, 90vw"
              className="size-full object-cover"
            />
          </Inclina>
        </Profundidade>
      </div>
    </section>
  );
}
