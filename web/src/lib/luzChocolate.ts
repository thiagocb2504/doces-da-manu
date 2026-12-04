// Iluminação do chocolate (GLSL), a mesma no brigadeiro 3D e na calda dos títulos:
// luz quente principal, preenchimento frio, brilho especular e uma borda cor de mel (a cor da logo).
// `v` aponta do ponto para quem olha.
export const LUZ_CHOCOLATE = /* glsl */ `
vec3 iluminar(vec3 base, vec3 n, vec3 v, float brilho, float dureza) {
  vec3 l1 = normalize(vec3(0.5, 0.8, 0.6));
  vec3 l2 = normalize(vec3(-0.7, 0.1, 0.3));
  float d1 = max(dot(n, l1), 0.0);
  float d2 = max(dot(n, l2), 0.0);
  float esp = pow(max(dot(n, normalize(l1 + v)), 0.0), dureza) * brilho;
  float borda = pow(1.0 - max(dot(n, v), 0.0), 3.0);
  vec3 c = base * (0.34 + d1 * vec3(1.0, 0.94, 0.84) + d2 * vec3(0.5, 0.55, 0.7) * 0.35);
  return c + esp * vec3(1.0, 0.95, 0.85) + borda * vec3(0.976, 0.773, 0.153) * 0.3;
}`;
