// Gera as versões leves das fotos (AVIF e WebP em 3 larguras) e a imagem de prévia og.jpg.
// Uso (a partir de web/): node scripts/otimizar-imagens.mjs — rode depois de recortar-logo.py.
import { mkdir, readdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const ORIGEM = "../fotos";
const DESTINO = "public/img";
const LARGURAS = [400, 800, 1200];
const LIMITE_BYTES = 170 * 1024; // margem abaixo dos 180 KB que o teste exige
const QUALIDADE = { avif: 60, webp: 75 };

async function gerar(arquivo, largura, formato) {
  const nome = arquivo.replace(/\.jpe?g$/i, "");
  let qualidade = QUALIDADE[formato];
  for (;;) {
    const buffer = await sharp(`${ORIGEM}/${arquivo}`)
      .rotate()
      .resize({ width: largura, withoutEnlargement: true })
      [formato](formato === "avif" ? { quality: qualidade, effort: 3 } : { quality: qualidade })
      .toBuffer();
    if (buffer.length <= LIMITE_BYTES || qualidade <= 20) {
      // Grava o buffer como está: passar de novo pelo sharp recodificaria com a qualidade padrão.
      await writeFile(`${DESTINO}/${nome}-${largura}.${formato}`, buffer);
      return;
    }
    qualidade -= 5;
  }
}

async function gerarPrevia() {
  const fundo = await sharp(`${ORIGEM}/foto-06.jpeg`)
    .rotate()
    .resize(1200, 630, { fit: "cover", position: "attention" })
    .modulate({ brightness: 0.85 })
    .toBuffer();
  const logo = await sharp(`${DESTINO}/logo-manu.png`).resize({ height: 380 }).toBuffer();
  await sharp(fundo)
    .composite([{ input: logo, gravity: "center" }])
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile("public/og.jpg");
}

await mkdir(DESTINO, { recursive: true });
// Sem argumentos: todas as fotos e a prévia. Com argumentos (ex.: foto-16 foto-17): só essas.
const so = process.argv.slice(2);
const fotos = (await readdir(ORIGEM))
  .filter((f) => /^foto-\d+\.jpe?g$/i.test(f))
  .filter((f) => !so.length || so.includes(f.replace(/\.jpe?g$/i, "")))
  .sort();
for (const foto of fotos) {
  for (const largura of LARGURAS) {
    await gerar(foto, largura, "avif");
    await gerar(foto, largura, "webp");
  }
}
if (!so.length) await gerarPrevia();
console.log(`${fotos.length} fotos otimizadas${so.length ? "" : " e public/og.jpg gerada"}`);
