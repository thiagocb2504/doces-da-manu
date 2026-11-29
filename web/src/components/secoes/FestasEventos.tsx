import { BotaoWhatsApp } from "@/components/BotaoWhatsApp";
import { CarrosselFestas } from "@/components/CarrosselFestas";
import { Titulo } from "@/components/Titulo";
import { TEXTOS } from "@/lib/conteudo";
import { MENSAGENS } from "@/lib/contato";

/** Festas: título e apoio no alto; embaixo, as fotos passando numa esteira com efeito de lente. */
export function FestasEventos() {
  return (
    <section id="festas" className="bg-superficie py-28 lg:py-36">
      {/* Título à esquerda, apoio numa coluna estreita alinhada ao topo do título */}
      <div className="wrap grid items-start gap-6 lg:grid-cols-12 lg:gap-x-8">
        <h2 className="titulo-secao lg:col-span-7">
          <Titulo texto={TEXTOS.festas.titulo} />
        </h2>
        <div className="max-w-sm text-lg lg:col-span-4 lg:col-start-9 lg:pt-3">
          <p>{TEXTOS.festas.barraca}</p>
          <p className="mt-4">{TEXTOS.festas.encomenda}</p>
          <BotaoWhatsApp variante="principal" mensagem={MENSAGENS.festa} className="mt-6">
            {TEXTOS.festas.botao}
          </BotaoWhatsApp>
        </div>
      </div>

      <div className="mt-12 lg:mt-16">
        <CarrosselFestas />
      </div>
    </section>
  );
}
