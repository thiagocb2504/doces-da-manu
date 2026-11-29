import { Imagem } from "@/components/Imagem";
import { Revela } from "@/components/Revela";
import { HISTORIA, TEXTOS } from "@/lib/conteudo";
import { motionTokens } from "@/lib/movimento";

export function QuemFaz() {
  return (
    <section id="quem-faz" className="flex min-h-svh items-center py-24">
      <div className="wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <Revela de="esquerda" className="order-2 lg:order-1">
          <div className="mx-auto aspect-[9/14] lg:ml-0 max-h-[80svh] overflow-hidden rounded-[2rem] bg-superficie">
            <Imagem
              nome="foto-15"
              alt={TEXTOS.quemFaz.altFoto}
              sizes="(min-width: 1024px) 40vw, 90vw"
              className="size-full object-cover object-[50%_35%]"
            />
          </div>
        </Revela>

        <div className="order-1 lg:order-2">
          <Revela>
            <p className="rotulo">{TEXTOS.quemFaz.rotulo}</p>
            <h2 className="mt-4 text-4xl leading-tight sm:text-5xl">{TEXTOS.quemFaz.titulo}</h2>
          </Revela>
          {HISTORIA.paragrafos.map((paragrafo, i) => (
            <Revela key={paragrafo} atraso={(i + 1) * motionTokens.stagger * 1.5}>
              <p className="mt-6 max-w-prose text-lg text-caramelo">{paragrafo}</p>
            </Revela>
          ))}
        </div>
      </div>
    </section>
  );
}
