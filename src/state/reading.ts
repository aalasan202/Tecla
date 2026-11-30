import { createStore } from "./store";
import { history, recordAttempt } from "./history";
import { dayKey } from "../stats/streaks";
import { READING_LEVELS } from "../reading/pool";
import { levelMean, updateCard, weakKeys } from "../reading/weak";
import { makeAttempt } from "../stats/attempts";
import type { Card, LevelN, ReadingResult, RoundAnswer, RoundKind } from "../reading/types";

/** Lectura rápida (013): fichas de nota y mejor ronda por nivel, en el dispositivo. */

export interface ReadingBest {
  stars: number;
  hits: number;
  avgMs: number;
  at: number;
}

export interface ReadingLevelData {
  cards: Record<string, Card>;
  best?: ReadingBest;
}

type LevelKey = "1" | "2" | "3" | "4";

export interface ReadingData {
  levels: Partial<Record<LevelKey, ReadingLevelData>>;
}

const KEYS: LevelKey[] = ["1", "2", "3", "4"];
const RECENT = 5;
const isObj = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const num = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);

function validCard(raw: unknown): Card | null {
  if (!isObj(raw) || !Array.isArray(raw.recent)) return null;
  const recent = raw.recent.filter((r): r is Card["recent"][number] => isObj(r) && typeof r.ok === "boolean" && num(r.ms)).slice(-RECENT);
  return { recent, weak: raw.weak === true, fastStreak: num(raw.fastStreak) ? raw.fastStreak : 0, seen: num(raw.seen) ? raw.seen : recent.length };
}

/** Descarta niveles y fichas mal formados (data-model § Validación). */
export function validReading(raw: unknown): ReadingData {
  const levels: ReadingData["levels"] = {};
  if (!isObj(raw) || !isObj(raw.levels)) return { levels };
  for (const k of KEYS) {
    const lv = raw.levels[k];
    if (!isObj(lv)) continue;
    const cards: Record<string, Card> = {};
    if (isObj(lv.cards))
      for (const [key, c] of Object.entries(lv.cards)) {
        const ok = /^[GF]:\d+$/.test(key) ? validCard(c) : null;
        if (ok) cards[key] = ok;
      }
    const b = lv.best;
    const best = isObj(b) && num(b.stars) && num(b.hits) && num(b.avgMs) && num(b.at) ? { stars: b.stars, hits: b.hits, avgMs: b.avgMs, at: b.at } : undefined;
    levels[k] = best ? { cards, best } : { cards };
  }
  return { levels };
}

export const reading = createStore<ReadingData>("tecla-reading", { levels: {} }, undefined, (v) => validReading(v));

/** ¿Es `a` mejor que `b`? Más estrellas; a igualdad, más aciertos; después, menos tiempo. */
const better = (a: ReadingBest, b: ReadingBest | undefined): boolean =>
  !b || a.stars > b.stars || (a.stars === b.stars && (a.hits > b.hits || (a.hits === b.hits && a.avgMs < b.avgMs)));

export const readingTitle = (level: LevelN, kind: RoundKind): string => `${kind === "review" ? "Repaso" : "Lectura"} · nivel ${level}`;

/** Guarda una ronda terminada: mejor resultado, fichas e intento en el historial (FR-025). */
export function recordRound(level: LevelN, kind: RoundKind, result: ReadingResult, answers: RoundAnswer[], at: number = Date.now()): void {
  const k = String(level) as LevelKey;
  reading.set((d) => {
    const prev = d.levels[k] ?? { cards: {} };
    const candidate: ReadingBest = { stars: result.stars, hits: result.hits, avgMs: result.avgMs, at };
    const cards = updateCards(prev.cards, answers, level);
    return { levels: { ...d.levels, [k]: { cards, ...(better(candidate, prev.best) ? { best: candidate } : prev.best ? { best: prev.best } : {}) } } };
  });
  recordAttempt(
    makeAttempt({
      source: { key: `course:reading:${level}`, src: "course", title: readingTitle(level, kind) },
      mode: "play",
      hands: "both",
      twoHands: false,
      tempo: 0,
      score: result.score,
      stars: result.stars,
      reading: { kind, hits: result.hits, avgMs: Math.round(result.avgMs) },
    }),
    at,
  );
}

/** Fichas tras una ronda: cada respuesta con la regla de nota débil (FR-009, FR-010). */
function updateCards(cards: Record<string, Card>, answers: RoundAnswer[], level: LevelN): Record<string, Card> {
  const out = { ...cards };
  const target = READING_LEVELS[level].targetMs;
  for (const a of answers) out[a.key] = updateCard(out[a.key], { ok: a.ok, ms: a.ms }, levelMean(out), target);
  return out;
}

/** Notas débiles de un nivel. */
export const weakCount = (level: LevelN): number => weakKeys(reading.get().levels[String(level) as LevelKey]?.cards ?? {}).length;

/** ¿Hay alguna ronda de lectura hoy? (para el repaso recomendado, FR-008b). */
export function roundToday(now: Date = new Date()): boolean {
  const today = dayKey(now);
  return history.get().attempts.some((a) => a.key.startsWith("course:reading:") && dayKey(new Date(a.at)) === today);
}
