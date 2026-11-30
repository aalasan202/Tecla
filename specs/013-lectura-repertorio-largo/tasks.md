---
description: "Lista de tareas de Lectura y repertorio largo (013)"
---

# Tasks: Lectura y repertorio largo

**Input**: Documentos de diseño en `specs/013-lectura-repertorio-largo/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/reading-plans-stats.md](contracts/reading-plans-stats.md), [quickstart.md](quickstart.md)

**Tests**: SÍ. La constitución (Principio II) exige tests para todo cambio en `src/music/`,
`src/state/` y la lógica pura; el plan añade `src/reading/`, `src/music/plan.ts` y
`src/stats/category.ts`. Los tests se escriben antes de la implementación y deben fallar primero.
Las pantallas se verifican a mano ([quickstart.md](quickstart.md)).

**Organization**: por historia de usuario (US1–US4 de la spec).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: se puede hacer en paralelo (archivo distinto y sin depender de tareas pendientes).
- **[Story]**: historia a la que pertenece.

Las rutas son relativas a la raíz del repositorio.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: tipos compartidos. Todos son campos o tipos nuevos y opcionales: lo existente sigue
compilando.

- [X] T001 [P] Crear `src/reading/types.ts` con los tipos de [data-model.md](data-model.md) § Lectura:
  - `LevelN = 1 | 2 | 3 | 4` (reexportado de `src/course/types.ts`).
  - `PoolNote = { m: number; clef: "G" | "F" }`; clave de ficha `` `${clef}:${m}` `` (función `cardKey`).
  - `ReadingContext = "none" | "G" | "F" | "D"` (armadura de la ronda: ninguna, Sol, Fa o Re mayor).
  - `ReadingLevel = { n; notes: PoolNote[]; contexts: ReadingContext[]; targetMs: number }`.
  - `Card = { recent: { ok: boolean; ms: number }[]; weak: boolean; fastStreak: number; seen: number }` («las 5 últimas, la más nueva al final»).
  - `ReadingResult = { hits: number; avgMs: number; stars: 0 | 1 | 2 | 3; score: number; hard: string[] }` («hasta 3 claves de ficha»).
- [X] T002 [P] En `src/music/types.ts`, añadir a `SongDef` el campo opcional `parts?: [from: number, to: number][]` con su comentario: «Compases en base 1, inclusive. Solo en piezas incluidas de más de 32 compases» (research R8).
- [X] T003 [P] En `src/stats/types.ts`:
  - Documentar en `PieceKey` la clave nueva `course:reading:<n>` (ya cabe en `` `course:${string}` ``).
  - Añadir a `Attempt` el campo opcional `reading?: { kind: "round" | "review"; hits: number; avgMs: number }` (research R15).
- [X] T004 [P] En `src/course/types.ts`:
  - Añadir a `CourseItem` la variante `{ type: "reading"; id: string; level: LevelN }` (id `` `lectura-${n}` ``).
  - Añadir a `Recommendation` los campos opcionales `part?: number` (1‑based) y `review?: true`.
- [X] T005 [P] En `src/state/progress.ts` (solo tipos):
  - `TimeBucket = "lessons" | "technique" | "reading" | "songs" | "free"`.
  - `ProgressData.daysBy?: Record<string, Partial<Record<TimeBucket, number>>>` («Segundos por día y categoría desde esta versión»).
  - `LastSession.part?: number` (1‑based).

**Checkpoint**: `npm run build` puede fallar solo en los `switch` exhaustivos sobre `CourseItem` (se arreglan en la fase 2).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: que el nuevo tipo de elemento `reading` exista en todo el Curso sin romper nada, y
que la app compile.

**⚠️ CRITICAL**: ninguna historia empieza antes de terminar esta fase.

### Tests (deben fallar primero)

- [X] T006 [P] Ampliar `src/course/state.test.ts`:
  - Un nivel abierto con un elemento `reading` → su estado es `available`; con el nivel cerrado, `locked`.
  - El elemento `reading` **no** cuenta en `progress.technique` (ni en `done` ni en `total`) (FR-008).
  - `findItem(levels, "lectura-2")` lo encuentra en el camino `technique`.

### Implementación

- [X] T007 En `src/course/state.ts`, `stateOf`: caso `reading` → `{ status: isOpen ? "available" : "locked" }`; al calcular `progress[path]`, excluir los elementos `reading` de la lista (como se excluye `independence` sin MIDI).
- [X] T008 [P] En `src/screens/courseItems.ts`: `itemTitle` → «Lectura rápida»; `itemKind` → «Lectura»; `itemSong` → `undefined` para `reading`.
- [X] T009 [P] En `src/screens/CourseItem.tsx`: caso `reading` que, de momento, muestra un texto «Próximamente» (lo sustituye T021) para que compile.
- [X] T010 Comprobar que `npm test` y `npm run build` pasan sin cambios de comportamiento (aún no hay ningún elemento `reading` en el contenido).

**Checkpoint**: el Curso acepta el tipo `reading`; nada visible cambia todavía.

---

## Phase 3: User Story 1 - Ronda de lectura rápida (Priority: P1) 🎯 MVP

**Goal**: desde Técnica de cada nivel, jugar una ronda de 20 notas tocando la tecla exacta, con
pista tras el fallo y resultado con estrellas y notas difíciles.

**Independent Test**: abrir la Lectura del nivel 1, contestar 20 notas con fallos a propósito y
comprobar el resultado, las estrellas, las notas difíciles y el intento en el Historial
(quickstart pasos 1, 2, 4, 5 y 6).

### Tests (deben fallar primero)

- [X] T011 [P] [US1] Tests de `src/reading/pool.test.ts` (research R3):
  - Nivel 1: solo clave `G`, alturas blancas 60–67. Nivel 2: `G` 60–72 y `F` 48–55, blancas. Nivel 3: `G` 55–79 y `F` 43–64, blancas; existen alturas en las dos claves (p. ej. `G:60` y `F:60`). Nivel 4: las del 3 más alteradas; `contexts` = `["none", "G", "F", "D"]`.
  - `targetMs` = 3000 · 2700 · 2300 · 2000.
  - Ningún nivel pasa de 22 teclas blancas entre su nota más grave y la más aguda.
  - `spell`: en contexto `"G"`, Fa (65) se escribe sin alteración y la tecla correcta es 66; en `"none"`, 66 se escribe con sostenido o bemol.
- [X] T012 [P] [US1] Tests de `src/reading/stars.test.ts` (contrato § 1): `readingStars(19, t, t) === 3`; `(19, t + 1, t) === 2`; `(20, t + 1, t) === 2`; `(16, …) === 2`; `(15, …) === 1`; `(12, …) === 1`; `(11, …) === 0`. `PAUSE_MS` = `{ hit: 250, miss: 1200 }` (miss < 2000, FR-004).
- [X] T013 [P] [US1] Tests de `src/reading/round.test.ts` con reloj falso:
  - Estado inicial `showing` con la primera nota; `press` con la altura correcta → `{ counted: true, ok: true }` y estado `feedback`.
  - Otra tecla (incluida la misma nota en otra octava) → `ok: false` y `correct` con la altura buena.
  - Pulsaciones en `feedback` → `counted: false` y no cambian nada.
  - Tras 20 respuestas y `next()`, estado `done`; `result()` da `hits`, `avgMs` (media de **todas** las respuestas), `score = hits / 20`, `stars` según `readingStars` y `hard` con hasta 3 claves (primero las falladas, después las más lentas).
  - `result()` antes de `done` lanza un error.
- [X] T014 [P] [US1] Tests de `src/state/reading.test.ts`: `recordRound` guarda el mejor resultado del nivel (`best` = el de más estrellas; a igualdad, más aciertos y menos tiempo) y añade un intento al historial con clave `course:reading:<n>`, `src: "course"`, título «Lectura · nivel n», `mode: "play"`, `hands: "both"`, `tempo: 0`, `score = hits / 20`, `reading: { kind: "round", hits, avgMs }` y `counts: true`.

### Implementación

- [X] T015 [P] [US1] Implementar `src/reading/pool.ts`: `READING_LEVELS` y `spell(note, context)` según la tabla de research R3 (claves por rango; en el nivel 3–4, Sol3–Mi4 en las dos claves).
- [X] T016 [P] [US1] Implementar `src/reading/stars.ts`: `PAUSE_MS`, `TARGET_MS` y `readingStars(hits, avgMs, targetMs)` (research R4).
- [X] T017 [US1] Implementar `src/reading/round.ts`: clase `ReadingRound` del contrato § 1 (estados `showing` → `feedback` → `showing` … → `done`; solo cuenta la primera pulsación en `showing`). Depende de T015 y T016.
- [X] T018 [US1] Implementar en `src/reading/weak.ts` una primera `pickNotes(pool, cards, "round", rand)` sin pesos: 20 notas al azar del `pool`, sin la misma clave dos veces seguidas (los pesos llegan en US2, T029).
- [X] T019 [US1] Implementar `src/state/reading.ts`: store `tecla-reading` (`{ levels: {} }` por defecto, validación al cargar que descarta niveles o fichas mal formadas y recorta `recent` a 5) y `recordRound(level, kind, result)` que guarda `best` y llama a `recordAttempt(makeAttempt(...))` con `reading` (T014). Ampliar `makeAttempt` en `src/stats/attempts.ts` para copiar `reading` y fijar `counts = kind === "round"`.
- [X] T020 [P] [US1] Crear `src/components/NoteCard.tsx`: una nota en un pentagrama con su clave (sol o fa) y, si el contexto lo pide, su armadura, con el grabado de VexFlow que usa `ScoreView`. Props: `note: PoolNote`, `context`, `state: "plain" | "ok" | "miss"` (color), `label?: string` (nombre tras el fallo). Respeta el tema.
- [X] T021 [US1] Crear `src/screens/ReadingScreen.tsx` y usarlo desde el caso `reading` de `src/screens/CourseItem.tsx` (sustituye a T009):
  - **Inicio**: título del nivel, mejor resultado y botón **Ronda**.
  - **Ronda**: `NoteCard` + `Keyboard` con `low`/`high` del `pool` del nivel y `fit` en compacto; entrada de pantalla y de `useMidi` por el mismo manejador; suena la tecla pulsada; contador «n de 20».
  - Tras acierto, pausa `PAUSE_MS.hit`; tras fallo, `PAUSE_MS.miss` con `guide` en la tecla correcta y `label` con el nombre según la notación (FR-004, FR-006). Durante la ronda la nota no muestra nombre ni dedo, aunque estén activados.
  - **Resultado**: aciertos sobre 20, tiempo medio (s con un decimal), estrellas y hasta 3 notas difíciles con la notación elegida; botones **Otra ronda** y **Volver**.
  - Al terminar: `recordRound`, `touchCourse(itemId)` y `addPractice(segundos)` (el tiempo cuenta para la racha, FR-025).
  - Salir a mitad: no se guarda nada (US1‑6).
- [X] T022 [US1] En `src/course/content.ts`, añadir al **principio** de `technique` de cada nivel el elemento `{ type: "reading", id: "lectura-<n>", level: n }`.
- [X] T023 [P] [US1] En `src/screens/PieceHistory.tsx`, que la ficha de `course:reading:<n>` funcione: título «Lectura · nivel n» y destino «Practicar» → `#curso/lectura-<n>`.
- [X] T024 [P] [US1] Estilos de la lectura en `src/styles.css` (tarjeta de nota, contador, resultado); en móvil apaisado, nota y teclado del nivel 4 sin desplazamiento.

**Checkpoint**: US1 se puede probar sola (quickstart 1, 2, 4, 5, 6).

---

## Phase 4: User Story 2 - Repaso de las notas que más se fallan (Priority: P1)

**Goal**: las fichas de nota recuerdan aciertos, fallos y tiempos; las rondas sacan más las notas
débiles y hay una ronda de Repaso centrada en ellas; la recomendación la propone.

**Independent Test**: fallar a propósito Si y Re en dos rondas; ver que salen como débiles, que el
repaso las pregunta sobre todo a ellas y que, tras acertarlas rápido 3 veces, desaparecen
(quickstart paso 3).

### Tests (deben fallar primero)

- [X] T025 [P] [US2] Tests de `src/reading/weak.test.ts` (research R5, R6):
  - `updateCard`: un fallo → `weak: true`, `fastStreak: 0`; `recent` guarda como mucho 5, la más nueva al final; `seen` suma 1.
  - Con `levelMean` = 1000, un acierto de 2100 ms → `weak: true`; con `levelMean` = `null` (menos de 10 respuestas), el mismo acierto no marca débil.
  - 3 aciertos seguidos con `ms ≤ targetMs` → `weak: false`; un acierto lento en medio reinicia la racha.
  - `levelMean` devuelve `null` con menos de 10 respuestas en total.
  - `weakKeys` devuelve las claves con `weak`.
  - `pickNotes(…, "round", rand)` con semilla: 1000 rondas → una nota débil sale más a menudo que una no débil vista; nunca la misma clave seguida.
  - `pickNotes(…, "review", rand)` con ≥ 3 débiles → al menos 15 de 20 son débiles; con 1 débil, nunca seguida.
- [X] T026 [P] [US2] Ampliar `src/state/reading.test.ts`: `recordRound` actualiza las fichas de cada respuesta del nivel con `updateCard` y guarda `kind: "review"` → título «Repaso · nivel n» y `counts: false`.
- [X] T027 [P] [US2] Ampliar `src/course/recommend.test.ts` (research R12):
  - Nivel 2 abierto, 3 notas débiles en el nivel 2 y `roundToday: false` → recomendado `lectura-2` con `review: true` y el motivo «Repasa las notas que más te cuestan».
  - Con `roundToday: true` o con 2 débiles → no se propone la lectura.
  - Si los dos últimos elementos fueron de Técnica, el repaso se aplaza (gana otro camino).
  - Sin argumento `reading`, el resultado es el de antes (compatibilidad).
- [X] T028 [P] [US2] Ampliar `src/router.test.ts`: `#curso/lectura-2/repaso` → `{ name: "courseItem", itemId: "lectura-2", review: true }` y `hrefFor` lo reconstruye; `#curso/lectura-2` sigue dando el elemento sin `review`.

### Implementación

- [X] T029 [US2] Completar `src/reading/weak.ts`: `updateCard`, `levelMean`, `weakKeys` y `pickNotes` con pesos (débil 4, no vista 2, resto 1) y el modo `"review"` (15 débiles de 20, en turno si hay menos; el resto con la elección normal).
- [X] T030 [US2] En `src/state/reading.ts`, `recordRound` actualiza las fichas (T026); exportar `weakCount(level)` y `roundToday()` (hay un intento `course:reading:*` con fecha de hoy en el historial).
- [X] T031 [US2] En `src/course/recommend.ts`, añadir el argumento opcional `reading?: { weak: Partial<Record<LevelN, number>>; roundToday: boolean }` y la regla del repaso (T027). En `src/course/state.ts`, pasar el argumento a `recommend` desde `courseState` (nuevo parámetro opcional).
- [X] T032 [US2] En `src/state/useCourse.ts`, leer `tecla-reading` y el historial para calcular `weak` por nivel y `roundToday`, y pasarlos a `courseState`.
- [X] T033 [US2] En `src/router.ts`, ruta `courseItem` con `review?: true` (`#curso/<id>/repaso`); en `src/screens/courseItems.ts`, `recommendationRoute` añade `review` cuando la recomendación lo trae.
- [X] T034 [US2] En `src/screens/ReadingScreen.tsx`:
  - Inicio: si hay notas débiles, botón **Repaso** con su lista (nombres según la notación); si no, texto «No tienes notas que repasar» (US2‑5). Con 1 sola nota débil, aviso «Solo tienes una nota que repasar».
  - Con `review` en la ruta, empezar directamente la ronda de repaso.
  - Las rondas usan `pickNotes` con las fichas guardadas y, en el nivel 4, un contexto al azar de `contexts`.

**Checkpoint**: US1 + US2 forman la lectura completa (MVP).

---

## Phase 5: User Story 3 - Aprender una canción larga por partes (Priority: P2)

**Goal**: toda pieza de más de 32 compases tiene un plan de partes con el bucle ya puesto y una
lección final completa; entran 4 piezas largas nuevas.

**Independent Test**: abrir una pieza larga, ver el plan, tocar la parte 1 hasta 2★ y ver que el
plan propone la parte 2 sin cambiar las estrellas de la pieza (quickstart 7–12).

### Tests (deben fallar primero)

- [X] T035 [P] [US3] Tests de `src/music/plan.test.ts` (contrato § 2):
  - `autoParts(33)` y `autoParts(48)` → 2 partes; `(49)` y `(96)` → 3; `(97)` → 4; `(320)` → 10; ninguna parte > 32 compases; contiguas desde 1 hasta `bars`; tamaños que difieren como mucho en 4 compases; cortes en múltiplo de 4 cuando es posible (`autoParts(64)` → 1–20/21–44/45–64 o similar con cortes múltiplos de 4).
  - `validatePlan`: detecta huecos, solapes, partes > 32, menos de 2 o más de 3 partes con `bars ≤ 96`, y que no lleguen al final.
  - `planOf`: `null` para todas las piezas actuales de `SONGS`; con `parts` válidas las usa; con `parts` inválidas o sin ellas, `autoParts`.
  - `nextPart(plan, best)`: primera parte con menos de 2★; si todas tienen 2★ o más → `"full"`.
- [X] T036 [P] [US3] Tests de `src/state/parts.test.ts` (research R11): `recordPartStars(songId, bars, k, stars)` guarda el máximo por parte; si `bars` no coincide con lo guardado, empieza de cero; `forgetParts(songId)` borra la entrada; validación al cargar.
- [X] T037 [P] [US3] Ampliar `src/router.test.ts`: `#leccion/oda2/parte/2` → `{ name: "lesson", songId: "oda2", part: 2 }`; `#leccion/oda2/completa` → `{ …, full: true }`; `#leccion/oda2` igual que antes; `hrefFor` los reconstruye.
- [X] T038 [P] [US3] Ampliar `src/course/recommend.test.ts`: si el recomendado es una canción con plan y parte 1 superada, la recomendación trae `part: 2` y el motivo «Parte 2 de 3» (la función recibe `planOf` y las estrellas de partes como argumento opcional).
- [X] T039 [US3] Cambiar `src/music/repertoire.test.ts`:
  - «no pasa de 32 compases (FR-011)» → «si pasa de 32 compases, tiene `parts` válidas y no pasa de 96» (FR-019).
  - Nuevo: los niveles 3 y 4 tienen cada uno al menos 2 piezas con plan (SC-004b).
  - Las piezas nuevas pasan el test de 3 estrellas tocadas sin fallos (ya cubierto por `describe.each(MORE)`).
  - Añadir las ids nuevas con pedal a la lista `WITH` (o a `WITHOUT`) del bloque de pedal según cada arreglo.

### Implementación

- [X] T040 [US3] Implementar `src/music/plan.ts`: `LONG_BARS = 32`, `planOf`, `autoParts`, `validatePlan` y `nextPart` (research R8; número de compases con `buildScore(song).total / bar`).
- [X] T041 [US3] En `src/music/validate.ts`, si la pieza tiene `parts`, añadir los errores de `validatePlan`.
- [X] T042 [US3] Implementar `src/state/parts.ts`: store `tecla-parts` (`Record<songId, { bars: number; best: number[] }>`), `recordPartStars`, `forgetParts`, `usePartStars(songId)`. En `src/state/imported.ts`, `removeImported` llama a `forgetParts` para la pieza y su versión completa.
- [X] T043 [US3] En `src/components/Practice.tsx`, props `initialLoop` (selección inicial `{ on: true, a: from, b: to }`, base 0) y `onLoopResult(best, range, hands)`, llamado al detener un bucle en Tocar con `summary.best` (research R9). Sin las props, nada cambia.
- [X] T044 [P] [US3] Crear `src/screens/PlanView.tsx`: título de la pieza, lista de partes («Parte k · compases a–b») con estado (sin empezar / estrellas / superada), botón **Siguiente** a `nextPart`, y **Pieza completa** con las estrellas de Canciones. Ninguna parte bloquea (FR-017).
- [X] T045 [US3] En `src/router.ts`, `lesson` gana `part?: number` y `full?: true` (`#leccion/<id>/parte/<k>`, `#leccion/<id>/completa`); una parte fuera de rango lleva a la vista del plan.
- [X] T046 [US3] En `src/screens/LessonScreen.tsx`:
  - Pieza con plan y sin `part` ni `full` → `PlanView`.
  - Con `part` → `Practice` con `initialLoop` de la parte, `record` con título «<pieza> · Parte k de n» y `onLoopResult` que guarda `recordPartStars` **solo** si el rango coincide con la parte y, a dos manos, `hands === "both"` (FR-016, research R9).
  - Con `full` o pieza corta → como hoy.
  - `recordSession` guarda `part` para «Continuar».
- [X] T047 [US3] En `src/screens/Home.tsx`, «Continuar» lleva a `#leccion/<id>/parte/<k>` si `last.part` está definido.
- [X] T048 [US3] En `src/course/recommend.ts` y `src/screens/courseItems.ts`, la recomendación de una canción con plan apunta a su parte pendiente (T038) y `recommendationRoute` construye la ruta de la parte; `src/screens/CourseItem.tsx` pasa `part` a `LessonScreen`.
- [X] T049 [US3] Escribir en `src/music/repertoire.ts` 2 piezas largas de **nivel 3** (más de 32 y no más de 96 compases, dos manos sencillas), de dominio público, con `origin`, `parts` a mano siguiendo las frases (2–3 partes) y pedal si llevan acompañamiento. Candidatas (research R16): Minueto en Sol completo (Petzold) y Canción de cuna de Brahms completa o una Danza alemana de Haydn. Ids nuevos; las versiones cortas no cambian.
- [X] T050 [US3] Escribir en `src/music/repertoire.ts` 2 piezas largas de **nivel 4** con las mismas reglas. Candidatas: Para Elisa, sección A completa (Beethoven), y Marcha turca simplificada (Mozart, K. 331) o Canon de Pachelbel ampliado.
- [X] T051 [US3] En `src/music/songs.ts`, añadir las 4 ids a `ORDER` en su nivel, al final de cada uno (son las más largas). Actualizar los recuentos de [specs/008-repertorio-por-niveles/quickstart.md](../008-repertorio-por-niveles/quickstart.md).
- [X] T052 [P] [US3] Estilos de la vista del plan en `src/styles.css`.

**Checkpoint**: US3 se puede probar sola (quickstart 7–12).

---

## Phase 6: User Story 4 - Estadísticas e historial por camino (Priority: P2)

**Goal**: Resumen con tiempo, intentos y nota media por camino (Lecciones, Técnica, Lectura,
Canciones) y filtro por camino en el Historial.

**Independent Test**: en un día, una lección, una escala, una ronda y una canción; en Resumen cada
camino tiene su tiempo e intento y las sumas cuadran; el filtro del Historial funciona
(quickstart 13–16).

### Tests (deben fallar primero)

- [X] T053 [P] [US4] Tests de `src/stats/category.test.ts` (research R13): `song:oda2` → `songs`; `song:imp-x` → `songs`; `course:reading:3` → `reading`; `course:test:2` → `lessons`; `course:l-pentagrama` (tipo `lesson`) → `lessons`; `course:escala-g-R` (tipo `scale`) → `technique`; independencia → `technique`; id desconocido → `lessons`.
- [X] T054 [P] [US4] Ampliar `src/state/progress.test.ts`: `addPractice(30, "reading")` suma 30 en `days[hoy]` y en `daysBy[hoy].reading`; `addPractice(30)` sin categoría solo suma el total (compatibilidad); `daysBy` mal formado al cargar se descarta sin perder `days`.
- [X] T055 [P] [US4] Ampliar `src/stats/period.test.ts`:
  - `byCategory` con tiempo (de `daysBy`), intentos y `avgPlay` (Tocar sin fragmentos) de cada categoría.
  - Invariante SC-006: `Σ byCategory.seconds + freeSeconds + unclassifiedSeconds === seconds` en 7 días, 30 días y «Todo», con días antiguos sin `daysBy`.
  - Sin `opts`, el resultado de los campos antiguos no cambia.

### Implementación

- [X] T056 [US4] Implementar `src/stats/category.ts`: `Category` y `categoryOf(key, itemType)`.
- [X] T057 [US4] En `src/state/progress.ts`, `addPractice(seconds, bucket?, now?)` que suma también en `daysBy` cuando hay `bucket`, y la validación de `daysBy` al cargar. Mantener la firma antigua compatible (revisar llamadas con `now`).
- [X] T058 [US4] Pasar la categoría del tiempo:
  - `src/components/Practice.tsx`: prop `timeBucket?: TimeBucket` (por defecto `"songs"`) usada en `addPractice`.
  - Curso: `src/screens/CourseLesson.tsx` y `CourseTest.tsx` → `"lessons"`; escalas e independencia → `"technique"`; canciones del Curso → `"songs"`.
  - `src/screens/ReadingScreen.tsx` → `"reading"`; `src/screens/FreePiano.tsx` → `"free"`.
- [X] T059 [US4] En `src/stats/period.ts`, ampliar `periodStats` con `opts?: { daysBy?; categoryOf? }` y los campos `byCategory`, `freeSeconds` y `unclassifiedSeconds` (data-model § Estadísticas).
- [X] T060 [US4] En `src/screens/ProgressScreen.tsx`, pestaña Resumen: bloque «Por camino» con, para cada camino, tiempo, porcentaje del total, intentos y nota media; Piano libre y «Sin clasificar» aparte si tienen tiempo; un camino sin práctica sale con cero y un texto breve (US4‑4).
- [X] T061 [US4] En `src/screens/ProgressScreen.tsx`, pestaña Historial: filtro Todos / Lecciones / Técnica / Lectura / Canciones con `categoryOf` (no se guarda en la ruta); «Todos» por defecto. Las partes salen como «<pieza> · Parte k de n» y las rondas con aciertos y tiempo medio.
- [X] T062 [P] [US4] En `src/screens/SettingsScreen.tsx`, «Borrar el progreso» llama también a `reading.reset()` y `parts.reset()`, y el texto de confirmación menciona «la lectura y el avance por partes» (FR-028).
- [X] T063 [P] [US4] Estilos del bloque por camino y del filtro en `src/styles.css`.

**Checkpoint**: las cuatro historias funcionan por separado y juntas.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [ ] T064 [P] Revisar notación (Do‑Re‑Mi y C‑D‑E), tema claro y oscuro, y móvil apaisado en Lectura, vista del plan y Progreso (Principio IV).
- [X] T065 Ejecutar `npm test` y `npm run build`; la prueba de regresión de 008 (`src/music/regression.test.ts`) pasa **sin** regenerar la línea base.
- [ ] T066 Recorrer [quickstart.md](quickstart.md) completo (pasos 1–16), también con teclado MIDI.
- [ ] T067 [P] Marcar en `old_docs/ROADMAP.md` los puntos de la v0.8 como hechos.
- [ ] T068 Ejecutar `/speckit-analyze` y resolver las incoherencias que encuentre.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (fase 1)**: sin dependencias; T001–T005 en paralelo.
- **Foundational (fase 2)**: depende de T004; bloquea todas las historias.
- **US1 (fase 3)**: depende de la fase 2.
- **US2 (fase 4)**: depende de US1 (amplía `weak.ts`, `reading.ts` y `ReadingScreen`).
- **US3 (fase 5)**: depende solo de la fase 2; se puede hacer en paralelo con US1–US2. T049–T050 (piezas) dependen de T040–T041 para validarse.
- **US4 (fase 6)**: depende de la fase 2. T058 toca `ReadingScreen` (US1) y `Practice` (US3): si se hace antes, deja esas líneas para cuando existan.
- **Polish (fase 7)**: al final.

### Within Each User Story

- Tests antes que la implementación, y deben fallar primero.
- Lógica pura → stores → componentes → pantallas → rutas.

### Parallel Opportunities

- Fase 1: T001–T005.
- Fase 2: T006, T008 y T009.
- US1: tests T011–T014 juntos; después T015, T016 y T020 en paralelo.
- US2: tests T025–T028 juntos.
- US3: tests T035–T038 juntos; T044 y T052 en paralelo con T043; T049 y T050 en paralelo entre sí.
- US4: tests T053–T055 juntos; T062 y T063 en paralelo.
- US1+US2 y US3 pueden ir en paralelo con dos personas (archivos distintos salvo `router.ts`, `courseItems.ts` y `styles.css`).

---

## Parallel Example: User Story 1

```text
# Tests a la vez:
T011 src/reading/pool.test.ts
T012 src/reading/stars.test.ts
T013 src/reading/round.test.ts
T014 src/state/reading.test.ts

# Después, implementación independiente:
T015 src/reading/pool.ts
T016 src/reading/stars.ts
T020 src/components/NoteCard.tsx
```

## Parallel Example: User Story 3

```text
T035 src/music/plan.test.ts
T036 src/state/parts.test.ts
T037 src/router.test.ts
T038 src/course/recommend.test.ts
# y, con plan.ts hecho:
T049 piezas largas del nivel 3
T050 piezas largas del nivel 4
```

---

## Implementation Strategy

### MVP First (US1 + US2)

1. Fases 1 y 2.
2. US1: la ronda de lectura ya es útil sola. **Validar** (quickstart 1, 2, 4–6).
3. US2: repaso y recomendación. **Validar** (quickstart 3).
4. Publicable: la lectura completa.

### Incremental Delivery

1. Setup + Foundational → base lista.
2. US1 → lectura (MVP parcial).
3. US2 → repaso (MVP).
4. US3 → piezas largas por partes y 4 piezas nuevas.
5. US4 → estadísticas por camino.
6. Polish → hoja de ruta y análisis.

Cada historia se integra en `main` solo con `npm test` y `npm run build` en verde (constitución).

---

## Notes

- [P] = archivos distintos, sin dependencias pendientes.
- Las 4 piezas nuevas las revisa una persona antes de publicarse (supuesto de la spec).
- Hacer commit tras cada tarea o grupo lógico.
- Parar en cada checkpoint para validar la historia por separado.
