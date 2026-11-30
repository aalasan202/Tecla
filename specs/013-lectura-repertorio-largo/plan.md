# Implementation Plan: Lectura y repertorio largo

**Branch**: `013-lectura-repertorio-largo` | **Date**: 2026-11-29 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/013-lectura-repertorio-largo/spec.md`

## Summary

Tres partes independientes, con lógica pura nueva y cambios pequeños en lo que ya existe.

**Lectura rápida.** Un motor puro en `src/reading/`: alturas por nivel, ronda de 20 notas como
máquina de estados con reloj y azar inyectados, fichas de nota con la regla de «débil» y
elección ponderada. Una pantalla nueva con una nota grabada en su clave y el teclado de siempre.
En el Curso es un elemento nuevo (`reading`) al principio de Técnica en cada nivel, que no cuenta
para el avance y que la recomendación propone para repasar.

**Canciones largas por partes.** `SongDef.parts` (escrito a mano en las piezas incluidas) o
`autoParts` (importadas) dan un plan para toda pieza de más de 32 compases. Cada parte se practica
con el bucle de 004 ya puesto (`Practice.initialLoop`) y guarda sus estrellas aparte
(`tecla-parts`). Entran 4 piezas largas nuevas (2 en el nivel 3 y 2 en el 4).

**Estadísticas por camino.** La categoría de cada intento se deriva de su clave (sin migración).
El tiempo por categoría se registra desde ahora en `progress.daysBy`; el tiempo anterior se
muestra como «Sin clasificar» para que las sumas cuadren. El Historial gana un filtro.

Decisiones en [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript 5.9 (modo estricto)

**Primary Dependencies**: React 18, Vite 5 y VexFlow 5 (ya presentes). Ninguna nueva.

**Storage**: `localStorage` vía `createStore`.
- Nuevos: `tecla-reading` (fichas de nota y mejor ronda por nivel) y `tecla-parts` (estrellas por
  parte).
- Ampliados con campos opcionales: `tecla-progress` (`daysBy`, `last.part`) y `tecla-history`
  (`Attempt.reading`). Sin migración.

**Testing**: Vitest (`npm test`)

**Target Platform**: navegadores actuales en escritorio, tablet y móvil apaisado; PWA sin
conexión. Web MIDI opcional (Chrome y Edge).

**Project Type**: aplicación web estática (SPA)

**Performance Goals**:
- Respuesta a una pulsación en la lectura: marca y sonido en < 50 ms (constitución).
- `pickNotes`, `planOf` y `periodStats` con 1000 intentos: coste despreciable por render.

**Constraints**:
- Ids y notas de las piezas existentes no cambian (línea base de regresión de 008).
- Lectura y partes completas con el teclado en pantalla en móvil apaisado, sin desplazamiento:
  rango máximo de la lectura de 22 teclas blancas (Sol2–Sol5).
- Sin MIDI, nada de esta versión queda bloqueado.

**Scale/Scope**:
- Contenido: 4 rangos de lectura, 4 piezas largas nuevas (40–96 compases) con sus partes.
- Lógica: 4 módulos nuevos en `src/reading/`, `src/music/plan.ts`, `src/stats/category.ts` y
  cambios en `period`, `recommend`, `state`, `validate`.
- Interfaz: 2 pantallas nuevas (Lectura y vista del plan), 1 componente nuevo (`NoteCard`),
  2 props nuevas en `Practice` y cambios en `CourseItem`, `LessonScreen`, `Home`, `ProgressScreen`
  y `SettingsScreen`.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Cumple | Cómo |
|-----------|--------|------|
| I. Motor separado de la interfaz | ✅ | `src/reading/`, `src/music/plan.ts` y `src/stats/category.ts` son puros: reloj, azar y búsqueda de elementos entran como argumentos. El motor `Lesson` no cambia; el bucle ya puesto es estado de `Practice`. |
| II. Lógica musical probada | ✅ | Tests nuevos: rangos y grafías por nivel y armadura, ronda (pulsaciones ignoradas, abandono, resultado), estrellas, fichas débiles, `pickNotes` con semilla, `autoParts`/`validatePlan`/`nextPart`, `categoryOf`, `periodStats` por categoría (invariante de sumas), `recommend` (repaso y partes), `courseState` (lectura fuera del avance). Las 4 piezas nuevas pasan `validateSong`, `validatePlan` y el test de 3 estrellas. |
| III. Funciona sin hardware | ✅ | La lectura responde igual al teclado en pantalla y al MIDI (mismo manejador). Las partes usan `Practice`. Nada nuevo exige MIDI. |
| IV. Para quien empieza, en cualquier pantalla | ✅ | Rondas cortas con pista tras el fallo; plan con «Siguiente»; textos en español; notación y tema respetados (la nota de la ronda nunca muestra su nombre, a propósito, FR-006); rango del teclado pensado para móvil apaisado. |
| V. Sencillez y datos en el dispositivo | ✅ | Sin dependencias. Categoría derivada (sin migración). Dos stores pequeños en el dispositivo. Piezas nuevas de dominio público con origen documentado. |
| Rutas por hash | ✅ | `#curso/lectura-<n>[/repaso]`, `#leccion/<id>/parte/<k>`, `#leccion/<id>/completa`; las antiguas siguen igual. |

**Post-design re-check (tras la Fase 1)**: sin desviaciones. Un matiz documentado: el test de 008
«no pasa de 32 compases» se cambia para admitir piezas largas con plan válido (FR-019); es un
cambio de requisito aprobado en la especificación, no una excepción a la constitución.

## Project Structure

### Documentation (this feature)

```text
specs/013-lectura-repertorio-largo/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── reading-plans-stats.md
├── checklists/
│   └── requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── reading/                      # NUEVO: lectura rápida (puro)
│   ├── pool.ts / pool.test.ts    # rangos, claves, contextos y grafías por nivel
│   ├── weak.ts / weak.test.ts    # fichas, nota débil, pickNotes
│   ├── round.ts / round.test.ts  # ReadingRound
│   └── stars.ts / stars.test.ts  # estrellas, pausas, objetivo
├── music/
│   ├── types.ts                  # SongDef.parts
│   ├── plan.ts / plan.test.ts    # NUEVO: planOf, autoParts, validatePlan, nextPart
│   ├── validate.ts               # valida parts
│   ├── repertoire.ts             # + 4 piezas largas con parts
│   ├── songs.ts                  # ORDER con las nuevas
│   └── repertoire.test.ts        # regla de 32 compases → plan válido si es larga; pedal
├── stats/
│   ├── types.ts                  # Attempt.reading, PieceKey course:reading:<n>
│   ├── category.ts / .test.ts    # NUEVO: categoryOf
│   └── period.ts / .test.ts      # byCategory, freeSeconds, unclassifiedSeconds
├── course/
│   ├── types.ts                  # CourseItem reading; Recommendation.part/review
│   ├── content.ts                # lectura-<n> al principio de cada technique
│   ├── state.ts / .test.ts       # reading fuera del avance
│   └── recommend.ts / .test.ts   # regla de repaso y partes
├── state/
│   ├── reading.ts / .test.ts     # NUEVO: store tecla-reading, recordRound
│   ├── parts.ts / .test.ts       # NUEVO: store tecla-parts, recordPartStars, forgetParts
│   ├── progress.ts / .test.ts    # daysBy, addPractice(bucket), last.part, borrar
│   └── useCourse.ts              # pasa reading (débiles y ronda hoy) a courseState
├── components/
│   ├── NoteCard.tsx              # NUEVO: una nota con clave y armadura (VexFlow)
│   └── Practice.tsx              # initialLoop, onLoopResult, bucket de tiempo
├── screens/
│   ├── ReadingScreen.tsx         # NUEVO: inicio, ronda, resultado
│   ├── PlanView.tsx              # NUEVO: plan de una pieza larga
│   ├── LessonScreen.tsx          # plan / parte / completa
│   ├── CourseItem.tsx            # tipo reading
│   ├── courseItems.ts            # título, tipo y ruta de la lectura; ruta a la parte
│   ├── Home.tsx                  # Continuar a una parte
│   ├── ProgressScreen.tsx        # Resumen por camino; filtro del Historial
│   ├── FreePiano.tsx             # addPractice(…, "free")
│   └── SettingsScreen.tsx        # texto de Borrar el progreso
├── router.ts / router.test.ts    # parte, completa, repaso
└── styles.css                    # lectura, plan, filtro
```

**Structure Decision**: estructura única del proyecto. La lectura es un dominio nuevo con su
carpeta pura (`src/reading/`), como `src/course/` en 010; los planes son teoría de la pieza y van
en `src/music/`; la categoría es estadística y va en `src/stats/`. La interfaz reutiliza
`Practice`, `Keyboard`, `useMidi` y el grabado de VexFlow.

## Complexity Tracking

Sin desviaciones de la constitución que justificar.
