import type { SongDef, Track } from "../music/types";

/**
 * Ejercicios del Curso (010): piezas muy cortas que se tocan con el motor de siempre.
 * Todos en 4/4, de 8 compases como mucho y 30 s como mucho a su tempo.
 * Los de mano izquierda son a dos manos con la derecha en silencio.
 */

const origin = "Ejercicio del proyecto";
const DO = [48, 52, 55];
const FA = [41, 45, 48];
const SOL = [47, 50, 55]; // Si‑Re‑Sol: «Sol con el Si abajo», como en oda-acordes

/** Silencio de la mano derecha para `bars` compases de 4/4. */
const silentRight = (bars: number): Track => Array.from({ length: bars }, () => [0, 4] as [number, number]);

const one = (id: string, title: string, level: 1 | 2, tempo: number, n: Track, kind?: SongDef["kind"]): SongDef => ({
  id: `curso-${id}`,
  title,
  level: `Nivel ${level} · Curso`,
  origin,
  tempo,
  n,
  ...(kind ? { kind } : {}),
});

const left = (id: string, title: string, tempo: number, l: Track, kind?: SongDef["kind"]): SongDef => {
  const beats = l.reduce((a, [, d]) => a + d, 0);
  return { id: `curso-${id}`, title, level: "Nivel 2 · Curso", origin, tempo, r: silentRight(beats / 4), l, ...(kind ? { kind } : {}) };
};

const C4 = 60;

// ---------- Unidad 1 ----------

export const POSICION_DO = one("posicion-do", "La posición de Do", 1, 80, [
  [60, 1], [62, 1], [64, 1], [65, 1],
  [67, 1], [65, 1], [64, 1], [62, 1],
  [60, 4],
]);

export const PENTAGRAMA = one("pentagrama", "Do‑Re‑Mi‑Fa‑Sol en el pentagrama", 1, 80, [
  [60, 1], [64, 1], [62, 1], [65, 1],
  [67, 2], [64, 2],
  [62, 1], [65, 1], [64, 1], [60, 1],
  [62, 2], [60, 2],
]);

/** El ritmo de «Cinco dedos» (017, FR-010), con blancas en lugar de redondas. */
export const PULSO = one("pulso", "El pulso: el ritmo de Cinco dedos", 1, 80, [
  [C4, 1], [C4, 1], [C4, 1], [C4, 1],
  [C4, 2], [C4, 2],
  [C4, 1], [C4, 1], [C4, 1], [C4, 1],
  [C4, 2], [C4, 2],
], "rhythm");

export const REDONDAS = one("redondas", "Redondas y silencios", 1, 80, [
  [C4, 4],
  [C4, 2], [0, 2],
  [C4, 1], [0, 1], [C4, 2],
  [C4, 4],
], "rhythm");

export const PASOS_SALTOS = one("pasos-saltos", "Pasos y saltos", 1, 80, [
  [60, 1], [62, 1], [64, 2],
  [60, 1], [64, 1], [62, 2],
  [62, 1], [65, 1], [64, 1], [67, 1],
  [65, 1], [64, 1], [62, 1], [60, 1],
  [64, 2], [60, 2],
]);

// ---------- Unidad 2 ----------

/** El final de cada frase de la «Oda a la alegría» (compases 3–4 y 7–8; 017: nivel 1, FR-010). */
export const PUNTILLO = one("puntillo", "El puntillo de la Oda", 1, 72, [
  [60, 1], [60, 1], [62, 1], [64, 1],
  [64, 1.5], [62, 0.5], [62, 2],
  [60, 1], [60, 1], [62, 1], [64, 1],
  [62, 1.5], [60, 0.5], [60, 2],
]);

/** Las corcheas de «Martinillo» (compases 3–6, FR-010). */
export const CORCHEAS = one("corcheas", "Las corcheas de Martinillo", 2, 72, [
  [64, 1], [65, 1], [67, 2],
  [64, 1], [65, 1], [67, 2],
  [67, 0.5], [69, 0.5], [67, 0.5], [65, 0.5], [64, 1], [60, 1],
  [67, 0.5], [69, 0.5], [67, 0.5], [65, 0.5], [64, 1], [60, 1],
]);

/** Por debajo del Do central: el comienzo de «Old MacDonald» (compases 1–4, FR-010). */
export const FUERA_POSICION = one("fuera-posicion", "Notas fuera de la posición", 2, 80, [
  [60, 1], [60, 1], [60, 1], [55, 1],
  [57, 1], [57, 1], [55, 2],
  [64, 1], [64, 1], [62, 1], [62, 1],
  [60, 3], [55, 1],
]);

/** «Oh! Susana» (compases 2–5, FR-010): la mano sube hasta el La sin perder la posición. */
export const SALTOS = one("saltos", "Moverse por la melodía de Susana", 2, 80, [
  [64, 1], [67, 1], [67, 1.5], [69, 0.5],
  [67, 1], [64, 1], [60, 1.5], [62, 0.5],
  [64, 1], [64, 1], [62, 1], [60, 1],
  [62, 3], [60, 1],
]);

// ---------- Unidad 3 ----------

export const MI_DO = left("mi-do", "La mano izquierda en posición de Do", 72, [
  [48, 1], [50, 1], [52, 1], [53, 1],
  [55, 2], [53, 2],
  [52, 1], [50, 1], [48, 2],
  [55, 1], [52, 1], [48, 2],
]);

export const CLAVE_FA = left("clave-fa", "La clave de fa", 72, [
  [48, 1], [47, 1], [45, 1], [41, 1],
  [45, 2], [48, 2],
  [50, 1], [52, 1], [53, 1], [55, 1],
  [47, 2], [48, 2],
]);

export const ACORDE_DO = left("acorde-do", "El acorde de Do", 60, [
  [DO, 2], [DO, 2],
  [DO, 4],
  [DO, 1], [DO, 1], [DO, 2],
  [DO, 4],
], "chords");

export const ACORDES_FA_SOL = left("acordes-fa-sol", "Fa mayor y Sol mayor", 60, [
  [FA, 2], [FA, 2],
  [SOL, 2], [SOL, 2],
  [DO, 2], [FA, 2],
  [DO, 2], [SOL, 2],
  [DO, 4],
], "chords");

export const CAMBIOS = left("cambios", "Cambiar de acorde a tempo", 66, [
  [DO, 2], [FA, 2],
  [DO, 2], [SOL, 2],
  [DO, 2], [FA, 2],
  [SOL, 2], [DO, 2],
], "chords");

// ---------- Pruebas de nivel ----------

/** Unidad 2: lo trabajado en la Unidad 1 (nivel 1). */
export const TEST_U2: SongDef[] = [
  one("prueba-u2-reading", "Prueba · Lectura", 1, 80, [
    [64, 1], [62, 1], [60, 1], [62, 1],
    [64, 1], [64, 1], [64, 2],
    [62, 1], [65, 1], [67, 2],
    [64, 1], [62, 1], [60, 2],
  ]),
  one("prueba-u2-rhythm", "Prueba · Ritmo", 1, 80, [
    [C4, 1], [C4, 1], [C4, 2],
    [C4, 2], [0, 2],
    [C4, 1], [0, 1], [C4, 1], [C4, 1],
    [C4, 4],
  ], "rhythm"),
  one("prueba-u2-position", "Prueba · Posiciones", 1, 80, [
    [67, 1], [65, 1], [64, 1], [62, 1],
    [60, 1], [62, 1], [64, 2],
    [65, 1], [67, 1], [65, 1], [64, 1],
    [62, 2], [60, 2],
  ]),
];

/** Unidad 3: lo trabajado en las Unidades 1 y 2 (nivel 2). */
export const TEST_U3: SongDef[] = [
  one("prueba-u3-reading", "Prueba · Lectura", 2, 80, [
    [60, 1], [57, 1], [55, 1], [57, 1],
    [60, 1], [64, 1], [69, 1], [71, 1],
    [72, 2], [67, 2],
    [64, 1], [62, 1], [60, 2],
  ]),
  one("prueba-u3-rhythm", "Prueba · Ritmo", 2, 72, [
    [C4, 1.5], [C4, 0.5], [C4, 1], [C4, 1],
    [C4, 0.5], [C4, 0.5], [C4, 1], [C4, 2],
    [C4, 3], [C4, 1],
    [C4, 4],
  ], "rhythm"),
  one("prueba-u3-position", "Prueba · Posiciones", 2, 80, [
    [60, 1], [64, 1], [67, 2],
    [67, 1], [71, 1], [74, 2],
    [72, 1], [71, 1], [69, 1], [67, 1],
    [60, 4],
  ]),
];

// ---------- Niveles 3 y 4 (012, FR-021 y FR-022) ----------

/** Ejercicio con cualquier combinación de campos (dos manos, compás, armadura, pedal…). */
const def = (id: string, title: string, level: 3 | 4, tempo: number, parts: Partial<SongDef>): SongDef => ({
  id: `curso-${id}`,
  title,
  level: `Nivel ${level} · Curso`,
  origin,
  tempo,
  ...parts,
});

/** Pedal en cada compás de 4/4: se cambia (levantar y pisar) en cada acorde nuevo. */
const pedalBars = (bars: number): [number, number][] => Array.from({ length: bars }, (_, i) => [i * 4, (i + 1) * 4] as [number, number]);

/** La «Oda a la alegría» con acordes (compases 1–4, FR-010). */
export const DOS_MANOS = def("dos-manos", "Las dos manos a la vez: la Oda con acordes", 3, 66, {
  r: [[64, 1], [64, 1], [65, 1], [67, 1], [67, 1], [65, 1], [64, 1], [62, 1], [60, 1], [60, 1], [62, 1], [64, 1], [64, 1.5], [62, 0.5], [62, 2]],
  l: [[DO, 2], [DO, 2], [SOL, 2], [SOL, 2], [DO, 2], [DO, 2], [SOL, 2], [SOL, 2]],
});

export const TRES_CUARTOS = def("tres-cuartos", "El compás de 3/4", 3, 90, {
  bar: 3,
  n: [[60, 2], [64, 1], [67, 2], [64, 1], [65, 1], [64, 1], [62, 1], [60, 3], [62, 2], [64, 1], [60, 3]],
});

export const ARMADURA = def("armadura", "Sol mayor: el Fa sostenido", 3, 80, {
  key: 1,
  n: [[67, 1], [69, 1], [71, 1], [72, 1], [74, 2], [72, 1], [71, 1], [69, 1], [66, 1], [67, 2], [71, 1], [69, 1], [66, 1], [69, 1], [67, 4]],
});

/** «Canción de cuna» con pedal (compases 2–5, FR-010): un cambio de pedal en cada compás. */
export const PEDAL = def("pedal", "La Canción de cuna con pedal", 3, 60, {
  bar: 3,
  r: [[67, 1.5], [64, 0.5], [64, 1], [67, 2], [64, 0.5], [67, 0.5], [72, 1], [71, 1.5], [69, 0.5], [69, 1], [67, 1], [62, 0.5], [64, 0.5]],
  l: [[48, 3], [48, 3], [43, 3], [43, 3]],
  pedal: [[0, 3], [3, 6], [6, 9], [9, 12]],
});

/** «Noche de paz» (compases 1–4 y 9–12, FR-010): frases ligadas. */
export const LIGADURAS = def("ligaduras", "Las frases de Noche de paz", 3, 66, {
  bar: 3,
  n: [
    [67, 1.5, { slur: "start" }], [69, 0.5], [67, 1], [64, 3, { slur: "end" }],
    [67, 1.5, { slur: "start" }], [69, 0.5], [67, 1], [64, 3, { slur: "end" }],
    [69, 2, { slur: "start" }], [69, 1], [72, 1.5], [71, 0.5], [69, 1, { slur: "end" }],
    [67, 1.5, { slur: "start" }], [69, 0.5], [67, 1], [64, 3, { slur: "end" }],
  ],
});

/** «Rema, rema» (compases 1–4, FR-010): el balanceo del 6/8. */
export const SEIS_OCHOS = def("seis-ochos", "El compás de 6/8: Rema, rema", 4, 50, {
  time: "6/8",
  n: [[60, 1.5], [60, 1.5], [60, 1], [62, 0.5], [64, 1.5], [64, 1], [62, 0.5], [64, 1], [65, 0.5], [67, 3]],
});

export const SEMICORCHEAS = def("semicorcheas", "Semicorcheas", 4, 60, {
  n: [
    [60, 0.25], [62, 0.25], [64, 0.25], [65, 0.25], [67, 1], [67, 0.25], [65, 0.25], [64, 0.25], [62, 0.25], [60, 1],
    [64, 0.5], [65, 0.5], [67, 0.25], [65, 0.25], [64, 0.25], [62, 0.25], [60, 2],
    [60, 0.25], [62, 0.25], [64, 0.25], [65, 0.25], [67, 1], [67, 0.25], [65, 0.25], [64, 0.25], [62, 0.25], [60, 1],
    [64, 0.25], [62, 0.25], [60, 0.5], [62, 1], [60, 2],
  ],
});

export const DOS_VOCES = def("dos-voces", "Dos voces en movimiento contrario", 4, 66, {
  r: [[64, 1], [65, 1], [67, 1], [69, 1], [67, 2], [65, 2], [64, 1], [62, 1], [60, 2]],
  l: [[48, 1], [47, 1], [45, 1], [43, 1], [45, 2], [47, 2], [48, 1], [50, 1], [48, 2]],
});

export const DOS_CLAVES = def("dos-claves", "Leer en dos claves", 4, 72, {
  r: [[0, 1], [64, 1], [0, 1], [67, 1], [0, 1], [65, 1], [0, 1], [64, 1], [0, 1], [62, 1], [0, 1], [60, 1], [60, 4]],
  l: [[48, 1], [0, 1], [52, 1], [0, 1], [53, 1], [0, 1], [50, 1], [0, 1], [47, 1], [0, 1], [43, 1], [0, 1], [48, 4]],
});

export const ARPEGIOS = def("arpegios", "Arpegios de Do y Fa", 4, 72, {
  arpFingering: true,
  n: [[60, 1], [64, 1], [67, 1], [72, 1], [72, 1], [67, 1], [64, 1], [60, 1], [65, 1], [69, 1], [72, 1], [77, 1], [60, 4]],
});

/** Prueba del nivel 3: lo del nivel 2, con acordes de la mano izquierda (aclaración Q3). */
export const TEST_N3: SongDef[] = [
  one("prueba-n3-reading", "Prueba · Lectura", 2, 80, [[55, 1], [57, 1], [60, 2], [67, 1], [69, 1], [71, 2], [69, 1], [67, 1], [64, 1], [62, 1], [60, 4]]),
  one("prueba-n3-rhythm", "Prueba · Ritmo", 2, 72, [[60, 1.5], [60, 0.5], [60, 1], [60, 1], [60, 0.5], [60, 0.5], [60, 1], [60, 2], [60, 3], [60, 1], [60, 4]], "rhythm"),
  left("prueba-n3-position", "Prueba · Posiciones", 72, [[48, 1], [50, 1], [52, 1], [53, 1], [55, 2], [53, 1], [52, 1], [50, 1], [52, 1], [48, 2]]),
  left("prueba-n3-chords", "Prueba · Acordes", 60, [[DO, 4], [FA, 4], [DO, 2], [SOL, 2], [DO, 4]], "chords"),
];

/** Prueba del nivel 4: lo del nivel 3 (dos manos, 3/4, armadura y pedal; el pedal no puntúa). */
export const TEST_N4: SongDef[] = [
  def("prueba-n4-position", "Prueba · Dos manos", 3, 72, { r: [[67, 1], [65, 1], [64, 2], [62, 1], [64, 1], [60, 2]], l: [[48, 4], [43, 2], [48, 2]] }),
  def("prueba-n4-rhythm", "Prueba · Compás de 3/4", 3, 90, { bar: 3, n: [[60, 1], [64, 1], [67, 1], [65, 2], [64, 1], [62, 3], [60, 3]] }),
  def("prueba-n4-reading", "Prueba · Armadura", 3, 80, { key: -1, n: [[65, 1], [67, 1], [69, 1], [70, 1], [72, 2], [70, 1], [69, 1], [67, 1], [65, 1], [67, 2], [65, 4]] }),
  def("prueba-n4-chords", "Prueba · Acordes con pedal", 3, 60, { kind: "chords", r: silentRight(4), l: [[FA, 4], [DO, 4], [SOL, 4], [DO, 4]], pedal: pedalBars(4) }),
];

// ---------- 017: lo que piden las canciones de los niveles 3 y 4 ----------

/** Más arriba en clave de sol: Do5–La5 con líneas adicionales. */
export const AGUDAS = def("agudas", "Más arriba en clave de sol", 3, 72, {
  n: [
    [72, 1], [74, 1], [76, 1], [77, 1],
    [79, 2], [77, 2],
    [76, 1], [74, 1], [72, 2],
    [71, 1], [72, 1], [74, 2],
    [76, 1], [79, 1], [81, 1], [79, 1],
    [76, 2], [72, 2],
  ],
});

/** Sostenidos, bemoles y becuadros: el comienzo de «Para Elisa» (Re♯ y su becuadro en el mismo compás). */
export const ALTERACIONES = def("alteraciones", "El comienzo de Para Elisa", 3, 60, {
  bar: 3,
  n: [
    [0, 2], [76, 0.5], [75, 0.5],
    [76, 0.5], [75, 0.5], [76, 0.5], [71, 0.5], [74, 0.5], [72, 0.5],
    [69, 1.5], [60, 0.5], [64, 0.5], [69, 0.5],
    [71, 1.5], [64, 0.5], [68, 0.5], [71, 0.5],
    [72, 3],
  ],
});

/** Ligadura de prolongación: una nota que sigue sonando al pasar la barra. */
export const PROLONGACION = def("prolongacion", "Notas ligadas", 3, 72, {
  n: [[60, 1], [62, 1], [64, 2], [65, 6], [64, 2], [62, 2], [64, 2], [60, 4]],
});

/** Pasar el pulgar en una melodía: el comienzo del «Minueto en Sol» y una escala con paso del pulgar. */
export const PULGAR = def("pulgar", "El pulgar en el Minueto", 3, 72, {
  bar: 3,
  key: 1,
  n: [
    [74, 1, { f: 5 }], [67, 0.5, { f: 1 }], [69, 0.5, { f: 2 }], [71, 0.5, { f: 3 }], [72, 0.5, { f: 4 }],
    [74, 1, { f: 5 }], [67, 1, { f: 1 }], [67, 1, { f: 1 }],
    [67, 0.5, { f: 1 }], [69, 0.5, { f: 2 }], [71, 0.5, { f: 3 }], [72, 0.5, { f: 1 }], [74, 0.5, { f: 2 }], [76, 0.5, { f: 3 }],
    [78, 0.5, { f: 4 }], [79, 0.5, { f: 5 }], [78, 0.5, { f: 4 }], [76, 0.5, { f: 3 }], [74, 1, { f: 2 }],
    [67, 3, { f: 1 }],
  ],
});

/** Corchea con puntillo y semicorchea: el ritmo de «Greensleeves». */
export const CORCHEA_PUNTILLO = def("corchea-puntillo", "El ritmo de Greensleeves", 4, 40, {
  time: "6/8",
  n: [
    [72, 1], [74, 0.5], [76, 0.75], [77, 0.25], [76, 0.5],
    [74, 1], [71, 0.5], [67, 0.75], [69, 0.25], [71, 0.5],
    [72, 1], [69, 0.5], [69, 0.75], [68, 0.25], [69, 0.5],
    [71, 1], [68, 0.5], [64, 1.5],
    [69, 3],
  ],
});

/** Dos sostenidos: una melodía en Re mayor (Fa♯ y Do♯). */
export const RE_MAYOR = def("re-mayor", "Re mayor: Fa♯ y Do♯", 4, 72, {
  key: 2,
  n: [
    [62, 1], [64, 1], [66, 1], [67, 1],
    [69, 2], [71, 1], [73, 1],
    [74, 4],
    [73, 1], [71, 1], [69, 2],
    [66, 1], [64, 1], [62, 2],
  ],
});

/** Clave de fa: el bajo del «Canon» (hasta el Re2, FR-010) y una subida hasta el Do4. */
export const CLAVE_FA_EXTREMOS = def("clave-fa-extremos", "Clave de fa: el bajo del Canon", 4, 66, {
  r: silentRight(6),
  l: [
    [50, 2], [45, 2],
    [47, 2], [42, 2],
    [43, 2], [38, 2],
    [43, 2], [45, 2],
    [55, 1], [57, 1], [59, 1], [60, 1],
    [50, 4],
  ],
});

/** Prueba del nivel 2 (017): también la negra con puntillo, que ahora es del nivel 1. */
const PRUEBA_U2_PUNTILLO = one("prueba-u2-puntillo-rhythm", "Prueba · Puntillo", 1, 72, [
  [C4, 1.5], [C4, 0.5], [C4, 2],
  [C4, 3], [C4, 1],
  [C4, 1.5], [C4, 0.5], [C4, 1], [C4, 1],
  [C4, 4],
], "rhythm");
TEST_U2.push(PRUEBA_U2_PUNTILLO);

/** Prueba del nivel 4 (017): los temas nuevos del nivel 3. */
TEST_N4.push(
  def("prueba-n4-agudas-reading", "Prueba · Notas agudas", 3, 72, { n: [[72, 1], [76, 1], [79, 2], [81, 1], [79, 1], [76, 2], [74, 1], [72, 1], [71, 2], [72, 4]] }),
  def("prueba-n4-alteraciones-reading", "Prueba · Alteraciones", 3, 72, { n: [[64, 1], [66, 1], [67, 2], [68, 1], [69, 1], [70, 1], [69, 1], [67, 1], [66, 1], [64, 2]] }),
  def("prueba-n4-prolongacion-rhythm", "Prueba · Notas ligadas", 3, 72, { n: [[60, 2], [62, 2], [64, 6], [62, 2], [60, 4]] }),
  def("prueba-n4-pulgar-position", "Prueba · Paso del pulgar", 3, 72, {
    n: [[60, 1, { f: 1 }], [62, 1, { f: 2 }], [64, 1, { f: 3 }], [65, 1, { f: 1 }], [67, 1, { f: 2 }], [69, 1, { f: 3 }], [71, 1, { f: 4 }], [72, 1, { f: 5 }], [72, 4]],
  }),
  def("prueba-n4-anacrusa-rhythm", "Prueba · Anacrusa", 3, 80, { bar: 3, n: [[0, 2], [67, 1], [72, 2], [71, 1], [69, 2], [67, 1], [69, 3]] }),
);

/** Todos los ejercicios (lecciones y pruebas), para validarlos juntos. */
export const EXERCISES: SongDef[] = [
  POSICION_DO, PENTAGRAMA, PULSO, REDONDAS, PASOS_SALTOS,
  PUNTILLO, CORCHEAS, FUERA_POSICION, SALTOS,
  MI_DO, CLAVE_FA, ACORDE_DO, ACORDES_FA_SOL, CAMBIOS,
  ...TEST_U2, ...TEST_U3,
  DOS_MANOS, TRES_CUARTOS, ARMADURA, PEDAL, LIGADURAS,
  SEIS_OCHOS, SEMICORCHEAS, DOS_VOCES, DOS_CLAVES, ARPEGIOS,
  ...TEST_N3, ...TEST_N4,
  AGUDAS, ALTERACIONES, PROLONGACION, PULGAR, CORCHEA_PUNTILLO, RE_MAYOR, CLAVE_FA_EXTREMOS,
];
