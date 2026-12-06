"use client";

import { useEffect, useRef } from "react";

const MAX = 6; // graus, no canto do cartão

/**
 * Brilho de papel laminado num cartão de "Nossos doces": com o mouse, o cartão inclina para ele e um
 * reflexo corre pela foto; no celular (Android), o reflexo e a inclinação seguem o jeito que o aparelho
 * está inclinado. A inclinação vai em `--inclina-x/y` no cartão (a pilha soma com a dela); o reflexo é
 * este elemento. Com movimento reduzido, nada.
 */
export function BrilhoDoCartao() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const brilho = ref.current;
    const cartao = brilho?.closest<HTMLElement>(".scroll-stack-card");
    if (!brilho || !cartao || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const alvo = { x: 0, y: 0, luz: 0 }; // x, y: -0,5..0,5 (onde está a luz); luz: 0..1
    const atual = { x: 0, y: 0, luz: 0 };
    let quadro = 0;
    const passo = () => {
      quadro = 0;
      let mexendo = false;
      for (const k of ["x", "y", "luz"] as const) {
        atual[k] += (alvo[k] - atual[k]) * 0.14;
        if (Math.abs(alvo[k] - atual[k]) > 0.002) mexendo = true;
        else atual[k] = alvo[k];
      }
      cartao.style.setProperty("--inclina-x", `${(-atual.y * MAX * 2).toFixed(2)}deg`);
      cartao.style.setProperty("--inclina-y", `${(atual.x * MAX * 2).toFixed(2)}deg`);
      brilho.style.setProperty("--brilho-x", `${((atual.x + 0.5) * 100).toFixed(1)}%`);
      brilho.style.setProperty("--brilho-y", `${((atual.y + 0.5) * 100).toFixed(1)}%`);
      brilho.style.setProperty("--folha", `${((atual.x + atual.y) * 60 + 50).toFixed(1)}%`);
      brilho.style.opacity = atual.luz.toFixed(3);
      cartao.dataset.brilho = atual.luz > 0.05 ? "1" : "";
      if (mexendo) quadro = requestAnimationFrame(passo);
    };
    const ligar = () => {
      if (!quadro) quadro = requestAnimationFrame(passo);
    };

    const mover = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = cartao.getBoundingClientRect();
      alvo.x = Math.min(0.5, Math.max(-0.5, (e.clientX - r.left) / r.width - 0.5));
      alvo.y = Math.min(0.5, Math.max(-0.5, (e.clientY - r.top) / r.height - 0.5));
      alvo.luz = 1;
      ligar();
    };
    const sair = () => {
      alvo.x = alvo.y = alvo.luz = 0;
      ligar();
    };
    cartao.addEventListener("pointermove", mover);
    cartao.addEventListener("pointerleave", sair);

    // celular: inclinação do aparelho (no iPhone isso pede permissão; lá fica sem)
    let base: number | null = null;
    const girar = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      base ??= e.beta;
      alvo.x = Math.min(0.5, Math.max(-0.5, e.gamma / 40));
      alvo.y = Math.min(0.5, Math.max(-0.5, (e.beta - base) / 40));
      alvo.luz = 0.75;
      ligar();
    };
    const semPermissao = !("requestPermission" in (window.DeviceOrientationEvent ?? {}));
    const usaGiro = window.matchMedia("(hover: none)").matches && "DeviceOrientationEvent" in window && semPermissao;
    if (usaGiro) window.addEventListener("deviceorientation", girar);

    return () => {
      cancelAnimationFrame(quadro);
      cartao.removeEventListener("pointermove", mover);
      cartao.removeEventListener("pointerleave", sair);
      if (usaGiro) window.removeEventListener("deviceorientation", girar);
    };
  }, []);

  return <span ref={ref} aria-hidden="true" data-brilho-cartao className="brilho-cartao" />;
}
