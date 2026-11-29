import { Fragment } from "react";

/** Texto de título com a palavra entre asteriscos em itálico: "Nossos *doces*" → Nossos <em>doces</em>. */
export function Titulo({ texto }: { texto: string }) {
  return (
    <>
      {texto.split(/(\*[^*]+\*)/).map((parte, i) =>
        parte.startsWith("*") && parte.endsWith("*") ? (
          <em key={i}>{parte.slice(1, -1)}</em>
        ) : (
          <Fragment key={i}>{parte}</Fragment>
        ),
      )}
    </>
  );
}
