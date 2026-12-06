"use client";

import { useEffect, useRef, useState } from "react";
import { Imagem } from "@/components/Imagem";
import { POLAROIDS } from "@/lib/conteudo";

type Estado = { x: number; y: number; giro: number; vx: number; vy: number; vg: number };

const ATRITO = 4; // 1/s: quanto a polaroid jogada freia
const QUIQUE = 0.4;

/**
 * Fotos da Manu e da barraca como polaroids espalhadas numa mesa, com legendas à mão. Dá para arrastar
 * e jogar (ela desliza, gira e para; a que você pega vem para cima). No celular, arrastar de lado
 * joga a foto; de cima para baixo continua rolando a página. Com movimento reduzido, arrasta sem
 * deslizar depois de soltar.
 */
export function PolaroidsDaManu() {
  const mesa = useRef<HTMLDivElement>(null);
  const janela = useRef<HTMLDialogElement>(null);
  const [aberta, setAberta] = useState<number | null>(null);

  // foto ampliada: <dialog> de verdade (prende o foco, fecha no Esc); a página não rola por trás
  useEffect(() => {
    const d = janela.current;
    if (!d || aberta === null) return;
    if (!d.open) d.showModal();
    document.documentElement.style.overflow = "hidden";
    const fechou = () => {
      document.documentElement.style.overflow = "";
      setAberta(null);
    };
    d.addEventListener("close", fechou);
    return () => d.removeEventListener("close", fechou);
  }, [aberta]);

  useEffect(() => {
    const el = mesa.current;
    if (!el) return;
    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fotos = Array.from(el.querySelectorAll<HTMLElement>("[data-polaroid]"));
    const estados: Estado[] = fotos.map(() => ({ x: 0, y: 0, giro: 0, vx: 0, vy: 0, vg: 0 }));
    let topo = fotos.length;
    let segurando = -1;
    let andou = 0; // px arrastados desde que pegou: pouco = foi um clique (amplia)
    let ultimo = { x: 0, y: 0, t: 0 };
    let quadro = 0;
    let anterior = 0;

    const aplicar = (i: number) => {
      const e = estados[i];
      fotos[i].style.translate = `${e.x.toFixed(1)}px ${e.y.toFixed(1)}px`;
      fotos[i].style.rotate = `${(POLAROIDS[i].giro + e.giro).toFixed(2)}deg`;
    };

    // a polaroid não sai da mesa: o centro dela fica dentro (com uma folguinha)
    const prender = (i: number) => {
      const e = estados[i];
      const m = el.getBoundingClientRect();
      const f = fotos[i];
      const baseX = POLAROIDS[i].x * m.width + f.offsetWidth / 2;
      const baseY = POLAROIDS[i].y * m.height + f.offsetHeight / 2;
      const folga = 0.12;
      const minX = -m.width * folga - baseX;
      const maxX = m.width * (1 + folga) - baseX;
      const minY = -m.height * folga - baseY;
      const maxY = m.height * (1 + folga) - baseY;
      if (e.x < minX || e.x > maxX) {
        e.x = Math.min(maxX, Math.max(minX, e.x));
        e.vx = -e.vx * QUIQUE;
      }
      if (e.y < minY || e.y > maxY) {
        e.y = Math.min(maxY, Math.max(minY, e.y));
        e.vy = -e.vy * QUIQUE;
      }
    };

    const passo = (agora: number) => {
      quadro = 0;
      const dt = Math.min(0.05, (agora - (anterior || agora)) / 1000);
      anterior = agora;
      let mexendo = false;
      estados.forEach((e, i) => {
        if (i === segurando) return;
        const freio = Math.exp(-dt * ATRITO);
        e.vx *= freio;
        e.vy *= freio;
        e.vg *= freio;
        if (Math.hypot(e.vx, e.vy) < 5 && Math.abs(e.vg) < 2) {
          e.vx = e.vy = e.vg = 0;
          return;
        }
        mexendo = true;
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        e.giro += e.vg * dt;
        prender(i);
        aplicar(i);
      });
      if (mexendo) quadro = requestAnimationFrame(passo);
      else anterior = 0;
    };

    const pegar = (i: number) => (ev: PointerEvent) => {
      if (ev.button !== 0) return;
      segurando = i;
      fotos[i].style.zIndex = String(++topo);
      fotos[i].setPointerCapture(ev.pointerId);
      fotos[i].dataset.segurando = "1";
      andou = 0;
      ultimo = { x: ev.clientX, y: ev.clientY, t: performance.now() };
      const e = estados[i];
      e.vx = e.vy = e.vg = 0;
    };
    const arrastar = (i: number) => (ev: PointerEvent) => {
      if (segurando !== i) return;
      const agora = performance.now();
      const dx = ev.clientX - ultimo.x;
      const dy = ev.clientY - ultimo.y;
      const dt = Math.max((agora - ultimo.t) / 1000, 1 / 240);
      const e = estados[i];
      andou += Math.hypot(dx, dy);
      e.x += dx;
      e.y += dy;
      // velocidade suavizada (para jogar ao soltar) e um giro leve na direção do arrasto
      e.vx = e.vx * 0.6 + (dx / dt) * 0.4;
      e.vy = e.vy * 0.6 + (dy / dt) * 0.4;
      e.vg = e.vx * 0.06;
      e.giro = Math.max(-25, Math.min(25, e.giro + dx * 0.05));
      ultimo = { x: ev.clientX, y: ev.clientY, t: agora };
      prender(i);
      aplicar(i);
    };
    const soltar = (i: number) => (ev: PointerEvent) => {
      if (segurando !== i) return;
      segurando = -1;
      delete fotos[i].dataset.segurando;
      if (ev.type === "pointerup" && andou < 6) {
        estados[i].vx = estados[i].vy = estados[i].vg = 0;
        setAberta(i);
        return;
      }
      const e = estados[i];
      if (reduzir || performance.now() - ultimo.t > 120) e.vx = e.vy = e.vg = 0; // parou antes de soltar
      if (!quadro) quadro = requestAnimationFrame(passo);
    };

    const tirar: Array<() => void> = [];
    fotos.forEach((f, i) => {
      const [a, b, c] = [pegar(i), arrastar(i), soltar(i)];
      const teclar = (ev: KeyboardEvent) => {
        if (ev.key !== "Enter" && ev.key !== " ") return;
        ev.preventDefault();
        setAberta(i);
      };
      f.addEventListener("keydown", teclar);
      f.addEventListener("pointerdown", a);
      f.addEventListener("pointermove", b);
      f.addEventListener("pointerup", c);
      f.addEventListener("pointercancel", c);
      tirar.push(() => {
        f.removeEventListener("keydown", teclar);
        f.removeEventListener("pointerdown", a);
        f.removeEventListener("pointermove", b);
        f.removeEventListener("pointerup", c);
        f.removeEventListener("pointercancel", c);
      });
    });
    return () => {
      cancelAnimationFrame(quadro);
      tirar.forEach((t) => t());
    };
  }, []);

  return (
    <div ref={mesa} data-polaroids className="relative aspect-[4/5] max-h-[78svh] w-full select-none">
      {POLAROIDS.map((p, i) => (
        <figure
          key={p.foto}
          data-polaroid
          role="button"
          tabIndex={0}
          aria-label={`Ampliar a foto: ${p.legenda}`}
          className="absolute w-[62%] cursor-grab touch-pan-y bg-white outline-offset-4 focus-visible:outline-2 focus-visible:outline-caramelo p-[3.5%] pb-0 shadow-[0_18px_40px_-18px_rgb(86_61_44/0.55),0_2px_6px_rgb(86_61_44/0.15)] active:cursor-grabbing data-[segurando]:shadow-[0_30px_60px_-20px_rgb(86_61_44/0.6)]"
          style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%`, rotate: `${p.giro}deg`, zIndex: i + 1 }}
        >
          <div className="pointer-events-none aspect-square overflow-hidden bg-superficie">
            <Imagem
              nome={p.foto}
              alt={p.alt}
              sizes="(min-width: 1024px) 26vw, 60vw"
              className={`size-full object-cover ${p.foto === "foto-15" ? "foto-viva object-[50%_45%]" : ""}`}
            />
          </div>
          <figcaption className="pointer-events-none py-[6%] text-center font-mao text-xl leading-none text-chocolate sm:text-2xl">
            {p.legenda}
          </figcaption>
        </figure>
      ))}

      <dialog
        ref={janela}
        data-polaroid-ampliada
        aria-label={aberta === null ? "Foto ampliada" : POLAROIDS[aberta].legenda}
        className="polaroid-ampliada m-auto max-h-[92svh] w-fit max-w-[92vw] bg-white p-3 pb-0 shadow-2xl sm:p-4 sm:pb-0"
        onClick={(e) => {
          if (e.target === e.currentTarget) janela.current?.close(); // clique fora da foto
        }}
      >
        {aberta !== null && (
          <figure>
            <Imagem
              nome={POLAROIDS[aberta].foto}
              alt={POLAROIDS[aberta].alt}
              sizes="(min-width: 640px) 38rem, 92vw"
              className="block h-auto max-h-[78svh] w-auto max-w-full"
            />
            <figcaption className="py-3 text-center font-mao text-2xl leading-none text-chocolate sm:text-3xl">
              {POLAROIDS[aberta].legenda}
            </figcaption>
          </figure>
        )}
        <button
          type="button"
          onClick={() => janela.current?.close()}
          aria-label="Fechar a foto"
          className="absolute top-1 right-1 flex size-11 items-center justify-center rounded-full bg-white/90 text-2xl leading-none text-chocolate shadow"
        >
          ×
        </button>
      </dialog>
    </div>
  );
}
