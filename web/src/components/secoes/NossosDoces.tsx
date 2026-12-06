import { BrilhoDoCartao } from "@/components/BrilhoDoCartao";
import { Imagem } from "@/components/Imagem";
import ScrollStack, { ScrollStackItem } from "@/components/ScrollStack";
import { Profundidade } from "@/components/Profundidade";
import { Peca3D } from "@/components/Peca3D";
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
          <p className="max-w-sm text-lg lg:col-span-4 lg:col-start-9 lg:pt-3">
            <Profundidade como="span" eixo="texto" className="block">
              {TEXTOS.doces.texto}
            </Profundidade>
          </p>
        </div>

        <div className="pilha-doces relative mx-auto mt-16 max-w-4xl">
          {/* o doce 3D do cartão do topo: no canto do cartão no celular, ao lado da pilha no computador grande */}
          <div className="pointer-events-none absolute inset-y-0 left-2 z-20 xl:-right-64 xl:left-auto">
            <div className="sticky top-[13svh]">
              <Peca3D
                cena="doce-da-vez"
                opcoes={{ cartoes: "#doces .scroll-stack-card" }}
                data-doce-da-vez
                data-pouso="0.5 0.2"
                className="size-24 sm:size-28 xl:size-56"
              />
            </div>
          </div>
          <ScrollStack
            useWindowScroll
            smoothScroll={false}
            stackPosition="12%"
            itemDistance={90}
            itemStackDistance={22}
            itemScale={0.04}
            baseScale={0.86}
            dimAmount={0.16}
            // o cartão coberto deita para trás (topo longe), como se afundasse na pilha
            tiltAmount={-5}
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
                {/* reflexo de papel laminado que segue o mouse (ou a inclinação do celular) */}
                <BrilhoDoCartao />
                {/* número no alto (no celular o botão flutuante fica no canto de baixo) */}
                <span
                  data-contador
                  className="absolute top-0 right-0 m-4 rounded-full bg-chocolate/55 px-3 py-1 text-sm font-medium text-creme tabular-nums backdrop-blur-sm sm:m-6"
                >
                  {String(i + 1).padStart(2, "0")} / {String(DOCES.length).padStart(2, "0")}
                </span>
                <h3 className="absolute inset-x-0 bottom-0 p-6 pr-16 text-4xl leading-none text-creme sm:p-10 sm:text-6xl">
                  {doce.nome}
                </h3>
              </ScrollStackItem>
            ))}
          </ScrollStack>
        </div>
      </div>
    </section>
  );
}
