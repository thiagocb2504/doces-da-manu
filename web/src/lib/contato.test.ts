import { describe, expect, it } from "vitest";
import { linkWhatsApp, MENSAGENS, WHATSAPP_NUMERO, INSTAGRAM_URL } from "./contato";

describe("linkWhatsApp", () => {
  it("aponta para o número da Manu no wa.me", () => {
    const url = new URL(linkWhatsApp());
    expect(url.origin).toBe("https://wa.me");
    expect(url.pathname).toBe("/5561996349831");
    expect(WHATSAPP_NUMERO).toBe("5561996349831");
  });

  it("usa a mensagem de encomenda por padrão, com o emoji intacto", () => {
    const texto = new URL(linkWhatsApp()).searchParams.get("text");
    expect(texto).toBe(MENSAGENS.encomenda);
    expect(texto).toBe("Olá, Manu! Vi seu site e quero fazer uma encomenda 🍫");
  });

  it("leva a mensagem de festa com o emoji intacto", () => {
    const texto = new URL(linkWhatsApp(MENSAGENS.festa)).searchParams.get("text");
    expect(texto).toBe("Olá, Manu! Quero encomendar doces para uma festa 🎉");
  });
});

describe("INSTAGRAM_URL", () => {
  it("é o perfil @doceesdamanu_", () => {
    expect(INSTAGRAM_URL).toBe("https://www.instagram.com/doceesdamanu_/");
  });
});
