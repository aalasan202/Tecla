import { describe, expect, it } from "vitest";
import type { SongDef, Track } from "../music/types";
import { LEVELS } from "./content";
import { missing, requirementsOf, taughtUpTo, type Concept } from "./requirements";

const song = (parts: Partial<SongDef>): SongDef => ({ id: "x", title: "X", level: "Nivel 1", tempo: 80, ...parts });
const req = (parts: Partial<SongDef>) => requirementsOf(song(parts));
const has = (parts: Partial<SongDef>, ...cs: Concept[]) => {
  const r = req(parts);
  for (const c of cs) expect(r, c).toContain(c);
  return r;
};

describe("requirementsOf", () => {
  it("negras y blancas en Do4–Sol4, 4/4, sin alteraciones", () => {
    const r = has({ n: [[60, 1], [60, 1], [60, 2], [64, 4]] }, "dur:q", "dur:h", "dur:w", "time:4/4", "key:0", "range:treble-mid");
    expect(r).not.toContain("tie");
    expect(r).not.toContain("accidental");
    expect(r).not.toContain("two-hands");
  });

  it("puntillos y figuras breves", () => {
    has({ n: [[60, 1.5], [60, 0.5], [60, 2]] }, "dot:q", "dur:8");
    has({ n: [[60, 3], [60, 1]] }, "dot:h");
    has({ n: [[60, 0.75], [60, 0.25], [60, 1], [60, 2]] }, "dot:8", "dur:16");
  });

  it("ligadura de prolongación cuando una nota cruza la barra", () => {
    has({ n: [[60, 2], [60, 4], [60, 2]] }, "tie");
  });

  it("alteraciones sueltas y armadura", () => {
    has({ n: [[61, 1], [60, 1], [60, 2]] }, "accidental");
    const r = has({ key: 2, n: [[66, 1], [61, 1], [62, 2]] }, "key:2");
    expect(r).not.toContain("accidental");
  });

  it("anacrusa en 3/4", () => {
    has({ bar: 3, n: [[0, 2], [64, 1], [62, 3]] }, "anacrusis", "time:3/4", "rest");
  });

  it("bandas de registro por clave", () => {
    has({ n: [[74, 1], [83, 1], [60, 2]] }, "range:treble-high");
    has({ r: [[60, 4]], l: [[38, 2], [60, 2]] }, "range:bass-low", "range:bass-high", "two-hands");
  });

  it("6/8, acordes y menor", () => {
    has({ time: "6/8", n: [[60, 1.5], [60, 1.5]] }, "time:6/8");
    has({ r: [[0, 4]], l: [[[48, 52, 55], 4]] as Track }, "chord");
    has({ minor: true, n: [[57, 4]] }, "minor");
  });

  it("la mano izquierda sola (derecha en silencio) no pide dos manos", () => {
    expect(req({ r: [[0, 4]], l: [[48, 4]] })).not.toContain("two-hands");
  });
});

describe("comprobación del Curso", () => {
  for (const lv of LEVELS) {
    const taught = taughtUpTo(LEVELS, lv.n);
    it(`nivel ${lv.n}: ninguna canción pide algo no enseñado`, async () => {
      const { SONGS } = await import("../music/songs");
      const problems = lv.songs.flatMap((it) => {
        const s = SONGS.find((x) => x.id === it.songId);
        const lack = s ? missing(s, taught) : [];
        return lack.length ? [`${s!.title} (nivel ${lv.n}) pide: ${lack.join(", ")}`] : [];
      });
      expect(problems).toEqual([]);
    });

    if (lv.test?.length) {
      const before = taughtUpTo(LEVELS, lv.n - 1);
      it(`prueba del nivel ${lv.n}: solo pide lo enseñado antes`, () => {
        const problems = lv.test!.flatMap((ex) => {
          const lack = missing(ex, before);
          return lack.length ? [`${ex.title} (prueba del nivel ${lv.n}) pide: ${lack.join(", ")}`] : [];
        });
        expect(problems).toEqual([]);
      });
    }
  }

  it("toda canción recomendada tiene «Prepara» con 2–4 compases dentro de la pieza (FR-011)", async () => {
    const { SONGS } = await import("../music/songs");
    const { buildScore } = await import("../music/score");
    for (const lv of LEVELS)
      for (const it of lv.songs.filter((s) => s.recommended)) {
        const bars = Math.round(buildScore(SONGS.find((s) => s.id === it.songId)!).total / buildScore(SONGS.find((s) => s.id === it.songId)!).bar);
        expect(it.prepare, it.id).toBeDefined();
        const { from, to } = it.prepare!;
        expect(from >= 1 && from <= to && to <= bars, `${it.id}: ${from}–${to} de ${bars}`).toBe(true);
        expect(to - from + 1, it.id).toBeGreaterThanOrEqual(2);
        expect(to - from + 1, it.id).toBeLessThanOrEqual(4);
      }
  });

  it("una canción con corchea con puntillo no cabe en el nivel 1", () => {
    expect(missing(song({ n: [[60, 0.75], [60, 0.25], [60, 1], [60, 2]] }), taughtUpTo(LEVELS, 1))).toEqual(["dot:8", "dur:16"]);
  });
});
