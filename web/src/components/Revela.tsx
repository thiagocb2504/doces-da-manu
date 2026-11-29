"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { motionTokens } from "@/lib/movimento";

type Props = {
  children: ReactNode;
  className?: string;
  /** Deslocamento de entrada; "esquerda" desliza da esquerda (foto da Manu). */
  de?: "baixo" | "esquerda";
  atraso?: number;
};

/**
 * Aparece uma vez quando entra na tela. O HTML exportado já sai com o estado inicial,
 * igual ao do navegador (sem divergência de hidratação); o <noscript> do layout
 * mostra tudo para quem está sem JavaScript.
 */
export function Revela({ children, className, de = "baixo", atraso = 0 }: Props) {
  const reduzir = useReducedMotion();
  const deslocamento = reduzir ? 0 : motionTokens.distance.xl;
  const inicial = de === "esquerda" ? { opacity: 0, x: -deslocamento } : { opacity: 0, y: deslocamento / 2 };
  return (
    <motion.div
      data-revela
      className={className}
      initial={inicial}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{
        duration: reduzir ? motionTokens.duration.fast : motionTokens.duration.slow,
        ease: motionTokens.easing.smooth,
        delay: reduzir ? 0 : atraso,
      }}
    >
      {children}
    </motion.div>
  );
}
