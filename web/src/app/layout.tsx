import type { Metadata, Viewport } from "next";
import { Caveat, Figtree, Fraunces } from "next/font/google";
import { DadosEstruturados } from "@/components/DadosEstruturados";
import { PresenteDeAbertura, SCRIPT_PRESENTE } from "@/components/PresenteDeAbertura";
import { Provedores } from "@/components/Provedores";
import { DESCRICAO_SITE, SITE_URL, TITULO_SITE } from "@/lib/site";
import "./globals.css";
import { caminho } from "@/lib/caminho";

// Só o peso 400 dos títulos: a versão variável com os eixos SOFT/WONK/opsz pesava 121 KB no celular.
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"], // itálico para a palavra em destaque dos títulos
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

// Letra de mão só na anotação da maçã (Festas): sem pré-carregar, não pesa na primeira tela.
const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: "600",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITULO_SITE,
  description: DESCRICAO_SITE,
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: `${SITE_URL}/`,
    siteName: "Manu Doces Gourmet",
    title: TITULO_SITE,
    description: DESCRICAO_SITE,
    images: [{ url: `${SITE_URL}/og.jpg`, width: 1200, height: 630, alt: "Barraca da Manu Doces Gourmet com a logo" }],
  },
  twitter: { card: "summary_large_image", title: TITULO_SITE, description: DESCRICAO_SITE, images: [`${SITE_URL}/og.jpg`] },
  icons: { icon: caminho("/img/logo-manu.png"), apple: caminho("/img/logo-manu.png") },
  other: { "page-type": "product", "site-kind": "other" },
};

export const viewport: Viewport = { themeColor: "#563d2c" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: o script do presente põe a classe "ja-abriu" no <html> antes do React
    <html
      lang="pt-BR"
      data-type="product"
      className={`${fraunces.variable} ${figtree.variable} ${caveat.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_PRESENTE }} />
      </head>
      <body>
        {/* caixa de presente que se abre na primeira visita (só CSS) */}
        <PresenteDeAbertura />
        {/* Sem JavaScript as animações não rodam: mostra tudo o que entraria animado */}
        <noscript>
          <style>{`[data-revela],[data-enter] *{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <DadosEstruturados />
        <Provedores>{children}</Provedores>
      </body>
    </html>
  );
}
