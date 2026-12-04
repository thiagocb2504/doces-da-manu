import { Imagem } from "@/components/Imagem";
import { Inclina } from "@/components/Inclina";
import { Profundidade } from "@/components/Profundidade";
import { Revela } from "@/components/Revela";
import { Peca3D } from "@/components/Peca3D";
import { Titulo } from "@/components/Titulo";
import { HISTORIA, TEXTOS } from "@/lib/conteudo";
import { motionTokens } from "@/lib/movimento";

export function QuemFaz() {
  return (
    <section id="quem-faz" className="relative isolate py-28 lg:py-36">
      {/* granulado caindo atrás do conteúdo */}
      <Peca3D cena="granulado" className="absolute inset-0 -z-10" />
      <div className="wrap grid items-start gap-12 lg:grid-cols-12 lg:gap-x-8">
        <Revela de="esquerda" className="order-2 lg:order-1 lg:col-span-5">
          <Profundidade lado="esquerda">
            <Inclina className="aspect-[4/5] max-h-[78svh] overflow-hidden rounded-[2rem] bg-superficie">
              <Imagem
                nome="foto-15"
                alt={TEXTOS.quemFaz.altFoto}
                sizes="(min-width: 1024px) 40vw, 90vw"
                className="foto-viva size-full object-cover object-[50%_45%]"
              />
            </Inclina>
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
