/** Endereço público do site. Defina NEXT_PUBLIC_SITE_URL no deploy, senão a prévia no WhatsApp aponta para localhost. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

export const TITULO_SITE = "Doces Gourmet em Brasília | Manu Doces Gourmet";

export const DESCRICAO_SITE =
  "Brigadeiros, beijinhos, morango com chocolate e doces para festa feitos à mão em Brasília. Encomende pelo WhatsApp, com entrega ou retirada.";
