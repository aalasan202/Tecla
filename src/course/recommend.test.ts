import { describe, expect, it } from "vitest";
import { courseState, findItem } from "./state";
import type { CourseItem, CourseProgress, Level, LevelN } from "./types";
import type { SongDef } from "../music/types";

const ex: SongDef = { id: "x", title: "x", level: "Curso", tempo: 80, n: [[60, 4]] };
const L = (id: string): Extract<CourseItem, { type: "lesson" }> => ({ type: "lesson", id, lesson: { id, block: "reading", title: id, pages: [], exercise: ex, teaches: [] } });
const S = (id: string): Extract<CourseItem, { type: "song" }> => ({ type: "song", id, songId: id, recommended: false });
const I = (id: string): Extract<CourseItem, { type: "independence" }> => ({ type: "independence", id, song: ex, needsMidi: true });
const SC = (id: string): Extract<CourseItem, { type: "scale" }> => ({ type: "scale", id, scale: { tonic: "C", mode: "major", hand: "R", tempos: [60, 80, 100] } });
const lv = (n: LevelN, over: Partial<Level> = {}): Level => ({ n, title: `N${n}`, lessons: [], technique: [], songs: [], test: n > 1 ? [ex] : null, ...over });

const LV: Level[] = [
  lv(1, { lessons: [L("a"), L("b"), L("c")], technique: [I("i1"), SC("escala-c-R")], songs: [S("s1"), S("s2")] }),
  lv(2, { lessons: [L("d")] }),
];
const cp = (over: Partial<CourseProgress> = {}): CourseProgress => ({ best: {}, seen: {}, skipped: {}, last: null, ...over });
const rec = (p: CourseProgress, midi = false, songs: Record<string, number> = {}) => courseState(LV, p, songs, midi).recommended;

describe("Siguiente recomendado (FR-008–010)", () => {
  it("alumno nuevo: la primera lección del nivel 1", () => {
    expect(rec(cp())).toEqual({ itemId: "a", level: 1, path: "lessons", reason: "Sigue con las lecciones del nivel 1." });
  });

  it("tras dos lecciones seguidas, otro camino", () => {
    const r = rec(cp({ best: { a: 2, b: 2 }, recent: ["a", "b"] }));
    expect(r?.path).not.toBe("lessons");
    expect(r?.level).toBe(1);
  });

  it("sin MIDI nunca propone independencia; con MIDI sí puede", () => {
    const p = cp({ best: { a: 2, b: 2 }, recent: ["a", "b"] });
    expect(rec(p, false)?.itemId).toBe("escala-c-R");
    expect(rec(p, true)?.itemId).toBe("i1");
  });

  it("si el camino evitado es el único con pendientes, lo propone igual", () => {
    const p = cp({ best: { a: 2, "escala-c-R@2": 2 }, recent: ["a", "b"] });
    expect(rec(p, false, { s1: 2, s2: 2 })?.itemId).toBe("b");
  });

  it("nivel completo: se abre el siguiente y se recomienda su primera lección (FR-009, regla 4)", () => {
    const one: Level[] = [lv(1, { lessons: [L("a")] }), lv(2, { lessons: [L("d")] })];
    expect(courseState(one, cp({ best: { a: 2 } }), {}, false).recommended).toMatchObject({ itemId: "d", level: 2 });
  });

  it("todo hecho: nada que recomendar", () => {
    const done = cp({ best: { a: 2, b: 2, c: 2, d: 2, i1: 2, "escala-c-R@2": 2 } });
    expect(rec(done, true, { s1: 2, s2: 2 })).toBeNull();
  });

  it("seguir la recomendación 6 veces pasa por al menos 2 caminos (SC-004)", () => {
    let p = cp({ recent: [] });
    const songs: Record<string, number> = {};
    const paths = new Set<string>();
    for (let i = 0; i < 6; i++) {
      const r = rec(p, false, songs);
      if (!r) break;
      paths.add(r.path);
      const f = findItem(LV, r.itemId)!;
      const best = { ...p.best };
      if (f.item.type === "song") songs[f.item.songId] = 2;
      else if (f.item.type === "scale") best[`${f.item.id}@2`] = 2;
      else best[r.itemId] = 2;
      p = { ...p, best, recent: [...(p.recent ?? []), r.itemId].slice(-6) };
    }
    expect(paths.size).toBeGreaterThanOrEqual(2);
  });
});

describe("la canción recomendada espera a su lección (017, research R6)", () => {
  const H: Extract<CourseItem, { type: "song" }> = { type: "song", id: "h", songId: "h", recommended: true, after: "b" };
  const LVH: Level[] = [lv(1, { lessons: [L("a"), L("b")], songs: [H] })];
  const recH = (p: CourseProgress) => courseState(LVH, p, {}, false).recommended;

  it("con su lección pendiente no se propone, aunque toque el camino de canciones", () => {
    expect(recH(cp({ best: { a: 2 }, recent: ["a", "x"] }))?.itemId).toBe("b");
    expect(recH(cp({ best: { a: 2 }, recent: ["a", "a"] }))?.itemId).not.toBe("h");
  });

  it("con su lección hecha, sí", () => {
    expect(recH(cp({ best: { a: 2, b: 2 } }))?.itemId).toBe("h");
  });
});

describe("Siguiente recomendado y lectura rápida (013)", () => {
  const R = (n: LevelN): Extract<CourseItem, { type: "reading" }> => ({ type: "reading", id: `lectura-${n}`, level: n });
  const RL: Level[] = [
    lv(1, { lessons: [L("a"), L("b")], technique: [R(1), SC("escala-c-R")], songs: [S("s1")] }),
    lv(2, { lessons: [L("d")], technique: [R(2)] }),
  ];
  const recR = (p: CourseProgress, reading?: { weak: Partial<Record<LevelN, number>>; roundToday: boolean }) =>
    courseState(RL, p, {}, false, false, { reading }).recommended;

  it("la lectura no se propone como algo pendiente (US1)", () => {
    expect(recR(cp({ best: { a: 2 }, recent: ["a", "b"] }))?.itemId).toBe("escala-c-R");
  });

  it("con 3 notas débiles y sin ronda hoy, propone el repaso del nivel más alto abierto (FR-008b)", () => {
    expect(recR(cp(), { weak: { 1: 3 }, roundToday: false })).toEqual({
      itemId: "lectura-1",
      level: 1,
      path: "technique",
      reason: "Repasa las notas que más te cuestan.",
      review: true,
    });
  });

  it("con ronda hoy o con menos de 3 débiles, no", () => {
    expect(recR(cp(), { weak: { 1: 3 }, roundToday: true })?.itemId).toBe("a");
    expect(recR(cp(), { weak: { 1: 2 }, roundToday: false })?.itemId).toBe("a");
  });

  it("las débiles de un nivel que no es el más alto abierto no cuentan", () => {
    expect(recR(cp({ best: { a: 2, b: 2 } }), { weak: { 1: 5 }, roundToday: false })?.itemId).toBe("d");
  });

  it("tras dos elementos de Técnica seguidos, el repaso se aplaza", () => {
    expect(recR(cp({ recent: ["escala-c-R", "lectura-1"] }), { weak: { 1: 3 }, roundToday: false })?.path).not.toBe("technique");
  });
});

describe("Siguiente recomendado y piezas largas (013, FR-020)", () => {
  const PL: Level[] = [lv(1, { lessons: [L("a")], songs: [S("larga")] }), lv(2)];
  const partOf = (songId: string) => (songId === "larga" ? { next: 2 as number | "full", total: 3 } : null);

  it("si propone una canción con plan, lleva a su parte pendiente y lo dice", () => {
    const r = courseState(PL, cp({ best: { a: 1 }, recent: ["a", "a"] }), {}, false, false, { partOf }).recommended;
    expect(r).toMatchObject({ itemId: "larga", path: "songs", part: 2, reason: "Parte 2 de 3 de la pieza." });
  });

  it("con todas las partes superadas, propone tocarla completa", () => {
    const r = courseState(PL, cp({ best: { a: 1 }, recent: ["a", "a"] }), {}, false, false, { partOf: () => ({ next: "full", total: 3 }) }).recommended;
    expect(r).toMatchObject({ itemId: "larga", reason: "Ya puedes tocarla completa." });
    expect(r?.part).toBeUndefined();
  });
});
