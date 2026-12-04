"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { type ReactNode, type RefObject, useRef } from "react";
import { type Eixo, PROFUNDIDADE, profundidadeNaRolagem } from "@/lib/profundidade";

type Props = {
  children: ReactNode;
  className?: string;
  /** de que lado da grade a peça está: ela gira com a borda de fora para frente */
  lado?: "esquerda" | "direita";
  /** "lado" gira e deita (fotos); "mesa" só deita (esteira e títulos); "texto" deita de leve (parágrafos) */
  eixo?: Eixo;
  /** "span" para usar dentro de títulos e parágrafos (HTML válido) */
  como?: "div" | "span";
};

/**
 * Profundidade 3D ligada à rolagem: entra girada e deitada, fica reta no meio da tela e sai
 * girando de leve. O movimento reduzido é tratado no CSS (motion-reduce:transform-none!), não aqui:
 * assim o HTML exportado e o primeiro desenho no navegador são iguais (sem divergência de hidratação).
 */
export function Profundidade({ children, className = "", lado = "esquerda", eixo = "lado", como = "div" }: Props) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const sinal = lado === "esquerda" ? 1 : -1;
  const rotateY = useTransform(scrollYProgress, (p) => profundidadeNaRolagem(p, sinal, eixo).rotateY);
  const rotateX = useTransform(scrollYProgress, (p) => profundidadeNaRolagem(p, sinal, eixo).rotateX);
  const scale = useTransform(scrollYProgress, (p) => profundidadeNaRolagem(p, sinal, eixo).scale);

  const props = {
    "data-profundidade": true,
    className: `${className} motion-reduce:transform-none!`,
    style: { rotateX, rotateY, scale, transformPerspective: PROFUNDIDADE.perspectiva },
  };
  return como === "span" ? (
    <motion.span ref={ref as RefObject<HTMLSpanElement | null>} {...props}>
      {children}
    </motion.span>
  ) : (
    <motion.div ref={ref as RefObject<HTMLDivElement | null>} {...props}>
      {children}
    </motion.div>
  );
}
