---
description: "Lista de tareas de Ajuste de latencia (016)"
---

# Tasks: Ajuste de latencia

**Input**: `specs/016-ajuste-latencia/` · **Tests**: SÍ (Principio II), antes de implementar.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Foundational

- [X] T001 [P] Tests de `clampLatency` y `estimateLatency` en `src/engine/latency.test.ts` (research R2, contrato).
- [X] T002 [P] Tests de `latencyMs` en `src/state/settings.test.ts`: por defecto 0 con ajustes antiguos; `"abc"`/`-20`/`999`/`123` → `0`/`0`/`300`/`125`; se recuerda entre sesiones.
- [X] T003 Implementar `src/engine/latency.ts` (hace pasar T001).
- [X] T004 Añadir `latencyMs` a `Settings` en `src/state/settings.ts`, con normalización `clampLatency` en la función de carga (hace pasar T002).

## Phase 2: User Story 2 - Tocar descuenta la latencia (Priority: P1)

- [X] T005 [US2] Tests en `src/engine/lesson.latency.test.ts`: con `latency: 200` pulsar 200 ms tarde puntúa perfecto; una nota no se marca `miss` hasta 200 ms después de lo habitual; bucle en Tocar igual; `latency: 0` idéntico a sin opción.
- [X] T006 [US2] En `src/engine/lesson.ts`: `LessonOptions.latency`, `beat(at?)`/`where(at?)`, pulso juzgado en `inputPlay`, fallo, final y cierre de bucle retrasados (contrato). Hace pasar T005 y los tests existentes.
- [X] T007 [US2] En `src/components/Practice.tsx`, pasar `latency: prefs.latencyMs` en las opciones del motor y añadirlo a las dependencias del efecto que crea la lección.

## Phase 3: User Story 1 - Prueba para calcularla (Priority: P1)

- [X] T008 [US1] Crear `src/components/LatencyTest.tsx` (research R3): fases lead-in/measuring/result, clics con `playClick`, pulsaciones por zona grande, `keydown` y `useMidiInput`, «Cancelar», resultado con `estimateLatency`; `onDone(ms | null)`.
- [X] T009 [US1] En `src/screens/SettingsScreen.tsx`, sección «Latencia» con «Calcular» que abre `LatencyTest` y guarda el resultado, y mensaje de repetir si es `null`.

## Phase 4: User Story 3 - Ajuste a mano (Priority: P2)

- [X] T010 [US3] En la misma sección de `src/screens/SettingsScreen.tsx`, valor en ms, `input type="range"` 0–300 paso 5 y «Poner a 0».
- [X] T011 [P] [US3] Estilos de la sección y la prueba en `src/styles.css`.

## Phase 5: Polish

- [X] T012 `npm test` y `npm run build`.
- [X] T013 Recorrer [quickstart.md](quickstart.md) (con auriculares Bluetooth para el punto 4).
- [X] T014 [P] Marcar con ✅ el punto de latencia de la v0.9 en `old_docs/ROADMAP.md` tras T013.

## Dependencies

Fase 1 → US2 y US1 (independientes entre sí) → US3 → Polish. MVP: fase 1 + US2 + US1.
