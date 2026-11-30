import { describe, expect, it } from "vitest";
import { levelMean, pickNotes, updateCard, weakKeys } from "./weak";
import { cardKey, type Card, type PoolNote } from "./types";

/** Generador con semilla (mulberry32) para tests deterministas. */
function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const card = (over: Partial<Card> = {}): Card => ({ recent: [], weak: false, fastStreak: 0, seen: 0, ...over });
const POOL: PoolNote[] = [60, 62, 64, 65, 67].map((m) => ({ m, clef: "G" }));
const TARGET = 3000;

describe("updateCard: regla de nota débil (013, FR-010, research R5)", () => {
  it("un fallo la marca débil y reinicia la racha; guarda como mucho 5 respuestas", () => {
    let c = card({ fastStreak: 2, recent: Array.from({ length: 5 }, () => ({ ok: true, ms: 800 })), seen: 5 });
    c = updateCard(c, { ok: false, ms: 900 }, 1000, TARGET);
    expect(c).toMatchObject({ weak: true, fastStreak: 0, seen: 6 });
    expect(c.recent).toHaveLength(5);
    expect(c.recent[4]).toEqual({ ok: false, ms: 900 });
  });

  it("un acierto más lento que el doble de la media del nivel la marca débil", () => {
    expect(updateCard(card(), { ok: true, ms: 2100 }, 1000, TARGET).weak).toBe(true);
    expect(updateCard(card(), { ok: true, ms: 1900 }, 1000, TARGET).weak).toBe(false);
  });

  it("sin media fiable (menos de 10 respuestas) solo cuentan los fallos", () => {
    expect(updateCard(card(), { ok: true, ms: 9000 }, null, TARGET).weak).toBe(false);
  });

  it("3 aciertos rápidos seguidos la desmarcan; uno lento en medio reinicia la cuenta", () => {
    let c = updateCard(undefined, { ok: false, ms: 900 }, null, TARGET);
    c = updateCard(c, { ok: true, ms: 1000 }, null, TARGET);
    c = updateCard(c, { ok: true, ms: 1000 }, null, TARGET);
    c = updateCard(c, { ok: true, ms: 3500 }, null, TARGET);
    expect(c).toMatchObject({ weak: true, fastStreak: 0 });
    c = updateCard(c, { ok: true, ms: 1000 }, null, TARGET);
    c = updateCard(c, { ok: true, ms: 1000 }, null, TARGET);
    expect(c.weak).toBe(true);
    c = updateCard(c, { ok: true, ms: 1000 }, null, TARGET);
    expect(c).toMatchObject({ weak: false, fastStreak: 3 });
  });
});

describe("levelMean y weakKeys", () => {
  it("null con menos de 10 respuestas; media con 10 o más", () => {
    const nine = { a: card({ recent: Array.from({ length: 5 }, () => ({ ok: true, ms: 1000 })) }), b: card({ recent: Array.from({ length: 4 }, () => ({ ok: true, ms: 1000 })) }) };
    expect(levelMean(nine)).toBeNull();
    const ten = { ...nine, c: card({ recent: [{ ok: false, ms: 2000 }] }) };
    expect(levelMean(ten)).toBeCloseTo(1100);
  });

  it("weakKeys devuelve las fichas débiles", () => {
    expect(weakKeys({ "G:60": card({ weak: true }), "G:62": card(), "F:48": card({ weak: true }) })).toEqual(["G:60", "F:48"]);
  });
});

describe("pickNotes (013, FR-011, FR-012, research R6)", () => {
  const noRepeat = (ns: PoolNote[]) => ns.every((n, i) => i === 0 || cardKey(n) !== cardKey(ns[i - 1]));

  it("ronda normal: 20 notas del pool, nunca la misma dos veces seguidas", () => {
    const ns = pickNotes(POOL, {}, "round", seeded(1));
    expect(ns).toHaveLength(20);
    expect(ns.every((n) => POOL.some((p) => p.m === n.m))).toBe(true);
    expect(noRepeat(ns)).toBe(true);
  });

  it("las débiles salen más a menudo que las vistas y no débiles", () => {
    const cards = Object.fromEntries(POOL.map((n) => [cardKey(n), card({ seen: 5, weak: n.m === 64 })]));
    const rand = seeded(7);
    let weak = 0;
    let other = 0;
    for (let i = 0; i < 300; i++)
      for (const n of pickNotes(POOL, cards, "round", rand)) {
        if (n.m === 64) weak++;
        if (n.m === 60) other++;
      }
    expect(weak).toBeGreaterThan(other * 1.5);
  });

  it("repaso con 3 o más débiles: al menos 15 de 20 son débiles, sin repetir seguidas", () => {
    const cards = { "G:60": card({ weak: true }), "G:64": card({ weak: true }), "G:67": card({ weak: true }) };
    for (let s = 1; s <= 20; s++) {
      const ns = pickNotes(POOL, cards, "review", seeded(s));
      expect(ns.filter((n) => cards[cardKey(n) as keyof typeof cards]).length).toBeGreaterThanOrEqual(15);
      expect(noRepeat(ns)).toBe(true);
    }
  });

  it("repaso con una sola débil: la alterna con otras", () => {
    const ns = pickNotes(POOL, { "G:62": card({ weak: true }) }, "review", seeded(3));
    expect(noRepeat(ns)).toBe(true);
    expect(ns.filter((n) => n.m === 62).length).toBeGreaterThanOrEqual(8);
  });

  it("las débiles que ya no están en el pool (otra armadura) se ignoran", () => {
    const ns = pickNotes(POOL, { "G:66": card({ weak: true }) }, "review", seeded(2));
    expect(ns.every((n) => n.m !== 66)).toBe(true);
    expect(ns).toHaveLength(20);
  });
});
