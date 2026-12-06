import { test, expect } from "@playwright/test";

const WHATS_ENCOMENDA =
  "https://wa.me/5561996349831?text=" +
  encodeURIComponent("Olá, Manu! Vi seu site e quero fazer uma encomenda 🍫");

test("página abre em pt-BR", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
});

test.describe("abertura", () => {
  test("mostra o slogan como título principal", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toContainText("Doces que aquecem o coração");
  });

  test("tem o botão de encomenda pelo WhatsApp", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(`#abertura a[href="${WHATS_ENCOMENDA}"]`)).toBeVisible();
  });

  test("a foto da abertura carrega com prioridade", async ({ page }) => {
    await page.goto("/");
    const foto = page.locator("#abertura img[fetchpriority='high']");
    await expect(foto).toHaveCount(1);
    await expect(foto).not.toHaveAttribute("loading", "lazy");
  });
});

test.describe("nossos doces em pilha ao rolar", () => {
  test("são 6 cartões, um por doce", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#doces .scroll-stack-card")).toHaveCount(6);
  });

  test("ao rolar, os cartões se empilham: o de baixo fica preso, menor e mais escuro", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const cartoes = page.locator("#doces .scroll-stack-card");
    await cartoes.nth(0).scrollIntoViewIfNeeded();
    // rola até o segundo cartão cobrir o primeiro
    await page.evaluate(() => {
      const segundo = document.querySelectorAll("#doces .scroll-stack-card")[1] as HTMLElement;
      window.scrollTo(0, segundo.getBoundingClientRect().top + window.scrollY - 140);
    });
    await page.waitForTimeout(400);
    const estado = await page.evaluate(() => {
      const [a, b] = [...document.querySelectorAll("#doces .scroll-stack-card")] as HTMLElement[];
      const escala = new DOMMatrix(getComputedStyle(a).transform).a;
      return {
        topoA: a.getBoundingClientRect().top,
        topoB: b.getBoundingClientRect().top,
        escala,
        escuro: Number(getComputedStyle(a).getPropertyValue("--scroll-stack-dim") || 0),
      };
    });
    expect(estado.topoA).toBeGreaterThanOrEqual(0); // preso na tela, não saiu por cima
    expect(estado.topoB).toBeGreaterThan(estado.topoA); // o segundo vem por cima, logo abaixo
    expect(estado.escala).toBeLessThan(1);
    expect(estado.escuro).toBeGreaterThan(0);
  });

  test("a roda do mouse continua com o navegador (sem rolagem sequestrada)", async ({ page }) => {
    await page.goto("/");
    await page.locator("#doces .scroll-stack-card").first().scrollIntoViewIfNeeded();
    await page.evaluate(() => {
      (window as unknown as { rodaBloqueada: boolean }).rodaBloqueada = false;
      window.addEventListener("wheel", (e) => {
        if (e.defaultPrevented) (window as unknown as { rodaBloqueada: boolean }).rodaBloqueada = true;
      });
    });
    await page.mouse.move(700, 400);
    await page.mouse.wheel(0, 300);
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => (window as unknown as { rodaBloqueada: boolean }).rodaBloqueada)).toBe(false);
  });
});

test.describe("doces e festas", () => {
  const WHATS_FESTA =
    "https://wa.me/5561996349831?text=" +
    encodeURIComponent("Olá, Manu! Quero encomendar doces para uma festa 🎉");

  test("mostra os 6 doces na ordem, sem preço", async ({ page }) => {
    await page.goto("/");
    const nomes = page.locator("#doces h3");
    await expect(nomes).toHaveText([
      "Brigadeiro",
      "Beijinho",
      "Brigadeiro de amendoim",
      "Morango do amor",
      "Bolos no pote",
      "Caixas de doces",
    ]);
    await expect(page.locator("#doces")).not.toContainText("R$");
  });

  test("a seção de festas leva à mensagem de festa", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(`#festas a[href="${WHATS_FESTA}"]`)).toHaveCount(1);
  });

  test("no celular a página nunca rola para o lado", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    for (const id of ["#quem-faz", "#festas", "#doces"]) {
      await page.locator(id).scrollIntoViewIfNeeded();
      await page.mouse.wheel(0, 600);
      await page.waitForTimeout(150);
    }
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(300);
    const larguras = await page.evaluate(() => ({
      rolagem: document.documentElement.scrollWidth,
      tela: window.innerWidth,
    }));
    expect(larguras.rolagem).toBeLessThanOrEqual(larguras.tela);
  });
});

test.describe("como encomendar, final e botão flutuante", () => {
  test("explica que dá para receber em casa ou retirar", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#como-encomendar")).toContainText("entrega");
    await expect(page.locator("#como-encomendar")).toContainText("retirada");
  });

  test("o final leva ao Instagram da Manu", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.locator('#final a[href="https://www.instagram.com/doceesdamanu_/"]'),
    ).toHaveCount(1);
  });

  test("o botão flutuante some na abertura, aparece no meio e some no final", async ({ page }) => {
    await page.goto("/");
    const flutuante = page.getByTestId("botao-flutuante");
    await expect(flutuante).toBeHidden();

    await page.locator("#doces").scrollIntoViewIfNeeded();
    await expect(flutuante).toBeVisible();

    await page.locator("#final").scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(flutuante).toBeHidden();
  });
});

test.describe("SEO e compartilhamento", () => {
  test("título e descrição falam de doces gourmet em Brasília", async ({ page }) => {
    await page.goto("/");
    const titulo = await page.title();
    expect(titulo).toContain("Manu Doces Gourmet");
    expect(titulo).toContain("Brasília");
    const descricao = await page.locator('meta[name="description"]').getAttribute("content");
    expect(descricao).toBeTruthy();
    expect(descricao!.length).toBeLessThanOrEqual(160);
  });

  test("a prévia de compartilhamento usa a og.jpg", async ({ page }) => {
    await page.goto("/");
    const imagem = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect(imagem).toMatch(/\/og\.jpg$/);
  });

  test("tem dados estruturados de confeitaria que atende Brasília, sem endereço", async ({ page }) => {
    await page.goto("/");
    const bruto = await page.locator('script[type="application/ld+json"]').textContent();
    const dados = JSON.parse(bruto!);
    expect(dados["@type"]).toBe("Bakery");
    expect(dados.name).toBe("Manu Doces Gourmet");
    expect(dados.telephone).toBe("+55 61 99634-9831");
    expect(dados.sameAs).toEqual(["https://www.instagram.com/doceesdamanu_/"]);
    expect(dados.areaServed).toBe("Brasília, DF e região");
    expect(dados.address).toBeUndefined();
  });

  test("sitemap e robots respondem", async ({ request }) => {
    expect((await request.get("/sitemap.xml")).status()).toBe(200);
    expect((await request.get("/robots.txt")).status()).toBe(200);
  });
});

test.describe("acessibilidade", () => {
  test("com movimento reduzido, todo título de seção aparece", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    for (const id of ["#quem-faz", "#festas", "#doces", "#como-encomendar", "#final"]) {
      await page.locator(id).scrollIntoViewIfNeeded();
      await page.waitForTimeout(250);
    }
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(500);
    const opacidades = await page.$$eval("section h2", (titulos) =>
      titulos.map((h) => {
        let el: Element | null = h;
        let o = 1;
        while (el) {
          o *= Number(getComputedStyle(el).opacity);
          el = el.parentElement;
        }
        return o;
      }),
    );
    expect(opacidades.length).toBe(5);
    for (const o of opacidades) expect(o).toBe(1);
  });

  test("toda imagem tem texto alternativo", async ({ page }) => {
    await page.goto("/");
    expect(await page.locator("img:not([alt])").count()).toBe(0);
  });

  test("todo link do WhatsApp abre em outra aba", async ({ page }) => {
    await page.goto("/");
    await page.locator("#doces").scrollIntoViewIfNeeded();
    await expect(page.getByTestId("botao-flutuante")).toBeVisible();
    const links = page.locator('a[href^="https://wa.me/"]');
    expect(await links.count()).toBeGreaterThanOrEqual(4);
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute("target", "_blank");
    }
  });
});

test.describe("abelhas voando no fundo", () => {
  test("várias abelhas voam atrás do conteúdo, sem bloquear cliques", async ({ page }) => {
    await page.goto("/");
    const camada = page.locator("[data-abelhas]");
    await expect(camada).toHaveAttribute("aria-hidden", "true");
    expect(await camada.evaluate((el) => getComputedStyle(el).pointerEvents)).toBe("none");
    expect(await camada.evaluate((el) => Number(getComputedStyle(el).zIndex))).toBeLessThan(0);
    const visiveis = await page.locator("[data-abelhas] img").evaluateAll(
      (imgs) => imgs.filter((i) => getComputedStyle(i).display !== "none").length,
    );
    expect(visiveis).toBeGreaterThanOrEqual(5);
    await page.waitForTimeout(500);
    const animadas = await page
      .locator("[data-abelhas] .abelha-voo")
      .evaluateAll((els) => els.filter((e) => e.getAnimations().length > 0).length);
    expect(animadas).toBeGreaterThanOrEqual(5);
  });

  for (const [largura, altura] of [
    [1440, 900],
    [390, 844],
  ]) {
    test(`as abelhas voam em várias direções, não só para os lados (${largura}×${altura})`, async ({ page }) => {
      await page.setViewportSize({ width: largura, height: altura });
      await page.goto("/");
      await page.waitForTimeout(500);
      const posicoes = () =>
        page.locator("[data-abelhas] .abelha-voo").evaluateAll((els) =>
          els
            .filter((e) => e.getBoundingClientRect().width > 0)
            .map((e) => {
              const r = e.getBoundingClientRect();
              return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
            }),
        );
      const direcoes = new Set<string>();
      let verticais = 0;
      let total = 0;
      let antes = await posicoes();
      for (let i = 0; i < 6; i++) {
        await page.waitForTimeout(500);
        const depois = await posicoes();
        depois.forEach((p, j) => {
          const dx = p.x - antes[j].x;
          const dy = p.y - antes[j].y;
          if (Math.hypot(dx, dy) < 2) return;
          total++;
          if (Math.abs(dy) > Math.abs(dx)) verticais++;
          direcoes.add(dx >= 0 ? "direita" : "esquerda");
          direcoes.add(dy >= 0 ? "baixo" : "cima");
        });
        antes = depois;
      }
      expect([...direcoes].sort()).toEqual(["baixo", "cima", "direita", "esquerda"]);
      // Pelo menos 1 em cada 5 movimentos é mais vertical que horizontal.
      expect(verticais / total).toBeGreaterThanOrEqual(0.2);
    });
  }

  test("cada abelha voa de frente para onde está indo", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.waitForTimeout(500);
    const amostra = () =>
      page.locator("[data-abelhas] .abelha-voo").evaluateAll((els) =>
        els.map((e) => {
          const r = e.getBoundingClientRect();
          const m = new DOMMatrix(getComputedStyle(e).transform);
          return { x: r.left + r.width / 2, y: r.top + r.height / 2, cos: m.a, sen: m.b };
        }),
      );
    const a = await amostra();
    await page.waitForTimeout(300);
    const b = await amostra();
    let conferidas = 0;
    b.forEach((p, i) => {
      const dx = p.x - a[i].x;
      const dy = p.y - a[i].y;
      const passo = Math.hypot(dx, dy);
      if (passo < 3) return;
      // A abelha olha para cima; girada por θ, a frente aponta para (sen θ, -cos θ).
      const alinhamento = (p.sen * dx - p.cos * dy) / passo;
      expect(alinhamento, `abelha ${i}`).toBeGreaterThan(0.8);
      conferidas++;
    });
    expect(conferidas).toBeGreaterThanOrEqual(4);
  });

  test("com o mouse perto, as abelhas desviam dele", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect
      .poll(() => page.locator("[data-abelhas] .abelha-voo").first().evaluate((el) => el.getAnimations().length))
      .toBeGreaterThan(0);
    await page.mouse.move(5, 5);
    await page.waitForTimeout(500);
    // vai com o mouse para cima de uma abelha que esteja na tela
    const alvo = await page.locator("[data-abelhas] .abelha-voo").evaluateAll((els) => {
      for (const e of els) {
        const r = e.getBoundingClientRect();
        const x = r.left + r.width / 2;
        const y = r.top + r.height / 2;
        if (r.width && x > 150 && y > 150 && x < innerWidth - 150 && y < innerHeight - 150) return { x, y };
      }
      return null;
    });
    expect(alvo).not.toBeNull();
    await page.mouse.move(alvo!.x, alvo!.y, { steps: 4 });
    await page.waitForTimeout(450);
    const maiorDesvio = await page.locator("[data-abelhas] .abelha-voo").evaluateAll((els) =>
      Math.max(
        ...els.map((e) => {
          const fora = e.getBoundingClientRect();
          const dentro = e.querySelector(".abelha-reacao")!.getBoundingClientRect();
          return Math.hypot(
            dentro.left + dentro.width / 2 - (fora.left + fora.width / 2),
            dentro.top + dentro.height / 2 - (fora.top + fora.height / 2),
          );
        }),
      ),
    );
    expect(maiorDesvio).toBeGreaterThan(30);
  });

  test("com o mouse parado, uma abelha pousa no doce e decola quando ele mexe", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.evaluate(() => {
      const c = document.querySelector("#doces .scroll-stack-card") as HTMLElement;
      window.scrollTo(0, c.getBoundingClientRect().top + window.scrollY - 140);
    });
    await expect
      .poll(() => page.locator("[data-abelhas] .abelha-voo").first().evaluate((el) => el.getAnimations().length))
      .toBeGreaterThan(0);
    await page.mouse.move(40, 860);
    const pousadora = page.locator("[data-abelha-pouso]");
    await expect(pousadora).toHaveAttribute("data-estado", "pousada", { timeout: 9000 });
    const longe = await page.evaluate(() => {
      const b = document.querySelector("[data-abelha-pouso]")!.getBoundingClientRect();
      const d = document.querySelector("#doces [data-doce-da-vez]")!.getBoundingClientRect();
      const px = d.left + d.width * 0.5;
      const py = d.top + d.height * 0.2;
      return Math.hypot(b.left + b.width / 2 - px, b.top + b.height / 2 - py);
    });
    expect(longe).toBeLessThan(60);
    await page.mouse.move(80, 840);
    await expect(pousadora).toHaveAttribute("data-estado", "voltando");
    await expect(pousadora).toBeHidden({ timeout: 3000 });
  });

  test("no celular voam menos abelhas", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const visiveis = await page.locator("[data-abelhas] img").evaluateAll(
      (imgs) => imgs.filter((i) => i.getBoundingClientRect().width > 0).length,
    );
    expect(visiveis).toBe(3);
  });

  test("com movimento reduzido as abelhas não aparecem", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator("[data-abelhas]")).toBeHidden();
  });
});

test.describe("carrossel de festas em esteira", () => {
  const abrirFestas = async (page: import("@playwright/test").Page) => {
    await page.goto("/");
    // O carrossel é transparente: as abelhas do fundo apareceriam na captura e "mexeriam" a imagem.
    await page.addStyleTag({ content: ".abelhas{display:none!important}" });
    await page.locator("#festas").scrollIntoViewIfNeeded();
    const canvas = page.locator("#festas .flex-carousel canvas");
    await expect(canvas).toHaveCount(1, { timeout: 10000 });
    await page.waitForTimeout(2800); // entrada do carrossel
    return canvas;
  };
  const iguais = (a: Buffer, b: Buffer) => a.equals(b);

  test("o carrossel aparece na seção de festas, com rótulos em português", async ({ page }) => {
    await abrirFestas(page);
    await expect(page.locator("#festas .flex-carousel")).toHaveAttribute("aria-label", "Fotos dos doces e da barraca");
    await expect(page.locator("#festas .flex-carousel__live")).toContainText(" de 7");
  });

  test("anda sozinho, como uma esteira", async ({ page }) => {
    const canvas = await abrirFestas(page);
    await page.mouse.move(5, 5);
    const a = await canvas.screenshot();
    await page.waitForTimeout(1200);
    expect(iguais(a, await canvas.screenshot())).toBe(false);
  });

  test("continua andando com o mouse em cima", async ({ page }) => {
    const canvas = await abrirFestas(page);
    await canvas.hover();
    await page.waitForTimeout(3000); // tempo de sobra para uma esteira que pausasse já ter parado
    const a = await canvas.screenshot();
    await page.waitForTimeout(1200);
    expect(iguais(a, await canvas.screenshot())).toBe(false);
  });

  test("continua andando depois de um clique fora das fotos", async ({ page }) => {
    const canvas = await abrirFestas(page);
    const caixa = (await canvas.boundingBox())!;
    await page.mouse.click(caixa.x + 8, caixa.y + 8); // canto vazio: foca o carrossel sem abrir foto
    await page.mouse.move(2, 2);
    await page.waitForTimeout(3000); // a pausa curta depois de interagir
    const a = await canvas.screenshot();
    await page.waitForTimeout(1200);
    expect(iguais(a, await canvas.screenshot())).toBe(false);
  });

  test("com movimento reduzido fica parado", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const canvas = await abrirFestas(page);
    await page.mouse.move(5, 5);
    const a = await canvas.screenshot();
    await page.waitForTimeout(1200);
    expect(iguais(a, await canvas.screenshot())).toBe(true);
  });

  test("se a placa de vídeo recusar o shader, mostra a faixa simples de fotos", async ({ page }) => {
    await page.addInitScript(() => {
      // simula uma GPU que recusa o shader: nenhum programa WebGL2 fica ligado
      const original = WebGL2RenderingContext.prototype.getProgramParameter;
      WebGL2RenderingContext.prototype.getProgramParameter = function (programa, nome) {
        if (nome === this.LINK_STATUS) return false;
        return original.call(this, programa, nome);
      };
    });
    await page.goto("/");
    await page.locator("#festas").scrollIntoViewIfNeeded();
    await expect(page.locator("#festas picture img")).toHaveCount(7, { timeout: 10000 });
    await expect(page.locator("#festas .flex-carousel")).toHaveCount(0);
  });

  test("o foco pelo teclado no carrossel aparece bem", async ({ page }) => {
    await abrirFestas(page);
    await page.locator("#festas .flex-carousel").focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    const sombra = await page.locator("#festas .flex-carousel").evaluate((el) => getComputedStyle(el).boxShadow);
    expect(sombra).toContain("rgb(86, 61, 44)");
  });

  test("a legenda do carrossel fica sobre um fundo sólido", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await abrirFestas(page);
    const fundo = await page
      .locator("#festas .flex-carousel__title")
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(fundo).not.toBe("rgba(0, 0, 0, 0)");
  });

  test("não prende a rolagem da página", async ({ page }) => {
    const canvas = await abrirFestas(page);
    await canvas.hover();
    const antes = await page.evaluate(() => window.scrollY);
    await page.mouse.wheel(0, 500);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(antes + 100);
  });
});

test.describe("calda de chocolate nos títulos", () => {
  const TITULOS = ["#abertura h1", "#quem-faz h2", "#festas h2", "#doces h2", "#como-encomendar h2", "#final h2"];

  test("todo título tem calda com aria-hidden e o texto continua no HTML", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page.locator("#abertura h1")).toContainText("Doces que aquecem o coração");
    for (const sel of TITULOS) {
      const calda = page.locator(`${sel} [data-calda]`);
      await expect(calda, sel).toHaveAttribute("aria-hidden", "true");
      await page.locator(sel).scrollIntoViewIfNeeded();
      await expect(calda, sel).toHaveAttribute("data-pronto", "1", { timeout: 8000 });
    }
    await expect(page.locator("#doces h2")).toHaveText("Nossos doces");
  });

  test("a letra usa cor sólida: caramelo e mel no claro, creme e mel no escuro", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const cor = (sel: string) => page.locator(sel).evaluate((e) => getComputedStyle(e).color);
    expect(await cor("#doces h2 .titulo-doce")).toBe("rgb(139, 103, 76)");
    expect(await cor("#doces h2 .titulo-doce em")).toBe("rgb(181, 131, 15)");
    expect(await cor("#final h2 .titulo-doce")).toBe("rgb(246, 246, 246)");
    expect(await cor("#final h2 .titulo-doce em")).toBe("rgb(249, 197, 39)");
  });

  test("o título vira chocolate: o texto do HTML some quando o chocolate termina de encher", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const titulo = page.locator("#doces h2 .titulo-doce");
    await page.locator("#doces h2").scrollIntoViewIfNeeded();
    await expect(titulo.locator("[data-calda]")).toHaveAttribute("data-escorrido", "1", { timeout: 8000 });
    const cores = await titulo.evaluate((el) => [getComputedStyle(el).color, getComputedStyle(el.querySelector("em")!).color]);
    expect(cores).toEqual(["rgba(0, 0, 0, 0)", "rgba(0, 0, 0, 0)"]);
    await expect(page.locator("#doces h2")).toHaveText("Nossos doces"); // continua texto de verdade
  });

  test("os títulos se levantam em 3D e os parágrafos inclinam ao rolar", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const inclinacao = (sel: string) =>
      page.evaluate((s) => {
        const el = document.querySelector(s)!.closest("[data-profundidade]")!;
        return new DOMMatrix(getComputedStyle(el).transform).m23;
      }, sel);
    for (const sel of ["#festas h2 .titulo-doce", "#doces p [data-profundidade]"]) {
      await page.evaluate((s) => {
        const el = document.querySelector(s)!;
        window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - window.innerHeight + 30);
      }, sel);
      await page.waitForTimeout(400);
      expect(Math.abs(await inclinacao(sel)), sel).toBeGreaterThan(0.05);
    }
  });

  test("sem pingos: o desenho de chocolate não passa da base do título", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const titulo = page.locator("#doces h2 .titulo-doce");
    await page.locator("#doces h2").scrollIntoViewIfNeeded();
    await expect(titulo.locator("[data-calda]")).toHaveAttribute("data-pronto", "1", { timeout: 8000 });
    const r = await titulo.evaluate((el) => {
      const em = parseFloat(getComputedStyle(el).fontSize);
      return { sobra: el.querySelector("canvas")!.getBoundingClientRect().bottom - el.getBoundingClientRect().bottom, em };
    });
    expect(r.sobra).toBeLessThanOrEqual(0.15 * r.em); // só a sombra macia
  });

  test("a calda escorre ao aparecer", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const calda = page.locator("#doces h2 [data-calda]");
    await page.locator("#doces h2").scrollIntoViewIfNeeded();
    await expect(calda).toHaveAttribute("data-pronto", "1", { timeout: 8000 });
    expect(await calda.getAttribute("data-escorrido")).toBeNull();
    // ~1,2 s num aparelho comum; folga para a máquina de testes carregada (quadros lentos)
    await expect(calda).toHaveAttribute("data-escorrido", "1", { timeout: 5000 });
  });

  test("com movimento reduzido o chocolate já vem cheio", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const calda = page.locator("#doces h2 [data-calda]");
    await page.locator("#doces h2").scrollIntoViewIfNeeded();
    await expect(calda).toHaveAttribute("data-pronto", "1", { timeout: 8000 });
    expect(await calda.getAttribute("data-escorrido")).toBe("1");
  });

  test("a calda do topo só monta depois de a página carregar", async ({ page }) => {
    // a foto da abertura demora: a página só termina de carregar depois dela
    await page.route("**/img/foto-06*", async (rota) => {
      await new Promise((r) => setTimeout(r, 3000));
      await rota.continue();
    });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1500);
    const calda = page.locator("#abertura [data-calda]");
    expect(await calda.getAttribute("data-pronto")).toBeNull();
    await page.waitForLoadState("load");
    await expect(calda).toHaveAttribute("data-pronto", "1", { timeout: 5000 });
  });

  test("nunca há mais de 3 caldas vivas ao mesmo tempo", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const fim = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < fim; y += 400) {
      await page.evaluate((v) => window.scrollTo(0, v), y);
      await page.waitForTimeout(300);
      expect(await page.locator("[data-calda] canvas").count()).toBeLessThanOrEqual(3);
    }
  });

  test("o título do topo troca para a calda do fundo escuro sem duplicar", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const calda = page.locator("#abertura h1 [data-calda]");
    await expect(calda).toHaveAttribute("data-pronto", "1", { timeout: 5000 });
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator("#abertura h1 .titulo-doce")).toHaveAttribute("data-fundo", "escuro");
    await expect(calda).toHaveAttribute("data-pronto", "1", { timeout: 5000 });
    await expect(page.locator("#abertura h1 [data-calda] canvas")).toHaveCount(1);
  });

  test("a máscara da calda é refeita quando a quebra de linha muda", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const calda = page.locator("#doces h2 [data-calda]");
    await page.locator("#doces h2").scrollIntoViewIfNeeded();
    await expect(calda).toHaveAttribute("data-pronto", "1", { timeout: 8000 });
    const antes = await calda.getAttribute("data-versao");
    await page.setViewportSize({ width: 700, height: 900 });
    await expect.poll(() => calda.getAttribute("data-versao")).not.toBe(antes);
  });
});

test.describe("foto viva da Manu", () => {
  test("a foto da Manu se mexe devagar sozinha", async ({ page }) => {
    await page.goto("/");
    const foto = page.locator("#quem-faz img[alt*='Manu']");
    expect(await foto.evaluate((e) => e.getAnimations().length)).toBeGreaterThan(0);
  });

  test("com movimento reduzido a foto da Manu fica parada", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const foto = page.locator("#quem-faz img[alt*='Manu']");
    expect(await foto.evaluate((e) => e.getAnimations().length)).toBe(0);
  });
});

test.describe("direção visual: títulos e vídeos", () => {
  test("nenhuma seção tem etiqueta em maiúsculas acima do título", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".rotulo")).toHaveCount(0);
  });

  test("todo título de seção destaca uma palavra em itálico", async ({ page }) => {
    await page.goto("/");
    const semItalico = await page.$$eval("h1, section h2", (ts) =>
      ts.filter((t) => !t.querySelector("em")).map((t) => t.textContent),
    );
    expect(semItalico).toEqual([]);
  });

  test("a logo fica numa barra no topo da abertura, não em cima do slogan", async ({ page }) => {
    await page.goto("/");
    const logo = page.locator("#abertura header img[alt*='Logo']");
    await expect(logo).toBeVisible();
    // mede parada: a entrada da logo gira e cresce um pouco no meio do caminho
    await logo.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const altura = await logo.evaluate((el) => el.getBoundingClientRect().height);
    expect(altura).toBeLessThanOrEqual(64);
  });

  test("a abertura mostra a foto da barraca (sem vídeo), que se aproxima ao rolar", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page.locator("#abertura video")).toHaveCount(0);
    const foto = page.locator("#abertura picture img[fetchpriority='high']");
    await expect(foto).toHaveCount(1);
    const escala = () =>
      foto.evaluate((img) => new DOMMatrix(getComputedStyle(img.closest("picture")!.parentElement!).transform).a);
    const antes = await escala();
    await page.evaluate(() => window.scrollTo(0, 500));
    await expect.poll(escala).toBeGreaterThan(antes + 0.02);
  });

  test("o final tem o vídeo da mesa de doces, que só carrega quando chega perto", async ({ page }) => {
    await page.goto("/");
    const video = page.locator("#final video");
    await expect(video).toHaveAttribute("preload", "none");
    await expect(video.locator("source")).toHaveAttribute("src", "/video/mesa.mp4");
    expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
    await page.locator("#final").scrollIntoViewIfNeeded();
    await expect.poll(() => video.evaluate((v: HTMLVideoElement) => !v.paused)).toBe(true);
  });

  test("com movimento reduzido os vídeos não aparecem", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator("#final video")).toBeHidden();
  });
});

test.describe("celular: ajustes de responsividade", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("a abelha da abertura pousa acima do slogan, sem cobrir as letras", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(2300);
    const r = await page.evaluate(() => ({
      abelha: document.querySelector("#abertura h1 img")!.getBoundingClientRect().bottom,
      texto: document.querySelector("#abertura h1 .titulo-doce")!.getBoundingClientRect().top,
    }));
    expect(r.abelha).toBeLessThanOrEqual(r.texto + 2);
  });

  test("o número dos cartões de doces fica no alto, longe do botão flutuante", async ({ page }) => {
    await page.goto("/");
    const r = await page.evaluate(() => {
      const c = document.querySelector("#doces .scroll-stack-card")!;
      const n = c.querySelector("[data-contador]")!;
      return { cartao: c.getBoundingClientRect().top, numero: n.getBoundingClientRect().top };
    });
    expect(r.numero - r.cartao).toBeLessThan(80);
  });

  test("o botão flutuante é menor no celular", async ({ page }) => {
    await page.goto("/");
    const lado = await page.getByTestId("botao-flutuante").evaluate((e) => e.getBoundingClientRect().width);
    expect(lado).toBeLessThanOrEqual(48);
  });

  test("o carrossel de festas não deixa vão grande no celular", async ({ page }) => {
    await page.goto("/");
    await page.locator("#festas").scrollIntoViewIfNeeded();
    const altura = await page.locator("#festas .flex-carousel").evaluate((e) => e.getBoundingClientRect().height, undefined, { timeout: 10000 });
    expect(altura).toBeLessThanOrEqual(812 * 0.6);
  });
});

test.describe("achados da revisão final", () => {
  test("no ano seguinte ao build a página não é recriada no navegador", async ({ page }) => {
    const erros: string[] = [];
    page.on("pageerror", (e) => erros.push(e.message));
    await page.clock.install({ time: new Date(new Date().getFullYear() + 1, 0, 2) });
    await page.goto("/");
    await page.waitForTimeout(1500);
    expect(erros).toEqual([]);
  });

  test("no computador a foto da abertura não invade a coluna do slogan ao rolar", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.evaluate(() => window.scrollTo(0, 750));
    await page.waitForTimeout(400);
    const invadiu = await page.evaluate(() => {
      const meio = window.innerWidth / 2 - 30; // logo à esquerda da metade da foto
      for (let y = 10; y < window.innerHeight; y += 20) {
        const pilha = document.elementsFromPoint(meio, y);
        if (pilha.some((el) => el.matches("#abertura picture img"))) return true;
      }
      return false;
    });
    expect(invadiu).toBe(false);
  });
});

test("quem faz mostra a foto da Manu", async ({ page }) => {
  await page.goto("/");
  await page.locator("#quem-faz").scrollIntoViewIfNeeded();
  await expect(page.locator("#quem-faz img[alt*='Manu']")).toBeVisible();
});

test.describe("efeitos 3D e de rolagem", () => {
  /** Rola até o topo do elemento ficar `dist` px acima do fim da tela (entrando por baixo). */
  async function entrando(page: import("@playwright/test").Page, seletor: string, dist = 60) {
    await page.evaluate(
      ([s, d]) => {
        const el = document.querySelector(s as string)!;
        const topo = el.getBoundingClientRect().top + window.scrollY;
        window.scrollTo(0, topo - window.innerHeight + (d as number));
      },
      [seletor, dist],
    );
    await page.waitForTimeout(400);
  }

  async function noMeio(page: import("@playwright/test").Page, seletor: string) {
    await page.evaluate((s) => {
      const el = document.querySelector(s)!;
      const r = el.getBoundingClientRect();
      window.scrollTo(0, r.top + window.scrollY + r.height / 2 - window.innerHeight / 2);
    }, seletor);
    await page.waitForTimeout(400);
  }

  const matriz = (page: import("@playwright/test").Page, seletor: string) =>
    page.evaluate((s) => {
      const t = getComputedStyle(document.querySelector(s)!).transform;
      const m = new DOMMatrix(t === "none" ? undefined : t);
      return { m13: m.m13, m23: m.m23 };
    }, seletor);

  test("a foto da Manu entra girada em 3D e fica reta no meio da tela", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const foto = "#quem-faz [data-profundidade]";
    await entrando(page, foto);
    expect(Math.abs((await matriz(page, foto)).m13)).toBeGreaterThan(0.05);
    await noMeio(page, foto);
    expect(Math.abs((await matriz(page, foto)).m13)).toBeLessThan(0.01);
  });

  test("a esteira das festas entra deitada, como uma mesa", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const esteira = "#festas [data-profundidade]";
    await entrando(page, esteira, 40);
    expect(Math.abs((await matriz(page, esteira)).m23)).toBeGreaterThan(0.05);
  });

  test("a foto inclina na direção do mouse", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const foto = "#como-encomendar [data-inclina]"; // em Quem faz agora são polaroids
    await noMeio(page, foto);
    const caixa = (await page.locator(foto).boundingBox())!;
    await page.mouse.move(caixa.x + caixa.width * 0.1, caixa.y + caixa.height * 0.1);
    await page.mouse.move(caixa.x + caixa.width * 0.12, caixa.y + caixa.height * 0.12);
    await page.waitForTimeout(600);
    const m = await matriz(page, foto);
    expect(Math.abs(m.m13) + Math.abs(m.m23)).toBeGreaterThan(0.03);
  });

  test("com movimento reduzido, as fotos não giram", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const foto = "#quem-faz [data-profundidade]";
    await entrando(page, foto);
    expect(Math.abs((await matriz(page, foto)).m13)).toBeLessThan(0.001);
  });

  test("os cartões cobertos na pilha deitam para trás em 3D", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.evaluate(() => {
      const segundo = document.querySelectorAll("#doces .scroll-stack-card")[1] as HTMLElement;
      window.scrollTo(0, segundo.getBoundingClientRect().top + window.scrollY - 140);
    });
    await page.waitForTimeout(400);
    const m23 = await page.evaluate(() => {
      const a = document.querySelector("#doces .scroll-stack-card") as HTMLElement;
      return new DOMMatrix(getComputedStyle(a).transform).m23;
    });
    expect(Math.abs(m23)).toBeGreaterThan(0.01);
  });

});

test.describe("peças 3D dos doces", () => {
  const pronta = (page: import("@playwright/test").Page, sel: string) =>
    expect(page.locator(sel)).toHaveAttribute("data-pronto", "1", { timeout: 10000 });

  test("toda peça 3D é enfeite: escondida dos leitores de tela e sem pegar cliques", async ({ page }) => {
    await page.goto("/");
    const pecas = page.locator("[data-peca3d]");
    expect(await pecas.count()).toBeGreaterThanOrEqual(1);
    for (const p of await pecas.all()) {
      await expect(p).toHaveAttribute("aria-hidden", "true");
      expect(await p.evaluate((e) => getComputedStyle(e).pointerEvents)).toBe("none");
    }
  });

  test("em Nossos doces fica só o doce que acompanha os cartões (sem o brigadeiro do topo)", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#doces [data-peca3d]")).toHaveCount(1);
    await expect(page.locator("#doces [data-doce-da-vez]")).toHaveCount(1);
  });

  test("o doce 3D de Nossos doces acompanha o cartão do topo da pilha", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const doce = page.locator("#doces [data-doce-da-vez]");
    const ate = async (i: number) => {
      await page.evaluate((n) => {
        const c = document.querySelectorAll("#doces .scroll-stack-card")[n] as HTMLElement;
        window.scrollTo(0, c.getBoundingClientRect().top + window.scrollY - 140);
      }, i);
      await page.waitForTimeout(500);
    };
    await ate(0);
    await pronta(page, "#doces [data-doce-da-vez]");
    await expect(doce).toHaveAttribute("data-doce", "brigadeiro");
    await ate(1);
    await expect(doce).toHaveAttribute("data-doce", "beijinho");
    await ate(2);
    await expect(doce).toHaveAttribute("data-doce", "amendoim");
    await ate(3);
    await expect(doce).toHaveAttribute("data-doce", "morango-do-amor");
  });

  test("Festas tem o varal de bandeirinhas com a maçã do amor pendurada e a anotação", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.locator("#festas").scrollIntoViewIfNeeded();
    const varal = page.locator("#festas [data-varal]");
    await expect(varal).toHaveAttribute("aria-hidden", "true");
    expect(await varal.evaluate((e) => getComputedStyle(e).pointerEvents)).toBe("none");
    expect(await varal.locator("[data-bandeirinha]").count()).toBeGreaterThanOrEqual(10);
    await expect(varal.locator("[data-maca-pendurada] img")).toBeVisible();
    await expect(varal.locator("[data-maca-pendurada] img")).toHaveAttribute("src", "/img/3d/maca.webp");
    await expect(varal.locator("[data-anotacao]")).toContainText("a campeã da barraca");
    await expect(page.locator('#festas [data-peca3d="maca"]')).toHaveCount(0);
    // a maçã fica entre o título e o texto, sem cobrir nenhum dos dois
    const r = await page.evaluate(() => {
      const faixa = document.createRange();
      faixa.selectNodeContents(document.querySelector("[data-festas-titulo]")!);
      const titulo = faixa.getBoundingClientRect();
      const texto = document.querySelector("[data-festas-texto]")!.getBoundingClientRect();
      const maca = document.querySelector("[data-maca-pendurada] img")!.getBoundingClientRect();
      return { fimTitulo: titulo.right, inicioTexto: texto.left, esq: maca.left, dir: maca.right };
    });
    expect(r.esq).toBeGreaterThanOrEqual(r.fimTitulo);
    expect(r.dir).toBeLessThanOrEqual(r.inicioTexto);
  });

  test("a maçã do varal balança quando a página rola e depois para", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.evaluate(() => {
      const s = document.querySelector("#festas")!;
      window.scrollTo(0, s.getBoundingClientRect().top + window.scrollY - 200);
    });
    const maca = page.locator("[data-maca-pendurada]");
    await expect(maca).toBeVisible();
    await page.mouse.move(700, 500);
    for (let i = 0; i < 3; i++) {
      await page.mouse.wheel(0, 80); // pouco: a maçã continua na tela
      await page.waitForTimeout(16);
    }
    await expect.poll(async () => Math.abs(Number(await maca.getAttribute("data-angulo")))).toBeGreaterThan(1);
    await expect.poll(async () => Math.abs(Number(await maca.getAttribute("data-angulo"))), { timeout: 15000 }).toBeLessThan(0.2);
  });

  test("abelhas voam também dentro da seção Festas, atrás do conteúdo", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.locator("#festas").scrollIntoViewIfNeeded();
    const camada = page.locator("#festas [data-abelhas-festa]");
    await expect(camada).toHaveAttribute("aria-hidden", "true");
    expect(await camada.evaluate((e) => getComputedStyle(e).pointerEvents)).toBe("none");
    await expect
      .poll(() => camada.locator(".abelha-voo").evaluateAll((els) => els.filter((e) => e.getAnimations().length).length))
      .toBeGreaterThanOrEqual(3);
  });

  test("com movimento reduzido a maçã do varal não balança", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.locator("#festas").scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(400);
    await expect(page.locator("[data-maca-pendurada]")).not.toHaveAttribute("data-angulo", /.*/);
    await expect(page.locator("#festas [data-abelhas-festa]")).toBeHidden();
  });

  test("a caixinha da Manu abre conforme a página rola por Como encomendar (e fecha ao voltar)", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const caixa = page.locator("#como-encomendar [data-caixa-abrindo]");
    await expect(page.locator("#como-encomendar video")).toHaveCount(0);
    const rolarAte = (fracao: number) =>
      page.evaluate((f) => {
        const el = document.querySelector("#como-encomendar [data-caixa-abrindo]")!;
        window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - window.innerHeight * f);
      }, fracao);
    const quadro = async () => Number(await caixa.getAttribute("data-quadro"));
    await rolarAte(0.95); // entrando por baixo: fechada
    await expect.poll(quadro).toBe(0);
    await rolarAte(0.2); // subiu bastante: aberta
    await expect.poll(quadro, { timeout: 10000 }).toBe(39);
    await rolarAte(0.95);
    await expect.poll(quadro).toBe(0);
    // sem piscar: os quadros vão para um canvas (a foto do HTML nunca troca de arquivo nem volta a aparecer)
    await expect(caixa.locator("canvas")).toBeVisible();
    await expect(caixa.locator("img")).toBeHidden();
    await expect(caixa.locator("img")).toHaveAttribute("src", "/img/caixa/caixa-00.webp");
  });

  test("com movimento reduzido a caixinha já aparece aberta", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const caixa = page.locator("#como-encomendar [data-caixa-abrindo]");
    await caixa.scrollIntoViewIfNeeded();
    await expect(caixa).toHaveAttribute("data-quadro", "39");
    await expect(caixa.locator("canvas")).toBeVisible();
  });

  test("o Final não tem doce 3D", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#final [data-peca3d]")).toHaveCount(0);
  });

  test("os seis doces dos cartões são as fotos da Manu (os três primeiros em relevo)", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const carregadas: string[] = [];
    page.on("response", (r) => {
      if (r.ok() && r.url().includes("/img/3d/")) carregadas.push(r.url().split("/img/3d/")[1]);
    });
    await page.goto("/");
    const doce = page.locator("#doces [data-doce-da-vez]");
    const ate = async (i: number) => {
      await page.evaluate((n) => {
        const c = document.querySelectorAll("#doces .scroll-stack-card")[n] as HTMLElement;
        window.scrollTo(0, c.getBoundingClientRect().top + window.scrollY - 140);
      }, i);
      await page.waitForTimeout(500);
    };
    await ate(0);
    await pronta(page, "#doces [data-doce-da-vez]");
    const doces = ["brigadeiro", "beijinho", "amendoim", "morango-do-amor", "pote", "caixas"];
    for (const [i, nome] of doces.entries()) {
      await ate(i);
      await expect(doce).toHaveAttribute("data-doce", nome);
      await expect(doce).toHaveAttribute("data-foto", "1");
      const arquivos = i < 3 ? [`${nome}.webp`, `${nome}-relevo.png`] : [`${nome}.webp`];
      await expect.poll(() => carregadas).toEqual(expect.arrayContaining(arquivos));
    }
    // as fotos planas não carregam relevo (aparecem como são, sem deformar)
    expect(carregadas.filter((a) => /^(morango-do-amor|pote|caixas)-relevo/.test(a))).toEqual([]);
  });

  test("Quem faz não tem granulado caindo", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#quem-faz [data-peca3d]")).toHaveCount(0);
  });

  test("nunca há muitos desenhos 3D vivos ao mesmo tempo", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const fim = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < fim; y += 500) {
      await page.evaluate((v) => window.scrollTo(0, v), y);
      await page.waitForTimeout(300);
      expect(await page.locator("canvas").count(), `em y=${y}`).toBeLessThanOrEqual(6);
    }
  });
});

test.describe("efeitos novos: brilho, docinhos e noite", () => {
  test("o cartão de Nossos doces inclina para o mouse e ganha o reflexo", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.evaluate(() => {
      const c = document.querySelector("#doces .scroll-stack-card") as HTMLElement;
      window.scrollTo(0, c.getBoundingClientRect().top + window.scrollY - 140);
    });
    const cartao = page.locator("#doces .scroll-stack-card").first();
    const caixa = (await cartao.boundingBox())!;
    await page.mouse.move(caixa.x + caixa.width * 0.85, caixa.y + caixa.height * 0.3, { steps: 4 });
    await expect(cartao).toHaveAttribute("data-brilho", "1");
    await expect
      .poll(() => cartao.evaluate((e) => parseFloat(e.style.getPropertyValue("--inclina-y"))))
      .toBeGreaterThan(2);
    await page.mouse.move(5, 5);
    await expect.poll(() => cartao.evaluate((e) => parseFloat(e.style.getPropertyValue("--inclina-y")))).toBe(0);
  });

  test("no Final, os docinhos caem e se empilham no pé da seção", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.locator("#final").scrollIntoViewIfNeeded();
    const chuva = page.locator("[data-chuva-docinhos]");
    await expect(chuva).toHaveAttribute("aria-hidden", "true");
    expect(await chuva.evaluate((e) => getComputedStyle(e).pointerEvents)).toBe("none");
    await expect(chuva).toHaveAttribute("data-docinhos", "30", { timeout: 15000 });
    // depois de cair, há docinho desenhado bem no pé (logo acima do rodapé)
    await page.waitForTimeout(3500);
    const temDoce = await page.evaluate(() => {
      const c = document.querySelector<HTMLCanvasElement>("[data-chuva-docinhos]")!;
      const secao = c.closest("section")!.getBoundingClientRect();
      const chao = document.querySelector("#final footer")!.getBoundingClientRect().top - secao.top;
      const dpr = c.width / secao.width;
      const d = c.getContext("2d")!.getImageData(0, Math.round((chao - 20) * dpr), c.width, 1).data;
      let pintados = 0;
      for (let i = 3; i < d.length; i += 4) if (d[i] > 200) pintados++;
      return pintados / (d.length / 4);
    });
    expect(temDoce).toBeGreaterThan(0.2);
  });

  test("Festas vira noite de São João no meio da seção e amanhece na saída", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const secao = page.locator("#festas");
    const ir = (fracao: number) =>
      page.evaluate((f) => {
        const r = document.querySelector("#festas")!.getBoundingClientRect();
        const topo = r.top + window.scrollY;
        window.scrollTo(0, topo - window.innerHeight + (window.innerHeight + r.height) * f);
      }, fracao);
    await ir(0.6);
    await expect.poll(async () => Number(await secao.getAttribute("data-noite"))).toBeGreaterThan(0.9);
    expect(await page.locator("#festas [data-lampada]").count()).toBeGreaterThanOrEqual(10);
    await ir(0.97);
    await expect.poll(async () => Number(await secao.getAttribute("data-noite"))).toBeLessThan(0.1);
  });

  test("com movimento reduzido: sem docinhos caindo e sem anoitecer", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.locator("#final").scrollIntoViewIfNeeded();
    await expect(page.locator("[data-chuva-docinhos]")).toBeHidden();
    await page.locator("#festas").scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    expect(await page.locator("#festas").getAttribute("data-noite")).toBeNull();
  });
});

test.describe("títulos com o mouse, polaroids e coração", () => {
  test("o título de chocolate reage ao mouse por cima dele", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.locator("#quem-faz h2").scrollIntoViewIfNeeded();
    const calda = page.locator("#quem-faz [data-calda]");
    await expect(calda).toHaveAttribute("data-escorrido", "1", { timeout: 10000 });
    const h = (await page.locator("#quem-faz h2").boundingBox())!;
    await page.mouse.move(h.x + h.width * 0.3, h.y + h.height * 0.3, { steps: 4 });
    await expect(calda).toHaveAttribute("data-mouse", "1");
    await page.mouse.move(5, 5, { steps: 4 });
    await expect(calda).toHaveAttribute("data-mouse", "");
  });

  test("Quem faz tem polaroids que dá para arrastar e jogar", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.locator("[data-polaroids]").scrollIntoViewIfNeeded();
    const polaroids = page.locator("[data-polaroid]");
    await expect(polaroids).toHaveCount(4);
    await expect(page.locator("[data-polaroids] figcaption").first()).toBeVisible();
    // a de baixo, pega, vem para cima e anda junto com o mouse
    const alvo = polaroids.first();
    const antes = (await alvo.boundingBox())!;
    await page.mouse.move(antes.x + antes.width * 0.8, antes.y + 30);
    await page.mouse.down();
    await page.mouse.move(antes.x + antes.width * 0.8 - 160, antes.y + 90, { steps: 6 });
    await page.mouse.up();
    const depois = (await alvo.boundingBox())!;
    expect(Math.hypot(depois.x - antes.x, depois.y - antes.y)).toBeGreaterThan(80);
    const z = await polaroids.evaluateAll((els) => els.map((e) => Number(getComputedStyle(e).zIndex)));
    expect(z[0]).toBe(Math.max(...z));
  });

  test("clicar numa polaroid amplia a foto; Esc e o botão fecham", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.locator("[data-polaroids]").scrollIntoViewIfNeeded();
    const janela = page.locator("[data-polaroid-ampliada]");
    await expect(janela).toBeHidden();
    await page.locator("[data-polaroid]").last().click();
    await expect(janela).toBeVisible();
    await expect(janela.locator("img")).toHaveAttribute("alt", /Manu/);
    await expect(janela).toContainText("a Manu no quiosque");
    await page.keyboard.press("Escape");
    await expect(janela).toBeHidden();
    // pelo teclado também, e o botão de fechar funciona
    await page.locator("[data-polaroid]").first().focus();
    await page.keyboard.press("Enter");
    await expect(janela).toBeVisible();
    await page.getByRole("button", { name: "Fechar a foto" }).click();
    await expect(janela).toBeHidden();
  });

  test("a abelha da abertura desenha um coração em volta de 'coração' e volta ao lugar", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const coracao = page.locator("#abertura [data-coracao]");
    await expect(coracao).toHaveAttribute("data-coracao", "desenhando", { timeout: 8000 });
    await expect(coracao).toHaveAttribute("data-coracao", "pronto", { timeout: 8000 });
    // o coração fica em volta da palavra
    const r = await page.evaluate(() => {
      const palavra = document.querySelector("#abertura h1 em")!.getBoundingClientRect();
      const linha = document.querySelector("#abertura [data-coracao] path[mask]")!.getBoundingClientRect();
      return { pl: palavra.left, pr: palavra.right, cl: linha.left, cr: linha.right };
    });
    expect(r.cl).toBeLessThan(r.pl);
    expect(r.cr).toBeGreaterThan(r.pr);
  });

  test("com movimento reduzido o coração já aparece desenhado", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator("#abertura [data-coracao]")).toHaveAttribute("data-coracao", "pronto", { timeout: 5000 });
  });
});

test.describe("presente da primeira visita", () => {
  test("na primeira visita a tampa do presente cobre a tela e se abre sozinha, sem pegar cliques", async ({ page }) => {
    await page.goto("/");
    const presente = page.locator("[data-presente]");
    await expect(presente).toHaveAttribute("aria-hidden", "true");
    expect(await presente.evaluate((e) => getComputedStyle(e).pointerEvents)).toBe("none");
    // logo de cara está lá (a animação ainda não acabou)
    expect(await presente.evaluate((e) => getComputedStyle(e).visibility)).toBe("visible");
    await expect.poll(() => presente.evaluate((e) => getComputedStyle(e).visibility), { timeout: 5000 }).toBe("hidden");
  });

  test("na segunda visita o presente não aparece", async ({ page }) => {
    await page.goto("/");
    await page.reload();
    await expect(page.locator("html")).toHaveClass(/ja-abriu/);
    expect(await page.locator("[data-presente]").evaluate((e) => getComputedStyle(e).display)).toBe("none");
  });

  test("com movimento reduzido o presente não aparece", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    expect(await page.locator("[data-presente]").evaluate((e) => getComputedStyle(e).display)).toBe("none");
  });
});
