"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { motionTokens } from "@/lib/movimento";

type Props = {
  children: ReactNode;
  className?: string;
  /** Deslocamento de entrada; "esquerda" desliza da esquerda (foto da Manu). */
  de?: "baixo" | "esquerda";
  atraso?: number;
};

const INICIAL = {
  baixo: { opacity: 0, y: motionTokens.distance.lg },
  esquerda: { opacity: 0, x: -motionTokens.distance.xl },
};

/**
 * Aparece uma vez quando entra na tela. O HTML exportado sai com o mesmo estado inicial
 * do navegador (sem divergência de hidratação); com movimento reduzido o MotionConfig
 * tira o deslocamento e sobra só o aparecer; o <noscript> do layout mostra tudo sem JavaScript.
 */
export function Revela({ children, className, de = "baixo", atraso = 0 }: Props) {
  return (
    <motion.div
      data-revela
      className={className}
      initial={INICIAL[de]}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: motionTokens.duration.slow, ease: motionTokens.easing.smooth, delay: atraso }}
    >
      {children}
    </motion.div>
  );
}
