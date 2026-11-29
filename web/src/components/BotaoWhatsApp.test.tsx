import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { linkWhatsApp, MENSAGENS } from "@/lib/contato";
import { BotaoWhatsApp } from "./BotaoWhatsApp";

describe("BotaoWhatsApp", () => {
  it("abre o WhatsApp com a mensagem de encomenda por padrão", () => {
    render(<BotaoWhatsApp variante="principal">Encomendar pelo WhatsApp</BotaoWhatsApp>);
    const link = screen.getByRole("link", { name: "Encomendar pelo WhatsApp" });
    expect(link).toHaveAttribute("href", linkWhatsApp());
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("usa a mensagem de festa quando recebe", () => {
    render(
      <BotaoWhatsApp variante="principal" mensagem={MENSAGENS.festa}>
        Encomendar para minha festa
      </BotaoWhatsApp>,
    );
    expect(screen.getByRole("link")).toHaveAttribute("href", linkWhatsApp(MENSAGENS.festa));
  });

  it("na variante flutuante tem nome acessível e marcador de teste", () => {
    render(<BotaoWhatsApp variante="flutuante" />);
    const link = screen.getByRole("link", { name: "Chamar a Manu no WhatsApp" });
    expect(link).toHaveAttribute("data-testid", "botao-flutuante");
  });
});
