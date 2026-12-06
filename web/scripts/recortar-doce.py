"""Recorta a foto de um doce (fundo claro e liso) e gera o mapa de profundidade para o efeito 3D.

Uso (a partir de web/): python3 scripts/recortar-doce.py brigadeiro   (ou outro nome de DOCES, abaixo)
Lê ../fotos/3d/<nome>.webp (ou .png) e grava public/img/3d/<nome>.webp (cor com transparência, recortada
no doce) e public/img/3d/<nome>-relevo.png (profundidade: claro = mais perto de quem olha).

Profundidade montada pela forma do doce: a bola vira uma cúpula e a forminha um cilindro mais raso atrás
dela (assim, quando a foto vira, a forminha não entorta). A bola é a parte escura (brigadeiro) ou o que
não tem a cor da forminha (beijinho, amendoim). Os detalhes claros da foto (granulado, coco, amendoim)
ganham um relevo leve.

Dois jeitos de recortar:
- "cor": o doce é o que tem cor ou é escuro (brigadeiro: chocolate e forminha dourada);
- "simetrica": para doces claros em forminha branca (beijinho, amendoim), que se confundem com o fundo
  do lado iluminado. O contorno vem da borda esquerda (na sombra, bem nítida) espelhada no eixo do doce.
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SATURACAO = 0.15  # a forminha dourada tem cor; o fundo é cinza
SATURACAO_SOMBRA = 0.24  # sombra bege clarinha embaixo da forminha
ESCURO = 175  # o chocolate é escuro; o fundo é claro
LADO_MAXIMO = 768  # o doce aparece com no máximo ~260 px; 768 cobre telas 3x
FOLGA = 12  # px em volta do doce no recorte
FUNDO_FORMINHA = 0.55  # profundidade máxima da forminha (a bola vai até 1)
FUNDO_LUZ, FUNDO_COR = 234, 0.05  # o fundo das fotos é cinza bem claro (~240) e sem cor
BORDA = 3.0
BORDA_NITIDA = 7.0  # só contornos firmes (pregas da forminha): a sombra no chão, mais suave, fica de fora
COR_FORMINHA = 0.06  # quanto o tom (r, g, b normalizados) pode fugir do da forminha  # variação de cor por px que já conta como borda (o fundo liso fica perto de 0)

# como recortar cada doce e quanto os detalhes claros (granulado, coco, amendoim) saltam
# "relevo": False = foto plana, sem mapa de profundidade (não deforma nada)
DOCES = {
    "brigadeiro": {"mascara": "cor", "detalhe": 0.08},
    "beijinho": {"mascara": "simetrica", "detalhe": 0.08},
    "amendoim": {"mascara": "simetrica", "detalhe": 0.12},
    "morango-do-amor": {"mascara": "cor+forminha", "relevo": False},
    "pote": {"mascara": "casca", "relevo": False, "borda": 3.5},
    "caixas": {"mascara": "casca", "relevo": False, "borda": 2.5},  # plástico bem apagado na tampa
    "maca": {"mascara": "cor", "relevo": False, "escuro": 80},  # a sombra cinza no chão é escura
}


def mascara_do_doce(foto: Image.Image, escuro: float = ESCURO) -> np.ndarray:
    """255 no doce, 0 no fundo e na sombra.

    O doce é o que tem cor (a forminha dourada) ou é escuro (o chocolate); fundo e sombra são claros e
    quase sem cor. Fica só a peça principal (a que contém o centro do doce) e os buraquinhos dentro dela
    (brilhos) são fechados.
    """
    rgb = np.asarray(foto, dtype=float)
    maior, menor = rgb.max(axis=2), rgb.min(axis=2)
    saturacao = (maior - menor) / np.maximum(maior, 1)
    luz = rgb.mean(axis=2)
    sombra = (saturacao < SATURACAO_SOMBRA) & (luz > 190)
    doce = ((saturacao > SATURACAO) & ~sombra) | (luz < escuro)
    mascara = Image.fromarray(np.where(doce, 255, 0).astype(np.uint8)).copy()  # cópia: dá para pintar

    ys, xs = np.nonzero(doce)
    cy, cx = int(np.median(ys)), int(np.median(xs))
    perto = np.argmin((ys - cy) ** 2 + (xs - cx) ** 2)
    ImageDraw.floodfill(mascara, (int(xs[perto]), int(ys[perto])), 128)
    peca = np.asarray(mascara) == 128

    fora = Image.fromarray(np.where(peca, 255, 0).astype(np.uint8)).copy()
    largura, altura = fora.size
    for ponto in [(0, 0), (largura - 1, 0), (0, altura - 1), (largura - 1, altura - 1)]:
        if fora.getpixel(ponto) == 0:
            ImageDraw.floodfill(fora, ponto, 64)
    return np.where(np.asarray(fora) != 64, 255, 0).astype(np.uint8)


def bordas(foto: Image.Image, limite: float = BORDA) -> np.ndarray:
    """True onde a cor muda (contornos e textura do doce); o fundo liso e a sombra suave ficam de fora."""
    a = np.asarray(foto.filter(ImageFilter.GaussianBlur(1.0)), dtype=float)
    gx, gy = np.zeros_like(a), np.zeros_like(a)
    gx[:, 1:-1] = (a[:, 2:] - a[:, :-2]) / 2
    gy[1:-1] = (a[2:] - a[:-2]) / 2
    return np.sqrt(gx**2 + gy**2).max(axis=2) > limite


def contorno_simetrico(foto: Image.Image) -> tuple[np.ndarray, float]:
    """Meia largura do doce em cada linha (0 fora dele) e o eixo (x do meio do doce).

    Vem da borda esquerda (na sombra, bem nítida), alisada. As laterais da forminha são retas (a sombra
    no chão não passa delas) e o pé acaba na linha escura em que a forminha encosta no chão.
    """
    borda = bordas(foto)
    linhas = np.array([y for y in range(borda.shape[0]) if borda[y].sum() >= 8])  # não só ruído
    esquerda = np.array([np.nonzero(borda[y])[0].min() for y in linhas], dtype=float)
    direita = np.array([np.nonzero(borda[y])[0].max() for y in linhas], dtype=float)
    largas = (direita - esquerda) > 0.5 * (direita - esquerda).max()
    eixo = float(np.median((esquerda + direita)[largas] / 2))
    meia = eixo - esquerda
    # flocos e grãos na borda: mediana de 9 linhas e média de 5 deixam o contorno liso
    meia = np.array([np.median(meia[max(0, i - 4) : i + 5]) for i in range(len(meia))])
    meia = np.convolve(np.pad(meia, 2, mode="edge"), np.ones(5) / 5, mode="valid")

    # laterais da forminha: reta ajustada no trecho de baixo (entre 62% da altura e o pé); a sombra no
    # chão sai para fora dessa reta e é cortada. Acima da boca a reta já passa longe da bola: não corta nada.
    topo, fim = linhas[0], linhas[-1]
    lado = (linhas > topo + 0.62 * (fim - topo)) & (linhas < fim - 40)
    reta = np.polyfit(linhas[lado], meia[lado], 1)
    for _ in range(2):  # tira o que foge da reta (sombra) e ajusta de novo
        ok = lado & (np.abs(np.polyval(reta, linhas) - meia) < 4)
        reta = np.polyfit(linhas[ok], meia[ok], 1)
    meia = np.minimum(meia, np.polyval(reta, linhas))
    # pé: a forminha termina na linha escura em que encosta no chão (do lado da sombra, bem marcada).
    # Em cada coluna da metade esquerda, a linha mais escura perto do pé; espelhada para a direita.
    luz = np.asarray(foto.convert("L").filter(ImageFilter.GaussianBlur(1.5)), dtype=float)
    faixa = (fim - 90, fim + 6)
    colunas = np.arange(-int(np.polyval(reta, fim - 50)), 1)
    fundo = np.array([faixa[0] + luz[faixa[0] : faixa[1], int(eixo + dx)].argmin() for dx in colunas], dtype=float)
    fundo = np.array([np.median(fundo[max(0, i - 4) : i + 5]) for i in range(len(fundo))])
    fundo = np.maximum.accumulate(fundo)  # desce da lateral até o meio, sem voltar
    pe = linhas > faixa[0]
    for i in np.nonzero(pe)[0]:
        cabem = np.nonzero(fundo >= linhas[i])[0]  # colunas em que a forminha ainda desce até esta linha
        if not cabem.size:
            meia[i] = 0
        elif cabem[0] > 0:  # na lateral ela já acabou: só o miolo
            meia[i] = min(meia[i], -colunas[cabem[0]])
    print(f"  pé: da lateral (y={fundo[0]:.0f}) ao meio (y={fundo[-1]:.0f})")

    por_linha = np.zeros(borda.shape[0])
    por_linha[linhas] = meia
    return por_linha, eixo


def pecas_principais(bordas_: np.ndarray) -> np.ndarray:
    """Só as bordas do objeto: as que, engrossadas, se ligam ao miolo da foto (sujeira solta fica de fora)."""
    grossa = Image.fromarray(np.where(bordas_, 255, 0).astype(np.uint8)).filter(ImageFilter.MaxFilter(15)).copy()
    ys, xs = np.nonzero(bordas_)
    cy, cx = np.median(ys), np.median(xs)
    perto = np.argmin((ys - cy) ** 2 + (xs - cx) ** 2)
    ImageDraw.floodfill(grossa, (int(xs[perto]), int(ys[perto])), 128)
    return bordas_ & (np.asarray(grossa) == 128)


def casca_convexa(pontos: np.ndarray, tamanho: tuple[int, int]) -> np.ndarray:
    """255 dentro do menor polígono convexo que contém os pontos (x, y)."""
    ys = np.unique(pontos[:, 1])
    bordas_linha = []
    for y in ys:  # basta o primeiro e o último ponto de cada linha
        xs = pontos[pontos[:, 1] == y, 0]
        bordas_linha += [(xs.min(), y), (xs.max(), y)]
    pts = sorted(set(map(tuple, bordas_linha)))

    def giro(o, a, b):
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])

    baixo, cima = [], []
    for pt in pts:
        while len(baixo) >= 2 and giro(baixo[-2], baixo[-1], pt) <= 0:
            baixo.pop()
        baixo.append(pt)
    for pt in reversed(pts):
        while len(cima) >= 2 and giro(cima[-2], cima[-1], pt) <= 0:
            cima.pop()
        cima.append(pt)
    img = Image.new("L", tamanho, 0)
    ImageDraw.Draw(img).polygon([(float(x), float(y)) for x, y in baixo[:-1] + cima[:-1]], fill=255)
    return np.asarray(img)


def mascara_casca(foto: Image.Image, limite: float) -> np.ndarray:
    """Potes e caixinhas (plástico transparente, sempre convexos): o polígono convexo das bordas."""
    b = pecas_principais(bordas(foto, limite))
    ys, xs = np.nonzero(b)
    return casca_convexa(np.column_stack([xs, ys]), foto.size)


def mascara_cor_e_forminha(foto: Image.Image) -> np.ndarray:
    """Doce colorido (morango) em forminha branca: o que tem cor, mais o polígono convexo das bordas
    sem cor (a forminha), sem o espaço entre as folhas."""
    rgb = np.asarray(foto, dtype=float)
    maior, menor = rgb.max(axis=2), rgb.min(axis=2)
    cor = ((maior - menor) / np.maximum(maior, 1) > 0.25) | (rgb.mean(axis=2) < ESCURO * 0.6)
    cor = np.asarray(Image.fromarray(np.where(cor, 255, 0).astype(np.uint8)).filter(ImageFilter.MedianFilter(5))) > 127
    b = pecas_principais(bordas(foto, BORDA_NITIDA))
    perto_da_cor = np.asarray(
        Image.fromarray(np.where(cor, 255, 0).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))
    ) > 127
    forminha = b & ~perto_da_cor
    ys, xs = np.nonzero(forminha)
    abaixo = ys > np.percentile(np.nonzero(cor)[0], 40)  # a forminha fica embaixo; nada das folhas
    casca = casca_convexa(np.column_stack([xs[abaixo], ys[abaixo]]), foto.size) > 0
    junto = Image.fromarray(np.where(cor | casca, 255, 0).astype(np.uint8)).copy()
    # fecha os buraquinhos (brilhos do morango) ligando só o que não toca o lado de fora
    largura, altura = junto.size
    ImageDraw.floodfill(junto, (0, 0), 64)
    return np.where(np.asarray(junto) != 64, 255, 0).astype(np.uint8)


def mascara_simetrica(meia: np.ndarray, eixo: float, largura: int) -> np.ndarray:
    """255 no doce: em cada linha, de eixo - meia até eixo + meia."""
    xs = np.arange(largura)[None, :]
    dentro = (np.abs(xs - eixo) <= meia[:, None]) & (meia[:, None] > 0)  # meia 0: linha fora do doce
    return np.where(dentro, 255, 0).astype(np.uint8)


def aparar_fundo(foto: Image.Image, mascara: np.ndarray) -> np.ndarray:
    """Tira da máscara o fundo que sobrou na beirada: claro, quase sem cor e ligado ao lado de fora."""
    rgb = np.asarray(foto, dtype=float)
    maior, menor = rgb.max(axis=2), rgb.min(axis=2)
    pareceFundo = (rgb.mean(axis=2) > FUNDO_LUZ) & ((maior - menor) / np.maximum(maior, 1) < FUNDO_COR)
    livre = (mascara == 0) | pareceFundo
    img = Image.fromarray(np.where(livre, 0, 255).astype(np.uint8)).copy()
    ImageDraw.floodfill(img, (0, 0), 64)
    aparada = Image.fromarray(np.where((np.asarray(img) == 64), 0, mascara).astype(np.uint8))
    return np.array(aparada.filter(ImageFilter.MinFilter(3)))  # 1 px a menos: some o fio claro da beirada


def profundidade(foto: np.ndarray, mascara: np.ndarray, jeito: dict, meia=None, eixo=0.0) -> np.ndarray:
    altura, largura = mascara.shape
    dentro = mascara > 127
    luz = foto.mean(axis=2)
    ys, xs = np.mgrid[0:altura, 0:largura]

    if meia is not None:
        # bola: o que não tem a cor da forminha (amostrada no meio da forminha, perto do pé)
        fim = int(np.nonzero(meia)[0].max())
        amostra = foto[fim - 70 : fim - 30, int(eixo - 0.4 * meia[fim - 50]) : int(eixo + 0.4 * meia[fim - 50])]
        tom = foto / np.maximum(foto.sum(axis=2, keepdims=True), 1)
        tom_forminha = np.median((amostra / np.maximum(amostra.sum(axis=2, keepdims=True), 1)).reshape(-1, 3), axis=0)
        bola = dentro & (np.abs(tom - tom_forminha).sum(axis=2) > COR_FORMINHA)
    else:
        bola = dentro & (luz < 120)  # brigadeiro: a bola é a parte escura
    # cúpula pelo círculo de mesma área, no centro da bola
    cy, cx = ys[bola].mean(), xs[bola].mean()
    raio = np.sqrt(bola.sum() / np.pi) * 1.04
    d = np.sqrt((xs - cx) ** 2 + (ys - cy) ** 2) / raio
    cupula = np.sqrt(np.clip(1 - d**2, 0, 1))
    # forminha: em cada linha, um cilindro pela largura do doce naquela linha, mais raso que a bola
    cilindro = np.zeros_like(luz)
    for y in range(altura):
        linha = np.nonzero(dentro[y])[0]
        if linha.size < 2:
            continue
        esq, dir_ = linha.min(), linha.max()
        meio, m = (esq + dir_) / 2, max((dir_ - esq) / 2, 1)
        cilindro[y] = np.sqrt(np.clip(1 - ((xs[y] - meio) / m) ** 2, 0, 1)) * FUNDO_FORMINHA
    prof = np.maximum(cupula * (d < 1), cilindro)
    perto = d < 1

    # granulado, coco, amendoim: os detalhes claros da foto saltam um pouquinho
    img_luz = Image.fromarray(luz.astype(np.uint8))
    detalhe = np.array(img_luz.filter(ImageFilter.GaussianBlur(1.5)), dtype=float) - np.array(
        img_luz.filter(ImageFilter.GaussianBlur(6)), dtype=float
    )
    prof = prof + np.clip(detalhe / 255.0, -0.05, jeito["detalhe"]) * perto
    prof = np.clip(prof, 0, 1) * dentro
    suave = Image.fromarray((prof * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
    return np.array(suave)


def main() -> None:
    nome = sys.argv[1] if len(sys.argv) > 1 else "brigadeiro"
    jeito = DOCES[nome]
    origem = next(p for p in [Path(f"../fotos/3d/{nome}.webp"), Path(f"../fotos/3d/{nome}.png")] if p.exists())
    foto = Image.open(origem).convert("RGB")
    meia, eixo = None, 0.0
    if jeito["mascara"] == "cor":
        mascara = mascara_do_doce(foto, jeito.get("escuro", ESCURO))
    elif jeito["mascara"] == "casca":
        mascara = mascara_casca(foto, jeito["borda"])
    elif jeito["mascara"] == "cor+forminha":
        mascara = mascara_cor_e_forminha(foto)
    else:
        meia, eixo = contorno_simetrico(foto)
        mascara = aparar_fundo(foto, mascara_simetrica(meia, eixo, foto.width))
    # borda: um leve desfoque tira o serrilhado
    alfa = np.array(Image.fromarray(mascara).filter(ImageFilter.GaussianBlur(1.0)))
    relevo_ = jeito.get("relevo", True)
    prof = profundidade(np.array(foto, dtype=float), mascara, jeito, meia, eixo) if relevo_ else None

    ys, xs = np.nonzero(mascara)
    caixa = (
        max(int(xs.min()) - FOLGA, 0),
        max(int(ys.min()) - FOLGA, 0),
        min(int(xs.max()) + FOLGA, foto.width),
        min(int(ys.max()) + FOLGA, foto.height),
    )
    cor = foto.copy()
    cor.putalpha(Image.fromarray(alfa))
    cor = cor.crop(caixa)
    escala = min(1.0, LADO_MAXIMO / max(cor.size))
    tamanho = (round(cor.width * escala), round(cor.height * escala))
    destino = Path("public/img/3d")
    destino.mkdir(parents=True, exist_ok=True)
    cor.resize(tamanho, Image.LANCZOS).save(destino / f"{nome}.webp", quality=90, method=6)
    if prof is not None:
        relevo = Image.fromarray(prof).crop(caixa)
        relevo.resize(tamanho, Image.LANCZOS).save(destino / f"{nome}-relevo.png", optimize=True)
    print(f"{nome}: {tamanho[0]}x{tamanho[1]} (proporção {tamanho[0] / tamanho[1]:.3f})")


if __name__ == "__main__":
    main()
