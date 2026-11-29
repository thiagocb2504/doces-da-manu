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

test("quem faz mostra a foto da Manu", async ({ page }) => {
  await page.goto("/");
  await page.locator("#quem-faz").scrollIntoViewIfNeeded();
  await expect(page.locator("#quem-faz img[alt*='Manu']")).toBeVisible();
});
