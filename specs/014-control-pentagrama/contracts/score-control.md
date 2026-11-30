# Contrato: control de la práctica desde la partitura

Interfaces entre el motor (`src/engine/lesson.ts`), la pantalla de práctica
(`src/components/Practice.tsx`) y la partitura (`src/components/ScoreView.tsx`). Son internas
(no hay API pública), pero fijan qué hace cada parte para que se puedan probar por separado.

## 1. Motor: `Lesson`

```ts
class Lesson {
  running: boolean;            // como hoy; sigue en true durante la pausa
  readonly paused: boolean;    // NUEVO
  readonly skipped: boolean;   // NUEVO: Aprender con salto hacia delante en esta pasada

  start(from?: number): void;  // CAMBIA: `from` en pulsos; Tocar lo ignora
  pause(): boolean;            // NUEVO
  resume(): boolean;           // NUEVO
  seek(beat: number): number | null; // NUEVO
  position(): number;          // NUEVO: pulso de la línea de tiempo ahora
  bounds(): [number, number];  // NUEVO: [primera nota, última nota] del rango practicado
}
```

| Método | Precondición | Efecto | Devuelve |
|---|---|---|---|
| `pause()` | `running && !paused && mode !== "play"` | Cancela fotograma y temporizadores, `release()`, limpia la guía y las marcas «now» de Escuchar, guarda la posición. Marcas de Aprender intactas. | `true`; `false` si no se cumple la precondición (sin efectos). |
| `resume()` | `running && paused` | Reanuda desde la posición guardada sin margen ni cuenta atrás (research R2, R3). | `true`; `false` si no estaba en pausa. |
| `seek(b)` | `mode !== "play"` | Coloca la práctica en la primera nota con `s ≥ b` dentro del rango (o la última). Si `running`, queda en pausa. Si no, no cambia nada salvo dejar la línea en el destino (lo usa `Practice` para el punto de partida). | Pulso del destino; `null` en Tocar. |
| `position()` | — | — | Escuchar: pulso actual (o guardado en pausa). Aprender a tempo: `pos`. Aprender libre: inicio del grupo pendiente o el destino del último `seek`. Sin empezar: `start0`. |
| `bounds()` | — | — | Inicio de la primera y de la última nota con `start0 ≤ s < end`. |
| `input(m)` | — | En pausa: suena y se ilumina, sin juicio (como sin empezar). | — |

**Invariantes probadas**:
- `pause(); resume()` en cualquier instante de Escuchar: la siguiente nota que suena es la que
  habría sonado, a la misma distancia en pulsos.
- `pause(); resume()` en Aprender: `result()` idéntico al de no haber pausado.
- `seek` con bucle: `start0 ≤ position() < end` siempre; el contador de repeticiones no cambia.
- En Tocar: `pause()`, `resume()` y `seek()` no tienen efecto observable en `host` ni en
  `result()`.

## 2. Partitura: `ScoreView`

Nueva prop opcional; sustituye a `onMeasure` (que pasa a ser un uso de `onTap`).

```ts
interface ScoreGestures {
  /** Toque o clic corto. `measure` es el compás bajo el puntero (base 0). */
  onTap(measure: number): void;
  /** Se puede arrastrar ahora. Si es null, el arrastre no hace nada. */
  scrub: {
    /** x de la línea al empezar el arrastre (coordenadas de la partitura). */
    origin(): number;
    /** Límites de la línea durante el arrastre (x de la primera y la última nota del rango). */
    min: number;
    max: number;
    /** Ha empezado un arrastre (pasó el umbral): la interfaz pausa y silencia. */
    onStart(): void;
    /** Se soltó en la x dada; la interfaz hace seek y coloca la línea en el destino. */
    onEnd(x: number): void;
  } | null;
}

interface StaffProps {
  // …lo de hoy, sin onMeasure
  gestures?: ScoreGestures | null; // null/undefined: sin gestos (como hoy, se puede mirar)
  locked?: boolean;                // Tocar en marcha: ni gestos ni desplazamiento (R9)
}
```

**Reglas** (research R8):
- Botón principal del ratón, dedo o lápiz; captura de puntero desde `pointerdown`.
- `isDrag(dx, dy)` decide: menos de 10 px al levantar → `onTap`; más → arrastre.
- Durante el arrastre: `x = scrubX(origin, dx, scale, min, max)`; `scrollTo(x, false)` y
  `setPlayhead(x)` directamente en el DOM, sin re-render.
- `pointercancel` termina el arrastre como `onEnd` en la última x.
- Con `gestures`, el contenedor lleva `touch-action: pan-y`; con `locked`, `touch-action: none`
  y sin desplazamiento horizontal.

## 3. Pantalla de práctica: `Practice`

Cómo decide qué hace cada gesto (aclaraciones 1–5):

| Paso y fase | Toque | Arrastre | Botones |
|---|---|---|---|
| Escuchar/Aprender, `idle`, bucle activo | marca compás (`tapMeasure`) | fija `startAt` | Empezar |
| Escuchar/Aprender, `idle`, sin bucle | nada | fija `startAt` | Empezar |
| Escuchar/Aprender, `running` | pausa | pausa + `seek` | Pausa · Parar |
| Escuchar/Aprender, `paused` | continúa | `seek` (sigue en pausa) | Continuar · Parar |
| Tocar, `idle` | marca compás si hay bucle | nada (se puede mirar como hoy) | Empezar |
| Tocar, `running` | nada (`locked`) | nada (`locked`) | Parar |

- El botón principal en Escuchar/Aprender llama a la misma función que el toque.
- Parar: como hoy (`stop`, `saveAttempt`, `reset`) y además borra `startAt`.
- En pausa, la barra de estado muestra «En pausa · toca la partitura para seguir».
- `finish` de Aprender con `l.skipped`: muestra el resultado, pero no llama a `recordAttempt`.
