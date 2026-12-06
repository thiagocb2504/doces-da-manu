import { BotaoWhatsApp } from "@/components/BotaoWhatsApp";
import { CarrosselFestas } from "@/components/CarrosselFestas";
import { Profundidade } from "@/components/Profundidade";
import { NoiteDeSaoJoao } from "@/components/NoiteDeSaoJoao";
import { Titulo } from "@/components/Titulo";
import { VaralDaMaca } from "@/components/VaralDaMaca";
import { TEXTOS } from "@/lib/conteudo";
import { MENSAGENS } from "@/lib/contato";

/** Festas: título e apoio no alto; embaixo, as fotos passando numa esteira com efeito de lente. */
export function FestasEventos() {
  return (
    <section id="festas" className="relative bg-superficie pt-60 pb-28 lg:py-36">
      {/* anoitece conforme a página desce pela seção (atrás de tudo) */}
      <NoiteDeSaoJoao />
      {/* varal de bandeirinhas com a maçã do amor pendurada entre o título e o texto */}
      <VaralDaMaca />
      {/* Título à esquerda, apoio numa coluna estreita alinhada ao topo do título */}
      <div className="wrap relative grid items-start gap-6 lg:grid-cols-12 lg:gap-x-8">
        <div className="lg:col-span-6">
          <h2 className="titulo-secao" data-festas-titulo>
            <Titulo texto={TEXTOS.festas.titulo} />
          </h2>
        </div>
        <div className="max-w-sm text-lg lg:col-span-4 lg:col-start-9 lg:pt-3" data-festas-texto>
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
