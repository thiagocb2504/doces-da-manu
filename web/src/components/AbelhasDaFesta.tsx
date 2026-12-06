"use client";

import { useEffect, useRef, useState } from "react";
import { type Abelha, oito, quadros } from "@/components/AbelhasVoando";
import { caminho } from "@/lib/caminho";

/**
 * Abelhas que voam dentro da seção Festas (o fundo cinza dela cobre as abelhas do fundo da página):
 * uma faz um oito em volta da maçã do varal, uma passeia ao longo do varal e outra perto da esteira de
 * fotos. Ficam atrás do conteúdo, com o mesmo voo e o mesmo jeito das outras. Somem com movimento
 * reduzido (CSS e aqui).
 *
 * `maca`: onde está o meio da maçã, em px da seção (vem do varal).
 */
export function AbelhasDaFesta({ maca }: { maca: { x: number; y: number } }) {
  const camada = useRef<HTMLDivElement>(null);
  const [tam, setTam] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    const el = camada.current;
    if (!el) return;
    const medir = () => setTam({ w: el.clientWidth, h: el.clientHeight });
    medir();
    const obs = new ResizeObserver(medir);
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const abelhas: Abelha[] = tam
    ? [
        // oito em volta da maçã
        {
          caminho: oito(
            maca.x / tam.w,
            maca.y / tam.h,
            Math.min(170, tam.w * 0.3) / tam.w,
            70 / tam.h,
          ),
          fechado: true,
          duracao: 14,
          inicio: 0.2,
          tamanho: 34,
        },
        // ao longo do varal, logo abaixo das bandeirinhas, indo e voltando em ondas
        {
          caminho: [
            [-0.08, 110 / tam.h],
            [0.25, 80 / tam.h],
            [0.5, 125 / tam.h],
            [0.75, 85 / tam.h],
            [1.08, 115 / tam.h],
          ],
          duracao: 22,
          inicio: 0.55,
          tamanho: 30,
        },
        // passeio perto da esteira de fotos
        {
          caminho: oito(0.3, 0.55, 0.16, 0.06),
          fechado: true,
          duracao: 24,
          inicio: 0.7,
          tamanho: 40,
        },
      ]
    : [];

  useEffect(() => {
    const el = camada.current;
    if (
      !el ||
      !tam ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const elementos = Array.from(
      el.querySelectorAll<HTMLElement>(".abelha-voo"),
    );
    const animacoes = elementos.map((b, i) => {
      const a = abelhas[i];
      const anim = b.animate(quadros(a, tam.w, tam.h), {
        duration: a.duracao * 1000,
        iterations: Infinity,
        easing: "linear",
      });
      anim.currentTime = a.inicio * a.duracao * 1000;
      return anim;
    });
    return () => animacoes.forEach((a) => a.cancel());
    // as abelhas dependem só do tamanho e da maçã (o array é refeito a cada render)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tam, maca.x, maca.y]);

  return (
    <div
      ref={camada}
      aria-hidden="true"
      data-abelhas-festa
      className="abelhas-festa"
    >
      {abelhas.map((a, i) => (
        <div
          key={i}
          className="abelha-voo"
          style={{ width: a.tamanho, height: a.tamanho }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- export estático; mesmo arquivo das outras abelhas */}
          <img
            src={caminho("/img/abelha-112.webp")}
            alt=""
            width={112}
            height={78}
          />
        </div>
      ))}
    </div>
  );
}
