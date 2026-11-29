import { Fragment } from "react";
import GradientText from "@/components/GradientText";
import { GRADIENTE_CLARO, GRADIENTE_ESCURO, GRADIENTE_MOVIMENTO } from "@/lib/gradientes";

/**
 * Título de seção com o gradiente animado nas cores da logo e a palavra entre asteriscos em
 * itálico: "Nossos *doces*" → Nossos <em>doces</em>. `fundo` escolhe a paleta legível.
 */
export function Titulo({ texto, fundo = "claro" }: { texto: string; fundo?: "claro" | "escuro" }) {
  return (
    <GradientText colors={fundo === "escuro" ? GRADIENTE_ESCURO : GRADIENTE_CLARO} {...GRADIENTE_MOVIMENTO}>
      {texto.split(/(\*[^*]+\*)/).map((parte, i) =>
        parte.startsWith("*") && parte.endsWith("*") ? (
          <em key={i}>{parte.slice(1, -1)}</em>
        ) : (
          <Fragment key={i}>{parte}</Fragment>
        ),
      )}
    </GradientText>
  );
}
