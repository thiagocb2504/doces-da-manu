import { AbelhasVoando } from "@/components/AbelhasVoando";
import { BotaoFlutuante } from "@/components/BotaoFlutuante";
import { Abertura } from "@/components/secoes/Abertura";
import { ComoEncomendar } from "@/components/secoes/ComoEncomendar";
import { FestasEventos } from "@/components/secoes/FestasEventos";
import { Final } from "@/components/secoes/Final";
import { NossosDoces } from "@/components/secoes/NossosDoces";
import { QuemFaz } from "@/components/secoes/QuemFaz";

export default function Home() {
  return (
    <>
      {/* As peças giradas em 3D crescem um pouco para os lados: o clip corta a sobra sem virar
          área de rolagem (a pilha de cartões continua presa na tela) */}
      <main className="overflow-x-clip">
        <Abertura />
        <QuemFaz />
        <FestasEventos />
        <NossosDoces />
        <ComoEncomendar />
        <Final ano={new Date().getFullYear()} />
      </main>
      <BotaoFlutuante />
      <AbelhasVoando />
    </>
  );
}
