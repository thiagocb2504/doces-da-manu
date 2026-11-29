// @vitest-environment node
import { existsSync, statSync } from "node:fs";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { LARGURAS, srcSet } from "./imagens";

const FOTOS = Array.from({ length: 15 }, (_, i) => `foto-${String(i + 1).padStart(2, "0")}`);
const LIMITE_BYTES = 180 * 1024;

describe("srcSet", () => {
  it("lista as três larguras do formato pedido", () => {
    expect(LARGURAS).toEqual([400, 800, 1200]);
    expect(srcSet("foto-13", "webp")).toBe(
      "/img/foto-13-400.webp 400w, /img/foto-13-800.webp 800w, /img/foto-13-1200.webp 1200w",
    );
  });
});

describe("imagens geradas", () => {
  it("existem em AVIF e WebP para cada foto e largura, com até 180 KB", () => {
    for (const foto of FOTOS) {
      for (const largura of LARGURAS) {
        for (const formato of ["avif", "webp"]) {
          const arquivo = `public/img/${foto}-${largura}.${formato}`;
          expect(existsSync(arquivo), arquivo).toBe(true);
          expect(statSync(arquivo).size, arquivo).toBeLessThanOrEqual(LIMITE_BYTES);
        }
      }
    }
  });

  it("a logo e a abelha também ficam abaixo de 180 KB", () => {
    for (const arquivo of ["public/img/logo-manu.png", "public/img/abelha.png", "public/og.jpg"]) {
      expect(statSync(arquivo).size, arquivo).toBeLessThanOrEqual(LIMITE_BYTES);
    }
    // As versões que a abertura carrega precisam ser bem mais leves.
    for (const arquivo of ["public/img/logo-manu-320.webp", "public/img/abelha-112.webp"]) {
      expect(existsSync(arquivo), arquivo).toBe(true);
      expect(statSync(arquivo).size, arquivo).toBeLessThanOrEqual(30 * 1024);
    }
  });

  it("a logo tem fundo transparente fora da borda e miolo opaco", async () => {
    const logo = sharp("public/img/logo-manu.png");
    const meta = await logo.metadata();
    expect(meta.hasAlpha).toBe(true);
    const { data, info } = await logo.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const alfa = (x: number, y: number) => data[(y * info.width + x) * info.channels + 3];
    expect(alfa(0, 0)).toBe(0);
    expect(alfa(Math.floor(info.width / 2), Math.floor(info.height * 0.75))).toBe(255);
  });

  it("a abelha recortada da logo tem fundo transparente e corpo opaco", async () => {
    const { data, info } = await sharp("public/img/abelha.png")
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const alfa = (x: number, y: number) => data[(y * info.width + x) * info.channels + 3];
    expect(alfa(0, 0)).toBe(0);
    expect(alfa(Math.floor(info.width / 2), Math.floor(info.height * 0.6))).toBe(255);
  });

  it("a imagem de prévia mede 1200×630", async () => {
    const meta = await sharp("public/og.jpg").metadata();
    expect([meta.width, meta.height]).toEqual([1200, 630]);
  });
});
