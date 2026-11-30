import { isWhite } from "../music/theory";
import { TARGET_MS } from "./stars";
import type { Clef, LevelN, PoolNote, ReadingContext, ReadingLevel } from "./types";

/**
 * Alturas de la lectura rápida por nivel (013, FR-003, research R3). Puro.
 * N1 posición de Do · N2 octava central y clave de fa · N3 dos claves con líneas adicionales ·
 * N4 lo mismo con teclas negras y armaduras.
 */

const range = (lo: number, hi: number): number[] => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);

const whites = (clef: Clef, lo: number, hi: number): PoolNote[] => range(lo, hi).filter(isWhite).map((m) => ({ m, clef }));

/** Todas las teclas; cada negra dos veces (con sostenido y con bemol). */
const chromatic = (clef: Clef, lo: number, hi: number): PoolNote[] =>
  range(lo, hi).flatMap((m): PoolNote[] => (isWhite(m) ? [{ m, clef }] : [{ m, clef }, { m, clef, flat: true }]));

/** Rango de cada clave en los niveles 3 y 4. */
const G3: [number, number] = [55, 79];
const F3: [number, number] = [43, 64];

export const READING_LEVELS: Record<LevelN, ReadingLevel> = {
  1: { n: 1, notes: whites("G", 60, 67), contexts: ["none"], targetMs: TARGET_MS[1] },
  2: { n: 2, notes: [...whites("G", 60, 72), ...whites("F", 48, 55)], contexts: ["none"], targetMs: TARGET_MS[2] },
  3: { n: 3, notes: [...whites("G", ...G3), ...whites("F", ...F3)], contexts: ["none"], targetMs: TARGET_MS[3] },
  4: { n: 4, notes: [...chromatic("G", ...G3), ...chromatic("F", ...F3)], contexts: ["none", "G", "F", "D"], targetMs: TARGET_MS[4] },
};

/** Clases de altura de cada tonalidad (mayor) y su armadura (−1 un bemol, +1 un sostenido…). */
const SCALE: Record<Exclude<ReadingContext, "none">, { pcs: number[]; key: number }> = {
  G: { pcs: [0, 2, 4, 6, 7, 9, 11], key: 1 },
  F: { pcs: [0, 2, 4, 5, 7, 9, 10], key: -1 },
  D: { pcs: [1, 2, 4, 6, 7, 9, 11], key: 2 },
};

/** Armadura (−7…+7) del contexto, para dibujarla. */
export const keyOf = (context: ReadingContext): number => (context === "none" ? 0 : SCALE[context].key);

/** Notas posibles de una ronda: sin armadura, las del nivel; con armadura, las de esa tonalidad. */
export function poolFor(level: LevelN, context: ReadingContext): PoolNote[] {
  if (context === "none") return READING_LEVELS[level].notes;
  const { pcs } = SCALE[context];
  return [...range(...G3).map((m) => ({ m, clef: "G" as const })), ...range(...F3).map((m) => ({ m, clef: "F" as const }))].filter((n) =>
    pcs.includes(n.m % 12),
  );
}

const SHARP_STEPS = ["C", "C", "D", "D", "E", "F", "F", "G", "G", "A", "A", "B"];
const FLAT_STEPS = ["C", "D", "D", "E", "E", "F", "G", "G", "A", "A", "B", "B"];

export interface Spelling {
  step: string;
  octave: number;
  alter: -1 | 0 | 1;
  /** Si la alteración se escribe junto a la nota (no la da la armadura). */
  show: boolean;
}

/** Cómo se escribe una nota en su contexto (armadura). La respuesta se juzga por la altura. */
export function spell(note: PoolNote, context: ReadingContext): Spelling {
  const pc = note.m % 12;
  // con armadura de bemoles (Fa mayor), la negra es Si♭; si no, sostenido salvo que se pida bemol
  const flat = isWhite(note.m) ? false : context === "F" || (context === "none" && !!note.flat);
  const step = (flat ? FLAT_STEPS : SHARP_STEPS)[pc];
  const alter: -1 | 0 | 1 = isWhite(note.m) ? 0 : flat ? -1 : 1;
  // la octava es la de la nota escrita (Do♭/Si♯ no salen)
  const octave = Math.floor(note.m / 12) - 1;
  return { step, octave, alter, show: alter !== 0 && context === "none" };
}
