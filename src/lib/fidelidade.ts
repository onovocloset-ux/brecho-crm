export const PONTOS_POR_REAL = 1;

export function calcularPontos(valorTotal: number): number {
  return Math.floor(valorTotal * PONTOS_POR_REAL);
}
