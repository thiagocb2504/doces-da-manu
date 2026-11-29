"use client";

import { motion } from "motion/react";
import { Imagem } from "@/components/Imagem";
import { Titulo } from "@/components/Titulo";
import { DOCES, TEXTOS } from "@/lib/conteudo";
import { motionTokens } from "@/lib/movimento";

// O deslocamento some sozinho com movimento reduzido (MotionConfig reducedMotion="user").
const cartao = {
  escondido: { opacity: 0, y: motionTokens.distance.lg },
  visivel: {
    opacity: 1,
    y: 0,
    transition: { duration: motionTokens.duration.slow, ease: motionTokens.easing.smooth },
  },
};

export function NossosDoces() {
  return (
    <section id="doces" className="py-28 lg:py-36">
      <div className="wrap">
        {/* Título à esquerda, apoio numa coluna estreita alinhada ao topo do título */}
        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-x-6">
          <h2 className="titulo-secao lg:col-span-7">
            <Titulo texto={TEXTOS.doces.titulo} />
          </h2>
          <p className="max-w-sm text-lg lg:col-span-4 lg:col-start-9 lg:pt-3">{TEXTOS.doces.texto}</p>
        </div>

        <motion.ul
          className="mt-16 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-3"
          initial="escondido"
          whileInView="visivel"
          viewport={{ once: true, margin: "-10% 0px" }}
          variants={{ visivel: { transition: { staggerChildren: motionTokens.stagger } } }}
        >
          {DOCES.map((doce) => (
            <motion.li key={doce.id} variants={cartao} data-revela className="group">
              <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-superficie lg:aspect-[3/2]">
                <Imagem
                  nome={doce.foto}
                  alt={doce.alt}
                  sizes="(min-width: 1024px) 30vw, 45vw"
                  className="size-full object-cover transition-transform duration-500 ease-[var(--ease-doce)] [@media(hover:hover)]:group-hover:scale-[1.03]"
                />
              </div>
              <h3 className="mt-3 text-xl sm:text-2xl">{doce.nome}</h3>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
