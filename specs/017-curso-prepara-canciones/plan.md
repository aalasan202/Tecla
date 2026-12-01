# Implementation Plan: Un Curso que prepara para sus canciones

**Branch**: `017-curso-prepara-canciones` | **Date**: 2026-12-01 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/017-curso-prepara-canciones/spec.md`

## Summary

**Comprobación de requisitos.** Una función pura calcula, a partir del grabado de la partitura, los
conceptos que pide cada canción (figuras y puntillos, bandas de registro por clave, alteraciones,
armadura, menor, compás, ligadura de prolongación, anacrusa, acordes, dos manos, tresillos). Cada
lección declara `teaches`. Un test recorre los cuatro niveles y falla con la canción, el nivel y lo
que falta.

**Contenido.** «El puntillo» pasa al nivel 1 antes de la *Oda*; ocho lecciones o páginas nuevas en
los niveles 3 y 4; canciones recomendadas nuevas en los niveles 3 y 4, cada una detrás de su
lección; ejercicios con fragmentos reales; pruebas de nivel ampliadas. El análisis añade dos
hallazgos: la *Oda con acordes* (hito del nivel 2) pide dos manos y pasa al nivel 3, y la mano
izquierda llega a La3–Re4 en el nivel 4.

**Progreso y recomendación.** Los niveles ya abiertos se apuntan (`opened`) para que las lecciones
nuevas no los cierren; la recomendación espera a la lección que prepara cada canción.

**«Prepara».** Compases difíciles elegidos a mano por canción recomendada, con ruta propia y el
bucle ya puesto (reutiliza `initialLoop` de 013), sin efecto en estrellas ni avance.

Decisiones en [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript 5.9 (estricto)

**Primary Dependencies**: React 18, Vite 5, VexFlow 5 (ya presentes). Ninguna nueva.

**Storage**: `tecla-course` gana `opened` (opcional, con migración de una vez). Ids de lecciones,
canciones y ejercicios existentes no cambian.

**Testing**: Vitest (Node).

**Target Platform**: navegadores actuales en escritorio, tablet y móvil apaisado; PWA.

**Project Type**: SPA estática.

**Performance Goals**: la comprobación recorre ~40 canciones y ~40 ejercicios grabándolos: unos
segundos en `npm test`, cero en la app (no se ejecuta en el navegador).

**Constraints**:
- Ningún alumno pierde niveles abiertos, lecciones superadas ni estrellas (FR-009, SC-004).
- Lecciones y pruebas nuevas superables con el teclado en pantalla (Principio III).
- El repertorio no cambia de notas (línea base de regresión de 008); solo se añade `minor`.

**Scale/Scope**: 1 módulo puro nuevo (`requirements.ts`), ~8 lecciones o páginas y ~7 ejercicios
nuevos, cambios en `content.ts`, `exercises.ts`, `types.ts`, `state.ts`, `recommend.ts`,
`useCourse.ts`, `router.ts`, `CourseMap.tsx`, `CourseItem.tsx` y `LessonScreen.tsx`.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Cumple | Cómo |
|-----------|--------|------|
| I. Motor separado de la interfaz | ✅ | El motor no cambia. Los requisitos se calculan con funciones puras de `src/music/` (`buildScore`, `engrave`) desde `src/course/`. |
| II. Lógica musical probada | ✅ | Comprobación de requisitos de todo el Curso; tests de `requirementsOf`, `opened`, recomendación y ruta. Los ejercicios nuevos pasan la validación de `EXERCISES`. |
| III. Funciona sin hardware | ✅ | Lecciones, ejercicios y «Prepara» con el teclado en pantalla. Ningún ejercicio nuevo de independencia. |
| IV. Para quien empieza | ✅ | Es el objetivo: cada canción llega después de lo que necesita. Textos en español con marcas de nota que respetan la notación elegida. |
| V. Sencillez y datos en el dispositivo | ✅ | Sin dependencias; un campo opcional más en el progreso local. Repertorio sin cambios de origen ni licencia. |

**Post-design re-check**: sin desviaciones. Matiz: la *Oda con acordes* cambia de nivel (del 2 al
3) por exigencia de la comprobación; su id y sus estrellas se conservan.

## Project Structure

### Documentation (this feature)

```text
specs/017-curso-prepara-canciones/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── course-requirements.md
├── checklists/
│   └── requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── course/
│   ├── requirements.ts / requirements.test.ts   # NUEVO: conceptos, bandas, requirementsOf, comprobación
│   ├── types.ts                                 # Lesson.teaches/added, song after/prepare, CourseProgress.opened
│   ├── content.ts                               # orden, lecciones nuevas, teaches, hitos con prepare
│   ├── exercises.ts                             # ejercicios nuevos y con fragmentos; pruebas ampliadas
│   ├── state.ts / state.test.ts                 # opened y migración
│   └── recommend.ts / recommend.test.ts         # la canción espera a su lección
├── music/
│   ├── types.ts                                 # SongDef.minor
│   └── songs.ts / repertoire.ts                 # minor en las piezas en menor
├── state/useCourse.ts                           # apunta opened
├── router.ts / router.test.ts                   # #curso/<id>/prepara
└── screens/
    ├── CourseMap.tsx                            # enlace «Prepara»
    ├── CourseItem.tsx                           # ruta prepara
    └── LessonScreen.tsx                         # bucle y pista de «Prepara»
```

**Structure Decision**: estructura única del proyecto; la comprobación vive en `src/course/`
porque relaciona lecciones y canciones del Curso.

## Complexity Tracking

Sin desviaciones de la constitución que justificar.
