# Implementation Plan: Control de la práctica

**Branch**: `015-control-practica` | **Date**: 2026-11-30 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/015-control-practica/spec.md`

## Summary

Tres piezas pequeñas que comparten una idea: saber si hay un **intento en curso**.

**Intento en curso.** Un registro en memoria (`src/ui/attempt.ts`) que declaran `Practice`, la
ronda de lectura y la prueba de nivel. Lo leen el logotipo y la pantalla encendida.

**Logotipo.** `HomeLink` junto a Atrás en las pantallas del Curso y en la práctica de Canciones
(`TopBar home` y la fila compacta de `Practice`). Sin intento va al inicio; con intento pausa
Escuchar/Aprender y pregunta con el `Dialog` existente.

**Pantalla encendida.** `ScreenKeeper` (lógica probada con dependencias inyectadas) y
`useKeepScreenOn(active)` sobre la Screen Wake Lock API, que se vuelve a pedir al recuperar la
visibilidad. En Piano libre, activo hasta 5 min después de la última pulsación.

**Aviso y reconexión MIDI.** `linkChange` detecta «sin teclados» y «vuelve un teclado»;
`useMidi` además vuelve a enlazar al recuperar la visibilidad. `Practice` y la ronda de lectura
muestran `MidiNotice` si en el intento se tocó con MIDI, y pausan (Escuchar/Aprender) o detienen
sin registrar (Tocar y lectura).

Decisiones en [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript 5.9 (modo estricto)

**Primary Dependencies**: React 18, Vite 5 (ya presentes). Ninguna nueva. APIs del navegador:
Screen Wake Lock (opcional) y Web MIDI (ya usada).

**Storage**: ninguno nuevo ([data-model.md](data-model.md)).

**Testing**: Vitest en entorno Node: lógica pura con dependencias inyectadas; componentes a mano.

**Target Platform**: navegadores actuales en escritorio, tablet y móvil apaisado; PWA. Wake Lock
en Chrome/Edge y Safari ≥ 16.4 (en Firefox se ignora).

**Project Type**: aplicación web estática (SPA)

**Performance Goals**: aviso MIDI en < 2 s tras la desconexión (SC-004); en la práctica, en el
mismo `statechange`.

**Constraints**:
- Ningún cambio en el motor (`src/engine/`): pausa y parada usan lo de 014.
- El aviso MIDI no tapa el teclado en pantalla (FR-016, Principio III).
- Sin permisos nuevos: la reconexión usa el acceso MIDI ya obtenido.

**Scale/Scope**: 3 módulos pequeños (`attempt`, `wakeLock`, `link`), 2 componentes (`HomeLink`,
`MidiNotice`), cambios en `useMidi`, `MidiProvider`, `TopBar`, `Practice`, `ReadingScreen`,
`CourseTest`, `FreePiano` y en las pantallas que pasan `home` a `TopBar`.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Cumple | Cómo |
|-----------|--------|------|
| I. Motor separado de la interfaz | ✅ | El motor no cambia. Wake Lock vive en `src/ui/`; MIDI en `src/midi/`; la reacción a la desconexión está en `Practice`, que ya orquesta el motor. |
| II. Lógica musical probada | ✅ | No hay cambios en `src/engine/`, `src/music/` ni `src/state/`. Aun así, la lógica nueva es pura o inyectable y lleva tests (`linkChange`, `ScreenKeeper`, registro de intento). Lo visual se verifica a mano ([quickstart.md](quickstart.md)). |
| III. Funciona sin hardware | ✅ | Nada exige MIDI. El aviso se cierra y se sigue con el teclado en pantalla; sin MIDI no aparece nunca. Una sola conexión MIDI (`MidiProvider`), solo se le añade re-enlace al volver visible. |
| IV. Para quien empieza, en cualquier pantalla | ✅ | Logotipo con nombre accesible y confirmación clara; aviso con qué comprobar; sitio en la fila compacta de móvil apaisado. Textos en español. |
| V. Sencillez y datos en el dispositivo | ✅ | Sin dependencias (se descarta NoSleep.js, research R3). Sin datos guardados ni enviados. |
| Rutas por hash | ✅ | Sin rutas nuevas; el logotipo va a `#`. |

**Post-design re-check (tras la Fase 1)**: sin desviaciones. Matiz documentado: la ronda de
lectura se abandona sin registrar al perder el teclado con el que se tocaba (research R6), igual
que Tocar, por ser una prueba cronometrada.

## Project Structure

### Documentation (this feature)

```text
specs/015-control-practica/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── practice-control.md
├── checklists/
│   └── requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── ui/
│   ├── attempt.ts / attempt.test.ts     # NUEVO: intento en curso (registro en memoria)
│   └── wakeLock.ts / wakeLock.test.ts   # NUEVO: ScreenKeeper y useKeepScreenOn
├── midi/
│   ├── link.ts / link.test.ts           # NUEVO: linkChange
│   ├── useMidi.ts                       # re-enlace al volver visible
│   └── MidiProvider.tsx                 # useMidiLink
├── components/
│   ├── HomeLink.tsx                     # NUEVO: logotipo + confirmación
│   ├── MidiNotice.tsx                   # NUEVO: aviso de desconexión/reconexión
│   ├── TopBar.tsx                       # prop home
│   └── Practice.tsx                     # intento, pantalla encendida, aviso, logotipo compacto
├── screens/
│   ├── ReadingScreen.tsx                # intento, pantalla encendida, aviso; home
│   ├── CourseTest.tsx                   # intento y pantalla encendida; home
│   ├── FreePiano.tsx                    # pantalla encendida 5 min tras la última pulsación
│   └── CourseItem, CourseLesson, CourseTip, PlanView, LessonScreen  # TopBar home
└── styles.css                           # logotipo y aviso
```

**Structure Decision**: estructura única del proyecto. Lo que habla con el navegador (Wake Lock)
va en `src/ui/` junto a `useCompactLesson`; lo de MIDI en `src/midi/`.

## Complexity Tracking

Sin desviaciones de la constitución que justificar.
