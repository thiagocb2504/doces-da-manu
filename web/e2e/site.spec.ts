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
      "Morango com chocolate",
      "Maçã do amor",
      "Doces no pote",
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

test.describe("slogan com gradiente nas cores da logo", () => {
  const coresDoGradiente = (page: import("@playwright/test").Page) =>
    page.evaluate(() => {
      const el = document.querySelector("#abertura h1 .gradient-text__content");
      return el ? getComputedStyle(el).backgroundImage : "";
    });

  test("no computador o slogan usa chocolate, caramelo e mel escuro", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page.locator("#abertura h1")).toContainText("Doces que aquecem o coração");
    await expect.poll(() => coresDoGradiente(page)).toContain("rgb(86, 61, 44)"); // chocolate
    const img = await coresDoGradiente(page);
    expect(img).toContain("rgb(139, 103, 76)"); // caramelo
    expect(img).toContain("rgb(181, 131, 15)"); // mel escuro, legível no creme
    expect(img).not.toContain("rgb(249, 197, 39)"); // mel puro some no creme
  });

  test("no celular, sobre o vídeo escuro, usa mel e creme", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect.poll(() => coresDoGradiente(page)).toContain("rgb(249, 197, 39)"); // mel
    const img = await coresDoGradiente(page);
    expect(img).toContain("rgb(246, 246, 246)"); // creme
    expect(img).not.toContain("rgb(86, 61, 44)"); // chocolate some no escuro
  });

  test("todo título de seção usa o gradiente com as cores certas para o fundo", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    for (const id of ["#quem-faz", "#festas", "#doces", "#como-encomendar", "#final"]) {
      await page.locator(id).scrollIntoViewIfNeeded();
      const img = await page
        .locator(`${id} h2 .gradient-text__content`)
        .evaluate((el) => getComputedStyle(el).backgroundImage);
      if (id === "#final") {
        expect(img, id).toContain("rgb(249, 197, 39)"); // mel, no fundo chocolate
        expect(img, id).not.toContain("rgb(86, 61, 44)");
      } else {
        expect(img, id).toContain("rgb(86, 61, 44)"); // chocolate, nos fundos claros
        expect(img, id).not.toContain("rgb(249, 197, 39)");
      }
    }
  });

  test("o gradiente se move sozinho", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const a = await coresDoGradiente(page);
    await page.waitForTimeout(700);
    expect(await coresDoGradiente(page)).not.toBe(a);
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
      texto: document.querySelector("#abertura h1 .gradient-text")!.getBoundingClientRect().top,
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
