# 🐝 Manu Doces Gourmet · site de divulgação

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=flat-square&logo=playwright&logoColor=white)

<a href="https://thiagocb2504.github.io/doces-da-manu/"><img src="web/public/og.jpg" alt="Manu Doces Gourmet" /></a>

Site de divulgação de uma confeitaria de Brasília: apresenta os doces, as encomendas para festas e eventos e leva o cliente direto para o WhatsApp. Projeto de portfólio.

**Ver online:** https://thiagocb2504.github.io/doces-da-manu/

## Destaques

- **Next.js com exportação estática**, publicado no GitHub Pages a cada push na `main` por um workflow do GitHub Actions
- **Testes antes do deploy:** o workflow roda os testes unitários (Vitest + Testing Library) e só publica se passarem; os testes de ponta a ponta (Playwright) cobrem o site no navegador
- **Imagens otimizadas:** um script gera cada foto em AVIF e WebP em três tamanhos (400, 800 e 1200 px), e o navegador baixa só o que precisa
- **SEO:** dados estruturados (`Bakery` no schema.org), `sitemap.xml`, `robots.txt` e imagem de compartilhamento para redes sociais
- **Animações com cuidado:** efeitos com Motion e WebGL (ogl) que respeitam a preferência `prefers-reduced-motion`
- **Conteúdo separado do layout:** textos, doces e contatos ficam em `src/lib/`, então dá para atualizar o cardápio sem mexer nos componentes

## Estrutura

```
.
├── web/                    o site (Next.js)
│   ├── src/app/            layout, página, sitemap e robots
│   ├── src/components/     componentes e seções da página (secoes/)
│   ├── src/lib/            conteúdo, contatos, caminhos e imagens (com testes)
│   ├── e2e/                testes de ponta a ponta com Playwright
│   └── scripts/            recorte do logo e otimização das imagens
├── fotos/ logo/ videos/    material original da confeitaria
└── .github/workflows/      deploy no GitHub Pages
```

## Como rodar

Requisito: **Node.js 22**.

```bash
git clone https://github.com/thiagocb2504/doces-da-manu.git
cd doces-da-manu/web
npm install
npm run dev          # http://localhost:3000
```

| Comando | O que faz |
|---|---|
| `npm test` | testes unitários (Vitest) |
| `npm run e2e` | testes de ponta a ponta (Playwright) |
| `npm run lint` | ESLint |
| `npm run build` | build estático em `out/` |
| `npm run imagens` | regenera o logo e as versões otimizadas das fotos |

---

Feito por [Thiago Brito](https://thiagobrito.is-a.dev) · [LinkedIn](https://www.linkedin.com/in/thiago-da-costa-brito/)
