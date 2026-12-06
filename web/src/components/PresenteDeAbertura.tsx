import { caminho } from "@/lib/caminho";

/** Chave do localStorage que marca que a pessoa já abriu o presente (então não aparece de novo). */
export const CHAVE_PRESENTE = "manu-presente";

/**
 * Roda no <head>, antes do primeiro desenho: na segunda visita esconde o presente (classe no <html>);
 * na primeira, marca que já viu. Sem localStorage (modo privado bloqueado), mostra sempre.
 */
export const SCRIPT_PRESENTE = `try{if(localStorage.getItem("${CHAVE_PRESENTE}"))document.documentElement.classList.add("ja-abriu");else localStorage.setItem("${CHAVE_PRESENTE}","1")}catch(e){}`;

// girassóis (foto recortada) espalhados em cada aba: posição (% da aba), tamanho (px) e giro (graus)
type Girassol = { x: number; y: number; tamanho: number; giro: number };
const ESQUERDA: Girassol[] = [
  { x: 12, y: 12, tamanho: 170, giro: 14 },
  { x: 52, y: 20, tamanho: 58, giro: -25 },
  { x: 34, y: 34, tamanho: 38, giro: 40 },
  { x: 8, y: 58, tamanho: 72, giro: -10 },
  { x: 30, y: 82, tamanho: 140, giro: 28 },
  { x: 70, y: 90, tamanho: 50, giro: 8 },
];
const DIREITA: Girassol[] = [
  { x: 82, y: 14, tamanho: 130, giro: -12 },
  { x: 42, y: 10, tamanho: 46, giro: 30 },
  { x: 90, y: 36, tamanho: 60, giro: 18 },
  { x: 70, y: 76, tamanho: 190, giro: -20 },
  { x: 36, y: 86, tamanho: 66, giro: 35 },
  { x: 58, y: 30, tamanho: 36, giro: -5 },
];

// abelhinhas na tampa: onde pairam (% da tela), tamanho (px) e para onde voam quando ela abre
type Abelha = { x: number; y: number; tamanho: number; vai: [string, string] };
const ABELHAS: Abelha[] = [
  { x: 24, y: 28, tamanho: 60, vai: ["-42vw", "-55vh"] },
  { x: 72, y: 22, tamanho: 52, vai: ["45vw", "-50vh"] },
  { x: 30, y: 70, tamanho: 66, vai: ["-50vw", "38vh"] },
  { x: 70, y: 68, tamanho: 48, vai: ["52vw", "20vh"] },
  { x: 57, y: 38, tamanho: 40, vai: ["10vw", "-65vh"] },
];

/** Ângulo (graus) da abelha da logo, que olha para cima, indo na direção (x, y) em vw/vh. */
function frente(vai: [string, string]) {
  const x = parseFloat(vai[0]) * 16; // vw e vh com o peso de uma tela 16:9
  const y = parseFloat(vai[1]) * 9;
  return (Math.atan2(x, -y) * 180) / Math.PI;
}

function Girassois({ lista }: { lista: Girassol[] }) {
  return lista.map((g, i) => (
    // eslint-disable-next-line @next/next/no-img-element -- export estático; mesma foto em vários tamanhos
    <img
      key={i}
      src={caminho("/img/girassol.webp")}
      alt=""
      width={g.tamanho}
      height={g.tamanho}
      className="presente-girassol"
      style={{ left: `${g.x}%`, top: `${g.y}%`, rotate: `${g.giro}deg`, animationDelay: `${(i % 3) * 0.08}s` }}
    />
  ));
}

/**
 * Presente da primeira visita: a tela começa como a tampa branca de uma caixa de presente da Manu,
 * com girassóis espalhados, abelhinhas pairando, fita de cetim amarela cruzada e a logo no meio. As
 * abelhas saem voando quando a tampa começa a abrir. O selo dá uma respirada e
 * sobe sumindo; as duas abas se abrem para os lados devagar, escurecendo de leve enquanto giram, com
 * uma luz quente pela fresta, e somem no fim (~3,3 s). Só CSS (não espera o JavaScript) e não pega
 * cliques. Não aparece na segunda visita nem com movimento reduzido.
 */
export function PresenteDeAbertura() {
  return (
    <div aria-hidden="true" data-presente className="presente">
      {/* luz quente que aparece pela fresta quando a tampa abre */}
      <div className="presente-luz" />
      <div className="presente-aba presente-aba-esquerda">
        <Girassois lista={ESQUERDA} />
        <div className="presente-sombra" />
      </div>
      <div className="presente-aba presente-aba-direita">
        <Girassois lista={DIREITA} />
        <div className="presente-sombra" />
      </div>
      {ABELHAS.map((a, i) => (
        <div
          key={i}
          className="presente-abelha"
          style={
            {
              left: `${a.x}%`,
              top: `${a.y}%`,
              width: a.tamanho,
              rotate: `${frente(a.vai).toFixed(0)}deg`,
              "--vai-x": a.vai[0],
              "--vai-y": a.vai[1],
              animationDelay: `calc(var(--abre) - 0.25s + ${i * 0.07}s)`,
            } as React.CSSProperties
          }
        >
          <div className="presente-abelha-paira" style={{ animationDelay: `${-i * 0.23}s` }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- export estático; a abelha da logo */}
            <img src={caminho("/img/abelha-112.webp")} alt="" width={112} height={78} />
          </div>
        </div>
      ))}
      <div className="presente-selo">
        {/* eslint-disable-next-line @next/next/no-img-element -- export estático; a mesma logo do topo */}
        <img src={caminho("/img/logo-manu-320.webp")} alt="" width={116} height={120} />
      </div>
    </div>
  );
}
