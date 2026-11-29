import type { CSSProperties } from "react";

type Abelha = {
  topo: string; // altura da trilha na tela
  duracao: number; // segundos para atravessar
  atraso: number; // negativo: já começa no meio do voo
  tamanho: number; // px
  volta?: boolean; // voa da direita para a esquerda
  onda: string; // quanto sobe e desce no caminho
  soComputador?: boolean; // no celular voam só três
};

const ABELHAS: Abelha[] = [
  { topo: "14vh", duracao: 34, atraso: -4, tamanho: 44, onda: "6vh" },
  { topo: "38vh", duracao: 42, atraso: -20, tamanho: 52, onda: "4vh", volta: true, soComputador: true },
  { topo: "62vh", duracao: 30, atraso: -12, tamanho: 34, onda: "8vh" },
  { topo: "82vh", duracao: 46, atraso: -30, tamanho: 40, onda: "5vh", volta: true },
  { topo: "26vh", duracao: 38, atraso: -26, tamanho: 30, onda: "7vh", volta: true, soComputador: true },
  { topo: "72vh", duracao: 50, atraso: -8, tamanho: 46, onda: "3vh", soComputador: true },
];

/**
 * Abelhas da logo voando atrás do conteúdo, em CSS puro (sem JavaScript, só transform:
 * o navegador anima fora da thread principal). Somem para quem pede menos movimento.
 */
export function AbelhasVoando() {
  return (
    <div data-abelhas aria-hidden="true" className="abelhas">
      {ABELHAS.map((a, i) => (
        <div
          key={i}
          className={`abelha-trilha ${a.volta ? "abelha-trilha--volta" : ""} ${a.soComputador ? "max-sm:hidden" : ""}`}
          style={{ "--topo": a.topo } as CSSProperties}
        >
          <div
            className="abelha-voo"
            style={
              {
                "--dur": `${a.duracao}s`,
                "--atraso": `${a.atraso}s`,
                "--tam": `${a.tamanho}px`,
                "--onda": a.onda,
              } as CSSProperties
            }
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- export estático; arquivo de 5 KB já usado na abertura */}
            <img src="/img/abelha-112.webp" alt="" width={112} height={78} />
          </div>
        </div>
      ))}
    </div>
  );
}
