"use client";

import { useEffect, useRef } from "react";
import { noiteDaFesta } from "@/lib/varal";

// estrelas em posições fixas (as mesmas no servidor e no navegador)
const ESTRELAS = Array.from({ length: 36 }, (_, i) => ({
  x: (i * 37.3) % 100,
  y: (i * 23.7) % 100,
  atraso: -((i * 0.41) % 2.6),
}));

/**
 * Noite de São João na seção Festas: conforme a página desce por ela, a parte de baixo (abaixo do
 * texto, para não atrapalhar a leitura) escurece até virar noite, com estrelas e o brilho de uma
 * fogueira atrás da esteira de fotos; as lâmpadas do varal acendem uma por uma (CSS, pela variável
 * `--noite` que este componente põe na seção). Na saída da seção, amanhece. Com movimento reduzido,
 * fica de dia.
 */
export function NoiteDeSaoJoao() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const secao = el?.closest("section");
    if (!el || !secao || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let quadro = 0;
    let naTela = false;
    const atualizar = () => {
      quadro = 0;
      const r = secao.getBoundingClientRect();
      const progresso = (window.innerHeight - r.top) / (window.innerHeight + r.height);
      const n = noiteDaFesta(progresso);
      secao.style.setProperty("--noite", n.toFixed(3));
      secao.dataset.noite = n.toFixed(2);
      // a noite começa abaixo do texto (no celular o texto vai mais para baixo)
      const texto = secao.querySelector("[data-festas-texto]");
      if (texto) secao.style.setProperty("--noite-inicio", `${Math.round(texto.getBoundingClientRect().bottom - r.top + 40)}px`);
    };
    const aoRolar = () => {
      if (naTela && !quadro) quadro = requestAnimationFrame(atualizar);
    };
    const visivel = new IntersectionObserver(([e]) => {
      naTela = e.isIntersecting;
      aoRolar();
    });
    visivel.observe(secao);
    window.addEventListener("scroll", aoRolar, { passive: true });
    window.addEventListener("resize", aoRolar);
    return () => {
      visivel.disconnect();
      window.removeEventListener("scroll", aoRolar);
      window.removeEventListener("resize", aoRolar);
      cancelAnimationFrame(quadro);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden="true" data-noite-sao-joao className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="noite-ceu">
        {ESTRELAS.map((e, i) => (
          <span
            key={i}
            className="noite-estrela"
            style={{
              left: `${e.x}%`,
              top: `calc(var(--noite-inicio, 60%) + ${(e.y * 0.45).toFixed(1)}%)`,
              animationDelay: `${e.atraso}s`,
            }}
          />
        ))}
      </div>
      <div className="noite-fogueira" />
    </div>
  );
}
