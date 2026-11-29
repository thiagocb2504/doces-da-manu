// Tipos do FlexCarousel.jsx (React Bits), conforme a tabela de props do componente,
// mais as props acrescentadas para a Doces da Manu: `conveyor` e `ariaLabel`.
import type { CSSProperties, JSX } from "react";

export type FlexCarouselItem = { src: string; alt?: string; title?: string; subtitle?: string };

export type FlexCarouselProps = {
  items: FlexCarouselItem[];
  preset?: "liquid" | "ribbon" | "vortex" | "arch";
  intro?: "rise" | "bloom" | "spin" | "deal" | "none";
  fit?: "natural" | "portrait" | "square" | "landscape";
  cardHeight?: number;
  gap?: number;
  radius?: number;
  lensWidth?: number;
  lensHeight?: number;
  tilt?: number;
  roundness?: number;
  bend?: number;
  reach?: number;
  curl?: "twist" | "rise" | "fall";
  dispersion?: number;
  liquid?: number;
  followCursor?: boolean;
  squeeze?: number;
  focusOnClick?: boolean;
  autoplay?: boolean;
  interval?: number;
  /** Esteira contínua em px por segundo; 0 desliga. */
  conveyor?: number;
  captions?: boolean;
  captureWheel?: boolean;
  /** Nome do carrossel para leitores de tela. */
  ariaLabel?: string;
  /** Chamado quando não há WebGL2 ou a placa de vídeo recusa o shader (mostrar um plano B). */
  onUnsupported?: () => void;
  onChange?: (index: number, item: FlexCarouselItem) => void;
  onSelect?: (index: number, item: FlexCarouselItem) => void;
  className?: string;
  style?: CSSProperties;
};

declare const FlexCarousel: (props: FlexCarouselProps) => JSX.Element;
export default FlexCarousel;
