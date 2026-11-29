# Site Doces da Manu — Plano de implementação

> **Para agentes:** SUB-SKILL OBRIGATÓRIA: use superpowers:subagent-driven-development (recomendado) ou superpowers:executing-plans para implementar este plano tarefa por tarefa. Os passos usam caixas de seleção (`- [ ]`) para acompanhamento.

**Objetivo:** uma página única, com rolagem e bem animada, que divulga os doces da Manu e leva o visitante a chamá-la no WhatsApp para encomendar.

**Arquitetura:** app Next.js (App Router) em `web/`, exportado como páginas prontas (`output: 'export'`). Não há backend. Textos, doces e contatos ficam em módulos TypeScript em `web/src/lib/`. Cada seção da página é um componente em `web/src/components/secoes/`. As fotos são otimizadas antes do build por scripts que leem `../fotos` e `../logo` e gravam o resultado em `web/public/img/`.

**Tecnologia:** Next.js (última versão estável), React, TypeScript, Tailwind CSS, Motion (`motion/react`), sharp (imagens), Pillow (recorte da logo), Vitest + Testing Library, Playwright. Gerenciador de pacotes: npm (Node 26 e npm 11 instalados).

**Especificação:** `docs/superpowers/specs/2026-11-28-site-doces-da-manu-design.md`. Leia a especificação junto com este plano.

## Restrições globais

- WhatsApp: número `5561996349831`. Link no formato `https://wa.me/5561996349831?text=<encodeURIComponent(mensagem)>`.
- Mensagem padrão: `Olá, Manu! Vi seu site e quero fazer uma encomenda 🍫`.
- Mensagem da seção de festas: `Olá, Manu! Quero encomendar doces para uma festa 🎉`.
- Instagram: `https://www.instagram.com/doceesdamanu_/`.
- Slogan exato: `Doces que aquecem o coração`. Nome da marca: `Manu Doces Gourmet`.
- Cores:
  - mel `#F9C527`
  - caramelo `#8B674C`
  - chocolate `#563D2C`
  - creme `#F6F6F6`
  - verde do WhatsApp `#25D366`, **só** em botões de WhatsApp
- **Nenhum preço** no site: nem "R$" nem valores.
- Idioma `pt-BR`. Área atendida: "Brasília e região". O cliente escolhe entre entrega ou retirada.
- Ordem das seções e `id`s: `#abertura`, `#quem-faz`, `#festas`, `#doces`, `#como-encomendar`, `#final`.
- Movimento: toda a árvore fica dentro de `<MotionConfig reducedMotion="user">`. Com movimento reduzido, nada se desloca nem muda de escala, só aparece.
- Links externos usam `target="_blank" rel="noopener noreferrer"`.
- URL do site em `NEXT_PUBLIC_SITE_URL`. Padrão `http://localhost:3000`. Precisa ser definida no deploy, senão a prévia do link no WhatsApp quebra.
- Skills por fase:
  - `design-taste-frontend` e `color-expert`: Tarefa 4
  - `ecc:motion-foundations`, `ecc:motion-patterns` e `ecc:motion-advanced`: Tarefas 5 a 7
  - `ecc:seo`: Tarefa 8
  - `make-interfaces-feel-better`, `ecc:accessibility` e a checagem final da `design-taste-frontend`: Tarefa 9
  - **Não** usar a `hallmark`.
- Tudo o que o visitante lê fica em português do Brasil.

## Foco da revisão

1. **Rolagem lateral no celular.** A faixa horizontal de fotos e o zoom da abertura não podem fazer a página rolar para o lado a 375 px. Teste na Tarefa 6.
2. **Conteúdo invisível com movimento reduzido.** Elementos que começam com `opacity: 0` precisam aparecer mesmo com `prefers-reduced-motion: reduce`. Teste na Tarefa 9.
3. **Botão flutuante em cima do botão final.** Quando a seção `#final` está na tela, o botão flutuante some, para não cobrir o botão grande. Teste na Tarefa 7.
4. **Fotos pesadas no 4G.** Cada imagem gerada pesa no máximo 180 KB. Só a foto da abertura carrega com prioridade, e as outras usam `loading="lazy"`. Testes nas Tarefas 3 e 5.
5. **Mensagem do WhatsApp corrompida.** Emojis e acentos chegam intactos no parâmetro `text`. Teste na Tarefa 2.

---

### Tarefa 1: Esqueleto do projeto, testes e repositório

**Arquivos:**
- Criar com `create-next-app`: `web/`
- Criar: `.gitignore` na raiz, contendo `node_modules/`, `.next/`, `out/`, `.superpowers/`, `web/test-results/` e `web/playwright-report/`
- Modificar: `web/next.config.ts`, `web/package.json`
- Criar: `web/vitest.config.ts`, `web/vitest.setup.ts`, `web/playwright.config.ts`, `web/e2e/site.spec.ts`

**Interfaces:**
- Produz: scripts npm `dev`, `build` (gera `web/out/`), `test` (Vitest), `e2e` (Playwright contra `npx serve out` na porta 3000) e `imagens` (Tarefa 3).

- [ ] **Passo 1:** `git init` na raiz.
- [ ] **Passo 2:** em `web/`, rodar `npx create-next-app@latest . --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --yes`, aceitando o padrão em qualquer pergunta que sobrar. Depois instalar:
  - dependência: `motion`
  - desenvolvimento: `vitest`, `@vitejs/plugin-react`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@playwright/test`, `serve`, `sharp`

  Por fim, `npx playwright install chromium`.
- [ ] **Passo 3:** em `next.config.ts`, definir `output: 'export'`, `images: { unoptimized: true }` e `trailingSlash: true`.
- [ ] **Passo 4:** escrever o teste de fumaça em `e2e/site.spec.ts`:
  ```ts
  test('página abre em pt-BR', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  });
  ```
- [ ] **Passo 5:** rodar `npm run build && npm run e2e`. Esperado: falha, porque o `lang` padrão é `en`.
- [ ] **Passo 6:** em `src/app/layout.tsx`, trocar para `lang="pt-BR"` e esvaziar `src/app/page.tsx`, deixando um `<main />`.
- [ ] **Passo 7:** rodar `npm run build && npm run e2e`. Esperado: PASS.
- [ ] **Passo 8:** commit com a mensagem `chore: esqueleto Next.js com export estático e testes`.

### Tarefa 2: Contatos e conteúdo

**Arquivos:**
- Criar: `web/src/lib/contato.ts`, `web/src/lib/conteudo.ts`
- Testar: `web/src/lib/contato.test.ts`, `web/src/lib/conteudo.test.ts`

**Interfaces:**
- Produz, em `contato.ts`:
  - `WHATSAPP_NUMERO = '5561996349831'`
  - `INSTAGRAM_URL`
  - `MENSAGENS: { encomenda: string; festa: string }`
  - `linkWhatsApp(mensagem?: string): string`, com `MENSAGENS.encomenda` como padrão
- Produz, em `conteudo.ts`:
  - `type Doce = { id: string; nome: string; foto: string; alt: string }`, onde `foto` é o nome-base da imagem, como `'foto-13'`
  - `DOCES: Doce[]`
  - `PASSOS: { titulo: string; texto: string }[]`, com 3 itens
  - `SLOGAN`
  - `HISTORIA: { provisoria: boolean; paragrafos: string[] }`
  - `FOTOS_FESTAS: string[]`
  - `TEXTOS`: títulos e chamadas de cada seção

- [ ] **Passo 1:** escrever `contato.test.ts`:
  - `new URL(linkWhatsApp()).origin === 'https://wa.me'`
  - o caminho é `/5561996349831`
  - `searchParams.get('text') === MENSAGENS.encomenda`, com o 🍫 intacto
  - `linkWhatsApp(MENSAGENS.festa)` devolve o 🎉 intacto
- [ ] **Passo 2:** escrever `conteudo.test.ts`:
  - `DOCES.map(d => d.foto)` é igual a `['foto-13','foto-09','foto-14','foto-12','foto-02','foto-04']`, na ordem da tabela 5.3 da especificação
  - nenhum texto em `conteudo.ts` casa com `/R\$\s*\d/`
  - `PASSOS[2].texto` contém `entrega` e `retirada`
  - `SLOGAN === 'Doces que aquecem o coração'`
  - `HISTORIA.provisoria === true`
  - `FOTOS_FESTAS` é igual a `['foto-06','foto-08','foto-01','foto-03','foto-05','foto-11']`
- [ ] **Passo 3:** `npm test`. Esperado: FAIL, porque os módulos ainda não existem.
- [ ] **Passo 4:** implementar os dois módulos. Os textos seguem a especificação, em tom acolhedor e direto. `HISTORIA` leva um texto provisório até o usuário mandar a história da Manu.
- [ ] **Passo 5:** `npm test`. Esperado: PASS.
- [ ] **Passo 6:** commit com a mensagem `feat: contatos e conteúdo do site`.

### Tarefa 3: Imagens otimizadas e logo transparente

**Arquivos:**
- Criar:
  - `web/scripts/recortar-logo.py`: lê `logo/logo-manu.png` e grava `web/public/img/logo-manu.png` com transparência
  - `web/scripts/otimizar-imagens.mjs`: gera as versões menores das fotos e a imagem de prévia `og.jpg`
  - `web/src/lib/imagens.ts`
- Testar: `web/src/lib/imagens.test.ts`

**Interfaces:**
- Produz `LARGURAS = [400, 800, 1200]` e `srcSet(nome: string, formato: 'avif' | 'webp'): string`. Para `'foto-13'` e `'webp'`, o resultado é `"/img/foto-13-400.webp 400w, /img/foto-13-800.webp 800w, /img/foto-13-1200.webp 1200w"`.
- Arquivos gerados:
  - `public/img/<nome>-<largura>.{avif,webp}`, para `foto-01` a `foto-15`
  - `public/img/logo-manu.png`
  - `public/og.jpg`, com 1200×630
- O script npm `imagens` roda os dois scripts.

- [ ] **Passo 1:** escrever `imagens.test.ts`:
  - o `srcSet` exato acima
  - para cada foto e cada largura existe um `.avif` e um `.webp` em `public/img`
  - cada arquivo gerado tem no máximo 180 KB
  - `logo-manu.png` tem canal alfa, e o pixel (0,0) tem alfa 0. Verificar com `sharp().metadata()` e `raw()`.
  - `public/og.jpg` mede 1200×630
- [ ] **Passo 2:** `npm test`. Esperado: FAIL.
- [ ] **Passo 3:** implementar `recortar-logo.py`. Usar Pillow e `ImageDraw.floodfill` a partir dos 4 cantos, com `thresh` em torno de 30, trocando o fundo cinza-claro por transparente. **Só o lado de fora da borda ondulada** fica transparente. O miolo branco da logo continua opaco.
- [ ] **Passo 4:** implementar `otimizar-imagens.mjs` com sharp, aplicando `rotate()` para respeitar a orientação gravada na foto. Qualidade: cerca de 60 para AVIF e 75 para WebP. O `og.jpg` é a `foto-06` recortada em 1200×630 com a logo transparente por cima.
- [ ] **Passo 5:** `npm run imagens && npm test`. Esperado: PASS.
- [ ] **Passo 6:** commit com a mensagem `feat: pipeline de imagens e logo transparente`. As imagens geradas entram no commit, porque o build estático usa esses arquivos.

### Tarefa 4: Base visual e componentes compartilhados

Carregue `design-taste-frontend` e `color-expert` antes de começar. A direção de design desta tarefa vale para todas as seções.

**Arquivos:**
- Modificar: `web/src/app/globals.css`, `web/src/app/layout.tsx`
- Criar: `web/src/components/BotaoWhatsApp.tsx`, `web/src/components/Imagem.tsx`, `web/src/components/Provedores.tsx`
- Testar: `web/src/components/BotaoWhatsApp.test.tsx`, `web/src/components/Imagem.test.tsx`

**Interfaces:**
- Consome: `linkWhatsApp`, `MENSAGENS` e `srcSet`.
- Produz:
  - `<BotaoWhatsApp mensagem?: string; variante: 'principal' | 'grande' | 'flutuante'; children?: ReactNode>`: um `<a>` com o link do WhatsApp
  - `<Imagem nome: string; alt: string; sizes: string; prioridade?: boolean; className?: string>`: um `<picture>` com AVIF e WebP e um `<img>` de fallback na largura 800
  - `<Provedores>`: cliente, envolve `children` em `<MotionConfig reducedMotion="user">`
  - Classes do Tailwind para as cores: `mel`, `caramelo`, `chocolate`, `creme`, `whats`
  - Fontes via `next/font`, escolhidas na direção de design

- [ ] **Passo 1:** escrever `BotaoWhatsApp.test.tsx`:
  - o `href` é `linkWhatsApp()` por padrão, e `linkWhatsApp(MENSAGENS.festa)` quando recebe essa mensagem
  - `target="_blank"` e `rel="noopener noreferrer"`
  - na variante `flutuante`, o nome acessível é `Chamar a Manu no WhatsApp` e há `data-testid="botao-flutuante"`. O `data-testid` existe porque o botão grande da seção final pode ter o mesmo texto.
- [ ] **Passo 2:** escrever `Imagem.test.tsx`:
  - sem `prioridade`, o `img` tem `loading="lazy"` e `decoding="async"`
  - com `prioridade`, tem `fetchPriority="high"` e não tem `loading="lazy"`
  - as duas `<source>` usam `srcSet(nome,'avif')` e `srcSet(nome,'webp')`
- [ ] **Passo 3:** `npm test`. Esperado: FAIL.
- [ ] **Passo 4:** implementar os componentes, as cores do Tailwind, as fontes e o `layout.tsx` com `<Provedores>`.
- [ ] **Passo 5:** `npm test`. Esperado: PASS.
- [ ] **Passo 6:** commit com a mensagem `feat: base visual, botão do WhatsApp e imagens responsivas`.

### Tarefa 5: Abertura e "Quem faz"

Carregue `ecc:motion-foundations` e `ecc:motion-patterns`.

**Arquivos:**
- Criar: `web/src/components/secoes/Abertura.tsx`, `web/src/components/secoes/QuemFaz.tsx`
- Modificar: `web/src/app/page.tsx`
- Testar: `web/e2e/site.spec.ts`

**Interfaces:**
- Consome: `BotaoWhatsApp`, `Imagem`, `SLOGAN`, `HISTORIA` e `TEXTOS`.
- Produz: `<section id="abertura">` e `<section id="quem-faz">`.

Animações conforme a tabela 5.4 da especificação:
- Abertura: a foto (`foto-06`, com `prioridade`) se aproxima conforme a rolagem, usando `useScroll` e `useTransform` sobre `scale`. A logo entra com um giro suave, a abelhinha faz um voo curto e o slogan aparece em sequência.
- Quem faz: a foto (`foto-15`) desliza para dentro e o texto aparece linha por linha, com `whileInView` e `once: true`.

No computador, a foto retrato da abertura pede um layout que não estique a imagem, por exemplo dividindo a tela ao meio. Esse desenho é decisão do construtor.

- [ ] **Passo 1:** escrever os testes no Playwright:
  - `h1` contém o `SLOGAN`
  - dentro de `#abertura` há um link com `href` igual a `linkWhatsApp()`
  - o `img` da abertura não tem `loading="lazy"`
  - `#quem-faz` mostra uma imagem com o `alt` contendo `Manu`
- [ ] **Passo 2:** `npm run build && npm run e2e`. Esperado: FAIL.
- [ ] **Passo 3:** implementar as duas seções e montar a página com elas.
- [ ] **Passo 4:** `npm run build && npm run e2e`. Esperado: PASS.
- [ ] **Passo 5:** commit com a mensagem `feat: abertura animada e seção quem faz`.

### Tarefa 6: Festas juninas e "Nossos doces"

Carregue `ecc:motion-advanced`, que cobre a faixa horizontal presa à rolagem.

**Arquivos:**
- Criar: `web/src/components/secoes/FestasEventos.tsx`, `web/src/components/secoes/NossosDoces.tsx`
- Modificar: `web/src/app/page.tsx`
- Testar: `web/e2e/site.spec.ts`

**Interfaces:**
- Consome: `FOTOS_FESTAS`, `DOCES`, `MENSAGENS.festa`, `BotaoWhatsApp` e `Imagem`.
- Produz: `<section id="festas">` e `<section id="doces">`.

Comportamento:
- Festas: uma faixa de fotos que anda para o lado conforme a rolagem, com `useScroll` sobre a seção e `translateX`. O texto passa a mensagem em duas partes, como na especificação 5.3 item 3, e termina com um botão que usa `MENSAGENS.festa`.
- Doces: os cards aparecem em cascata (`staggerChildren`). No computador, a foto cresce um pouco ao passar o mouse, usando a media query `(hover: hover)`.

- [ ] **Passo 1:** escrever os testes no Playwright:
  - `#doces` tem exatamente 6 cards com os nomes de `DOCES`, na ordem, sem nenhum `R$` no texto da seção
  - `#festas` tem um link com `href` igual a `linkWhatsApp(MENSAGENS.festa)`
  - **(Foco da revisão 1)** no viewport de 375×812, depois de rolar até o fim da página, `document.documentElement.scrollWidth <= window.innerWidth`
- [ ] **Passo 2:** `npm run build && npm run e2e`. Esperado: FAIL.
- [ ] **Passo 3:** implementar as duas seções e somar à página.
- [ ] **Passo 4:** `npm run build && npm run e2e`. Esperado: PASS.
- [ ] **Passo 5:** commit com a mensagem `feat: seções de festas juninas e doces`.

### Tarefa 7: "Como encomendar", final e botão flutuante

**Arquivos:**
- Criar: `web/src/components/secoes/ComoEncomendar.tsx`, `web/src/components/secoes/Final.tsx`, `web/src/components/BotaoFlutuante.tsx`
- Modificar: `web/src/app/page.tsx`
- Testar: `web/e2e/site.spec.ts`

**Interfaces:**
- Consome: `PASSOS`, `INSTAGRAM_URL`, `TEXTOS` e `BotaoWhatsApp`.
- Produz: `<section id="como-encomendar">`, `<section id="final">` e o `<BotaoFlutuante>`, que fica fixo no canto inferior direito.

Comportamento:
- Os passos acendem um de cada vez, ligados por uma linha SVG que se desenha com `pathLength`.
- A seção final tem fundo `chocolate` e a chamada "Bateu vontade?". O botão grande tem um pulso discreto, desligado com movimento reduzido. Há também um link para o Instagram.
- O botão flutuante fica visível só quando a `#abertura` **e** a `#final` estão fora da tela. Usar `useInView` nas duas seções, via refs ou consultando os `id`s.

- [ ] **Passo 1:** escrever os testes no Playwright:
  - no topo da página, `getByTestId('botao-flutuante')` não está visível
  - depois de rolar até `#doces`, ele está visível
  - **(Foco da revisão 3)** depois de rolar até `#final`, ele não está visível
  - `#final` tem um link para `INSTAGRAM_URL`
  - `#como-encomendar` contém `entrega` e `retirada`
- [ ] **Passo 2:** `npm run build && npm run e2e`. Esperado: FAIL.
- [ ] **Passo 3:** implementar as seções e o botão, e somar à página.
- [ ] **Passo 4:** `npm run build && npm run e2e`. Esperado: PASS.
- [ ] **Passo 5:** commit com a mensagem `feat: como encomendar, chamada final e botão flutuante`.

### Tarefa 8: SEO e prévia de compartilhamento

Carregue `ecc:seo`.

**Arquivos:**
- Modificar: `web/src/app/layout.tsx`, onde ficam o `metadata` e o `metadataBase`, que vem de `NEXT_PUBLIC_SITE_URL`
- Criar: `web/src/app/sitemap.ts`, `web/src/app/robots.ts`, `web/src/components/DadosEstruturados.tsx`
- Testar: `web/e2e/site.spec.ts`

**Interfaces:**
- Consome: `SLOGAN`, `WHATSAPP_NUMERO`, `INSTAGRAM_URL` e `public/og.jpg`.
- Produz: `<script type="application/ld+json">` com um objeto schema.org do tipo `Bakery` contendo:
  - `name: 'Manu Doces Gourmet'`
  - `telephone: '+55 61 99634-9831'`
  - `sameAs: [INSTAGRAM_URL]`
  - `areaServed: 'Brasília, DF e região'`
  - **sem** `address`

- [ ] **Passo 1:** escrever os testes no Playwright:
  - o `<title>` contém `Manu Doces Gourmet` e `Brasília`
  - `meta[name=description]` existe e tem até 160 caracteres
  - `meta[property="og:image"]` termina em `/og.jpg`
  - o JSON-LD tem `@type` igual a `Bakery` e `areaServed` igual a `Brasília, DF e região`
  - `/sitemap.xml` e `/robots.txt` respondem com status 200
- [ ] **Passo 2:** `npm run build && npm run e2e`. Esperado: FAIL.
- [ ] **Passo 3:** implementar. O título e a descrição miram as buscas da especificação 5.6.
- [ ] **Passo 4:** `npm run build && npm run e2e`. Esperado: PASS.
- [ ] **Passo 5:** commit com a mensagem `feat: SEO local e prévia de compartilhamento`.

### Tarefa 9: Acabamento, acessibilidade e verificação final

Carregue `make-interfaces-feel-better` e `ecc:accessibility`. No fim, rode a checagem final da `design-taste-frontend`.

**Arquivos:**
- Modificar: componentes em `web/src/components/`, conforme as revisões
- Testar: `web/e2e/site.spec.ts`

- [ ] **Passo 1:** escrever os testes no Playwright:
  - **(Foco da revisão 2)** com `page.emulateMedia({ reducedMotion: 'reduce' })`, depois de rolar até o fim, cada `section h2` tem `opacity` calculada igual a `1`
  - nenhum `img` sem `alt`
  - todo link do WhatsApp tem `target="_blank"`
- [ ] **Passo 2:** `npm run build && npm run e2e`. Corrigir o que falhar até ficar tudo PASS.
- [ ] **Passo 3:** fazer a revisão de acabamento com a `make-interfaces-feel-better`, cobrindo estados de hover e foco, sombras, ritmo das animações e alvos de toque de pelo menos 44 px.
- [ ] **Passo 4:** rodar a checagem final da `design-taste-frontend` no navegador, no celular (375 px) e no computador (1440 px).
- [ ] **Passo 5:** rodar o Lighthouse no modo celular sobre `npx serve out`. Esperado:
  - Performance ≥ 90
  - Acessibilidade ≥ 95
  - SEO ≥ 95
- [ ] **Passo 6:** `npm test && npm run build && npm run e2e`. Esperado: tudo PASS.
- [ ] **Passo 7:** commit com a mensagem `polish: acabamento, acessibilidade e verificação final`.
