# Implementation Plan: Ajuste de latencia

**Branch**: `016-ajuste-latencia` | **Date**: 2026-11-30 | **Spec**: [spec.md](spec.md)

## Summary

Un ajuste `latencyMs` (0–300 ms) que el motor descuenta al juzgar Tocar, y una prueba de unos 8 s
en Ajustes que lo calcula con la mediana de los retrasos respecto a unos clics. Decisiones en
[research.md](research.md); interfaces en [contracts/latency.md](contracts/latency.md).

## Technical Context

**Language/Version**: TypeScript 5.9 (estricto)

**Primary Dependencies**: React 18, Vite 5; ninguna nueva.

**Storage**: `tecla-settings` (campo nuevo `latencyMs`, sin migración).

**Testing**: Vitest (Node).

**Target Platform**: navegadores actuales en escritorio, tablet y móvil; PWA.

**Project Type**: SPA estática.

**Performance Goals**: sin coste apreciable por pulsación.

**Constraints**: con latencia 0, puntuación idéntica a la actual (SC-004).

**Scale/Scope**: 1 módulo puro, cambios en el motor, 1 componente, Ajustes y `Practice`.

## Constitution Check

| Principio | Cumple | Cómo |
|---|---|---|
| I. Motor separado | ✅ | El descuento es una opción de `Lesson`; el cálculo es puro; la prueba (audio, teclas, MIDI) vive en un componente. |
| II. Lógica probada | ✅ | Tests de `estimateLatency`, del motor con latencia y de los ajustes. |
| III. Sin hardware | ✅ | La prueba funciona con la pantalla o el teclado del ordenador; el MIDI es opcional. |
| IV. Para quien empieza | ✅ | Prueba guiada corta, textos en español, valor en ms visible. |
| V. Sencillez y datos | ✅ | Sin dependencias; el valor se queda en el dispositivo. |

**Post-design re-check**: sin desviaciones.

## Project Structure

```text
src/
├── engine/
│   ├── latency.ts / latency.test.ts         # NUEVO: clampLatency, estimateLatency
│   ├── lesson.ts                            # LessonOptions.latency
│   └── lesson.latency.test.ts               # NUEVO
├── state/settings.ts / settings.test.ts     # latencyMs
├── components/
│   ├── LatencyTest.tsx                      # NUEVO: prueba guiada
│   └── Practice.tsx                         # pasa latency al motor
├── screens/SettingsScreen.tsx               # sección Latencia
└── styles.css                               # prueba
```

**Structure Decision**: estructura única; el cálculo va con el motor (`src/engine/`) porque es
lógica de tiempo pura.

## Complexity Tracking

Sin desviaciones.
