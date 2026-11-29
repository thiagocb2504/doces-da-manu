import { INSTAGRAM_URL } from "@/lib/contato";
import { DOCES, SLOGAN } from "@/lib/conteudo";
import { DESCRICAO_SITE, SITE_URL } from "@/lib/site";

/** Negócio local sem endereço fixo: vende por encomenda, em feiras e no quiosque. */
const DADOS = {
  "@context": "https://schema.org",
  "@type": "Bakery",
  name: "Manu Doces Gourmet",
  slogan: SLOGAN,
  description: DESCRICAO_SITE,
  url: `${SITE_URL}/`,
  image: `${SITE_URL}/og.jpg`,
  logo: `${SITE_URL}/img/logo-manu.png`,
  telephone: "+55 61 99634-9831",
  sameAs: [INSTAGRAM_URL],
  areaServed: "Brasília, DF e região",
  servesCuisine: "Doces",
  makesOffer: DOCES.map((doce) => ({
    "@type": "Offer",
    itemOffered: { "@type": "Product", name: doce.nome },
  })),
};

export function DadosEstruturados() {
  return (
    <script
      type="application/ld+json"
      // JSON gerado no build a partir de constantes do próprio site; "<" escapado por segurança.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(DADOS).replace(/</g, "\\u003c") }}
    />
  );
}
