import { Abertura } from "@/components/secoes/Abertura";
import { FestasEventos } from "@/components/secoes/FestasEventos";
import { NossosDoces } from "@/components/secoes/NossosDoces";
import { QuemFaz } from "@/components/secoes/QuemFaz";

export default function Home() {
  return (
    <main>
      <Abertura />
      <QuemFaz />
      <FestasEventos />
      <NossosDoces />
    </main>
  );
}
