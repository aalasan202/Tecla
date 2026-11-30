# Implementation Plan: Control sobre el pentagrama

**Branch**: `014-control-pentagrama` | **Date**: 2026-11-30 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/014-control-pentagrama/spec.md`

## Summary

La partitura pasa a controlar la práctica en Escuchar y Aprender: un toque pausa o reanuda, y un
arrastre retrocede o avanza y deja la práctica en pausa en la siguiente nota. En Tocar en marcha
la partitura queda bloqueada.

**Motor.** `Lesson` gana `pause()`, `resume()`, `seek(beat)`, `position()`, `bounds()` y
`start(from?)`. La pausa mantiene `running` y reanuda desplazando el origen del reloj en Escuchar,
o desde `pos`/`learnFrom` en Aprender. `seek` busca la primera nota en o después del pulso,
recortada al bucle, y reescribe qué notas han sonado o están pendientes. Tocar ignora las tres
operaciones: la regla vive en el motor.

**Partitura.** `ScoreView` maneja Pointer Events propios con umbral de 10 px. El toque sustituye
al `onClick` actual (que seguirá eligiendo compases del bucle sin empezar). Durante el arrastre
la línea queda fija en pantalla y la partitura se desliza, con escritura directa en el DOM para
que vaya suave. Una función nueva `Layout.beatAt(x)` convierte la línea en pulso.

**Pantalla.** `Practice` pasa a tres fases (`idle`, `running`, `paused`), con «Pausa/Continuar»
más «Parar» en Escuchar y Aprender, punto de partida al arrastrar sin empezar y tiempo de
práctica que no cuenta la pausa. Aprender con saltos hacia delante no se registra como intento.

Decisiones en [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript 5.9 (modo estricto)

**Primary Dependencies**: React 18, Vite 5 y VexFlow 5 (ya presentes). Ninguna nueva.

**Storage**: ninguno nuevo; estado en memoria durante la práctica ([data-model.md](data-model.md)).

**Testing**: Vitest (`npm test`) con el `fakeHost` de reloj manual del motor.

**Target Platform**: navegadores actuales en escritorio, tablet y móvil apaisado; PWA sin
conexión. Pointer Events (soporte universal en los navegadores objetivo).

**Project Type**: aplicación web estática (SPA)

**Performance Goals**:
- Corte del sonido al pausar o empezar un arrastre: < 100 ms (SC-002); en la práctica, el mismo
  `release()` que ya usa Parar.
- Arrastre a la frecuencia de fotogramas del dispositivo, sin re-render de React por movimiento
  (SC-003).
- `seek` y `beatAt`: lineales o logarítmicos en el número de notas; despreciables en piezas de
  hasta ~100 compases.

**Constraints**:
- La puntuación de Tocar no cambia (SC-006): ningún método nuevo tiene efecto en Tocar.
- La elección de compases del bucle sin empezar sigue funcionando igual (aclaración 1).
- Móvil apaisado: el botón Parar secundario es de icono para no ensanchar la barra compacta.

**Scale/Scope**:
- Lógica: 6 métodos nuevos en `Lesson`, `Layout.beatAt`, módulo pequeño `src/engine/scrub.ts`.
- Interfaz: gestos en `ScoreView`, tres fases y botones en `Practice`, estilos de pausa.
- Afecta a todas las pantallas que usan `Practice` (Canciones, partes de piezas largas, Curso),
  sin cambios en ellas.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Cumple | Cómo |
|-----------|--------|------|
| I. Motor separado de la interfaz | ✅ | Pausa, búsqueda y punto de partida son métodos de `Lesson`, sin DOM; el motor sigue hablando solo con `LessonHost`. `beatAt` es teoría de la partitura en `src/music/`. Los gestos (Pointer Events) viven en `ScoreView`; las reglas de umbral y posición son funciones puras en `src/engine/scrub.ts`. |
| II. Lógica musical probada | ✅ | Tests nuevos en `lesson.test.ts` (pausa/reanuda en los tres pasos, `seek` con y sin bucle, `start(from)`, Tocar sin efecto, teclas en pausa sin juicio, invariantes del contrato), `layout.test.ts` (`beatAt` inversa de `xAt` en todo el repertorio) y `scrub.test.ts`. Gestos y botones: verificación manual en escritorio y móvil apaisado ([quickstart.md](quickstart.md)). |
| III. Funciona sin hardware | ✅ | Toque y arrastre con ratón o dedo; con MIDI todo igual. Nada nuevo exige hardware. El bloqueo de ejercicios MIDI (012) tiene prioridad. |
| IV. Para quien empieza, en cualquier pantalla | ✅ | Gestos directos con alternativa visible (botón Pausa/Continuar). Textos en español. Partitura y teclado sin desplazamiento en móvil apaisado: Parar va como botón de icono. Los tres pasos se mantienen; Tocar sigue siendo la prueba a tempo. |
| V. Sencillez y datos en el dispositivo | ✅ | Sin dependencias (se descarta una biblioteca de gestos, research R8). Sin datos nuevos guardados. |
| Rutas por hash | ✅ | Sin rutas nuevas. |

**Post-design re-check (tras la Fase 1)**: sin desviaciones. Matiz documentado: Aprender con
saltos hacia delante deja de registrarse como intento (research R11). Es coherente con el bucle
(práctica parcial) y protege las estadísticas; no cambia ningún requisito de la especificación.

## Project Structure

### Documentation (this feature)

```text
specs/014-control-pentagrama/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── score-control.md
├── checklists/
│   └── requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── engine/
│   ├── lesson.ts / lesson.test.ts   # pause, resume, seek, position, bounds, start(from), skipped
│   └── scrub.ts / scrub.test.ts     # NUEVO: isDrag (umbral 10 px), scrubX (posición recortada)
├── music/
│   ├── types.ts                     # Layout.beatAt
│   └── layout.ts / layout.test.ts   # beatAt, inversa de xAt
├── components/
│   ├── scoreTypes.ts                # StaffProps.gestures / locked (sustituye onMeasure)
│   ├── ScoreView.tsx                # Pointer Events, toque/arrastre, escritura directa en el DOM
│   └── Practice.tsx                 # fases idle/running/paused, botones, startAt, tiempo, skipped
└── styles.css                       # touch-action, .paused, botón Parar de icono
```

**Structure Decision**: estructura única del proyecto. La lógica de pausa y búsqueda va en el
motor existente (`src/engine/lesson.ts`), la conversión x → pulso con el resto del `Layout` en
`src/music/`, y la interfaz se limita a `ScoreView` y `Practice`. Ninguna pantalla que use
`Practice` necesita cambios.

## Complexity Tracking

Sin desviaciones de la constitución que justificar.
