import { Imagem } from "@/components/Imagem";
import ScrollStack, { ScrollStackItem } from "@/components/ScrollStack";
import { Titulo } from "@/components/Titulo";
import { DOCES, TEXTOS } from "@/lib/conteudo";

/**
 * Nossos doces: um cartão grande por doce que se empilham enquanto a página rola (ScrollStack).
 * A rolagem continua sendo a do navegador (smoothScroll desligado: no modo de janela ele assumiria
 * a roda do mouse da página inteira, brigando com a esteira das festas e a foto da abertura).
 */
export function NossosDoces() {
  return (
    <section id="doces" className="py-28 lg:py-36">
      <div className="wrap">
        {/* Título à esquerda, apoio numa coluna estreita alinhada ao topo do título */}
        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-x-6">
          <h2 className="titulo-secao lg:col-span-7">
            <Titulo texto={TEXTOS.doces.titulo} />
          </h2>
          <p className="max-w-sm text-lg lg:col-span-4 lg:col-start-9 lg:pt-3">{TEXTOS.doces.texto}</p>
        </div>

        <div className="pilha-doces mx-auto mt-16 max-w-4xl">
          <ScrollStack
            useWindowScroll
            smoothScroll={false}
            stackPosition="12%"
            itemDistance={90}
            itemStackDistance={22}
            itemScale={0.04}
            baseScale={0.86}
            dimAmount={0.16}
            holdDistance={160}
          >
            {DOCES.map((doce, i) => (
              <ScrollStackItem key={doce.id} itemClassName="cartao-doce">
                <Imagem
                  nome={doce.foto}
                  alt={doce.alt}
                  sizes="(min-width: 1024px) 900px, 92vw"
                  className="absolute inset-0 size-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-chocolate/85 via-chocolate/15 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 text-creme sm:p-10">
                  <h3 className="text-4xl leading-none sm:text-6xl">{doce.nome}</h3>
                  <span className="shrink-0 text-sm font-medium tabular-nums">
                    {String(i + 1).padStart(2, "0")} / {String(DOCES.length).padStart(2, "0")}
                  </span>
                </div>
              </ScrollStackItem>
            ))}
          </ScrollStack>
        </div>
      </div>
    </section>
  );
}
