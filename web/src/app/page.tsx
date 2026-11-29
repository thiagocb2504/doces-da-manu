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
      <main>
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
