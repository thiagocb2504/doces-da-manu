// Cores da logo nos títulos com gradiente (GradientText), escolhidas pelo fundo para ficarem legíveis.
// Fundo claro (creme): chocolate, caramelo e um mel mais fechado — o mel puro some no creme (1,5:1).
export const GRADIENTE_CLARO = ["#563D2C", "#8B674C", "#B5830F"];
// Fundo escuro (chocolate, vídeo): mel, mel claro e o creme da logo — o chocolate some no escuro.
export const GRADIENTE_ESCURO = ["#F9C527", "#FCE7A1", "#F6F6F6"];

/** Ajustes comuns do movimento do gradiente nos títulos. */
export const GRADIENTE_MOVIMENTO = { animationSpeed: 8, angle: 100, scale: 2.5 } as const;
