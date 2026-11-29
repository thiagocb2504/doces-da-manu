import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { srcSet } from "@/lib/imagens";
import { Imagem } from "./Imagem";

describe("Imagem", () => {
  it("carrega sob demanda quando não é prioridade", () => {
    render(<Imagem nome="foto-13" alt="Brigadeiros" sizes="33vw" />);
    const img = screen.getByRole("img", { name: "Brigadeiros" });
    expect(img).toHaveAttribute("loading", "lazy");
    expect(img).toHaveAttribute("decoding", "async");
    expect(img).toHaveAttribute("src", "/img/foto-13-800.webp");
  });

  it("carrega primeiro quando é prioridade", () => {
    render(<Imagem nome="foto-06" alt="Barraca" sizes="100vw" prioridade />);
    const img = screen.getByRole("img", { name: "Barraca" });
    expect(img).toHaveAttribute("fetchpriority", "high");
    expect(img).not.toHaveAttribute("loading", "lazy");
  });

  it("oferece AVIF e WebP em três larguras", () => {
    const { container } = render(<Imagem nome="foto-13" alt="Brigadeiros" sizes="33vw" />);
    const fontes = container.querySelectorAll("picture source");
    expect(fontes[0]).toHaveAttribute("type", "image/avif");
    expect(fontes[0]).toHaveAttribute("srcset", srcSet("foto-13", "avif"));
    expect(fontes[1]).toHaveAttribute("type", "image/webp");
    expect(fontes[1]).toHaveAttribute("srcset", srcSet("foto-13", "webp"));
  });
});
