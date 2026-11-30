# Contratos: Lectura y repertorio largo (013)

Interfaces entre la lógica pura y la interfaz, y rutas nuevas. Tipos en
[data-model.md](../data-model.md).

## 1. Lectura (`src/reading/`, puro)

```ts
// pool.ts
export const READING_LEVELS: Record<LevelN, ReadingLevel>;
export function spell(note: PoolNote, context: ReadingContext): { step: string; alter: number; written: -1 | 0 | 1 | null };

// weak.ts
export function updateCard(card: Card | undefined, answer: { ok: boolean; ms: number }, levelMean: number | null, targetMs: number): Card;
export function levelMean(cards: Record<string, Card>): number | null; // null con < 10 respuestas
export function weakKeys(cards: Record<string, Card>): string[];
export function pickNotes(pool: PoolNote[], cards: Record<string, Card>, kind: "round" | "review", rand: () => number): PoolNote[]; // 20

// round.ts
export class ReadingRound {
  constructor(opts: { level: LevelN; kind: "round" | "review"; items: PoolNote[]; context: ReadingContext; now: () => number });
  readonly state: "showing" | "feedback" | "done";
  readonly current: PoolNote | null;
  /** Devuelve si contó y si acertó; ignora pulsaciones fuera de "showing". */
  press(m: number): { counted: boolean; ok: boolean; correct: number };
  /** Pasa a la siguiente nota (la interfaz lo llama tras la pausa). */
  next(): void;
  result(): ReadingResult; // solo en "done"
}

// stars.ts
export const PAUSE_MS: { hit: 250; miss: 1200 };
export function readingStars(hits: number, avgMs: number, targetMs: number): 0 | 1 | 2 | 3;
```

Garantías probadas:
- `pickNotes` nunca repite la misma clave de ficha seguida; en repaso con ≥ 3 débiles, ≥ 15 de
  20 son débiles.
- `readingStars(19, target, target) === 3`; `(19, target + 1, target) === 2`; `(16, …) === 2`;
  `(12, …) === 1`; `(11, …) === 0`.
- `updateCard`: un fallo marca débil; 3 aciertos rápidos seguidos la desmarcan.

## 2. Planes (`src/music/plan.ts`, puro)

```ts
export const LONG_BARS = 32;
export function planOf(song: SongDef): Plan | null;
export function autoParts(bars: number): { from: number; to: number }[];
export function validatePlan(parts: { from: number; to: number }[], bars: number): string[]; // errores
export function nextPart(plan: Plan, best: number[]): number | "full"; // 1‑based
```

Garantías probadas:
- `autoParts(33..48)` → 2 partes; `(49..96)` → 3; `(97..)` → `⌈bars/32⌉`; ninguna > 32; cubren
  todo sin huecos.
- `planOf` devuelve `null` para todas las piezas actuales del repertorio (≤ 32 compases).

## 3. `Practice` (props nuevas)

```ts
/** Bucle puesto al entrar (base 0). El alumno puede cambiarlo. */
initialLoop?: { from: number; to: number };
/** Al detener un bucle en Tocar: mejor repetición, rango usado y manos. */
onLoopResult?(best: LessonResult, range: { from: number; to: number }, hands: HandChoice): void;
```

Sin estas props, `Practice` se comporta exactamente como hoy.

## 4. Estadísticas (`src/stats/`, puro)

```ts
// category.ts
export type Category = "lessons" | "technique" | "reading" | "songs";
export function categoryOf(key: PieceKey, itemType: (itemId: string) => CourseItem["type"] | null): Category;

// period.ts (ampliado)
export function periodStats(period, days, h, today?, opts?: { daysBy?; categoryOf? }): PeriodStats; // + byCategory, freeSeconds, unclassifiedSeconds

// state/progress.ts (ampliado)
export function addPractice(seconds: number, bucket?: TimeBucket, now?: Date): void; // sin bucket: solo el total (compatibilidad)
```

## 5. Curso

```ts
// recommend.ts
export function recommend(levels, st, recent, midiOk, reading?: { weak: Partial<Record<LevelN, number>>; roundToday: boolean }): Recommendation | null;
// Recommendation gana `part?: number` y `review?: true`.
```

## 6. Rutas (por hash)

| Ruta | Pantalla |
|------|----------|
| `#curso/lectura-<n>` | Lectura del nivel n (ruta de elemento existente) |
| `#curso/lectura-<n>/repaso` | Empieza directamente una ronda de repaso |
| `#leccion/<id>` | Pieza corta: práctica. Pieza larga: **vista del plan** |
| `#leccion/<id>/parte/<k>` | Práctica de la parte k (1‑based) con el bucle puesto |
| `#leccion/<id>/completa` | Pieza larga completa |

El filtro por camino del Historial no tiene ruta propia: no se guarda. `parseRoute` acepta las rutas antiguas sin cambios; una parte fuera de rango lleva a la vista del
plan.
