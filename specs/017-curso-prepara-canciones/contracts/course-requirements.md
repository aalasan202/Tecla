# Contrato: requisitos del Curso y «Prepara»

## 1. Requisitos — `src/course/requirements.ts`

```ts
export type Concept = /* ver data-model.md */;
export const RANGE_BANDS: { id: Concept; clef: "treble" | "bass"; low: number; high: number }[];
export function requirementsOf(song: SongDef): Set<Concept>;
export function taughtUpTo(levels: Level[], n: LevelN): Set<Concept>;
/** Conceptos que una canción pide y no se han enseñado hasta su nivel; vacío si cumple. */
export function missing(song: SongDef, taught: Set<Concept>): Concept[];
```

Comprobación (`requirements.test.ts`), para cada nivel N:
- toda canción de `LEVELS[N].songs` → `missing(song, taughtUpTo(N))` vacío;
- todo ejercicio de `LEVELS[N].test` → `missing(ex, taughtUpTo(N − 1))` vacío;
- mensaje de fallo: `"<título> (nivel N) pide: <conceptos>"`.

## 2. Contenido — `src/course/content.ts`

- `lesson(id, block, title, exercise, pages, teaches, added?)`.
- `split` calcula `after` para cada canción recomendada: la última lección anterior en la unidad.
- `hito(songId, prepare?)`.

## 3. Estado — `src/course/state.ts`

- `courseState` trata `cp.opened[n]` como abierto.
- `openedLevels(levels, cp)` → niveles abiertos según la regla vigente, para apuntarlos.
- `legacyOpened(levels, cp)` → niveles abiertos ignorando lecciones `added: "017"` (migración).
- `useCourse` apunta en `opened` los niveles abiertos (y la migración, una vez).

## 4. Recomendación — `src/course/recommend.ts`

Una canción con `after` no está pendiente para la recomendación hasta que `st.items[after]` esté
`done`.

## 5. «Prepara» — rutas y pantallas

- `src/router.ts`: `#curso/<itemId>/prepara` ⇄ `{ name: "courseItem", itemId, prepare: true }`.
- `src/screens/CourseMap.tsx`: fila de canción recomendada con `prepare` → enlace secundario
  «Prepara» a esa ruta.
- `src/screens/CourseItem.tsx`: con `prepare`, `LessonScreen` recibe
  `prepare={{ from, to, text }}`.
- `src/screens/LessonScreen.tsx`: con `prepare`, `Practice` recibe
  `initialLoop={{ from: from − 1, to: to − 1 }}`, la pista con `text` y sin `record` de estrellas
  del Curso; título «Prepara: <canción>» y un enlace «Tocar entera».
