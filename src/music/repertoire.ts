import type { SongDef, Track } from "./types";
import { chain, every } from "./pedal";

/**
 * Piezas añadidas en 008 (ampliar el repertorio por niveles). Todas de dominio público: música
 * popular tradicional o compositores fallecidos hace más de 80 años; las manos izquierdas,
 * cánones y transposiciones son arreglos del proyecto. `songs.ts` las ordena con el resto.
 */

/** Transporta una pista `semitones` (los silencios no cambian). */
const shift = (t: Track, semitones: number): Track =>
  t.map(([m, d, o]) => {
    const moved = Array.isArray(m) ? m.map((x) => x + semitones) : m === 0 ? 0 : m + semitones;
    return o ? [moved, d, o] : [moved, d];
  });

/** Un compás de 4/4 con una sola nota (o acorde) de redonda en cada elemento. */
const wholes = (...ms: number[]): Track => ms.map((m) => [m, 4]);

// --- Nivel 4: melodías de los cánones ---

/** Martinillo (Frère Jacques), ocho compases de 4/4. */
const MARTINILLO: Track = [
  [60, 1], [62, 1], [64, 1], [60, 1], [60, 1], [62, 1], [64, 1], [60, 1],
  [64, 1], [65, 1], [67, 2], [64, 1], [65, 1], [67, 2],
  [67, 0.5], [69, 0.5], [67, 0.5], [65, 0.5], [64, 1], [60, 1], [67, 0.5], [69, 0.5], [67, 0.5], [65, 0.5], [64, 1], [60, 1],
  [60, 1], [55, 1], [60, 2], [60, 1], [55, 1], [60, 2],
];

/** Rema, rema, rema tu barca: ocho compases de 6/8 (en negras: corchea 0,5). */
const REMA: Track = [
  [60, 1.5], [60, 1.5],
  [60, 1], [62, 0.5], [64, 1.5],
  [64, 1], [62, 0.5], [64, 1], [65, 0.5],
  [67, 3],
  [72, 0.5], [72, 0.5], [72, 0.5], [67, 0.5], [67, 0.5], [67, 0.5],
  [64, 0.5], [64, 0.5], [64, 0.5], [60, 0.5], [60, 0.5], [60, 0.5],
  [67, 1], [65, 0.5], [64, 1], [62, 0.5],
  [60, 3],
];

// --- Nivel 3: frases que se repiten ---

const NOCHE_A: Track = [[67, 1.5], [69, 0.5], [67, 1], [64, 3]];
const NOCHE_B: Track = [[69, 2], [69, 1], [72, 1.5], [71, 0.5], [69, 1]];
const LARGO_A: Track = [[64, 1.5], [67, 0.5], [67, 2], [64, 1.5], [62, 0.5], [60, 2]];
const DESP_BE: Track = [[62, 1.5], [60, 0.5], [62, 1], [64, 0.5], [62, 0.5]];
const DESP_END: Track = [[60, 1.5], [57, 0.5], [57, 1], [55, 1]];

// --- Nivel 4: Noche de paz con acordes partidos ---

/** Un compás de 3/4 con el acorde partido en negras, de grave a agudo. */
const broken = (...ms: number[]): Track => ms.map((m) => [m, 1]);
const DO = broken(48, 52, 55);
const FA = broken(53, 57, 60);
const SOL7_A = broken(47, 53, 55);
const SOL7_B = broken(50, 53, 55);


// --- Piezas largas (013): se aprenden por partes ---

/** Cada altura como figura de `d` pulsos. */
const run = (d: number, ...ms: number[]): Track => ms.map((m) => [m, d]);
const repeatTrack = (t: Track, times: number): Track => Array.from({ length: times }, () => t).flat();

/** Himno a la alegría: el tema completo de 16 compases (A A B A). */
const ODA_A: Track = [[64, 1], [64, 1], [65, 1], [67, 1], [67, 1], [65, 1], [64, 1], [62, 1], [60, 1], [60, 1], [62, 1], [64, 1]];
const ODA_THEME: Track = [
  ...ODA_A, [64, 1.5], [62, 0.5], [62, 2],
  ...ODA_A, [62, 1.5], [60, 0.5], [60, 2],
  [62, 1], [62, 1], [64, 1], [60, 1], [62, 1], [64, 0.5], [65, 0.5], [64, 1], [60, 1],
  [62, 1], [64, 0.5], [65, 0.5], [64, 1], [62, 1], [60, 1], [62, 1], [55, 2],
  ...ODA_A, [62, 1.5], [60, 0.5], [60, 2],
];
/** Armonía del tema, compás a compás: Do, Sol, o Sol–Do en el mismo compás. */
const ODA_HARMONY = ["C", "G", "C", "G", "C", "G", "C", "GC", "G", "GC", "G", "G", "C", "G", "C", "GC"] as const;
type OdaChord = (typeof ODA_HARMONY)[number];
/**
 * Tres maneras de acompañar, de más quieta a más movida: redondas, redondas con dos notas y
 * blancas. La izquierda sigue sencilla (nivel 3: menos del 40 % de notas a la vez, 006 R5).
 */
const ODA_LEFT: Record<OdaChord, Track>[] = [
  { C: [[48, 4]], G: [[43, 4]], GC: [[43, 2], [48, 2]] },
  { C: [[[48, 55], 4]], G: [[[43, 50], 4]], GC: [[[43, 50], 2], [[48, 55], 2]] },
  { C: run(2, 48, 55), G: run(2, 43, 50), GC: run(2, 43, 48) },
];

/** Canción de la despedida: una estrofa de 16 compases (sin la anacrusa) y su bajo. */
const DESP_BODY: Track = [
  [60, 1.5], [60, 0.5], [60, 1], [64, 1], [62, 1.5], [60, 0.5], [62, 1], [64, 1], [60, 1.5], [60, 0.5], [64, 1], [67, 1], [69, 3], [69, 1],
  [67, 1.5], [64, 0.5], [64, 1], [60, 1], ...DESP_BE, ...DESP_END, [60, 3], [69, 1],
  [67, 1.5], [64, 0.5], [64, 1], [60, 1], [62, 1.5], [60, 0.5], [62, 1], [69, 1], [67, 1.5], [64, 0.5], [64, 1], [67, 1], [69, 3], [72, 1],
  [67, 1.5], [64, 0.5], [64, 1], [60, 1], ...DESP_BE, ...DESP_END, [60, 3],
];
const DESP_HARMONY = ["C", "G", "C", "F", "C", "G", "FG", "C", "C", "GF", "C", "F", "C", "G", "FG", "End"] as const;
type DespChord = (typeof DESP_HARMONY)[number];
/** Primera estrofa con una nota en la izquierda; la segunda, con dos (fundamental y quinta). */
const DESP_LEFT: Record<DespChord, Track>[] = [
  { C: [[48, 4]], G: [[43, 4]], F: [[41, 4]], FG: run(2, 41, 43), GF: run(2, 43, 41), End: [[48, 3], [0, 1]] },
  {
    C: [[[48, 55], 4]],
    G: [[[43, 50], 4]],
    F: [[[41, 48], 4]],
    FG: [[[41, 48], 2], [[43, 50], 2]],
    GF: [[[43, 50], 2], [[41, 48], 2]],
    End: [[[48, 55], 3], [0, 1]],
  },
];
/** Un tramo de pedal por bajo de la izquierda; el último de cada estrofa llega hasta la siguiente. */
const DESP_PEDAL: [number, number][] = [0, 1].flatMap((v) =>
  DESP_HARMONY.flatMap((c, i): [number, number][] => {
    const at = 4 + v * 64 + i * 4;
    return c.length === 2 ? [[at, at + 2], [at + 2, at + 4]] : [[at, at + 4]];
  }),
);

/** Estrellita: tema de 12 compases y su armonía (Do, Fa–Do, Sol–Do, Do–Sol). */
const ESTR_THEME: Track = [
  ...run(1, 60, 60, 67, 67), ...run(1, 69, 69), [67, 2], ...run(1, 65, 65, 64, 64), ...run(1, 62, 62), [60, 2],
  ...run(1, 67, 67, 65, 65), ...run(1, 64, 64), [62, 2], ...run(1, 67, 67, 65, 65), ...run(1, 64, 64), [62, 2],
  ...run(1, 60, 60, 67, 67), ...run(1, 69, 69), [67, 2], ...run(1, 65, 65, 64, 64), ...run(1, 62, 62), [60, 2],
];
const ESTR_HARMONY = ["C", "FC", "FC", "GC", "CG", "CG", "CG", "CG", "C", "FC", "FC", "GC"] as const;
type EstrChord = (typeof ESTR_HARMONY)[number];
const half = (a: Track, b: Track): Track => [...a, ...b];
const ESTR_LEFT: Record<EstrChord, Track>[] = [
  // tema: notas largas
  { C: [[48, 4]], FC: run(2, 53, 48), GC: run(2, 55, 48), CG: run(2, 48, 55) },
  // primera variación: acordes partidos en negras
  { C: run(1, 48, 52, 55, 52), FC: half(run(1, 53, 57), run(1, 48, 52)), GC: half(run(1, 55, 59), run(1, 48, 52)), CG: half(run(1, 48, 52), run(1, 55, 59)) },
  // segunda variación: dos notas a la vez
  {
    C: [[[48, 55], 4]],
    FC: [[[53, 60], 2], [[48, 55], 2]],
    GC: [[[55, 62], 2], [[48, 55], 2]],
    CG: [[[48, 55], 2], [[55, 62], 2]],
  },
];

/** Canon de Pachelbel: el bajo de 8 notas (4 compases) y cuatro líneas de la melodía. */
const CANON_BASS = [50, 45, 47, 42, 43, 38, 43, 45];
const CANON_LINES: Track[] = [
  run(2, 78, 76, 74, 73, 71, 69, 71, 73),
  run(2, 74, 73, 71, 69, 67, 66, 67, 64),
  run(1, 74, 78, 81, 79, 78, 74, 78, 76, 74, 71, 74, 81, 79, 83, 81, 79),
  run(0.5, 74, 73, 74, 62, 61, 69, 64, 66, 62, 74, 73, 71, 73, 78, 81, 83, 79, 78, 76, 79, 78, 76, 74, 73, 71, 69, 67, 66, 64, 67, 66, 64),
];

/** Greensleeves: estrofa y estribillo (8 compases cada uno, en 6/8 con la negra como pulso). */
const GREEN_A1: Track = [[72, 1], [74, 0.5], [76, 0.75], [77, 0.25], [76, 0.5], [74, 1], [71, 0.5], [67, 0.75], [69, 0.25], [71, 0.5]];
const GREEN_END: Track = [[72, 0.75], [71, 0.25], [69, 0.5], [68, 0.75], [66, 0.25], [68, 0.5]];
const GREEN_VERSE: Track = [
  ...GREEN_A1, [72, 1], [69, 0.5], [69, 0.75], [68, 0.25], [69, 0.5], [71, 1], [68, 0.5], [64, 1], [69, 0.5],
  ...GREEN_A1, ...GREEN_END, [69, 3],
];
const GREEN_B1: Track = [[79, 1.5], [79, 0.75], [78, 0.25], [76, 0.5], [74, 1], [71, 0.5], [67, 0.75], [69, 0.25], [71, 0.5]];
const GREEN_CHORUS: Track = [...GREEN_B1, [72, 1], [69, 0.5], [69, 0.75], [68, 0.25], [69, 0.5], [71, 1], [68, 0.5], [64, 1.5], ...GREEN_B1, ...GREEN_END];
/** Bajo por compás: La m, Sol, Mi, Do o La m–Mi. */
const GREEN_VERSE_H = ["Am", "G", "Am", "E", "Am", "G", "AmE", "Am"] as const;
const GREEN_CHORUS_H = ["C", "G", "Am", "E", "C", "G", "AmE", "Am"] as const;
type GreenChord = (typeof GREEN_VERSE_H)[number] | (typeof GREEN_CHORUS_H)[number];
/** Pedal: un tramo por compás (desde el compás 2) y dos en los compases de La m–Mi. */
const GREEN_PEDAL = [...GREEN_VERSE_H, ...GREEN_CHORUS_H, ...GREEN_VERSE_H, ...GREEN_CHORUS_H].flatMap((c, i): [number, number][] => {
  const at = 3 + i * 3;
  return c === "AmE" ? [[at, at + 1.5], [at + 1.5, at + 3]] : [[at, at + 3]];
});
const GREEN_LEFT: Record<GreenChord, Track>[] = [
  { Am: [[45, 3]], G: [[43, 3]], E: [[40, 3]], C: [[48, 3]], AmE: run(1.5, 45, 40) },
  { Am: run(1.5, 45, 52), G: run(1.5, 43, 50), E: run(1.5, 40, 47), C: run(1.5, 48, 55), AmE: run(1.5, 45, 40) },
];

// --- Nivel 4: Para Elisa ---

const E_TURN: Track = [[76, 0.5], [75, 0.5], [76, 0.5], [71, 0.5], [74, 0.5], [72, 0.5]];
/** Arpegios de la izquierda (La menor y Mi mayor), sin el silencio que los sigue. */
const L_A: Track = [[45, 0.5], [52, 0.5], [57, 0.5]];
const L_E: Track = [[40, 0.5], [52, 0.5], [56, 0.5]];

export const MORE: SongDef[] = [
  // ---------------- Nivel 1: una mano, cinco dedos (Do–Sol), sin moverse ----------------
  {
    id: "corderito", title: "María tenía un corderito", level: "Nivel 1 · Popular estadounidense", tempo: 90,
    origin: "Popular estadounidense, s. XIX («Mary Had a Little Lamb»)",
    n: [[64, 1], [62, 1], [60, 1], [62, 1], [64, 1], [64, 1], [64, 2], [62, 1], [62, 1], [62, 2], [64, 1], [67, 1], [67, 2],
      [64, 1], [62, 1], [60, 1], [62, 1], [64, 1], [64, 1], [64, 1], [64, 1], [62, 1], [62, 1], [64, 1], [62, 1], [60, 4]],
  },
  {
    id: "hanschen", title: "Hänschen klein", level: "Nivel 1 · Popular alemana", tempo: 100,
    origin: "Popular alemana, s. XIX",
    n: [[67, 1], [64, 1], [64, 2], [65, 1], [62, 1], [62, 2], [60, 1], [62, 1], [64, 1], [65, 1], [67, 1], [67, 1], [67, 2],
      [67, 1], [64, 1], [64, 2], [65, 1], [62, 1], [62, 2], [60, 1], [64, 1], [67, 1], [67, 1], [60, 4],
      [62, 1], [62, 1], [62, 1], [62, 1], [62, 1], [64, 1], [65, 2], [64, 1], [64, 1], [64, 1], [64, 1], [64, 1], [65, 1], [67, 2],
      [67, 1], [64, 1], [64, 2], [65, 1], [62, 1], [62, 2], [60, 1], [64, 1], [67, 1], [67, 1], [60, 4]],
  },
  {
    id: "santos", title: "Cuando los santos", level: "Nivel 1 · Espiritual · Silencios", tempo: 100,
    origin: "Espiritual afroamericano tradicional («When the Saints Go Marching In»)",
    n: [[0, 1], [60, 1], [64, 1], [65, 1], [67, 4], [0, 1], [60, 1], [64, 1], [65, 1], [67, 4],
      [0, 1], [60, 1], [64, 1], [65, 1], [67, 2], [64, 2], [60, 2], [64, 2], [62, 4],
      [0, 1], [64, 1], [64, 1], [62, 1], [60, 3], [60, 1], [64, 2], [67, 2], [67, 1], [65, 3],
      [0, 2], [64, 1], [65, 1], [67, 2], [64, 2], [60, 2], [62, 2], [60, 4]],
  },
  {
    id: "jingle", title: "Jingle Bells (estribillo)", level: "Nivel 1 · Pierpont · Puntillo", tempo: 110,
    origin: "James Lord Pierpont (1822–1893), 1857; estribillo con ritmo simplificado",
    n: [[64, 1], [64, 1], [64, 2], [64, 1], [64, 1], [64, 2], [64, 1], [67, 1], [60, 1.5], [62, 0.5], [64, 4],
      [65, 1], [65, 1], [65, 1], [65, 1], [65, 1], [64, 1], [64, 1], [64, 1], [64, 1], [62, 1], [62, 1], [64, 1], [62, 2], [67, 2],
      [64, 1], [64, 1], [64, 2], [64, 1], [64, 1], [64, 2], [64, 1], [67, 1], [60, 1.5], [62, 0.5], [64, 4],
      [65, 1], [65, 1], [65, 1], [65, 1], [65, 1], [64, 1], [64, 1], [64, 1], [67, 1], [67, 1], [65, 1], [62, 1], [60, 4]],
  },

  // ---------------- Nivel 2: saltos, cambios de posición y corcheas ----------------
  {
    id: "bollos", title: "Bollos calientes", level: "Nivel 2 · Popular inglesa · Corcheas", tempo: 80,
    origin: "Popular inglesa, s. XVIII («Hot Cross Buns»)",
    n: [[64, 1], [62, 1], [60, 2], [64, 1], [62, 1], [60, 2],
      [60, 0.5], [60, 0.5], [60, 0.5], [60, 0.5], [62, 0.5], [62, 0.5], [62, 0.5], [62, 0.5], [64, 1], [62, 1], [60, 2]],
  },
  {
    id: "macdonald", title: "Old MacDonald", level: "Nivel 2 · Popular · Bajo el Do central", tempo: 100,
    origin: "Popular angloamericana, s. XVIII–XIX",
    n: [[60, 1], [60, 1], [60, 1], [55, 1], [57, 1], [57, 1], [55, 2], [64, 1], [64, 1], [62, 1], [62, 1], [60, 3], [55, 1],
      [60, 1], [60, 1], [60, 1], [55, 1], [57, 1], [57, 1], [55, 2], [64, 1], [64, 1], [62, 1], [62, 1], [60, 4]],
  },
  {
    id: "puente", title: "El puente de Londres", level: "Nivel 2 · Popular inglesa · Puntillo", tempo: 100,
    origin: "Popular inglesa, s. XVII («London Bridge Is Falling Down»)",
    n: [[67, 1.5], [69, 0.5], [67, 1], [65, 1], [64, 1], [65, 1], [67, 2], [62, 1], [64, 1], [65, 2], [64, 1], [65, 1], [67, 2],
      [67, 1.5], [69, 0.5], [67, 1], [65, 1], [64, 1], [65, 1], [67, 2], [62, 2], [67, 2], [64, 1], [60, 3]],
  },
  {
    // la anacrusa se completa con silencio
    id: "susana", title: "Oh! Susana", level: "Nivel 2 · Foster · Corcheas", tempo: 100,
    origin: "Stephen Foster (1826–1864), 1848",
    n: [[0, 3], [60, 0.5], [62, 0.5],
      [64, 1], [67, 1], [67, 1.5], [69, 0.5], [67, 1], [64, 1], [60, 1.5], [62, 0.5], [64, 1], [64, 1], [62, 1], [60, 1], [62, 3], [60, 0.5], [62, 0.5],
      [64, 1], [67, 1], [67, 1.5], [69, 0.5], [67, 1], [64, 1], [60, 1.5], [62, 0.5], [64, 1], [64, 1], [62, 1], [62, 1], [60, 4]],
  },

  // ---------------- Nivel 3: dos manos con izquierda sencilla, 3/4 ----------------
  {
    // transportado de Re bemol a Do; la izquierda marca la armonía con redondas
    id: "largo", title: "Largo del Nuevo Mundo", level: "Nivel 3 · Dvořák · Dos manos · Pedal", tempo: 56,
    origin: "Antonín Dvořák (1841–1904), Sinfonía n.º 9, 2.º mov., 1893; fragmento y arreglo del proyecto",
    r: [...LARGO_A, [62, 1], [64, 1], [67, 1], [64, 1], [62, 4],
      ...LARGO_A, [62, 1], [64, 1], [62, 1], [60, 1], [60, 4]],
    l: wholes(48, 48, 43, 43, 48, 48, 43, 48),
    // un tramo por compás
    pedal: every(4, 0, 32),
  },
  {
    // Auld Lang Syne; la anacrusa se completa con silencio
    id: "despedida", title: "Canción de la despedida", level: "Nivel 3 · Popular escocesa · Dos manos · Pedal", tempo: 80,
    origin: "Popular escocesa («Auld Lang Syne», letra de R. Burns, 1788); arreglo del proyecto",
    r: [[0, 3], [55, 1],
      [60, 1.5], [60, 0.5], [60, 1], [64, 1], [62, 1.5], [60, 0.5], [62, 1], [64, 1], [60, 1.5], [60, 0.5], [64, 1], [67, 1], [69, 3], [69, 1],
      [67, 1.5], [64, 0.5], [64, 1], [60, 1], ...DESP_BE, ...DESP_END, [60, 3], [69, 1],
      [67, 1.5], [64, 0.5], [64, 1], [60, 1], [62, 1.5], [60, 0.5], [62, 1], [69, 1], [67, 1.5], [64, 0.5], [64, 1], [67, 1], [69, 3], [72, 1],
      [67, 1.5], [64, 0.5], [64, 1], [60, 1], ...DESP_BE, ...DESP_END, [60, 3], [0, 1]],
    l: [[0, 4],
      [48, 4], [43, 4], [48, 4], [41, 4], [48, 4], [43, 4], [41, 2], [43, 2], [48, 4],
      [48, 4], [43, 2], [41, 2], [48, 4], [41, 4], [48, 4], [43, 4], [41, 2], [43, 2], [48, 3], [0, 1]],
    // un tramo por bajo de la izquierda; el último se mantiene hasta el final
    pedal: chain(4, 8, 12, 16, 20, 24, 28, 30, 32, 36, 40, 42, 44, 48, 52, 56, 60, 62, 64, 68),
  },
  {
    // la izquierda mantiene la nota del acorde; el final se liga a través de la barra
    id: "nochedepaz", title: "Noche de paz", level: "Nivel 3 · Gruber · 3/4 · Dos manos · Pedal", tempo: 66, bar: 3, px: 60,
    origin: "Franz Xaver Gruber (1787–1863), «Stille Nacht», 1818; arreglo del proyecto",
    r: [...NOCHE_A, ...NOCHE_A, [74, 2], [74, 1], [71, 3], [72, 2], [72, 1], [67, 3],
      ...NOCHE_B, ...NOCHE_A, ...NOCHE_B, ...NOCHE_A,
      [74, 2], [74, 1], [77, 1.5], [74, 0.5], [71, 1], [72, 3], [76, 3],
      [72, 1.5], [67, 0.5], [64, 1], [67, 1.5], [65, 0.5], [62, 1], [60, 3, { tie: true }], [60, 3]],
    l: [[48, 3], [48, 3], [48, 3], [48, 3], [43, 3], [43, 3], [48, 3], [48, 3],
      [41, 3], [41, 3], [48, 3], [48, 3], [41, 3], [41, 3], [48, 3], [48, 3],
      [43, 3], [43, 3], [48, 3], [48, 3], [48, 3], [43, 3], [48, 3, { tie: true }], [48, 3]],
    // un tramo por compás; los dos últimos compases (nota ligada) en un solo tramo
    pedal: [...every(3, 0, 66), ...chain(66, 72)],
  },

  // ---------------- Nivel 4: independencia de manos ----------------
  {
    // canon a la octava: la izquierda entra dos compases después; la derecha repite la última frase
    id: "martinillo-canon", title: "Martinillo en canon", level: "Nivel 4 · Popular francesa · Canon", tempo: 90,
    origin: "Popular francesa, s. XVIII («Frère Jacques»); canon arreglado por el proyecto",
    r: [...MARTINILLO, [60, 1], [55, 1], [60, 2], [60, 1], [55, 1], [60, 2]],
    l: [[0, 8], ...shift(MARTINILLO, -12)],
  },
  {
    // canon a la octava en 6/8 (tempo en negras con puntillo); la derecha cierra con un acorde
    id: "rema", title: "Rema, rema", level: "Nivel 4 · Popular · 6/8 · Canon", tempo: 56, time: "6/8",
    origin: "Popular angloamericana, s. XIX («Row, Row, Row Your Boat»); canon arreglado por el proyecto",
    r: [...REMA, [67, 3], [[60, 64, 67], 3]],
    l: [[0, 6], ...shift(REMA, -12)],
  },
  {
    // los arpegios de la izquierda se alternan con la derecha, como en el original (3/8 escrito en 3/4)
    id: "elisa2", title: "Para Elisa a dos manos", level: "Nivel 4 · Beethoven · Arpegios · Pedal", tempo: 66, bar: 3, px: 64,
    minor: true,
    origin: "Ludwig van Beethoven (1770–1827), WoO 59, 1810; fragmento",
    r: [[0, 2], [76, 0.5], [75, 0.5],
      ...E_TURN, [69, 1], [0, 0.5], [60, 0.5], [64, 0.5], [69, 0.5],
      [71, 1], [0, 0.5], [64, 0.5], [68, 0.5], [71, 0.5], [72, 1], [0, 0.5], [64, 0.5], [76, 0.5], [75, 0.5],
      ...E_TURN, [69, 1], [0, 0.5], [60, 0.5], [64, 0.5], [69, 0.5],
      [71, 1], [0, 0.5], [64, 0.5], [72, 0.5], [71, 0.5], [69, 3]],
    l: [[0, 6], ...L_A, [0, 1.5], ...L_E, [0, 1.5], ...L_A, [0, 4.5], ...L_A, [0, 1.5], ...L_E, [0, 1.5], [45, 0.5], [52, 0.5], [57, 2]],
    // un tramo por compás con arpegio de la izquierda; el giro Mi–Re♯ va sin pedal
    pedal: [...chain(6, 9, 12, 15), ...chain(18, 21, 24, 27)],
  },
  {
    id: "nochedepaz2", title: "Noche de paz a dos manos", level: "Nivel 4 · Gruber · 3/4 · Acordes partidos · Pedal", tempo: 80, bar: 3, px: 60,
    origin: "Franz Xaver Gruber (1787–1863), «Stille Nacht», 1818; arreglo",
    r: [...NOCHE_A, ...NOCHE_A, [74, 2], [74, 1], [71, 3], [72, 2], [72, 1], [67, 3],
      ...NOCHE_B, ...NOCHE_A, ...NOCHE_B, ...NOCHE_A,
      [74, 2], [74, 1], [77, 1.5], [74, 0.5], [71, 1], [72, 3], [76, 3],
      [72, 1], [67, 1], [64, 1], [67, 1.5], [65, 0.5], [62, 1], [60, 3, { tie: true }], [60, 3]],
    l: [...DO, ...DO, ...DO, ...DO, ...SOL7_A, ...SOL7_B, ...DO, ...DO,
      ...FA, ...FA, ...DO, ...DO, ...FA, ...FA, ...DO, ...DO,
      ...SOL7_A, ...SOL7_B, ...DO, ...DO, ...DO, ...broken(47, 50, 55), ...DO, [48, 3]],
    // un tramo por compás; los dos últimos compases (nota ligada) en un solo tramo
    pedal: [...every(3, 0, 66), ...chain(66, 72)],
  },

  // ---------------- Piezas largas (013): se aprenden por partes ----------------
  {
    id: "oda-completa", title: "Himno a la alegría completo", level: "Nivel 3 · Beethoven · Pieza larga · Pedal", tempo: 84,
    origin: "Ludwig van Beethoven (1770–1827), Sinfonía n.º 9, 1824; tema completo y arreglo del proyecto",
    // el tema tres veces; la izquierda pasa de notas largas a blancas y a negras
    r: repeatTrack(ODA_THEME, 3),
    l: ODA_LEFT.flatMap((style) => ODA_HARMONY.flatMap((c) => style[c])),
    // cambio en cada mitad de compás: la armonía nunca cambia más a menudo
    pedal: every(2, 0, 192),
    parts: [[1, 16], [17, 32], [33, 48]],
  },
  {
    // Auld Lang Syne, las dos estrofas; la anacrusa se completa con silencio
    id: "despedida-completa", title: "Canción de la despedida completa", level: "Nivel 3 · Popular escocesa · Pieza larga · Pedal", tempo: 80,
    origin: "Popular escocesa («Auld Lang Syne», letra de R. Burns, 1788); arreglo del proyecto",
    r: [[0, 3], [55, 1], ...DESP_BODY, [55, 1], ...DESP_BODY, [0, 1]],
    l: [[0, 4], ...DESP_LEFT.flatMap((style) => DESP_HARMONY.flatMap((c) => style[c]))],
    pedal: DESP_PEDAL,
    parts: [[1, 17], [18, 33]],
  },
  {
    id: "estrellita-variaciones", title: "Estrellita con variaciones", level: "Nivel 4 · Popular francesa · Variaciones · Pedal", tempo: 88,
    origin: "Popular francesa, s. XVIII («Ah! vous dirai-je, maman»); variaciones y arreglo del proyecto",
    // tema, primera variación (izquierda en negras) y segunda (melodía una octava arriba y dos notas en la izquierda)
    r: [...ESTR_THEME, ...ESTR_THEME, ...shift(ESTR_THEME, 12)],
    l: ESTR_LEFT.flatMap((style) => ESTR_HARMONY.flatMap((c) => style[c])),
    pedal: every(2, 0, 144),
    parts: [[1, 12], [13, 24], [25, 36]],
  },
  {
    id: "canon-completo", title: "Canon de Pachelbel completo", level: "Nivel 4 · Pachelbel · Pieza larga · Pedal", tempo: 66, key: 2,
    origin: "Johann Pachelbel (1653–1706), Canon en Re; arreglo del proyecto",
    // dos vueltas a las cuatro líneas; en la segunda, la izquierda toca fundamental y quinta en negras
    r: [...repeatTrack(CANON_LINES.flat(), 2), [74, 4]],
    l: [...repeatTrack(run(2, ...CANON_BASS), 4), ...repeatTrack(CANON_BASS.flatMap((m) => run(1, m, m + 7)), 4), [38, 4]],
    // cambio con cada nota del bajo
    pedal: [...every(2, 0, 128), ...chain(128, 132)],
    parts: [[1, 16], [17, 33]],
  },
  {
    // la anacrusa se completa con silencio; tempo en negras con puntillo
    id: "greensleeves-completa", title: "Greensleeves completa", level: "Nivel 4 · Popular inglesa · 6/8 · Pieza larga · Pedal", tempo: 50, time: "6/8",
    minor: true,
    origin: "Popular inglesa, s. XVI; arreglo del proyecto",
    // estrofa y estribillo dos veces; la segunda, con la izquierda en negras con puntillo
    r: [[0, 2.5], [69, 0.5], ...GREEN_VERSE, ...GREEN_CHORUS, [69, 2.5], [69, 0.5], ...GREEN_VERSE, ...GREEN_CHORUS, [69, 3]],
    l: [[0, 3], ...GREEN_LEFT.flatMap((style) => [...GREEN_VERSE_H, ...GREEN_CHORUS_H].flatMap((c) => style[c]))],
    // un tramo por compás desde que entra la izquierda; en La m–Mi, uno por bajo
    pedal: GREEN_PEDAL,
    parts: [[1, 17], [18, 33]],
  },
];
