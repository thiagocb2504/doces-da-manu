"use client";

import { useEffect, useRef } from "react";
import { caminho } from "@/lib/caminho";
import { type Corpo, empurrar, parados, passoFisica } from "@/lib/fisica";

const FOTOS = ["/img/3d/brigadeiro.webp", "/img/3d/beijinho.webp", "/img/3d/amendoim.webp"];

/**
 * Chuva de docinhos no Final: quando a seção aparece, brigadeiros, beijinhos e amendoins (as fotos
 * recortadas) caem de cima e se empilham no pé da seção, com física (quicam, rolam, um empurra o
 * outro). O mouse empurra os docinhos; um clique ou toque dá um "pulo" neles. Fica atrás do conteúdo e
 * não atrapalha cliques nem a rolagem. Com movimento reduzido, não aparece.
 */
export function ChuvaDeDocinhos() {
  const tela = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = tela.current;
    const secao = canvas?.closest("section");
    const ctx = canvas?.getContext("2d");
    if (!canvas || !secao || !ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const celular = window.innerWidth < 640;
    const QTD = celular ? 16 : 30;
    const RAIO = celular ? 22 : 30;
    const imagens = FOTOS.map((f) => {
      const img = new Image();
      img.src = caminho(f);
      return img;
    });
    const corpos: Array<Corpo & { foto: number }> = [];
    const caixa = { largura: 0, chao: 0 };
    let dpr = 1;
    let quadro = 0;
    let anterior = 0;
    let naTela = false;
    let caiu = false;
    let ate = 0; // anima pelo menos até aqui (ms), mesmo parado
    let ultimoMouse: { x: number; y: number; t: number } | null = null;

    const medir = () => {
      const s = secao.getBoundingClientRect();
      const rodape = secao.querySelector("footer");
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      caixa.largura = s.width;
      caixa.chao = rodape ? rodape.getBoundingClientRect().top - s.top : s.height;
      canvas.width = Math.round(s.width * dpr);
      canvas.height = Math.round(s.height * dpr);
      for (const c of corpos) c.x = Math.min(Math.max(c.x, c.r), caixa.largura - c.r);
      desenhar();
    };

    const desenhar = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, caixa.largura, canvas.height / dpr);
      for (const c of corpos) {
        const img = imagens[c.foto];
        if (!img.complete || !img.naturalWidth) continue;
        const largura = c.r * 2.3; // a forminha é um pouco mais larga que a bola
        const altura = largura * (img.naturalHeight / img.naturalWidth);
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.angulo);
        ctx.drawImage(img, -largura / 2, -altura / 2 - c.r * 0.08, largura, altura);
        ctx.restore();
      }
      canvas.dataset.docinhos = String(corpos.length);
    };

    const passo = (agora: number) => {
      quadro = 0;
      const dt = Math.min(1 / 30, (agora - (anterior || agora)) / 1000);
      anterior = agora;
      // passos menores: pilhas mais firmes
      passoFisica(corpos, dt / 2, caixa);
      passoFisica(corpos, dt / 2, caixa);
      desenhar();
      if (naTela && (agora < ate || !parados(corpos))) quadro = requestAnimationFrame(passo);
      else anterior = 0;
    };
    const ligar = (porMs = 600) => {
      ate = Math.max(ate, performance.now() + porMs);
      if (!quadro && naTela) quadro = requestAnimationFrame(passo);
    };

    const chover = () => {
      caiu = true;
      for (let i = 0; i < QTD; i++) {
        corpos.push({
          x: RAIO + Math.random() * (caixa.largura - 2 * RAIO),
          y: -RAIO - i * (celular ? 45 : 32) - Math.random() * 60, // um atrás do outro
          vx: (Math.random() - 0.5) * 120,
          vy: 0,
          r: RAIO * (0.9 + Math.random() * 0.2),
          angulo: (Math.random() - 0.5) * 0.6,
          foto: i % FOTOS.length,
        });
      }
      ligar(4000);
    };

    const ponto = (e: PointerEvent) => {
      const s = secao.getBoundingClientRect();
      return { x: e.clientX - s.left, y: e.clientY - s.top };
    };
    const aoMover = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !corpos.length) return;
      const p = ponto(e);
      const agora = performance.now();
      if (ultimoMouse) {
        const dt = Math.max((agora - ultimoMouse.t) / 1000, 1 / 240);
        const rapidez = Math.hypot(p.x - ultimoMouse.x, p.y - ultimoMouse.y) / dt;
        if (rapidez > 40) {
          empurrar(corpos, p, 50, Math.min(900, rapidez * 0.5));
          ligar();
        }
      }
      ultimoMouse = { ...p, t: agora };
    };
    const aoApertar = (e: PointerEvent) => {
      if (!corpos.length) return;
      empurrar(corpos, ponto(e), 120, 950); // clique ou toque: pulo
      ligar();
    };

    const visivel = new IntersectionObserver(
      ([e]) => {
        naTela = e.isIntersecting;
        if (!naTela) return;
        if (!caiu && e.intersectionRatio >= 0.35) chover();
        else ligar();
      },
      { threshold: [0, 0.35] },
    );
    visivel.observe(secao);
    const tamanho = new ResizeObserver(medir);
    tamanho.observe(secao);
    secao.addEventListener("pointermove", aoMover, { passive: true });
    secao.addEventListener("pointerdown", aoApertar, { passive: true });
    imagens.forEach((img) => (img.onload = () => desenhar()));
    medir();
    return () => {
      visivel.disconnect();
      tamanho.disconnect();
      secao.removeEventListener("pointermove", aoMover);
      secao.removeEventListener("pointerdown", aoApertar);
      cancelAnimationFrame(quadro);
    };
  }, []);

  return (
    <canvas
      ref={tela}
      aria-hidden="true"
      data-chuva-docinhos
      className="pointer-events-none absolute inset-0 size-full motion-reduce:hidden"
    />
  );
}
