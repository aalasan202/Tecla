/**
 * Ajuste de latencia (016): cuánto tarda en llegar a la app una pulsación hecha a tiempo
 * (altavoz o auriculares más teclado). Tocar lo descuenta al puntuar.
 */

export const LATENCY_MAX = 300;
export const LATENCY_STEP = 5;
/** Pulsaciones válidas mínimas para dar un resultado. */
const MIN_VALID = 5;
/** Si la mitad central de los retrasos se separa más que esto, el toque fue irregular. */
const MAX_SPREAD = 80;

/** Un valor guardado o elegido, como latencia válida: número, 0–300 y múltiplo de 5. */
export function clampLatency(ms: unknown): number {
  if (typeof ms !== "number" || !Number.isFinite(ms)) return 0;
  const clamped = Math.min(LATENCY_MAX, Math.max(0, ms));
  return Math.round(clamped / LATENCY_STEP) * LATENCY_STEP;
}

/**
 * Latencia a partir de una prueba: cada pulsación se empareja con el clic más cercano (a menos de
 * medio intervalo y una por clic) y se toma la mediana de los retrasos. null si hay menos de 5
 * válidas o el toque fue irregular: hay que repetir la prueba.
 */
export function estimateLatency(clicks: number[], presses: number[], interval: number): number | null {
  const used = new Set<number>();
  const delays: number[] = [];
  for (const p of [...presses].sort((a, b) => a - b)) {
    let best = -1;
    for (let i = 0; i < clicks.length; i++) if (best < 0 || Math.abs(p - clicks[i]) < Math.abs(p - clicks[best])) best = i;
    if (best < 0 || used.has(best) || Math.abs(p - clicks[best]) >= interval / 2) continue;
    used.add(best);
    delays.push(p - clicks[best]);
  }
  if (delays.length < MIN_VALID) return null;
  delays.sort((a, b) => a - b);
  const at = (q: number) => delays[Math.min(delays.length - 1, Math.floor(q * (delays.length - 1) + 0.5))];
  if (at(0.75) - at(0.25) > MAX_SPREAD) return null;
  const mid = delays.length / 2;
  const median = delays.length % 2 ? delays[Math.floor(mid)] : (delays[mid - 1] + delays[mid]) / 2;
  return clampLatency(median);
}
