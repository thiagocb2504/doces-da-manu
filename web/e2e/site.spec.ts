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

  test("a abertura mostra o vídeo da barraca, mudo e em loop, com a foto como capa", async ({ page }) => {
    await page.goto("/");
    const video = page.locator("#abertura video");
    await expect(video).toHaveCount(1);
    for (const attr of ["autoplay", "muted", "loop", "playsinline"]) {
      expect(await video.evaluate((v, a) => v.hasAttribute(a), attr), attr).toBe(true);
    }
    await expect(video).toHaveAttribute("poster", /foto-06/);
    await expect(video.locator("source")).toHaveAttribute("src", "/video/barraca.mp4");
    await expect(page.locator("#abertura picture img[fetchpriority='high']")).toHaveCount(1);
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
    await expect(page.locator("#abertura video")).toBeHidden();
    await expect(page.locator("#final video")).toBeHidden();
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

  for (const [largura, altura] of [
    [375, 667],
    [360, 640],
  ]) {
    test(`festas cabe inteira na tela baixa de ${largura}×${altura}`, async ({ page }) => {
      await page.setViewportSize({ width: largura, height: altura });
      await page.goto("/");
      await page.evaluate(() => {
        const s = document.querySelector("#festas") as HTMLElement;
        window.scrollTo(0, s.offsetTop + s.offsetHeight / 3);
      });
      await page.waitForTimeout(400);
      const r = await page.evaluate(() => ({
        titulo: document.querySelector("#festas h2")!.getBoundingClientRect().top,
        foto: document.querySelector("#festas picture img")!.getBoundingClientRect().bottom,
        tela: window.innerHeight,
      }));
      expect(r.titulo).toBeGreaterThanOrEqual(0);
      expect(r.foto).toBeLessThanOrEqual(r.tela);
    });
  }

  for (const [largura, altura] of [
    [1513, 722], // notebook comum (a janela do usuário)
    [1920, 1080],
    [1366, 650],
  ]) {
    test(`festas no computador ${largura}×${altura}: fotos grandes e faixa que anda`, async ({ page }) => {
      await page.setViewportSize({ width: largura, height: altura });
      await page.goto("/");
      const s = await page.evaluate(() => {
        const secao = document.querySelector("#festas") as HTMLElement;
        const faixa = secao.querySelector(".mt-10, [class*='w-max']") as HTMLElement;
        const foto = secao.querySelector("picture img")!.getBoundingClientRect();
        return { faixa: faixa.scrollWidth, tela: window.innerWidth, foto: foto.height, alturaTela: window.innerHeight };
      });
      // A faixa precisa ser mais larga que a tela para ter para onde andar.
      expect(s.faixa).toBeGreaterThan(s.tela * 1.2);
      expect(s.foto).toBeGreaterThanOrEqual(s.alturaTela * 0.33);
    });
  }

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
