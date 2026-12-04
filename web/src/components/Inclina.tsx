"use client";

import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "motion/react";
import type { PointerEvent, ReactNode } from "react";
import { springs } from "@/lib/movimento";

type Props = {
  children: ReactNode;
  className?: string;
  /** inclinação máxima em graus, no canto */
  max?: number;
};

/**
 * Inclina a peça em 3D na direção do mouse, com um brilho que acompanha o ponteiro.
 * Só com mouse (no celular o dedo está rolando a página) e nunca com movimento reduzido.
 */
export function Inclina({ children, className = "", max = 6 }: Props) {
  const x = useMotionValue(0); // -0,5 (esquerda) .. 0,5 (direita)
  const y = useMotionValue(0); // -0,5 (topo) .. 0,5 (base)
  const rotateX = useSpring(useTransform(y, (v) => -v * max * 2), springs.macio);
  const rotateY = useSpring(useTransform(x, (v) => v * max * 2), springs.macio);
  const luzX = useTransform(x, (v) => `${(v + 0.5) * 100}%`);
  const luzY = useTransform(y, (v) => `${(v + 0.5) * 100}%`);
  const brilho = useMotionTemplate`radial-gradient(circle at ${luzX} ${luzY}, rgb(255 255 255 / 0.2), transparent 55%)`;
  const acesa = useSpring(0, springs.macio);

  function mover(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left) / r.width - 0.5);
    y.set((e.clientY - r.top) / r.height - 0.5);
    acesa.set(1);
  }

  function soltar() {
    x.set(0);
    y.set(0);
    acesa.set(0);
  }

  return (
    <motion.div
      data-inclina
      className={`relative ${className}`}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      onPointerMove={mover}
      onPointerLeave={soltar}
    >
      {children}
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: brilho, opacity: acesa }}
      />
    </motion.div>
  );
}
