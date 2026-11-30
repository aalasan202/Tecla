# Data Model: Lectura y repertorio largo (013)

Todo vive en el dispositivo (`localStorage` vía `createStore`). Los stores existentes solo ganan
campos **opcionales**: no hay migración y los datos antiguos siguen siendo válidos (FR-027).

## Lectura

### `ReadingLevel` (constante, `src/reading/pool.ts`)

| Campo | Tipo | Notas |
|-------|------|-------|
| `n` | `1 \| 2 \| 3 \| 4` | Nivel del Curso |
| `notes` | `PoolNote[]` | Alturas posibles (R3) |
| `contexts` | `ReadingContext[]` | `["none"]` en 1–3; `["none", "G", "F", "D"]` en 4 |
| `targetMs` | `number` | 3000 · 2700 · 2300 · 2000 (R4) |

`PoolNote = { m: number; clef: "G" | "F" }`. La **clave de ficha** es `` `${clef}:${m}` ``.

### `ReadingRound` (en memoria, `src/reading/round.ts`)

Estados: `showing` → (`press`) → `feedback` → (`next` tras la pausa) → `showing` … → `done`.

| Campo | Tipo | Notas |
|-------|------|-------|
| `level` | `1–4` | |
| `kind` | `"round" \| "review"` | |
| `context` | `ReadingContext` | Armadura de la ronda (nivel 4) |
| `items` | `PoolNote[20]` | Elegidas con `pickNotes` (R6) |
| `answers` | `{ ok: boolean; ms: number; pressed: number }[]` | Una por nota respondida |
| `shownAt` | `number` | Del reloj inyectado |

Reglas:
- Solo la primera pulsación en `showing` cuenta; en `feedback` se ignoran (caso límite).
- Correcta ⇔ `pressed === m` (altura que suena, con la armadura aplicada).
- Pausa: 250 ms tras acierto, 1200 ms tras fallo (FR-004: < 2 s).
- Abandonar = descartar la ronda: no se guarda nada (US1-6).

**Resultado** (`ReadingResult`): `hits`, `avgMs`, `stars` (R4), `score = hits / 20`, `hard`
(hasta 3 claves de ficha: primero las falladas y después las más lentas).

### Fichas de nota → store `tecla-reading` (nuevo)

```ts
interface ReadingData {
  levels: Partial<Record<"1" | "2" | "3" | "4", {
    cards: Record<string /* "G:60" */, {
      recent: { ok: boolean; ms: number }[]; // las 5 últimas, la más nueva al final
      weak: boolean;
      fastStreak: number;
      seen: number;                          // total de apariciones
    }>;
    best?: { stars: number; hits: number; avgMs: number; at: number };
  }>>;
}
```

Reglas (R5):
- `levelMean` = media de `ms` de todas las `recent` del nivel; solo vale con ≥ 10 respuestas.
- Tras un fallo, o con `ms > 2 × levelMean`: `weak = true`, `fastStreak = 0`.
- Tras un acierto con `ms ≤ targetMs`: `fastStreak++`; con 3, `weak = false`.
- Notas débiles del nivel = fichas con `weak`.
- Validación al cargar: se descartan niveles o fichas mal formadas; `recent` se recorta a 5.

## Piezas largas

### `SongDef` (existente, ampliado)

| Campo nuevo | Tipo | Notas |
|-------------|------|-------|
| `parts?` | `[from: number, to: number][]` | Compases en base 1, inclusive. Solo en piezas incluidas de más de 32 compases |

### `Plan` (derivado, `src/music/plan.ts`)

```ts
interface Plan { bars: number; parts: { from: number; to: number }[] } // base 1
```

- `planOf(song)`: `null` si `bars ≤ 32`; si no, `song.parts` (si es válido) o `autoParts(bars)`.
- `validatePlan` (R8): contiguas, cubren `1..bars`, cada una ≤ 32 compases, 2–3 partes si
  `bars ≤ 96`.

### Store `tecla-parts` (nuevo)

```ts
interface PartsData { songs: Record<string /* songId */, { bars: number; best: number[] /* estrellas 0–3 por parte */ }> } // dentro de `songs` para poder borrar y vaciar
```

- Se escribe al detener un bucle en Tocar cuyo rango coincide con la parte (R9).
- Si `bars` no coincide con el plan actual, la entrada se ignora y se reescribe desde cero.
- Parte **superada** ⇔ `best[k] ≥ 2`. Siguiente = primera parte no superada; si no hay, la pieza
  completa.

### `LastSession` (existente, ampliado)

| Campo nuevo | Tipo | Notas |
|-------------|------|-------|
| `part?` | `number` | 1‑based; «Continuar» vuelve a esa parte |

## Estadísticas

### `Category` (derivada, `src/stats/category.ts`)

`"lessons" | "technique" | "reading" | "songs"`, calculada por `categoryOf(key, lookup)` (R13).
No se guarda.

### `Attempt` (existente, ampliado)

| Campo nuevo | Tipo | Notas |
|-------------|------|-------|
| `reading?` | `{ kind: "round" \| "review"; hits: number; avgMs: number }` | Solo rondas de lectura |

Claves nuevas: `course:reading:<n>`. Título: «Lectura · nivel n» o «Repaso · nivel n».

### `ProgressData` (existente, ampliado)

| Campo nuevo | Tipo | Notas |
|-------------|------|-------|
| `daysBy?` | `Record<day, Partial<Record<TimeBucket, number>>>` | `TimeBucket = Category \| "free"`. Segundos por día y categoría desde esta versión (R14) |

Invariante: para cada día, `Σ daysBy[day] ≤ days[day]`. La diferencia es «Sin clasificar».

### `PeriodStats` (existente, ampliado)

| Campo nuevo | Tipo | Notas |
|-------------|------|-------|
| `byCategory` | `Record<Category, { seconds; attempts; avgPlay: number \| null }>` | `avgPlay` como hoy: Tocar sin fragmentos |
| `freeSeconds` | `number` | Piano libre |
| `unclassifiedSeconds` | `number` | Tiempo de días sin desglose |

Invariante (SC-006): `Σ byCategory.seconds + freeSeconds + unclassifiedSeconds = seconds`.

## Curso

### `CourseItem` (existente, ampliado)

`| { type: "reading"; id: \`lectura-${n}\`; level: LevelN }`, primero en `level.technique`.

- `courseState`: `available` si el nivel está abierto; **no** cuenta en `progress.technique`.
- `recommend(levels, st, recent, midiOk, reading)` con
  `reading = { weak: Record<LevelN, number>; roundToday: boolean }` (R12).

## Borrar el progreso

«Borrar el progreso» vacía también `tecla-reading` y `tecla-parts`; `daysBy` se va con
`tecla-progress` (FR-028).
