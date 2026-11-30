import type { SongDef } from "./types";

/**
 * Plan de una pieza larga (013, FR-013–017, research R8): partes de varios compases que se
 * practican con el bucle y, al final, la pieza completa. Puro. Compases en base 1, inclusive.
 */

/** Por encima de este número de compases, una pieza es larga y tiene plan. */
export const LONG_BARS = 32;
/** Hasta aquí, 2 o 3 partes; por encima, las que hagan falta para no pasar de LONG_BARS. */
const THREE_PARTS_MAX = 96;
const TWO_PARTS_MAX = 48;
const PHRASE = 4;
/** Diferencia máxima de tamaño entre partes al ajustar los cortes a frases. */
const MAX_SPREAD = 4;

export interface PartRange {
  from: number;
  to: number;
}

export interface Plan {
  bars: number;
  parts: PartRange[];
}

/** Compases de la pieza: la mano más larga entre la duración del compás (sin construir la partitura). */
export function barsOf(song: Pick<SongDef, "n" | "r" | "l" | "bar" | "time">): number {
  const bar = song.time === "6/8" ? 3 : song.bar ?? 4;
  const tracks = [song.n, song.r, song.l].filter((t): t is NonNullable<SongDef["n"]> => !!t);
  const length = Math.max(0, ...tracks.map((t) => t.reduce((s, [, d]) => s + d, 0)));
  return Math.ceil(length / bar - 1e-9);
}

const partCount = (bars: number): number => (bars <= TWO_PARTS_MAX ? 2 : bars <= THREE_PARTS_MAX ? 3 : Math.ceil(bars / LONG_BARS));

const toParts = (cuts: number[], bars: number): PartRange[] => [0, ...cuts].map((c, i) => ({ from: c + 1, to: i < cuts.length ? cuts[i] : bars }));

const fits = (parts: PartRange[]): boolean => {
  const s = parts.map((p) => p.to - p.from + 1);
  return Math.min(...s) >= 1 && Math.max(...s) <= LONG_BARS && Math.max(...s) - Math.min(...s) <= MAX_SPREAD;
};

/** Partes de tamaño parecido; cada corte se lleva al múltiplo de 4 más cercano si no desequilibra. */
export function autoParts(bars: number): PartRange[] {
  const n = partCount(bars);
  const cuts = Array.from({ length: n - 1 }, (_, i) => Math.round(((i + 1) * bars) / n));
  for (let i = 0; i < cuts.length; i++) {
    const snapped = Math.round(cuts[i] / PHRASE) * PHRASE;
    if (snapped === cuts[i] || Math.abs(snapped - cuts[i]) > 2) continue;
    const tried = [...cuts];
    tried[i] = snapped;
    if (tried.every((c, j) => j === 0 || c > tried[j - 1]) && fits(toParts(tried, bars))) cuts[i] = snapped;
  }
  return toParts(cuts, bars);
}

/** Errores de un plan (vacío si vale): contiguo, completo, partes de ≤ 32 y 2–3 partes hasta 96 compases. */
export function validatePlan(parts: PartRange[], bars: number): string[] {
  const errors: string[] = [];
  if (parts.length < 2) errors.push("un plan necesita al menos 2 partes");
  if (bars <= THREE_PARTS_MAX && parts.length > 3) errors.push(`con ${bars} compases, 2 o 3 partes`);
  parts.forEach((p, i) => {
    const expected = i === 0 ? 1 : parts[i - 1].to + 1;
    if (p.from !== expected) errors.push(`la parte ${i + 1} debería empezar en el compás ${expected}`);
    if (p.to < p.from) errors.push(`la parte ${i + 1} está vacía`);
    if (p.to - p.from + 1 > LONG_BARS) errors.push(`la parte ${i + 1} pasa de ${LONG_BARS} compases`);
  });
  if (parts.length && parts[parts.length - 1].to !== bars) errors.push(`el plan debe acabar en el compás ${bars}`);
  return errors;
}

/** Plan de la pieza, o null si no es larga. Usa las partes escritas si son válidas. */
export function planOf(song: SongDef): Plan | null {
  const bars = barsOf(song);
  if (bars <= LONG_BARS) return null;
  const written = song.parts?.map(([from, to]) => ({ from, to }));
  const parts = written && validatePlan(written, bars).length === 0 ? written : autoParts(bars);
  return { bars, parts };
}

/** Siguiente paso del plan: la primera parte con menos de 2★ (1‑based) o la pieza completa. */
export function nextPart(plan: Plan, best: readonly number[], pass = 2): number | "full" {
  const i = plan.parts.findIndex((_, k) => (best[k] ?? 0) < pass);
  return i < 0 ? "full" : i + 1;
}
