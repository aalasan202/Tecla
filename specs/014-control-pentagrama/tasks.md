---
description: "Lista de tareas de Control sobre el pentagrama (014)"
---

# Tasks: Control sobre el pentagrama

**Input**: Documentos de diseño en `specs/014-control-pentagrama/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/score-control.md](contracts/score-control.md), [quickstart.md](quickstart.md)

**Tests**: SÍ. La constitución (Principio II) exige tests para todo cambio en `src/engine/` y
`src/music/`. Los tests se escriben antes de la implementación y deben fallar primero. Usan el
`fakeHost` de `src/engine/testHost.ts` (reloj manual `clock.t`) y `vi.useFakeTimers()` donde el
motor programa temporizadores. Gestos y botones se verifican a mano ([quickstart.md](quickstart.md)).

**Organization**: por historia de usuario (US1–US3 de la spec).

**Nota de implementación**: los tests del motor de T006, T012–T014 y T020–T022 están en `src/engine/lesson.control.test.ts` (archivo propio con sus utilidades) en lugar de añadirse a `lesson.test.ts`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: se puede hacer en paralelo (archivo distinto y sin depender de tareas pendientes).
- **[Story]**: historia a la que pertenece.

Las rutas son relativas a la raíz del repositorio.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: tipos compartidos y módulo nuevo vacío. Lo existente sigue compilando.

- [X] T001 [P] En `src/music/types.ts`, añadir a `Layout` el método `beatAt(x: number): number` con el comentario «Pulso bajo la x de la partitura: inversa de `xAt` (misma interpolación por anclajes)». Dejar `src/music/layout.ts` devolviendo una implementación provisional que lance `Error("beatAt: sin implementar")`, para que compile.
- [X] T002 [P] Crear `src/engine/scrub.ts` con las firmas y comentarios de [data-model.md](data-model.md) § Funciones puras, todavía sin lógica:
  - `export const DRAG_THRESHOLD = 10;` («px de pantalla; la especificación pide 8–10»).
  - `export function isDrag(dx: number, dy: number): boolean`.
  - `export function scrubX(x0: number, dx: number, scale: number, min: number, max: number): number`.
- [X] T003 [P] En `src/components/scoreTypes.ts`, añadir la interfaz `ScoreGestures` de [contracts/score-control.md](contracts/score-control.md) § 2 (`onTap(measure)`, `scrub: { origin(); min; max; onStart(); onEnd(x) } | null`) y a `StaffProps` las props opcionales `gestures?: ScoreGestures | null` y `locked?: boolean`. Mantener `onMeasure` de momento (se retira en T010).

**Checkpoint**: `npm run build` pasa.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: conversión x → pulso, reglas de gesto, consultas de posición del motor y la
infraestructura de gestos de la partitura (con el toque ya funcionando para el bucle), sin cambiar
aún el comportamiento de la práctica.

**⚠️ CRITICAL**: ninguna historia empieza antes de terminar esta fase.

### Tests (deben fallar primero)

- [X] T004 [P] En `src/music/layout.test.ts`, describe «beatAt»:
  - Para todas las piezas de `src/music/songs.ts` (vía `buildScore`), y para cada nota `n`: `beatAt(n.x)` ≈ `n.s` (tolerancia 1e-6).
  - Para pulsos intermedios (`s + 0.37`) dentro de la pieza: `beatAt(xAt(b))` ≈ `b`.
  - Fuera de rango (antes del primer anclaje y después del último) extrapola con `px` y sigue siendo creciente.
- [X] T005 [P] Crear `src/engine/scrub.test.ts`:
  - `isDrag`: `(0,0)`, `(9,0)`, `(6,7)` (módulo < 10) → `false`; `(10,0)`, `(-12,0)`, `(0,11)` → `true`.
  - `scrubX(x0, dx, scale, min, max)` = `clamp(x0 − dx/scale, min, max)`: arrastrar a la derecha (dx > 0) retrocede; con `scale = 0.5` el desplazamiento se duplica; recorta a `min` y `max`.
- [X] T006 [P] En `src/engine/lesson.test.ts`, describe «position y bounds» (contrato § 1):
  - Sin empezar: `position()` = inicio del rango (0, o `loop.from * bar` con bucle).
  - `bounds()` = `[s de la primera nota, s de la última nota]` con `start0 ≤ s < end`; con bucle, solo notas del fragmento.
  - Escuchar en marcha: tras avanzar el reloj `k` pulsos (más los 300 ms de margen), `position()` ≈ `k`.
  - Aprender libre: `position()` = `s` del grupo pendiente; tras acertar el primer grupo, el del segundo.
  - Aprender a tempo: `position()` = `pos` del cursor.

### Implementación

- [X] T007 [P] Implementar `beatAt(x)` en `src/music/layout.ts` (research R7): búsqueda binaria sobre los mismos `anchors` que `xAt` (ordenados por x, que crece con el pulso), interpolación lineal entre anclajes y extrapolación con `px` antes del primero y después del último. Hace pasar T004.
- [X] T008 [P] Implementar `isDrag` (`Math.hypot(dx, dy) >= DRAG_THRESHOLD`) y `scrubX` (`Math.min(max, Math.max(min, x0 - dx / scale))`) en `src/engine/scrub.ts`. Hace pasar T005.
- [X] T009 Implementar en `src/engine/lesson.ts` `position(): number` y `bounds(): [number, number]` según el contrato § 1 (la parte «en pausa» de `position()` se completa en T014). Hace pasar T006.
- [X] T010 Gestos en `src/components/ScoreView.tsx` (research R8, contrato § 2), solo el **toque** de momento:
  - Manejar `onPointerDown/Move/Up/Cancel` en el `<div className="staff-wrap">`: ignorar botones del ratón distintos del principal (`e.pointerType === "mouse" && e.button !== 0`) y los `pointerdown` fuera del `<svg>` (barra de desplazamiento); `setPointerCapture` al bajar; guardar `clientX/Y` iniciales.
  - Al levantar sin haber superado `isDrag` → `gestures.onTap(layout.measureAt(xContenido))`, con `xContenido = (e.clientX − svg.getBoundingClientRect().left) / scale` (igual que el `onClick` actual).
  - Quitar el `onClick` del `<svg>` y la prop `onMeasure` de `ScoreView` y de `StaffProps` en `src/components/scoreTypes.ts`; la clase `pickable` pasa a depender de una prop nueva `pickable?: boolean`.
  - En `src/components/Practice.tsx`, sustituir `onMeasure={…}` por `gestures={{ onTap: (i) => sel.on && !running && setSel((s) => tapMeasure(s, i)), scrub: null }}` y `pickable={sel.on && !running}`.
- [X] T011 En `src/components/Practice.tsx`, cambiar `running: boolean` por `phase: "idle" | "running" | "paused"` ([data-model.md](data-model.md)) con `const running = phase !== "idle"` para que el resto del componente no cambie. `setRunning(x)` pasa a `setPhase(x ? "running" : "idle")`. Sin cambio de comportamiento todavía.

**Checkpoint**: `npm test` y `npm run build` pasan. A mano: con el bucle activo y sin empezar, tocar la partitura sigue marcando compases; un arrastre no marca nada.

---

## Phase 3: User Story 1 - Pausar y reanudar tocando la partitura (Priority: P1) 🎯 MVP

**Goal**: en Escuchar y Aprender, un toque o el botón principal pausa y reanuda en el mismo punto.

**Independent Test**: en Escuchar, empezar una pieza de 16 compases, tocar la partitura en el
compás 6, esperar, tocar otra vez y comprobar que sigue desde el compás 6 ([quickstart.md](quickstart.md) § 1).

### Tests (deben fallar primero)

- [X] T012 [P] [US1] En `src/engine/lesson.test.ts`, describe «Pausa — Escuchar»:
  - `pause()` devuelve `true`, `paused === true`, `running === true`; llama a `host.release` y deja de pedir fotogramas (no suena nada más aunque avance el reloj y se llame al fotograma guardado).
  - Pausa en el pulso `p`, avanzar el reloj 5 s, `resume()`: la siguiente nota suena cuando el reloj avanza `(s − p) * spb` desde la reanudación, sin los 300 ms de margen.
  - Con bucle en Escuchar: pausar y reanudar no cambia el prefijo «Repetición N» del estado.
  - `pause()` dos veces: la segunda devuelve `false`; `resume()` sin pausa devuelve `false`.
  - Cambiar `tempo` en pausa y reanudar: sigue desde el mismo pulso (no el mismo ms).
- [X] T013 [P] [US1] En `src/engine/lesson.test.ts`, describe «Pausa — Aprender»:
  - Libre: acertar 2 grupos, fallar 1, `pause()`; `input` de la nota esperada en pausa → suena (`host.tone`) pero no marca `hit` ni avanza; `input` de una nota equivocada → no suma fallo. `resume()` → vuelve a mostrar el grupo pendiente; acabar la pieza da el mismo `result()` que sin pausa.
  - Libre con una mano y acompañamiento previo (pieza a dos manos, `hands: "R"`): pausar durante «Escucha la otra mano…» y reanudar → el grupo del alumno se muestra (los temporizadores cancelados no disparan nada en pausa).
  - Pausa tras el último grupo (esperando el final, sin bucle): `resume()` termina la pieza (`finished.length === 1`); con bucle, abre la repetición siguiente.
  - A tempo: pausar, avanzar el reloj, reanudar → `pos` no ha avanzado durante la pausa; el acompañamiento posterior suena al avanzar el reloj tras reanudar.
- [X] T014 [P] [US1] En `src/engine/lesson.test.ts`, describe «Pausa — Tocar»: con Tocar en marcha, `pause()` y `resume()` devuelven `false`, `paused` sigue en `false` y la puntuación de una pasada con pulsaciones perfectas es la misma que sin llamarlos.

### Implementación

- [X] T015 [US1] En `src/engine/lesson.ts`, implementar la pausa (research R1–R4, contrato § 1):
  - Campos `paused` (público, solo lectura desde fuera vía getter o `private _paused`) y `heldAt` (privado, pulsos).
  - `pause()`: si `mode === "play" || !running || paused` → `false`. Si no: guardar posición (Escuchar: pulso global `this.beat()`; a tempo: `pos`; libre: `this.groups[this.gi]?.[0].s ?? this.end`), `cancelFrame`, limpiar `timers`, `host.guide([])`, `host.release?.()`, limpiar marcas «now» de notas `played` sin juicio en Escuchar, `paused = true`, estado `host.status("En pausa", "Toca la partitura para seguir")`.
  - `resume()`: si no está en pausa → `false`. Escuchar: `t0 = now − heldAt·spb·1000` y `loop_()`. A tempo: `lastFrame = now` y `loopLearnTempo()`. Libre: si `gi >= groups.length` → `nextRepetition()` con bucle o `complete()` sin él; si no, `learnFrom(heldAt)`.
  - Generalizar `learnFrom(from = this.start0)`: acompañamiento entre `from` y el primer grupo pendiente (`groups[gi]`), no siempre `groups[0]`.
  - `input()`: con `paused`, ir a la rama de «sin práctica» (suena y se ilumina, sin juicio).
  - `stop()` y `start()` ponen `paused = false`.
  - Completar `position()` para devolver `heldAt` en pausa.
  Hace pasar T012–T014.
- [X] T016 [US1] En `src/components/Practice.tsx`, función `togglePause()` (contrato § 3):
  - `running` → `l.pause()`; si devuelve `true`: `addPractice((performance.now() − startedAt) / 1000, timeBucket)`, `startedAt.current = null`, `setPhase("paused")` (FR-017).
  - `paused` → `startedAt.current = performance.now()`, `l.resume()`, `setPhase("running")`.
  - `saveAttempt` ya tolera `startedAt === null`; comprobar que salir en pausa no suma tiempo dos veces.
- [X] T017 [US1] En `src/components/Practice.tsx`, botones (aclaración 5, research R10), en las dos disposiciones (normal y `compact`):
  - Escuchar y Aprender: principal «Empezar» (`idle`, llama a `toggleRun`) → «Pausa» (`running`) → «Continuar» (`paused`), las dos últimas llaman a `togglePause`. Secundario «Parar» (llama a `toggleRun`, que ya para y reinicia) visible en `running` y `paused`; en `compact`, botón de icono `■` con `aria-label="Parar"` y clase `icon-btn`.
  - Tocar: «Empezar»/«Parar» como hoy.
  - `toggleRun` en `paused` hace lo mismo que en `running` (parar, guardar y reiniciar).
- [X] T018 [US1] En `src/components/Practice.tsx`, conectar el toque: `gestures.onTap` → si `phase === "idle"` y `sel.on`, `tapMeasure` como hoy; si `phase !== "idle"` y `mode !== "play"`, `togglePause()`. En pausa, añadir la clase `paused` al `<div className="board">`.
- [X] T019 [P] [US1] En `src/styles.css`, estilo discreto de `.board.paused` (por ejemplo, la línea de tiempo `.playhead` con `opacity: .6` y un borde punteado) que funcione en tema claro y oscuro.

**Checkpoint**: `npm test` y `npm run build` pasan; [quickstart.md](quickstart.md) § 1 completo.

---

## Phase 4: User Story 2 - Retroceder o avanzar arrastrando la partitura (Priority: P1)

**Goal**: arrastrar desliza la partitura bajo la línea fija y, al soltar, la práctica queda en
pausa en la siguiente nota; sin empezar, fija el punto de partida.

**Independent Test**: en Escuchar, dejar sonar hasta el compás 8, arrastrar hasta mitad del
compás 4, soltar, tocar y comprobar que sigue desde la primera nota a la derecha de la línea
([quickstart.md](quickstart.md) § 2).

### Tests (deben fallar primero)

- [X] T020 [P] [US2] En `src/engine/lesson.test.ts`, describe «seek — Escuchar»:
  - En marcha, `seek(b)` devuelve el `s` de la primera nota con `s ≥ b` y deja `paused === true`; tras `resume()`, suena esa nota (y no las anteriores) y luego las siguientes en orden.
  - `seek` más allá de la última nota → devuelve el `s` de la última; `seek` antes de la primera → la primera.
  - Con bucle 3–5: `seek(0)` → primera nota del compás 3; `seek(total)` → última nota del compás 5; el prefijo «Repetición N» no cambia.
  - Sin empezar: `seek(b)` devuelve el destino y no arranca nada (`running === false`).
- [X] T021 [P] [US2] En `src/engine/lesson.test.ts`, describe «seek — Aprender»:
  - Libre: acertar los 4 primeros grupos, `seek` al 2.º → el 2.º, 3.º y 4.º quedan sin marca (`host.mark(id, null)`) y vuelven a pedirse en orden al reanudar; `skipped === false`.
  - Libre: desde el 1.º, `seek` al 5.º → los grupos 1–4 quedan sin marca y no se piden; `skipped === true`; al acabar la pieza `result()` existe y `skipped` sigue en `true`.
  - A tempo: `seek` hacia atrás → `pos` = destino y el acompañamiento posterior al destino vuelve a sonar al avanzar.
  - Una mano (`hands: "R"`) con destino en una nota del acompañamiento: al reanudar suena el acompañamiento y luego se espera el grupo del alumno.
  - `start(from)`: Escuchar arranca en la nota de `from` (con el margen de 300 ms); Aprender pide primero el grupo de esa nota.
- [X] T022 [P] [US2] En `src/engine/lesson.test.ts`, describe «seek — Tocar»: `seek(b)` devuelve `null` y no llama a `host.mark`, `host.playhead` ni `host.scrollTo`; `start(from)` en Tocar empieza desde el principio (o el inicio del bucle) con cuenta atrás.

### Implementación

- [X] T023 [US2] En `src/engine/lesson.ts`, implementar `seek(beat)` y `start(from?)` (research R5–R6, contrato § 1):
  - Destino: primera nota (cualquier mano) con `start0 ≤ s < end` y `s ≥ beat`; si no hay, la última del rango. «nunca fuera del bucle (FR-011, SC-005)».
  - `mode === "play"` → `null` sin efectos.
  - Escuchar: `played = n.s < destino` para las notas del rango; limpiar marcas «now»; `heldAt` = pulso global de la vuelta en curso (`closed * period + (destino − start0)` con bucle; `destino` sin él).
  - Aprender: `gi` = primer grupo del alumno con `s ≥ destino`; para notas del rango con `s ≥ destino`: `done = false`, `played = false`, `mark(id, null)`; si `destino` está por delante del grupo pendiente antes del salto: marcar sin marca los saltados y `skipped = true`. A tempo: `pos = destino`; libre: `heldAt = destino`.
  - Si `running` y no estaba en pausa: hacer la parte de `pause()` que corta sonido, fotograma y temporizadores, y quedar en pausa. Siempre `host.playhead(xAt(destino))`.
  - `start(from?)`: como hoy; si `from !== undefined` y `mode !== "play"`, colocar la práctica en `seek(from)` antes de arrancar y no quedar en pausa (Escuchar: `t0` con el margen de 300 ms desde ese pulso; Aprender libre: `learnFrom(destino)`; a tempo: `pos = destino`).
  - `skipped` se pone a `false` en `start()` y en `nextRepetition()`.
  Hace pasar T020–T022.
- [X] T024 [US2] Arrastre en `src/components/ScoreView.tsx` (research R8, contrato § 2):
  - En `pointermove`, cuando `isDrag(dx, dy)` pasa a `true` por primera vez y `gestures.scrub` no es `null`: guardar `x0 = scrub.origin()` y llamar a `scrub.onStart()`.
  - En cada `pointermove` posterior: `x = scrubX(x0, dx, scale, scrub.min, scrub.max)`; aplicar con la misma lógica que `scrollTo(x, false)` y `setPlayhead(x)` del handle (escritura directa en el DOM, sin `setState`).
  - En `pointerup`/`pointercancel` con arrastre: `scrub.onEnd(últimaX)`; no llamar a `onTap`.
  - Con `gestures` presentes, el contenedor lleva `touch-action: pan-y` (estilo en línea o clase `scrubbable`).
- [X] T025 [US2] En `src/components/Practice.tsx`, conectar el arrastre (contrato § 3):
  - `scrub` es `null` en Tocar; en Escuchar y Aprender: `origin = xAt(l.position())`, `min/max = xAt` de `l.bounds()`.
  - `onStart`: si `phase === "running"`, hacer lo mismo que `togglePause()` (pausa y tiempo); si `idle`, nada.
  - `onEnd(x)`: `b = score.layout.beatAt(x)`; si `idle`, `startAt.current = l.seek(b)`; si no, `l.seek(b)` y `setPhase("paused")`. Colocar la línea y la vista en el destino (`staff.current.setPlayhead`, `scrollTo`).
  - `toggleRun` al empezar: `l.start(startAt.current ?? undefined)`. Borrar `startAt` al parar y en el efecto que recrea la lección (cambio de paso, pieza, manos, «A tempo» o bucle) (FR-013).
- [X] T026 [US2] En `src/components/Practice.tsx`, en el `finish` de la lección, no llamar a `recordAttempt` si `r.mode === "learn" && l.skipped`; en `saveAttempt`, no llamar a `onAttempt` en ese caso (research R11). El resultado se sigue mostrando.

**Checkpoint**: `npm test` y `npm run build` pasan; [quickstart.md](quickstart.md) § 2 completo.

---

## Phase 5: User Story 3 - Tocar no se puede manipular (Priority: P1)

**Goal**: con Tocar en marcha, ni toques ni arrastres ni el desplazamiento cambian nada.

**Independent Test**: en Tocar en marcha, tocar y arrastrar la partitura varias veces y comprobar
que la música, la línea y la puntuación no cambian ([quickstart.md](quickstart.md) § 3).

Los tests del motor para Tocar ya están en T014 y T022.

### Implementación

- [X] T027 [US3] En `src/components/ScoreView.tsx`, prop `locked` (research R9): si es `true`, los manejadores de puntero no hacen nada y el contenedor lleva la clase `locked`.
- [X] T028 [P] [US3] En `src/styles.css`, `.staff-wrap.locked { touch-action: none; overflow-x: hidden; }`, también dentro de la regla de `.lesson.compact .staff-wrap` (que fija `overflow-x: auto`).
- [X] T029 [US3] En `src/components/Practice.tsx`, pasar `locked={mode === "play" && phase === "running"}` a `ScoreView` y comprobar que en Tocar `scrub` es `null` y el toque en marcha no hace nada (contrato § 3, filas de Tocar).

**Checkpoint**: [quickstart.md](quickstart.md) § 3 completo.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T030 [P] En `src/components/Practice.tsx`, actualizar los textos de ayuda `HINTS` y `LEARN_AT_TEMPO_HINTS` de Escuchar y Aprender con una frase corta: «Toca la partitura para pausar o arrástrala para ir atrás o adelante».
- [X] T031 Ejecutar `npm test` y `npm run build`; corregir lo que falle.
- [ ] T032 Recorrer [quickstart.md](quickstart.md) completo en escritorio (ratón) y en móvil apaisado (dedo), incluido § 4 (gestos límite, Curso y tiempo en pausa), y anotar cualquier desviación.
- [X] T033 [P] En `old_docs/ROADMAP.md`, marcar con ✅ los tres primeros puntos de la v0.9 cuando T032 pase.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (1)**: sin dependencias.
- **Foundational (2)**: depende de Setup; bloquea todas las historias.
- **US1 (3)**: depende de Foundational.
- **US2 (4)**: depende de Foundational y de US1 (usa la pausa del motor y `togglePause`).
- **US3 (5)**: depende de Foundational; sus tests de motor viven en US1 y US2, pero T027–T029 se pueden hacer justo después de la fase 2.
- **Polish (6)**: depende de las historias que se quieran entregar.

### Within Each User Story

- Tests antes que implementación; deben fallar primero.
- Motor (`lesson.ts`) antes que `ScoreView`, y `ScoreView` antes que `Practice`.
- `lesson.test.ts` y `Practice.tsx` se tocan en varias tareas: esas tareas son secuenciales entre sí aunque sean de historias distintas.

### Parallel Opportunities

- Setup: T001, T002 y T003 en paralelo.
- Foundational: T004, T005 y T006 en paralelo; luego T007 y T008 en paralelo con T009.
- US1: T012, T013 y T014 son describes distintos del mismo archivo (paralelos si se escriben por separado y se juntan); T019 en paralelo con T015–T018.
- US3: T028 en paralelo con T027.
- Polish: T030 y T033 en paralelo.

---

## Parallel Example: Foundational

```text
Task: "T004 beatAt en src/music/layout.test.ts"
Task: "T005 isDrag y scrubX en src/engine/scrub.test.ts"
Task: "T006 position y bounds en src/engine/lesson.test.ts"
```

## Parallel Example: User Story 1

```text
Task: "T012 Pausa — Escuchar en src/engine/lesson.test.ts"
Task: "T013 Pausa — Aprender en src/engine/lesson.test.ts"
Task: "T014 Pausa — Tocar en src/engine/lesson.test.ts"
Task: "T019 .board.paused en src/styles.css"
```

---

## Implementation Strategy

### MVP First (US1)

1. Fases 1 y 2.
2. Fase 3 (pausa con toque y botones).
3. **Parar y validar**: [quickstart.md](quickstart.md) § 1. Ya aporta valor: parar y seguir sin volver a empezar.

### Incremental Delivery

1. Setup + Foundational → el bucle se sigue marcando con el nuevo toque.
2. US1 → pausa y reanuda (MVP).
3. US2 → arrastre y punto de partida.
4. US3 → Tocar bloqueado (pequeña; se puede adelantar tras la fase 2).
5. Polish → ayudas, verificación completa y hoja de ruta.

---

## Notes

- Ninguna tarea añade dependencias ni datos guardados.
- No cambian las pantallas que usan `Practice` (`LessonScreen`, `CourseItem`, `CourseLesson`, `CourseTest`, `PlanView`).
- Hacer commit al terminar cada fase.
