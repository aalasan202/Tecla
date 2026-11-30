import { describe, expect, it } from "vitest";
import { READING_LEVELS, poolFor, spell } from "./pool";
import { isWhite } from "../music/theory";
import type { PoolNote } from "./types";

const of = (notes: PoolNote[], clef: "G" | "F") => notes.filter((n) => n.clef === clef).map((n) => n.m);
const whites = (lo: number, hi: number) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).filter(isWhite);
const uniq = (xs: number[]) => [...new Set(xs)].sort((a, b) => a - b);

describe("alturas por nivel (013, FR-003, research R3)", () => {
  it("nivel 1: clave de sol, Do4–Sol4, teclas blancas", () => {
    const n = READING_LEVELS[1].notes;
    expect(of(n, "F")).toEqual([]);
    expect(of(n, "G")).toEqual(whites(60, 67));
  });

  it("nivel 2: Do4–Do5 en clave de sol y Do3–Sol3 en clave de fa", () => {
    const n = READING_LEVELS[2].notes;
    expect(of(n, "G")).toEqual(whites(60, 72));
    expect(of(n, "F")).toEqual(whites(48, 55));
  });

  it("nivel 3: dos claves con líneas adicionales alrededor del Do central", () => {
    const n = READING_LEVELS[3].notes;
    expect(of(n, "G")).toEqual(whites(55, 79));
    expect(of(n, "F")).toEqual(whites(43, 64));
    expect(of(n, "G")).toContain(60);
    expect(of(n, "F")).toContain(60);
  });

  it("nivel 4: lo del 3 más teclas negras, y cuatro contextos", () => {
    const n = READING_LEVELS[4].notes;
    expect(uniq(of(n, "G"))).toEqual(Array.from({ length: 25 }, (_, i) => 55 + i));
    expect(uniq(of(n, "F"))).toEqual(Array.from({ length: 22 }, (_, i) => 43 + i));
    expect(n.some((x) => x.flat)).toBe(true);
    expect(READING_LEVELS[4].contexts).toEqual(["none", "G", "F", "D"]);
    for (const lv of [1, 2, 3] as const) expect(READING_LEVELS[lv].contexts).toEqual(["none"]);
  });

  it("tiempo objetivo por nivel", () => {
    expect([1, 2, 3, 4].map((n) => READING_LEVELS[n as 1].targetMs)).toEqual([3000, 2700, 2300, 2000]);
  });

  it("ningún nivel pasa de 22 teclas blancas (cabe en móvil apaisado)", () => {
    for (const lv of [1, 2, 3, 4] as const) {
      const ms = READING_LEVELS[lv].notes.map((x) => x.m);
      expect(whites(Math.min(...ms), Math.max(...ms)).length, `nivel ${lv}`).toBeLessThanOrEqual(22);
    }
  });
});

describe("armaduras del nivel 4 (research R3)", () => {
  it("en Sol mayor salen Fa♯ y nunca Fa natural", () => {
    const ms = poolFor(4, "G").map((x) => x.m % 12);
    expect(ms).toContain(6);
    expect(ms).not.toContain(5);
    expect(ms.every((pc) => [0, 2, 4, 6, 7, 9, 11].includes(pc))).toBe(true);
  });

  it("en Fa mayor sale Si♭; en Re mayor, Fa♯ y Do♯", () => {
    expect(new Set(poolFor(4, "F").map((x) => x.m % 12))).toEqual(new Set([0, 2, 4, 5, 7, 9, 10]));
    expect(new Set(poolFor(4, "D").map((x) => x.m % 12))).toEqual(new Set([1, 2, 4, 6, 7, 9, 11]));
  });

  it("sin armadura, poolFor es el pool del nivel", () => {
    expect(poolFor(2, "none")).toEqual(READING_LEVELS[2].notes);
  });
});

describe("spell: cómo se escribe cada nota", () => {
  it("con la armadura de Sol, Fa♯ (66) va sin alteración escrita", () => {
    expect(spell({ m: 66, clef: "G" }, "G")).toEqual({ step: "F", octave: 4, alter: 1, show: false });
  });

  it("sin armadura, una tecla negra lleva su alteración: sostenido o bemol", () => {
    expect(spell({ m: 66, clef: "G" }, "none")).toEqual({ step: "F", octave: 4, alter: 1, show: true });
    expect(spell({ m: 66, clef: "G", flat: true }, "none")).toEqual({ step: "G", octave: 4, alter: -1, show: true });
  });

  it("teclas blancas sin alteración; Si♭ en Fa mayor sin escribir", () => {
    expect(spell({ m: 60, clef: "F" }, "none")).toEqual({ step: "C", octave: 4, alter: 0, show: false });
    expect(spell({ m: 70, clef: "G" }, "F")).toEqual({ step: "B", octave: 4, alter: -1, show: false });
  });
});
