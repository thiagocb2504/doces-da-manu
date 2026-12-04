"use client";

import { Fragment, useRef } from "react";
import { CaldaChocolate } from "@/components/CaldaChocolate";
import { Profundidade } from "@/components/Profundidade";

type Props = {
  texto: string;
  fundo?: "claro" | "escuro";
  className?: string;
  /** título da abertura: o chocolate espera a página carregar (e o título não inclina na rolagem) */
  tardio?: boolean;
};

/** Semente fixa por texto: cada título tem os próprios pingos, iguais em todo carregamento. */
function semente(texto: string) {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * Título de chocolate: a letra do HTML fica por baixo (cor sólida até o chocolate aparecer) e o desenho
 * em WebGL a transforma em chocolate. A palavra entre asteriscos sai em
 * itálico: "Nossos *doces*" → Nossos <em>doces</em>. `fundo` escolhe as cores legíveis (e a calda branca
 * no fundo escuro).
 */
export function Titulo({ texto, fundo = "claro", className = "", tardio = false }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const titulo = (
    <span ref={ref} data-fundo={fundo} className={`titulo-doce relative inline-block ${className}`}>
      {texto.split(/(\*[^*]+\*)/).map((parte, i) =>
        parte.startsWith("*") && parte.endsWith("*") ? (
          <em key={i}>{parte.slice(1, -1)}</em>
        ) : (
          <Fragment key={i}>{parte}</Fragment>
        ),
      )}
      <CaldaChocolate alvo={ref} fundo={fundo} semente={semente(texto)} tardio={tardio} />
    </span>
  );
  // títulos de seção se levantam em 3D conforme a página rola, como a esteira das festas
  return tardio ? (
    titulo
  ) : (
    <Profundidade como="span" eixo="mesa" className="inline-block">
      {titulo}
    </Profundidade>
  );
}
