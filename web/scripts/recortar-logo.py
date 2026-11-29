"""Recorta o fundo cinza-claro da logo, deixando transparente só o lado de fora da borda ondulada.

Uso (a partir de web/): python3 scripts/recortar-logo.py
Lê ../logo/logo-manu.png e grava public/img/logo-manu.png.
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ORIGEM = Path("../logo/logo-manu.png")
DESTINO = Path("public/img/logo-manu.png")
LIMIAR = 60  # distância de cor tolerada no fundo (o fundo tem leve sombra perto da borda)
MARCA = (255, 0, 255)
LADO_MAXIMO = 480  # a logo aparece com no máximo ~160 px; 480 cobre telas 3x


def main() -> None:
    logo = Image.open(ORIGEM).convert("RGB")
    marcada = logo.copy()
    largura, altura = marcada.size
    for canto in [(0, 0), (largura - 1, 0), (0, altura - 1), (largura - 1, altura - 1)]:
        ImageDraw.floodfill(marcada, canto, MARCA, thresh=LIMIAR)

    # Máscara: 255 onde é logo, 0 onde é fundo; um leve desfoque suaviza o serrilhado da borda.
    fundo = Image.new("L", marcada.size, 0)
    pixels = getattr(marcada, "get_flattened_data", marcada.getdata)()
    fundo.putdata([0 if px == MARCA else 255 for px in pixels])
    fundo = fundo.filter(ImageFilter.MinFilter(3))  # encolhe 1 px para não sobrar o fio claro do fundo
    alfa = fundo.filter(ImageFilter.GaussianBlur(0.8))
    alfa = Image.composite(alfa, fundo, fundo)  # o desfoque só come a borda, nunca cria opacidade no fundo

    saida = logo.convert("RGBA")
    saida.putalpha(alfa)
    caixa = saida.getbbox()
    if caixa:
        saida = saida.crop(caixa)
    saida.thumbnail((LADO_MAXIMO, LADO_MAXIMO), Image.Resampling.LANCZOS)
    DESTINO.parent.mkdir(parents=True, exist_ok=True)
    saida.save(DESTINO, optimize=True)
    print(f"logo recortada: {DESTINO} {saida.size}")
    versao_leve(saida, Path("public/img/logo-manu-320.webp"), 320)
    recortar_abelha(logo)


def versao_leve(imagem: Image.Image, destino: Path, lado: int) -> None:
    """WebP pequena para a página (a PNG grande fica para ícone, JSON-LD e prévia)."""
    leve = imagem.copy()
    leve.thumbnail((lado, lado), Image.Resampling.LANCZOS)
    leve.save(destino, "WEBP", quality=88, method=6)
    print(f"versão leve: {destino} {leve.size}")


ABELHA = Path("public/img/abelha.png")
CAIXA_ABELHA = (355, 170, 670, 390)  # onde a abelha fica na logo original de 1026x1024


def recortar_abelha(logo: Image.Image) -> None:
    """Separa a abelha do miolo branco da logo, para o voo da abertura."""
    pedaco = logo.crop(CAIXA_ABELHA)
    marcado = pedaco.copy()
    w, h = marcado.size
    for canto in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]:
        ImageDraw.floodfill(marcado, canto, MARCA, thresh=18)
    mascara = Image.new("L", marcado.size, 0)
    pixels = getattr(marcado, "get_flattened_data", marcado.getdata)()
    originais = getattr(pedaco, "get_flattened_data", pedaco.getdata)()
    # Fora o que o preenchimento pegou, some também o branco preso entre as patas.
    mascara.putdata(
        [0 if px == MARCA or min(o) > 225 else 255 for px, o in zip(pixels, originais)]
    )
    mascara = mascara.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.6))
    abelha = pedaco.convert("RGBA")
    abelha.putalpha(mascara)
    caixa = abelha.getbbox()
    if caixa:
        abelha = abelha.crop(caixa)
    abelha.save(ABELHA, optimize=True)
    print(f"abelha recortada: {ABELHA} {abelha.size}")
    versao_leve(abelha, Path("public/img/abelha-112.webp"), 112)


if __name__ == "__main__":
    main()
