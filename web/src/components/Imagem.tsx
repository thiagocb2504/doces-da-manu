import { caminhoImagem, dimensoes, srcSet } from "@/lib/imagens";

type Props = {
  nome: string;
  alt: string;
  sizes: string;
  prioridade?: boolean;
  className?: string;
};

/** Foto em AVIF e WebP, três larguras; só a da abertura carrega com prioridade. */
export function Imagem({ nome, alt, sizes, prioridade = false, className }: Props) {
  const { width, height } = dimensoes(nome);
  return (
    <picture>
      <source type="image/avif" srcSet={srcSet(nome, "avif")} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(nome, "webp")} sizes={sizes} />
      {/* eslint-disable-next-line @next/next/no-img-element -- export estático: as versões já vêm otimizadas */}
      <img
        src={caminhoImagem(nome, 800, "webp")}
        alt={alt}
        width={width}
        height={height}
        className={className}
        decoding="async"
        {...(prioridade ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
      />
    </picture>
  );
}
