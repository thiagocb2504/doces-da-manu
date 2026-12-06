"use client";

import { useEffect, useRef, useState } from "react";
import { AbelhasDaFesta } from "@/components/AbelhasDaFesta";
import { caminho } from "@/lib/caminho";
import {
  type Pendulo,
  bandeirinhas,
  empurrarPendulo,
  montarVaral,
  passoPendulo,
} from "@/lib/varal";

const PROPORCAO_MACA = 413 / 660; // largura / altura da foto recortada (palito incluso)
const CORES = [
  "#e2453c",
  "#f9c527",
  "#ef8a2a",
  "#4f9d5d",
  "#3b82c4",
  "#e86a9a",
];
const CELULAR = 1024; // abaixo disso a maçã fica no canto, ao lado do título

type Medidas = {
  largura: number;
  x: number;
  altura: number;
  barbante: number;
  celular: boolean;
  baseTitulo: number;
};

/**
 * Varal de bandeirinhas no alto da seção Festas, com a maçã do amor (foto da Manu) pendurada pelo
 * palito, e a anotação "a campeã da barraca". A maçã balança como um
 * pêndulo quando a página rola (e para devagar); as bandeirinhas balançam sozinhas. Enfeite: fica
 * fora dos leitores de tela e não pega cliques. Com movimento reduzido, tudo parado.
 *
 * Fica entre o título (`[data-festas-titulo]`) e o texto (`[data-festas-texto]`) no computador, e no
 * canto de cima, à direita, no celular.
 */
export function VaralDaMaca() {
  const raiz = useRef<HTMLDivElement>(null);
  const pendulo = useRef<HTMLDivElement>(null);
  const [m, setM] = useState<Medidas | null>(null);

  // medidas: onde fica o prego da maçã e o tamanho dela, conforme a tela
  useEffect(() => {
    const el = raiz.current;
    const secao = el?.closest("section");
    if (!el || !secao) return;
    const medir = () => {
      const s = secao.getBoundingClientRect();
      const largura = s.width;
      if (window.innerWidth < CELULAR) {
        return setM({
          largura,
          x: largura - 70,
          altura: 180,
          barbante: 26,
          celular: true,
          baseTitulo: 0,
        });
      }
      const titulo = secao.querySelector("[data-festas-titulo]");
      const texto = secao.querySelector<HTMLElement>("[data-festas-texto]");
      let fimTitulo = s.left + largura * 0.45;
      let baseTitulo = 0;
      if (titulo) {
        const faixa = document.createRange();
        faixa.selectNodeContents(titulo);
        const r = faixa.getBoundingClientRect();
        fimTitulo = r.right;
        baseTitulo = r.bottom - s.top;
      }
      const inicioTexto = texto
        ? texto.getBoundingClientRect().left
        : s.left + largura * 0.66;
      const vao = inicioTexto - fimTitulo - 32;
      const altura = Math.max(170, Math.min(300, vao / PROPORCAO_MACA));
      setM({
        largura,
        x: (fimTitulo + inicioTexto) / 2 - s.left,
        altura,
        barbante: 44,
        celular: false,
        baseTitulo,
      });
    };
    medir();
    const obs = new ResizeObserver(medir);
    obs.observe(secao);
    void document.fonts?.ready.then(medir); // o título muda de largura quando a fonte chega
    return () => obs.disconnect();
  }, []);

  // pêndulo: a rolagem dá trancos, ele balança e para; só anda com a seção na tela
  useEffect(() => {
    const el = raiz.current;
    const alvo = pendulo.current;
    if (
      !el ||
      !alvo ||
      !m ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    let estado: Pendulo = { angulo: 0, velocidade: 0 };
    let quadro = 0;
    let ultimo = 0;
    let ultimaRolagem = window.scrollY;
    let ultimaHora = performance.now();
    let naTela = false;
    const passo = (agora: number) => {
      quadro = 0;
      const dt = Math.min(0.05, (agora - (ultimo || agora)) / 1000);
      ultimo = agora;
      estado = passoPendulo(estado, dt);
      alvo.style.transform = `rotate(${estado.angulo.toFixed(2)}deg)`;
      alvo.dataset.angulo = estado.angulo.toFixed(1);
      if (naTela && (estado.angulo !== 0 || estado.velocidade !== 0))
        quadro = requestAnimationFrame(passo);
      else ultimo = 0;
    };
    const aoRolar = () => {
      const agora = performance.now();
      const dt = Math.max((agora - ultimaHora) / 1000, 1 / 120);
      const velocidade = (window.scrollY - ultimaRolagem) / dt;
      ultimaRolagem = window.scrollY;
      ultimaHora = agora;
      if (!naTela) return;
      estado = empurrarPendulo(estado, velocidade * Math.min(1, dt * 10));
      if (!quadro) quadro = requestAnimationFrame(passo);
    };
    const visivel = new IntersectionObserver(([e]) => {
      naTela = e.isIntersecting;
      if (naTela) return;
      // saiu da tela no meio do balanço: volta ao prumo (ninguém vê), em vez de ficar torta parada
      estado = { angulo: 0, velocidade: 0 };
      alvo.style.transform = "";
      alvo.dataset.angulo = "0.0";
    });
    visivel.observe(el);
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => {
      visivel.disconnect();
      window.removeEventListener("scroll", aoRolar);
      cancelAnimationFrame(quadro);
    };
  }, [m]);

  const varal = m ? montarVaral(m.largura, m.x) : null;
  const largura = m ? m.altura * PROPORCAO_MACA : 0;
  const corpoY = m && varal ? varal.prego.y + m.barbante + m.altura * 0.7 : 0; // meio da maçã (sem o palito)

  return (
    <>
      {/* abelhas voando pela seção (atrás do conteúdo), uma delas em volta da maçã */}
      {m && <AbelhasDaFesta maca={{ x: m.x, y: corpoY }} />}
      <div
        ref={raiz}
        aria-hidden="true"
        data-varal
        className="pointer-events-none absolute inset-x-0 top-0 h-[26rem] select-none transition-opacity duration-500"
        style={{ opacity: m ? 1 : 0 }}
      >
        {m && varal && (
          <>
            <svg
              className="absolute top-0 left-0 overflow-visible"
              width={m.largura}
              height={90}
            >
              <path
                d={varal.caminho}
                fill="none"
                stroke="#836147"
                strokeWidth={1.5}
              />
              {bandeirinhas(varal, m.celular ? 44 : 56).map((f, i) => (
                <g
                  key={i}
                  transform={`translate(${f.x.toFixed(1)} ${f.y.toFixed(1)}) rotate(${f.angulo.toFixed(1)})`}
                >
                  <path
                    data-bandeirinha
                    className="bandeirinha"
                    d={
                      m.celular
                        ? "M-9 0 H9 V22 L0 16 L-9 22 Z"
                        : "M-12 0 H12 V30 L0 22 L-12 30 Z"
                    }
                    fill={CORES[i % CORES.length]}
                    style={{ animationDelay: `${-((i * 0.37) % 2.8)}s` }}
                  />
                </g>
              ))}
              {/* lâmpadas entre as bandeirinhas: acendem uma por uma quando anoitece (--noite) */}
              {bandeirinhas(varal, m.celular ? 44 : 56)
                .slice(1)
                .map((f, i, lista) => {
                  const antes = i === 0 ? bandeirinhas(varal, m.celular ? 44 : 56)[0] : lista[i - 1];
                  if (Math.abs(f.x - antes.x) > 90) return null; // pulou o barbante da maçã
                  return (
                    <circle
                      key={`l${i}`}
                      data-lampada
                      className="lampada"
                      cx={((f.x + antes.x) / 2).toFixed(1)}
                      cy={((f.y + antes.y) / 2 + 2).toFixed(1)}
                      r={m.celular ? 3 : 4}
                      style={{ ["--i" as string]: ((i * 7) % lista.length) / lista.length }}
                    />
                  );
                })}
            </svg>

            {/* a maçã pendurada no barbante, girando em torno do prego */}
            <div
              ref={pendulo}
              data-maca-pendurada
              className="absolute origin-top"
              style={{
                left: m.x - largura / 2,
                top: varal.prego.y,
                width: largura,
              }}
            >
              <svg
                className="mx-auto block"
                width={12}
                height={m.barbante}
                viewBox={`0 0 12 ${m.barbante}`}
              >
                <circle
                  cx={6}
                  cy={3}
                  r={2.5}
                  fill="none"
                  stroke="#836147"
                  strokeWidth={1.4}
                />
                <line
                  x1={6}
                  y1={5}
                  x2={6}
                  y2={m.barbante}
                  stroke="#836147"
                  strokeWidth={1.4}
                />
              </svg>
              {/* eslint-disable-next-line @next/next/no-img-element -- export estático; foto recortada já leve */}
              <img
                src={caminho("/img/3d/maca.webp")}
                alt=""
                width={Math.round(largura)}
                height={m.altura}
                data-pouso="0.55 0.62"
                className="-mt-1 block h-auto w-full drop-shadow-[0_14px_14px_rgba(86,61,44,0.25)]"
              />
            </div>

            {/* anotação à mão com a setinha apontando para a maçã */}
            <div
              data-anotacao
              className="absolute flex items-start gap-1 font-mao text-chocolate"
              style={
                m.celular
                  ? {
                      right: m.largura - (m.x - largura / 2) + 2,
                      top: corpoY - m.altura * 0.12,
                    }
                  : // embaixo do título, apontando para a maçã
                    {
                      right: m.largura - (m.x - largura / 2) + 4,
                      top: Math.max(
                        corpoY + m.altura * 0.12,
                        m.baseTitulo + 16,
                      ),
                    }
              }
            >
              <span
                className={`block -rotate-6 leading-none whitespace-nowrap ${m.celular ? "text-xl" : "text-3xl"}`}
              >
                a campeã da barraca
              </span>
              <svg
                width={m.celular ? 30 : 44}
                height={m.celular ? 24 : 34}
                viewBox="0 0 44 34"
                className="shrink-0"
              >
                <path
                  d="M2 30c10-2 22-10 30-24"
                  fill="none"
                  stroke="#563d2c"
                  strokeWidth={2}
                  strokeLinecap="round"
                />
                <path
                  d="M24 7l9-2 1 9"
                  fill="none"
                  stroke="#563d2c"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </>
        )}
      </div>
    </>
  );
}
