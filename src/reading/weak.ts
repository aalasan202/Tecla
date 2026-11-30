import { ROUND_SIZE } from "./stars";
import { cardKey, type Card, type CardAnswer, type PoolNote, type RoundKind } from "./types";

/** Fichas de nota, regla de «débil» y elección de notas (013, research R5 y R6). Puro. */

const RECENT = 5;
/** Respuestas mínimas en el nivel para fiarse de su tiempo medio. */
const MIN_FOR_MEAN = 10;
/** Aciertos rápidos seguidos que quitan «débil». */
const FAST_TO_CLEAR = 3;
/** Notas débiles en un repaso de 20. */
const REVIEW_WEAK = 15;
const WEIGHT = { weak: 4, unseen: 2, normal: 1 };

/** Tiempo medio de todas las respuestas recientes del nivel; null con menos de 10. */
export function levelMean(cards: Record<string, Card>): number | null {
  const all = Object.values(cards).flatMap((c) => c.recent);
  return all.length < MIN_FOR_MEAN ? null : all.reduce((s, a) => s + a.ms, 0) / all.length;
}

/**
 * Ficha tras una respuesta: un fallo o una lectura más lenta que el doble de la media del nivel
 * la marcan débil; 3 aciertos seguidos dentro del objetivo la desmarcan (FR-010).
 */
export function updateCard(card: Card | undefined, answer: CardAnswer, mean: number | null, targetMs: number): Card {
  const c = card ?? { recent: [], weak: false, fastStreak: 0, seen: 0 };
  const recent = [...c.recent, answer].slice(-RECENT);
  const seen = c.seen + 1;
  const slow = mean !== null && answer.ms > 2 * mean;
  if (!answer.ok || slow) return { recent, weak: true, fastStreak: 0, seen };
  const fast = answer.ms <= targetMs;
  const fastStreak = fast ? c.fastStreak + 1 : 0;
  return { recent, weak: c.weak && fastStreak < FAST_TO_CLEAR, fastStreak, seen };
}

/** Claves de las fichas marcadas como débiles. */
export const weakKeys = (cards: Record<string, Card>): string[] => Object.keys(cards).filter((k) => cards[k].weak);

function weighted<T>(items: T[], weight: (x: T) => number, rand: () => number): T {
  const total = items.reduce((s, x) => s + weight(x), 0);
  let r = rand() * total;
  for (const x of items) {
    r -= weight(x);
    if (r < 0) return x;
  }
  return items[items.length - 1];
}

/**
 * Las 20 notas de una ronda (FR-011, FR-012). Normal: las débiles pesan 4, las no vistas 2 y el
 * resto 1. Repaso: 15 de 20 débiles (las de este pool), el resto como en una ronda normal. Nunca
 * la misma ficha dos veces seguidas. `rand` se inyecta (semilla en los tests).
 */
export function pickNotes(pool: PoolNote[], cards: Record<string, Card>, kind: RoundKind, rand: () => number): PoolNote[] {
  const weight = (n: PoolNote) => {
    const c = cards[cardKey(n)];
    return c?.weak ? WEIGHT.weak : !c || c.seen === 0 ? WEIGHT.unseen : WEIGHT.normal;
  };
  // con armaduras puede haber la misma ficha con dos grafías: se elige entre todas
  const weak = pool.filter((n) => cards[cardKey(n)]?.weak);
  // posiciones del repaso que deben ser débiles, repartidas al azar
  const slots = new Set<number>();
  if (kind === "review" && weak.length) {
    const want = Math.min(REVIEW_WEAK, weak.length === 1 ? ROUND_SIZE / 2 : REVIEW_WEAK);
    // con una sola débil, alternando (no puede ir seguida)
    if (new Set(weak.map(cardKey)).size === 1) for (let i = 0; i < ROUND_SIZE; i += 2) slots.add(i);
    else {
      const order = Array.from({ length: ROUND_SIZE }, (_, i) => i).sort(() => rand() - 0.5);
      order.slice(0, want).forEach((i) => slots.add(i));
    }
  }

  const out: PoolNote[] = [];
  for (let i = 0; i < ROUND_SIZE; i++) {
    const prev = out[i - 1];
    const notPrev = (n: PoolNote) => !prev || cardKey(n) !== cardKey(prev);
    const fromWeak = slots.has(i) ? weak.filter(notPrev) : [];
    const options = fromWeak.length ? fromWeak : pool.filter(notPrev);
    out.push(weighted(options.length ? options : pool, weight, rand));
  }
  return out;
}
