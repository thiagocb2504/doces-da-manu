import { PolaroidsDaManu } from "@/components/PolaroidsDaManu";
import { Profundidade } from "@/components/Profundidade";
import { Revela } from "@/components/Revela";
import { Titulo } from "@/components/Titulo";
import { HISTORIA, TEXTOS } from "@/lib/conteudo";
import { motionTokens } from "@/lib/movimento";

export function QuemFaz() {
  return (
    <section id="quem-faz" className="py-28 lg:py-36">
      <div className="wrap grid items-start gap-12 lg:grid-cols-12 lg:gap-x-8">
        <Revela de="esquerda" className="order-2 lg:order-1 lg:col-span-5">
          <Profundidade lado="esquerda">
            {/* fotos da Manu e da barraca como polaroids numa mesa: dá para arrastar e jogar */}
            <PolaroidsDaManu />
          </Profundidade>
        </Revela>

        <div className="order-1 lg:order-2 lg:col-span-6 lg:col-start-7 lg:pt-2">
          <Revela>
            <h2 className="titulo-secao">
              <Titulo texto={TEXTOS.quemFaz.titulo} />
            </h2>
          </Revela>
          <div className="mt-10 max-w-md">
            {HISTORIA.paragrafos.map((paragrafo, i) => (
              <Revela key={paragrafo} atraso={(i + 1) * motionTokens.stagger * 1.5} className={i > 0 ? "mt-5" : ""}>
                <p className="text-lg"><Profundidade como="span" eixo="texto" className="block">{paragrafo}</Profundidade></p>
              </Revela>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
