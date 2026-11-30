import type { LevelN } from "./types";

/** Puntuación de la lectura rápida (013, FR-005, research R4). Puro. */

/** Notas por ronda (FR-002). */
export const ROUND_SIZE = 20;

/** Tiempo medio por nota para las 3 estrellas, por nivel (orientativo; se ajustará al probarlo). */
export const TARGET_MS: Record<LevelN, number> = { 1: 3000, 2: 2700, 3: 2300, 4: 2000 };

/** Pausa antes de la siguiente nota: breve tras acertar, más larga para ver la pista tras fallar (FR-004). */
export const PAUSE_MS = { hit: 250, miss: 1200 } as const;

/** 3★ con 19+ aciertos y tiempo medio dentro del objetivo; 2★ con 16+; 1★ con 12+. */
export function readingStars(hits: number, avgMs: number, targetMs: number): 0 | 1 | 2 | 3 {
  if (hits >= 19 && avgMs <= targetMs) return 3;
  if (hits >= 16) return 2;
  if (hits >= 12) return 1;
  return 0;
}
