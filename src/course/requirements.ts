import type { SongDef } from "../music/types";
import { buildScore } from "../music/score";
import { engrave } from "../music/engrave";
import type { Level, LevelN } from "./types";

/**
 * Requisitos del Curso (017): lo que una canción pide para poder tocarla y lo que una lección
 * enseña. Se calcula del grabado de la partitura, el mismo con el que se dibuja.
 */
export type Concept =
  | "dur:w" | "dur:h" | "dur:q" | "dur:8" | "dur:16"
  | "dot:h" | "dot:q" | "dot:8"
  | "rest" | "accidental" | "tie" | "anacrusis" | "chord" | "two-hands" | "tuplet" | "minor"
  | "key:0" | "key:1" | "key:-1" | "key:2"
  | "time:4/4" | "time:3/4" | "time:6/8"
  | "range:treble-low" | "range:treble-mid" | "range:treble-upper" | "range:treble-high"
  | "range:bass-low" | "range:bass-mid" | "range:bass-high";

/** Bandas de registro por clave (research R2). Fuera de todas, la nota no se puede enseñar. */
export const RANGE_BANDS: { id: Concept; clef: "treble" | "bass"; low: number; high: number }[] = [
  { id: "range:treble-low", clef: "treble", low: 55, high: 59 },
  { id: "range:treble-mid", clef: "treble", low: 60, high: 67 },
  { id: "range:treble-upper", clef: "treble", low: 68, high: 71 },
  { id: "range:treble-high", clef: "treble", low: 72, high: 83 },
  { id: "range:bass-low", clef: "bass", low: 36, high: 40 },
  { id: "range:bass-mid", clef: "bass", low: 41, high: 55 },
  { id: "range:bass-high", clef: "bass", low: 56, high: 62 },
];

/** Concepto imposible: una nota fuera de todas las bandas de su clave. */
const OUT_OF_RANGE = "range:out" as Concept;

/** Conceptos que pide una canción. */
export function requirementsOf(song: SongDef): Set<Concept> {
  const score = buildScore(song);
  const req = new Set<Concept>();
  const byId = new Map(score.notes.map((n) => [n.id, n]));

  for (const staff of engrave(score).hands) {
    for (const measure of staff.measures) {
      if (measure.tuplets.length) req.add("tuplet");
      for (const f of measure.figures) {
        if (f.kind === "rest") {
          if (!f.full) req.add("rest");
          continue;
        }
        req.add(`dur:${f.dur}` as Concept);
        if (f.dots) req.add(`dot:${f.dur}` as Concept);
        if (f.tieToNext?.some(Boolean)) req.add("tie");
        for (const k of f.keys) {
          if (k.acc) req.add("accidental");
          const m = byId.get(k.noteId)?.m;
          if (m === undefined) continue;
          const band = RANGE_BANDS.find((b) => b.clef === staff.clef && m >= b.low && m <= b.high);
          req.add(band ? band.id : OUT_OF_RANGE);
        }
      }
    }
  }

  for (const k of score.keys) req.add(`key:${k.key}` as Concept);
  if (song.minor) req.add("minor");
  req.add(song.time === "6/8" ? "time:6/8" : score.bar === 3 ? "time:3/4" : "time:4/4");
  // dos manos solo si las dos tocan (los ejercicios de mano izquierda llevan la derecha en silencio)
  if (score.notes.some((n) => n.h === "R") && score.notes.some((n) => n.h === "L")) req.add("two-hands");
  const units = new Map<string, number>();
  for (const n of score.notes) units.set(`${n.h}:${n.unit}`, (units.get(`${n.h}:${n.unit}`) ?? 0) + 1);
  if ([...units.values()].some((c) => c > 1)) req.add("chord");
  const first = Math.min(...score.notes.map((n) => n.s));
  if (first > 0 && first < score.bar) req.add("anacrusis");
  return req;
}

/** Lo que enseñan las lecciones de los niveles 1…n. */
export function taughtUpTo(levels: Level[], n: number): Set<Concept> {
  const taught = new Set<Concept>();
  for (const lv of levels) {
    if (lv.n > n) continue;
    for (const it of lv.lessons) if (it.type === "lesson") it.lesson.teaches.forEach((c) => taught.add(c));
  }
  return taught;
}

/** Conceptos que pide la canción y no se han enseñado; vacío si cumple. */
export function missing(song: SongDef, taught: Set<Concept>): Concept[] {
  return [...requirementsOf(song)].filter((c) => !taught.has(c)).sort();
}

export type { LevelN };
