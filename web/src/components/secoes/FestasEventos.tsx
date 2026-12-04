import { BotaoWhatsApp } from "@/components/BotaoWhatsApp";
import { CarrosselFestas } from "@/components/CarrosselFestas";
import { Profundidade } from "@/components/Profundidade";
import { Peca3D } from "@/components/Peca3D";
import { Titulo } from "@/components/Titulo";
import { TEXTOS } from "@/lib/conteudo";
import { MENSAGENS } from "@/lib/contato";

/** Festas: título e apoio no alto; embaixo, as fotos passando numa esteira com efeito de lente. */
export function FestasEventos() {
  return (
    <section id="festas" className="bg-superficie py-28 lg:py-36">
      {/* Título à esquerda, apoio numa coluna estreita alinhada ao topo do título */}
      <div className="wrap grid items-start gap-6 lg:grid-cols-12 lg:gap-x-8">
        <div className="lg:col-span-7">
          <h2 className="titulo-secao">
            <Titulo texto={TEXTOS.festas.titulo} />
          </h2>
          {/* maçã do amor 3D: embaixo do título no computador */}
          <Peca3D cena="maca" reserva="foto-16" className="mt-2 hidden size-64 lg:block" />
        </div>
        <div className="max-w-sm text-lg lg:col-span-4 lg:col-start-9 lg:pt-3">
          {/* no celular, ao lado do texto da barraca */}
          <Peca3D cena="maca" reserva="foto-16" className="float-right -mt-3 ml-2 size-32 lg:hidden" />
          <p><Profundidade como="span" eixo="texto" className="block">{TEXTOS.festas.barraca}</Profundidade></p>
          <p className="mt-4"><Profundidade como="span" eixo="texto" className="block">{TEXTOS.festas.encomenda}</Profundidade></p>
          <BotaoWhatsApp variante="principal" mensagem={MENSAGENS.festa} className="mt-6">
            {TEXTOS.festas.botao}
          </BotaoWhatsApp>
        </div>
      </div>

      <Profundidade eixo="mesa" className="mt-12 lg:mt-16">
        <CarrosselFestas />
      </Profundidade>
    </section>
  );
}
