# Data Model: Control sobre el pentagrama

Esta funcionalidad no guarda datos nuevos en el dispositivo: no hay stores nuevos ni campos
nuevos en `tecla-progress` ni en `tecla-history`. Todo el estado vive en memoria mientras dura la
práctica de una pieza.

## Estado de la práctica (`Practice`)

| Campo | Tipo | Significado |
|---|---|---|
| `phase` | `"idle" \| "running" \| "paused"` | Sustituye a `running: boolean`. `paused` solo existe en Escuchar y Aprender. |
| `startAt` | `number \| null` (ref, pulsos) | Punto de partida elegido arrastrando sin empezar (FR-013). `null` = principio de la pieza o del bucle. |
| `startedAt` | `number \| null` (ref, ms) | Ya existía. Ahora se pone a `null` al pausar y se vuelve a fijar al reanudar (FR-017). |

### Transiciones

```text
          Empezar / toque*            Pausa / toque            Continuar / toque
  idle ───────────────────▶ running ───────────────▶ paused ─────────────────▶ running
   ▲                          │  ▲                     │
   │      Parar / fin         │  │   arrastre          │ arrastre (sigue en pausa)
   └──────────────────────────┘  └──── (pasa a paused) ┘
   ▲                                                   │
   └────────────────────── Parar ──────────────────────┘

  * El toque sin empezar no arranca la práctica: marca compases si el bucle está activo.
  Arrastre en idle: fija startAt; sigue en idle.
  Tocar: solo idle ⇄ running (Empezar/Parar); los gestos no cambian nada.
  Cambiar de paso, pieza, manos, «A tempo» o bucle: vuelve a idle y borra startAt.
```

## Estado del motor (`Lesson`)

| Campo | Tipo | Significado |
|---|---|---|
| `paused` | `boolean` (público, solo lectura) | En pausa: `running` sigue en `true`, no hay fotograma ni temporizadores y las teclas no se juzgan. |
| `heldAt` | `number` (privado, pulsos) | Posición guardada al pausar o fijada por `seek`. En Escuchar es el pulso global (vueltas del bucle incluidas); en Aprender a tempo, `pos`; en Aprender libre, el pulso desde el que se reanuda. |
| `skipped` | `boolean` (público, solo lectura) | Aprender: hubo un salto hacia delante en esta pasada. Si es `true`, el resultado no se registra como intento (research R11). Se borra en `start()` y en cada repetición del bucle. |

Lo existente (`rt[]`, `gi`, `mistakes`, `rep`, `closed`, `reps`) no cambia de forma; `seek`
solo reescribe `rt[].played`/`rt[].done` y `gi` según research R5.

### Reglas de validación

- `seek(b)` siempre deja la posición en el inicio de una nota del rango practicado
  (`start0 ≤ s < end`); nunca fuera del bucle (FR-011, SC-005).
- En Tocar, `pause`, `resume` y `seek` no cambian ningún campo (FR-014, SC-006).
- Pausar y reanudar no cambian `rep`, `closed`, `reps`, `mistakes` ni `rt[].done` (FR-002,
  FR-017).

## Funciones puras nuevas

| Función | Módulo | Entrada → salida |
|---|---|---|
| `Layout.beatAt(x)` | `src/music/layout.ts` | x de la partitura → pulso (inversa de `xAt`). |
| `isDrag(dx, dy)` | `src/engine/scrub.ts` | desplazamiento del puntero en px de pantalla → `true` si supera el umbral de 10 px. |
| `scrubX(x0, dx, scale, min, max)` | `src/engine/scrub.ts` | x de la línea al empezar, desplazamiento del dedo y límites → x de la línea durante el arrastre. |
