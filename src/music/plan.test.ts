import { describe, expect, it } from "vitest";
import { LONG_BARS, autoParts, barsOf, nextPart, planOf, validatePlan } from "./plan";
import { SONGS } from "./songs";
import type { SongDef } from "./types";

const sizes = (parts: { from: number; to: number }[]) => parts.map((p) => p.to - p.from + 1);
const contiguous = (parts: { from: number; to: number }[], bars: number) =>
  parts[0].from === 1 && parts[parts.length - 1].to === bars && parts.every((p, i) => i === 0 || p.from === parts[i - 1].to + 1);

describe("autoParts (013, FR-013, research R8)", () => {
  it.each([
    [33, 2],
    [48, 2],
    [49, 3],
    [64, 3],
    [96, 3],
    [97, 4],
    [127, 4],
    [320, 10],
  ])("%i compases → %i partes contiguas, ninguna de más de 32 y de tamaño parecido", (bars, n) => {
    const parts = autoParts(bars);
    expect(parts).toHaveLength(n);
    expect(contiguous(parts, bars)).toBe(true);
    expect(Math.max(...sizes(parts))).toBeLessThanOrEqual(LONG_BARS);
    expect(Math.max(...sizes(parts)) - Math.min(...sizes(parts))).toBeLessThanOrEqual(4);
  });

  it("corta en frases de 4 compases cuando puede", () => {
    expect(autoParts(64)).toEqual([
      { from: 1, to: 20 },
      { from: 21, to: 44 },
      { from: 45, to: 64 },
    ]);
    expect(autoParts(40).map((p) => p.to)).toEqual([20, 40]);
  });
});

describe("validatePlan", () => {
  const P = (...ps: [number, number][]) => ps.map(([from, to]) => ({ from, to }));
  it("acepta partes contiguas que cubren la pieza", () => {
    expect(validatePlan(P([1, 16], [17, 40]), 40)).toEqual([]);
  });
  it("detecta huecos, solapes, partes largas, número de partes y final", () => {
    expect(validatePlan(P([1, 16], [18, 40]), 40)).not.toEqual([]);
    expect(validatePlan(P([1, 16], [16, 40]), 40)).not.toEqual([]);
    expect(validatePlan(P([1, 33], [34, 40]), 40)).not.toEqual([]);
    expect(validatePlan(P([1, 40]), 40)).not.toEqual([]);
    expect(validatePlan(P([1, 10], [11, 20], [21, 30], [31, 40]), 40)).not.toEqual([]);
    expect(validatePlan(P([1, 16], [17, 36]), 40)).not.toEqual([]);
  });
});

describe("planOf y barsOf", () => {
  const long = (bars: number, parts?: [number, number][]): SongDef => ({
    id: "x",
    title: "x",
    level: "Nivel 3",
    tempo: 80,
    n: Array.from({ length: bars }, () => [60, 4] as [number, number]),
    ...(parts ? { parts } : {}),
  });

  it("ninguna pieza de 32 compases o menos tiene plan", () => {
    for (const s of SONGS) if (barsOf(s) <= LONG_BARS) expect(planOf(s), s.id).toBeNull();
    expect(planOf(long(32))).toBeNull();
  });

  it("cuenta compases en 3/4 y 6/8", () => {
    expect(barsOf({ ...long(1), bar: 3, n: [[60, 3], [60, 3]] })).toBe(2);
    expect(barsOf({ ...long(1), time: "6/8", n: [[60, 3], [60, 1.5]] })).toBe(2);
  });

  it("usa las partes escritas si son válidas y, si no, las automáticas", () => {
    expect(planOf(long(40, [[1, 24], [25, 40]]))).toEqual({ bars: 40, parts: [{ from: 1, to: 24 }, { from: 25, to: 40 }] });
    expect(planOf(long(40, [[1, 10], [12, 40]]))?.parts).toEqual(autoParts(40));
    expect(planOf(long(40))?.parts).toEqual(autoParts(40));
  });
});

describe("nextPart", () => {
  const plan = { bars: 60, parts: autoParts(60) };
  it("la primera parte con menos de 2 estrellas; si no hay, la pieza completa", () => {
    expect(nextPart(plan, [])).toBe(1);
    expect(nextPart(plan, [2, 1])).toBe(2);
    expect(nextPart(plan, [3, 2, 0])).toBe(3);
    expect(nextPart(plan, [2, 2, 3])).toBe("full");
  });
});
