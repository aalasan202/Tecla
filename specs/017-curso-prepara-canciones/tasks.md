---
description: "Lista de tareas de Un Curso que prepara para sus canciones (017)"
---

# Tasks: Un Curso que prepara para sus canciones

**Input**: Documentos de diseño en `specs/017-curso-prepara-canciones/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/course-requirements.md](contracts/course-requirements.md), [quickstart.md](quickstart.md)

**Tests**: SÍ. La comprobación de requisitos es en sí un requisito (US2), y la constitución (Principio
II) exige tests en `src/course/` y `src/state/`. Tests antes que implementación.

**Organization**: por historia de usuario. US2 (la comprobación) va primero porque es la que mide
US1 y US3.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: se puede hacer en paralelo (archivo distinto y sin depender de tareas pendientes).
- **[Story]**: historia a la que pertenece.

---

## Phase 1: Setup (Shared Infrastructure)

- [X] T001 [P] En `src/music/types.ts`, añadir `SongDef.minor?: true` con el comentario «Tonalidad menor (017): no se deduce de las notas».
- [X] T002 [P] En `src/course/types.ts` ([data-model.md](data-model.md)): `Lesson.teaches: Concept[]` (importando el tipo de `./requirements`), `Lesson.added?: "017"`; en la variante `song` de `CourseItem`, `after?: string` y `prepare?: { from: number; to: number; text: string }` («compases en base 1, inclusive; `to − from + 1` entre 2 y 4»); `CourseProgress.opened?: Partial<Record<"2" | "3" | "4", true>>`.
- [X] T003 [P] Crear `src/course/requirements.ts` con el tipo `Concept` y `RANGE_BANDS` de [data-model.md](data-model.md) y [research.md](research.md) § R2, y las firmas de `requirementsOf`, `taughtUpTo` y `missing` ([contrato § 1](contracts/course-requirements.md)) sin lógica.

---

## Phase 2: Foundational (Blocking Prerequisites)

- [X] T004 En `src/course/content.ts`, añadir el parámetro `teaches: Concept[]` (y `added?`) a `lesson(...)` y rellenar `teaches` en las 23 lecciones actuales según lo que enseñan hoy (por ejemplo, «Pentagrama»: `range:treble-mid`; «La clave de fa»: `range:bass-mid`; «El pulso»: `dur:q`, `dur:h`, `time:4/4`; «Corcheas»: `dur:8`; «Armaduras»: `key:1`, `key:-1`; «Las dos manos a la vez»: `two-hands`; «Qué es un acorde»: `chord`; «El compás de 6/8»: `time:6/8`; «Semicorcheas»: `dur:16`). `key:0`, `dur:w` y `rest` en las del nivel 1 que los explican. Sin cambiar ningún orden todavía.
- [X] T005 [P] En `src/music/songs.ts` y `src/music/repertoire.ts`, marcar `minor: true` en *Para Elisa* (`elisa`, `elisa2`) y *Greensleeves* (`greensleeves`, `greensleeves-completa`), sin tocar sus notas.

**Checkpoint**: `npm run build` pasa.

---

## Phase 3: User Story 2 - Un test que vigila el Curso (Priority: P1) 🎯 MVP

**Goal**: una comprobación que dice qué canción pide qué concepto no enseñado.

**Independent Test**: inyectar una canción con corchea con puntillo en el nivel 1 → falla con su
nombre y `dot:8` ([quickstart.md](quickstart.md) § 1).

### Tests (deben fallar primero)

- [X] T006 [P] [US2] Crear `src/course/requirements.test.ts`, describe «requirementsOf», con canciones sintéticas (`SongDef` mínimas):
  - `[[60,1],[60,1],[60,2]]` → `dur:q`, `dur:h`, `time:4/4`, `key:0`, `range:treble-mid`; sin `tie` ni `accidental`.
  - `[[60,1.5],[60,0.5],[60,2]]` → `dot:q`, `dur:8`.
  - `[[60,3],[60,1]]` → `dot:h`.
  - `[[60,0.75],[60,0.25],...]` → `dot:8`, `dur:16`.
  - Una nota de 6 pulsos en 4/4 → `tie`.
  - `[[61,1],[60,1],...]` → `accidental`; con `key: 2`, `[[66,1]]` → `key:2` y sin `accidental`.
  - `[[0,2],[64,1],[62,1],...]` en `bar: 3` → `anacrusis` y `time:3/4`.
  - Mano derecha con 74 y 83 → `range:treble-high`; mano izquierda con 38 → `range:bass-low`; con 60 → `range:bass-high`.
  - `time: "6/8"` → `time:6/8`; `l` presente → `two-hands`; acorde en `l` → `chord`; `minor: true` → `minor`.
- [X] T007 [US2] En el mismo archivo, describe «comprobación del Curso» (contrato § 1): para cada nivel N de `LEVELS`, toda canción de `LEVELS[N].songs` cumple `missing(song, taughtUpTo(LEVELS, N))` vacío, y todo ejercicio de `LEVELS[N].test` cumple `missing(ex, taughtUpTo(LEVELS, N − 1))` vacío; `expect` con mensaje `"<título> (nivel N) pide: <conceptos>"`. Y un caso negativo: `missing` de una canción sintética con `dot:8` frente a `taughtUpTo(LEVELS, 1)` devuelve `["dot:8"]`.

### Implementación

- [X] T008 [US2] Implementar `requirementsOf` en `src/course/requirements.ts` con `buildScore` y `engrave` ([research.md](research.md) § R1–R2): recorrer `engrave(score).hands` y sus figuras; bandas por `clef` y altura MIDI de cada `EngravedKey` (desde `noteId` → `score.notes`); `key:<n>` de `score.keys`; anacrusa con la primera nota (`min s` de `score.notes`) en `0 < s < score.bar`. Hace pasar T006.
- [X] T009 [US2] Implementar `taughtUpTo` (unión de `teaches` de las lecciones de los niveles 1…N) y `missing` en `src/course/requirements.ts`. Ejecutar T007: **se espera que falle** y su salida es la lista de huecos que cierran US1 y US3. Anotar la lista en un comentario al principio del test hasta que pase.

**Checkpoint**: T006 pasa; T007 falla solo por los huecos conocidos ([research.md](research.md) § R5).

---

## Phase 4: User Story 1 - Ninguna canción pide algo no enseñado: niveles 1 y 2 (Priority: P1)

**Goal**: el nivel 1 enseña el puntillo antes de la *Oda*; la *Oda con acordes* pasa al nivel 3;
ningún alumno pierde niveles abiertos.

**Independent Test**: T007 pasa para los niveles 1 y 2; un progreso antiguo con el nivel 2 abierto
lo conserva ([quickstart.md](quickstart.md) § 2–3).

### Tests (deben fallar primero)

- [X] T010 [P] [US1] En `src/course/state.test.ts`: con `opened: { "2": true }` y sin lecciones del nivel 1 superadas, el nivel 2 está abierto; `legacyOpened` ignora las lecciones `added: "017"` y la que cambia de nivel («El puntillo» cuenta con su estrella guardada); un progreso nuevo sin «El puntillo» no abre el nivel 2.

### Implementación

- [X] T011 [US1] En `src/course/content.ts`: mover `lesson("puntillo", …)` de U2 a U1 justo antes de `hito("oda")` (mismo id `l-puntillo`, `teaches: ["dot:q", "dur:8"]`, `added` no); añadir a «Redondas y silencios» una página de blanca con puntillo y `dot:h` a su `teaches`; mover `hito("oda-acordes")` de U3 a U4, justo después de «Las dos manos a la vez».
- [X] T012 [US1] En `src/course/state.ts` (research R7, contrato § 3): `courseState` trata `cp.opened?.[n]` como abierto; exportar `openedLevels(levels, cp)` y `legacyOpened(levels, cp)` (regla anterior: `lessonsPassed` sin las lecciones `added: "017"`). Hace pasar T010.
- [X] T013 [US1] En `src/state/useCourse.ts`: al cargar, si `opened` es `undefined`, guardar `legacyOpened`; después, cada vez que el estado tenga un nivel abierto que no esté en `opened`, apuntarlo. En `src/screens/SettingsScreen.tsx`, «Borrar el progreso» ya borra `tecla-course` entero (comprobar).

**Checkpoint**: T007 ya no falla por canciones de los niveles 1 y 2.

---

## Phase 5: User Story 3 - Lecciones nuevas en los niveles 3 y 4 (Priority: P1)

**Goal**: cerrar los huecos de los niveles 3 y 4 con lecciones, páginas y recomendadas nuevas, en el
orden de [research.md](research.md) § R5.

**Independent Test**: T007 pasa entero; cada lección nueva se supera con 2★ en el teclado en
pantalla ([quickstart.md](quickstart.md) § 2).

### Implementación

- [X] T014 [P] [US3] En `src/course/exercises.ts`, ejercicios nuevos (ids `ej-…` nuevos, en `EXERCISES` para su validación), cortos (4–8 compases) y superables con el teclado en pantalla:
  - `AGUDAS`: melodía en Do5–Si5 (mano derecha).
  - `ALTERACIONES`: fragmento del arranque de *Para Elisa* (Mi5–Re♯5) con un becuadro dentro del compás.
  - `PROLONGACION`: notas ligadas por encima de la barra.
  - `PULGAR`: fragmento del *Minueto* con paso del pulgar (digitación escrita).
  - `CORCHEA_PUNTILLO`: ritmo de *Greensleeves* en 6/8 (corchea con puntillo y semicorchea).
  - `MENOR`: escala o melodía corta en La menor con el Sol♯ y en Re mayor (2♯).
  - `CLAVE_FA_EXTREMOS`: mano izquierda en Do2–Mi2 y La3–Re4.
- [X] T015 [US3] En `src/course/content.ts`, lecciones nuevas con `added: "017"`, una o dos páginas (texto con marcas de nota, `staff` y/o `keys`) y su `teaches`:
  - Nivel 3: «Más arriba en clave de sol» (`range:treble-high`), «Pasar el pulgar en una melodía» (sin concepto nuevo de partitura; `teaches: []`), «Sostenidos, bemoles y becuadros» (`accidental`).
  - Nivel 4: «Corchea con puntillo y semicorchea» (`dot:8`), «Dos sostenidos y tonalidad menor» (`key:2`, `minor`), «Clave de fa: más grave y más agudo» (`range:bass-low`, `range:bass-high`).
- [X] T016 [US3] En `src/course/content.ts`, páginas nuevas en lecciones existentes: «El compás de 3/4» + anacrusa (`anacrusis`), «Ligaduras y frases» + ligadura de prolongación (`tie`).
- [X] T017 [US3] En `src/course/content.ts`, reordenar U4 y U5 como en [research.md](research.md) § R5 y añadir los hitos: nivel 3 *Oda con acordes*, *Canción de cuna* (`cuna`), *Noche de paz* (`nochedepaz`), *Minueto* (`minueto`), *Para Elisa* (`elisa`); nivel 4 *Rema, rema* (`rema`), *Greensleeves* (`greensleeves`), *Canon* (`canon`). Ajustar `HITO_IDS` / `songsOf` para que una pieza recomendada no salga además como no recomendada.
- [X] T018 [US3] En `src/course/exercises.ts`, ampliar las pruebas (research R8, FR-009a): `TEST_U2` con un ejercicio de ritmo con negra con puntillo y corchea; `TEST_N4` con cinco ejercicios cortos (agudas, alteraciones, prolongación, pulgar, anacrusa). `TEST_N3` sin cambios.
- [X] T019 [US3] Ejecutar T007 y cerrar cualquier hueco que quede añadiendo páginas o `teaches` a la lección que corresponda (sin quitar canciones). T007 pasa.

**Checkpoint**: `npm test` pasa entero, incluida la comprobación de todo el Curso.

---

## Phase 6: User Story 4 - Ejercicios con la canción que viene (Priority: P2)

**Goal**: el ejercicio de cada lección inmediatamente anterior a una canción recomendada usa un
fragmento real de ella.

- [X] T020 [US4] En `src/course/exercises.ts`, cambiar el contenido (no el id) de los ejercicios de las lecciones que preceden a un hito por un fragmento de ese hito, como mínimo: «El pulso» → *Cinco dedos*, «El puntillo» → compases 3–4 de la *Oda*, «Corcheas» → *Martinillo*, «Notas fuera de la posición» → *Old MacDonald*, «Cambiar de posición» → *Susana*, «Las dos manos a la vez» → *Oda con acordes*, «El pedal» → *Canción de cuna*, «Ligaduras y frases» → *Noche de paz*, «El compás de 6/8» → *Rema*, «Arpegios» → *Canon*. Los de T014 ya lo hacen. Cada ejercicio sigue pasando la validación de `EXERCISES` y la comprobación (T007).

---

## Phase 7: User Story 5 - «Prepara» antes de cada canción recomendada (Priority: P2)

**Goal**: abrir la canción con el bucle en sus compases difíciles, sin efecto en el avance.

**Independent Test**: *Oda* → «Prepara» abre con el bucle puesto; tocarla no cambia estrellas
([quickstart.md](quickstart.md) § 4).

### Tests (deben fallar primero)

- [X] T021 [P] [US5] En `src/router.test.ts`: `#curso/hito-oda/prepara` ⇄ `{ name: "courseItem", itemId: "hito-oda", prepare: true }`.
- [X] T022 [P] [US5] En `src/course/recommend.test.ts` (research R6): una canción recomendada con `after` cuya lección no está hecha no se propone; con la lección hecha, sí. Y en `src/course/requirements.test.ts`: toda canción recomendada tiene `prepare` con `1 ≤ from ≤ to ≤ compases` y «`to − from + 1` entre 2 y 4».

### Implementación

- [X] T023 [US5] En `src/router.ts`, ruta `prepara` (parse y `hrefFor`). Hace pasar T021.
- [X] T024 [US5] En `src/course/content.ts`, `split` calcula `after` (última lección anterior de la unidad) y `hito(songId, prepare)` lleva los compases y el texto de cada recomendada (elegidos mirando la partitura; por ejemplo, *Oda*: compases 3–4, «la negra con puntillo y la corchea»; *Para Elisa*: compases 1–3, «el Re♯ y el becuadro»).
- [X] T025 [US5] En `src/course/recommend.ts`, excluir de `pending` las canciones con `after` cuya lección no esté `done`. Hace pasar T022.
- [X] T026 [US5] En `src/screens/LessonScreen.tsx`, prop `prepare?: { from; to; text }`: `Practice` con `initialLoop={{ from: from − 1, to: to − 1 }}`, pista con `text` en los tres pasos, sin `onPlayResult` de estrellas del Curso ni de partes, título «Prepara: <canción>» y un enlace «Tocar entera» a la ruta normal.
- [X] T027 [US5] En `src/screens/CourseItem.tsx`, con `route.prepare` y una canción con `prepare`, pasar `prepare` a `LessonScreen`; en `src/screens/CourseMap.tsx`, en las filas de canciones recomendadas con `prepare`, un enlace secundario «Prepara» a `hrefFor({ name: "courseItem", itemId, prepare: true })`.
- [X] T028 [P] [US5] En `src/styles.css`, estilo del enlace «Prepara» en la fila del mapa.

---

## Phase 8: Polish & Cross-Cutting Concerns

- [X] T029 Ejecutar `npm test` y `npm run build`; corregir lo que falle.
- [X] T030 Recorrer [quickstart.md](quickstart.md) con «Desbloquear todo» en `npm run dev`.
- [X] T031 [P] En `old_docs/ROADMAP.md`, marcar con ✅ los puntos de la v0.9.1 cuando T030 pase.

---

## Dependencies & Execution Order

- **Setup (1)** → **Foundational (2)** → **US2 (3)**: la comprobación da la lista de huecos.
- **US1 (4)** y **US3 (5)** cierran esos huecos; US3 depende de US1 (orden de `content.ts`).
- **US4 (6)** tras US3 (los hitos nuevos ya existen).
- **US5 (7)** tras US3 (necesita los hitos y su orden); T021–T023 pueden adelantarse.
- **Polish (8)** al final.

`content.ts` y `exercises.ts` se tocan en casi todas las fases: esas tareas van en secuencia.

### Parallel Opportunities

- Setup: T001, T002, T003.
- Foundational: T005 en paralelo con T004.
- US1: T010 en paralelo con T011.
- US3: T014 en paralelo con T015–T016 (archivos distintos).
- US5: T021, T022 y T028 en paralelo.

## Parallel Example: Setup

```text
Task: "T001 SongDef.minor en src/music/types.ts"
Task: "T002 tipos en src/course/types.ts"
Task: "T003 esqueleto de src/course/requirements.ts"
```

---

## Implementation Strategy

### MVP First (US2 + US1)

1. Fases 1–3: la comprobación existe y muestra los huecos.
2. Fase 4: nivel 1 arreglado y progreso protegido.
3. Validar: la *Oda* llega después del puntillo.

### Incremental Delivery

1. US2 → comprobación.
2. US1 → niveles 1 y 2.
3. US3 → niveles 3 y 4; la comprobación pasa entera.
4. US4 → ejercicios con fragmentos.
5. US5 → «Prepara».

---

## Notes

- No cambian ids de lecciones, ejercicios ni canciones existentes; solo su contenido u orden.
- Sin dependencias nuevas.
- Hacer commit al terminar cada fase.
