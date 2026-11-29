"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/** Quem pediu ao sistema para reduzir movimento vê tudo só aparecer, sem deslocar nem mudar de escala. */
export function Provedores({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
