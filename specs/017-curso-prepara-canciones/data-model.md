# Data Model: Un Curso que prepara para sus canciones

## Concepto (`src/course/requirements.ts`)

```ts
type Concept =
  | "dur:w" | "dur:h" | "dur:q" | "dur:8" | "dur:16"
  | "dot:h" | "dot:q" | "dot:8"
  | "rest" | "accidental" | "tie" | "anacrusis" | "chord" | "two-hands" | "tuplet" | "minor"
  | "key:0" | "key:1" | "key:-1" | "key:2"
  | "time:4/4" | "time:3/4" | "time:6/8"
  | "range:treble-low" | "range:treble-mid" | "range:treble-upper" | "range:treble-high"
  | "range:bass-low" | "range:bass-mid" | "range:bass-high";
```

Bandas en [research.md](research.md) § R2. `tuplet` no lo enseña ninguna lección.

## Cambios en tipos existentes

| Tipo | Campo nuevo | Regla |
|---|---|---|
| `Lesson` (`src/course/types.ts`) | `teaches: Concept[]` | obligatorio en toda lección |
| `Lesson` | `added?: "017"` | lecciones nuevas de esta versión (para la migración de R7) |
| `CourseItem` song | `after?: string` | id de la lección que la prepara; calculado, no escrito a mano |
| `CourseItem` song | `prepare?: { from: number; to: number; text: string }` | «compases en base 1, inclusive; `to − from + 1` entre 2 y 4»; solo en recomendadas |
| `CourseProgress` (`tecla-course`) | `opened?: Partial<Record<"2" \| "3" \| "4", true>>` | niveles que el alumno ya tuvo abiertos; nunca se borran salvo al «Borrar el progreso» |
| `SongDef` (`src/music/types.ts`) | `minor?: true` | piezas en tonalidad menor |
| `Route` courseItem | `prepare?: true` | `#curso/<itemId>/prepara` |

## Niveles abiertos

Un nivel N está abierto si: es el 1, o `unlockAll`, o se abrió por prueba, o está en `opened`, o
el anterior está abierto con todas sus lecciones superadas. Abrir un nivel lo apunta en `opened`.
Al cargar un progreso sin `opened`, se calcula con la regla anterior a 017 (ignorando lecciones
`added: "017"`) y se guarda.
