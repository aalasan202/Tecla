import type { LevelN } from "../course/types";

/** Lectura rápida (013): tipos compartidos. Ver specs/013…/data-model.md § Lectura. */

export type { LevelN };

export type Clef = "G" | "F";

/** Una nota que puede salir en una ronda: altura MIDI y clave en que se escribe. */
export interface PoolNote {
  m: number;
  clef: Clef;
  /** Tecla negra escrita con bemol (si no, con sostenido). No cambia la ficha. */
  flat?: true;
}

/** Una respuesta de la ronda, para las fichas. */
export interface RoundAnswer {
  key: string;
  ok: boolean;
  ms: number;
  pressed: number;
}

/** Clave de ficha: leer un Do4 en clave de sol y en clave de fa son fichas distintas (research R3). */
export const cardKey = (n: PoolNote): string => `${n.clef}:${n.m}`;

export function parseCardKey(key: string): PoolNote | null {
  const match = /^([GF]):(\d+)$/.exec(key);
  return match ? { clef: match[1] as Clef, m: Number(match[2]) } : null;
}

/** Armadura de la ronda: ninguna, Sol, Fa o Re mayor (solo nivel 4). */
export type ReadingContext = "none" | "G" | "F" | "D";

export interface ReadingLevel {
  n: LevelN;
  notes: PoolNote[];
  contexts: ReadingContext[];
  /** Tiempo medio por nota para las 3 estrellas. */
  targetMs: number;
}

export interface CardAnswer {
  ok: boolean;
  ms: number;
}

/** Ficha de una nota en un nivel. */
export interface Card {
  /** Las 5 últimas apariciones, la más nueva al final. */
  recent: CardAnswer[];
  weak: boolean;
  /** Aciertos rápidos seguidos (3 quitan «débil»). */
  fastStreak: number;
  /** Total de apariciones. */
  seen: number;
}

export type RoundKind = "round" | "review";

export interface ReadingResult {
  hits: number;
  avgMs: number;
  stars: 0 | 1 | 2 | 3;
  /** hits / 20. */
  score: number;
  /** Hasta 3 claves de ficha: primero las falladas, después las más lentas. */
  hard: string[];
}
