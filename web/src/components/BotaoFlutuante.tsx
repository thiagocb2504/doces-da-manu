"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { BotaoWhatsApp } from "@/components/BotaoWhatsApp";
import { springs, motionTokens } from "@/lib/movimento";

/**
 * Fica no canto durante a rolagem, mas só quando a abertura e o final estão fora da tela:
 * os dois já têm o botão grande, e o flutuante não pode cobrir o do final.
 */
export function BotaoFlutuante() {
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const naTela = new Map<string, boolean>([
      ["abertura", true],
      ["final", false],
    ]);
    const observador = new IntersectionObserver((entradas) => {
      for (const entrada of entradas) naTela.set(entrada.target.id, entrada.isIntersecting);
      setVisivel(!naTela.get("abertura") && !naTela.get("final"));
    });
    for (const id of naTela.keys()) {
      const el = document.getElementById(id);
      if (el) observador.observe(el);
    }
    return () => observador.disconnect();
  }, []);

  return (
    <AnimatePresence>
      {visivel && (
        <motion.div
          key="flutuante"
          className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 sm:right-6 sm:bottom-6"
          initial={{ opacity: 0, scale: motionTokens.scale.press, y: motionTokens.distance.md }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: motionTokens.scale.press, y: motionTokens.distance.md }}
          transition={springs.snappy}
        >
          <BotaoWhatsApp variante="flutuante" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
