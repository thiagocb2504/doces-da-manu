import type { Metadata } from "next";
import { Figtree, Fraunces } from "next/font/google";
import { Provedores } from "@/components/Provedores";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Manu Doces Gourmet",
  description: "Doces gourmet feitos à mão em Brasília. Encomende pelo WhatsApp.",
  other: { "page-type": "product", "site-kind": "other" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" data-type="product" className={`${fraunces.variable} ${figtree.variable}`}>
      <body>
        {/* Sem JavaScript as animações não rodam: mostra tudo o que entraria animado */}
        <noscript>
          <style>{`[data-revela],[data-enter] *{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <Provedores>{children}</Provedores>
      </body>
    </html>
  );
}
