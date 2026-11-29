# Site de divulgação — Manu Doces Gourmet

Data: 2026-11-28 · Status: rascunho para aprovação

Neste documento, **(decisão do usuário)** marca o que o dono do projeto decidiu e **(minha decisão)** marca o que eu propus e ainda pode ser revisto.

## 1. Intenção e porquê

A Manu faz doces gourmet: brigadeiros, beijinhos, morango com chocolate, maçã do amor e doces no pote. Ela vende em feiras, em festas juninas e num quiosque de shopping, e aceita encomendas, inclusive para festas e eventos. Na encomenda, o cliente escolhe entre **entrega ou retirada** (decisão do usuário). Ela atende **Brasília e região** (decisão do usuário). Hoje a divulgação é feita só pelo Instagram (@doceesdamanu_).

O site existe para **divulgar o trabalho dela e levar o visitante a chamá-la no WhatsApp para fazer uma encomenda** (decisão do usuário). Tudo na página serve a esse objetivo: as fotos reais despertam vontade, a história da Manu e as fotos da barraca geram confiança, e o botão do WhatsApp está sempre à mão.

A página é longa, com rolagem, e **bem animada** (decisão do usuário). O usuário quer que o site pareça feito sob medida, não montado a partir de um modelo pronto.

## 2. Objetivos, não-objetivos e anti-objetivos

**Objetivos**
- Levar o visitante a clicar em "chamar no WhatsApp" com uma mensagem já preenchida.
- Mostrar os tipos de doce com fotos reais.
- Transmitir o carinho e o capricho da marca, com o slogan "Doces que aquecem o coração".
- Funcionar muito bem no celular. A maior parte das visitas deve vir do Instagram e do WhatsApp (minha decisão).
- Aparecer bem no Google e ter boa prévia quando o link for compartilhado no WhatsApp.

**Não-objetivos (fora desta versão)**
- Mostrar **preços** (decisão do usuário). O orçamento fica para a conversa no WhatsApp.
- Pedidos ou pagamento pelo site, carrinho, conta de cliente.
- Painel para a Manu editar o conteúdo sozinha. Isso pode vir depois com FastAPI e PostgreSQL (ver seção 4).
- Várias páginas. Esta versão é uma página única.

**Anti-objetivos (resultados que contam como fracasso, mesmo que tudo funcione)**
- Site lento ou travando no celular por causa das animações.
- Animação que atrapalha ler ou achar o botão do WhatsApp.
- Cara de site genérico feito por IA ou a partir de modelo pronto.
- Fotos pesadas que gastam o plano de dados de quem chega pelo Instagram.

## 3. Restrições

- Stack do projeto: Python/FastAPI, React/Next.js e PostgreSQL, com Docker liberado (decisão do usuário). **Nesta versão só o Next.js é usado**, conforme a abordagem escolhida (seção 4).
- **Skills que o construtor deve usar** (decisão do usuário):
  - `design-taste-frontend`: direção de design e checagem final no navegador. Usar só ela, não a `hallmark`, que tem regras conflitantes.
  - `ecc:motion-foundations`, `ecc:motion-patterns` e `ecc:motion-advanced`: animações.
  - `make-interfaces-feel-better`: acabamento e pequenas interações.
  - `ecc:seo`: SEO.
  - Apoio: `color-expert` para a paleta e `ecc:accessibility` para a redução de movimento.
- Material disponível no projeto:
  - `fotos/foto-01.jpeg` a `foto-15.jpeg`: fotos de celular de 1200×1600, retrato, com 160 a 460 KB cada.
  - `logo/logo-manu.png`: 1026×1024, fundo cinza-claro, **não transparente**.
- WhatsApp: (61) 99634-9831 → `https://wa.me/5561996349831`.
- Instagram: `https://www.instagram.com/doceesdamanu_/`.

## 4. Abordagens consideradas

| # | Abordagem | Vantagens | Desvantagens |
|---|---|---|---|
| **1** | **Next.js gerando páginas prontas + Motion, sem backend** | Rápido no celular, bom para SEO, hospedagem grátis, quase nenhuma manutenção, alinhado às skills `ecc:motion-*` | Trocar uma foto ou um doce exige mexer no código |
| 2 | Next.js + GSAP, sem backend | GSAP é mais forte em efeitos presos à rolagem | Código mais trabalhoso, fora das skills de animação combinadas, e as animações propostas são viáveis com o Motion |
| 3 | Next.js + FastAPI + PostgreSQL | A Manu poderia editar fotos e doces num painel | Muito mais trabalho, hospedagem paga, e o objetivo atual não precisa disso |

**Escolhida: 1** (decisão do usuário). Ela atende ao objetivo do WhatsApp sem custo nem manutenção, segue as skills combinadas e não fecha portas: um painel com FastAPI e PostgreSQL pode ser somado depois sem refazer o site.

## 5. O que foi decidido sobre o "como"

### 5.1 Tecnologia
- Next.js com App Router, gerando **páginas prontas** (`output: 'export'`), com React e **Motion** (`motion/react`) para as animações (decisão do usuário, abordagem 1).
- TypeScript e Tailwind CSS (minha decisão).
- Sem backend, sem banco e sem Docker nesta versão.

### 5.2 Identidade visual
- Cores tiradas da logo:
  - amarelo mel `#F9C527`
  - marrom caramelo `#8B674C`
  - marrom chocolate `#563D2C`
  - branco suave `#F6F6F6`
- O verde do WhatsApp (`#25D366`) fica restrito aos botões de WhatsApp (minha decisão).
- Elementos da marca para usar no design: a abelhinha e a borda ondulada da logo.
- O vermelho com girassóis das fotos é tema de festa junina: aparece só como detalhe na seção de eventos, nunca como cor principal (minha decisão).
- A logo precisa de uma versão **com fundo transparente**, recortada do PNG atual (minha decisão).

### 5.3 Estrutura da página — opção B, "a Manu e a barraca primeiro" (decisão do usuário)

1. **Abertura**
   - Foto da barraca ao pôr do sol (`foto-06`) cobrindo a tela, com a logo e o slogan "Doces que aquecem o coração".
   - Botão principal "Encomendar pelo WhatsApp".
2. **Quem faz**
   - Foto da Manu no quiosque (`foto-15`) e a história dela. O usuário confirmou que é a Manu e que ela concorda em aparecer.
   - **O texto ainda vai ser enviado pelo usuário.** Até lá, usar um texto provisório claramente marcado.
3. **Festas juninas e eventos**
   - Fotos da barraca e dos doces na feira (`foto-01`, `03`, `05`, `06`, `08`, `11`).
   - Mensagem em duas partes. Primeiro, ela está nas festas juninas com a barraca. Depois, ela também faz doces **por encomenda para a sua festa ou evento** (decisão do usuário).
   - A seção termina com um convite do tipo "Vai ter festa? Encomende os doces da Manu", que leva ao WhatsApp. A mensagem pronta é própria, por exemplo: "Olá, Manu! Quero encomendar doces para uma festa 🎉" (minha decisão).
4. **Nossos doces**
   - Cards com foto e nome de cada tipo, **sem preço**.
   - Lista provisória, tirada das fotos:

     | Doce | Foto |
     |---|---|
     | Brigadeiro | `foto-13` |
     | Beijinho | `foto-09` |
     | Brigadeiro de amendoim | `foto-14` |
     | Morango com chocolate | `foto-12` |
     | Maçã do amor | `foto-02` |
     | Doces no pote | `foto-04` / `foto-07` |
5. **Como encomendar**
   - Três passos: escolha os doces → chame no WhatsApp → combine a data e se prefere **entrega ou retirada** (decisão do usuário).
   - Mencionar que ela atende Brasília e região.
6. **Final**
   - Fundo chocolate, chamada "Bateu vontade?", botão grande do WhatsApp e link do Instagram.
7. **Botão flutuante do WhatsApp**
   - Fica no canto inferior direito durante a rolagem e só aparece depois que a abertura sai da tela.

### 5.4 Animações (proposta mostrada ao usuário e aprovada)

| Seção | Animação |
|---|---|
| Abertura | A foto se aproxima devagar conforme a rolagem (profundidade). A logo entra com um giro suave, a abelhinha faz um voo curto até o lugar dela e o slogan aparece em sequência. |
| Quem faz | A foto desliza para dentro e o texto aparece linha por linha. |
| Festas juninas | As fotos andam para o lado conforme a pessoa rola, como uma faixa de festa. |
| Nossos doces | Os cards aparecem em cascata. No computador, a foto cresce um pouco ao passar o mouse. |
| Como encomendar | Os passos acendem um de cada vez, ligados por uma linha que vai se desenhando. |
| Final | O botão do WhatsApp tem um pulso discreto. |
| Redução de movimento | Para quem configurou o sistema para reduzir movimento, tudo vira um aparecimento simples, sem deslocamento nem zoom. |

### 5.5 Mensagem pronta do WhatsApp (minha decisão)
O link abre com a mensagem: "Olá, Manu! Vi seu site e quero fazer uma encomenda 🍫". Assim a Manu sabe de onde veio o contato.

### 5.6 SEO e compartilhamento
- Título, descrição e idioma `pt-BR`, mirando buscas locais como "doces gourmet em Brasília", "brigadeiro gourmet Brasília" e "doces para festa Brasília" (região confirmada pelo usuário).
- Imagem de prévia (Open Graph) bonita, porque o link vai circular pelo WhatsApp.
- Dados estruturados de negócio local (schema.org) **sem endereço fixo**, já que ela vende em feiras e num quiosque, com área atendida "Brasília, DF e região".
- `sitemap.xml` e `robots.txt`.

## 6. O que fica para o construtor decidir

- Fontes, tamanhos, espaçamentos e o desenho final de cada seção, seguindo a `design-taste-frontend` e a identidade acima.
- Como otimizar as fotos. A exportação estática desliga a otimização automática de imagens do Next.js, então é preciso gerar antes versões menores, em WebP ou AVIF, em vários tamanhos.
- Qual foto vai em cada lugar, além das indicadas, e o recorte de cada uma.
- Usar ou não rolagem suave (como a biblioteca Lenis). Se usar, não pode atrapalhar a rolagem nativa do celular.
- Os textos de cada seção, em português, num tom acolhedor e direto. Precisam ser revisados pelo usuário antes de publicar.
- Como verificar o resultado: a `design-taste-frontend` traz uma checagem final no navegador. Somar a ela uma medição de desempenho no celular (Lighthouse).

## 7. Em aberto (o usuário responde depois, sem bloquear o início)

- Texto da história da Manu (seção "Quem faz").
- Confirmação da lista de tipos de doce.
- Onde o site vai ficar hospedado e qual domínio vai usar.
