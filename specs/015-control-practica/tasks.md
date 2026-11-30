---
description: "Lista de tareas de Control de la práctica (015)"
---

# Tasks: Control de la práctica

**Input**: Documentos de diseño en `specs/015-control-practica/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/practice-control.md](contracts/practice-control.md), [quickstart.md](quickstart.md)

**Tests**: SÍ para la lógica nueva (`src/ui/attempt.ts`, `src/ui/wakeLock.ts`, `src/midi/link.ts`),
en el entorno Node de Vitest y con dependencias inyectadas; se escriben antes y deben fallar
primero. Componentes y pantallas se verifican a mano ([quickstart.md](quickstart.md)).

**Organization**: por historia de usuario (US1–US3 de la spec).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: se puede hacer en paralelo (archivo distinto y sin depender de tareas pendientes).
- **[Story]**: historia a la que pertenece.

Las rutas son relativas a la raíz del repositorio.

---

## Phase 1: Setup (Shared Infrastructure)

- [X] T001 [P] Crear `src/ui/attempt.ts` con las firmas del [contrato § 1](contracts/practice-control.md) (`AttemptInfo`, `registerAttempt`, `currentAttempt`, `useAttemptInProgress`, `useCurrentAttempt`), todavía sin lógica (devolviendo `{ active: false }`).
- [X] T002 [P] Crear `src/ui/wakeLock.ts` con `WakeLockSentinelLike`, la clase `ScreenKeeper` (constructor, `set`, `onVisibility`, `held`) y `useKeepScreenOn`, sin lógica.
- [X] T003 [P] Crear `src/midi/link.ts` con `LinkChange` y `linkChange(prev, next)` devolviendo `null`.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: el registro de «intento en curso» y su declaración en las tres pantallas, que usan
US1 (logotipo) y US2 (pantalla encendida).

### Tests (deben fallar primero)

- [X] T004 [P] Crear `src/ui/attempt.test.ts` ([data-model.md](data-model.md) § Intento en curso):
  - Sin registros, `currentAttempt()` es `{ active: false }`.
  - `registerAttempt({ active: true, pause })` → `currentAttempt().active === true` y `pause` es la registrada; la baja devuelta lo retira.
  - Dos registros vivos (prueba de nivel + su `Practice`): «`active` es la disyunción de los registros vivos; `pause` es la del último registro con `pause`».
  - Los suscriptores se notifican al registrar y al dar de baja.

### Implementación

- [X] T005 Implementar `src/ui/attempt.ts`: lista de registros vivos en un módulo, `subscribe`/`getSnapshot` para `useSyncExternalStore` (con instantánea cacheada para no re-renderizar sin cambios), `useAttemptInProgress(active, pause?)` con `useEffect` que registra cuando `active` y da de baja al cambiar o desmontar (`pause` leída desde una ref para no re-registrar en cada render). Hace pasar T004.
- [X] T006 En `src/components/Practice.tsx`, declarar `useAttemptInProgress(phase !== "idle", mode !== "play" ? pauseForGuard : undefined)`, con `pauseForGuard = () => { const l = lesson.current; if (l?.running && !l.paused) pauseNow(l); }`.
- [X] T007 [P] En `src/screens/ReadingScreen.tsx`, declarar `useAttemptInProgress(phase.kind === "playing")` en `ReadingScreen`.
- [X] T008 [P] En `src/screens/CourseTest.tsx`, declarar `useAttemptInProgress(step >= 0 && step < exercises.length)` antes de los `return` condicionales.

**Checkpoint**: `npm test` y `npm run build` pasan.

---

## Phase 3: User Story 1 - Volver al inicio desde el Curso (Priority: P1) 🎯 MVP

**Goal**: logotipo junto a Atrás que lleva al inicio y pregunta si hay intento en curso.

**Independent Test**: ejercicio de técnica del nivel 2: logotipo sin empezar → inicio; con Tocar en
marcha → confirmación ([quickstart.md](quickstart.md) § 1).

- [X] T009 [US1] Crear `src/components/HomeLink.tsx` ([contrato § 2](contracts/practice-control.md)):
  - Botón `type="button"` con clases `icon-btn home-link`, `aria-label="Ir al inicio"`, `title="Inicio"` y el dibujo de `public/icon.svg` inline (`viewBox="0 0 512 512"`, 24 × 24, fondo redondeado con `var(--accent)` o el azul de la marca).
  - `goHome = () => { location.hash = hrefFor({ name: "home" }); }` (importar `hrefFor` de `src/router.ts`).
  - Clic: `const a = currentAttempt()`; si `!a.active` → `goHome()`; si no → `a.pause?.()` y abrir `Dialog` (de `src/components/Dialog.tsx`) con `title="¿Salir al inicio?"`, cuerpo «Se perderá el intento que estás haciendo.», `onCancel` que cierra y acciones «Seguir practicando» (`btn`, cierra) y «Salir» (`btn primary`, `goHome()`).
- [X] T010 [US1] En `src/components/TopBar.tsx`, añadir la prop `home?: boolean` y pintar `<HomeLink />` justo después del botón Atrás cuando sea `true`.
- [X] T011 [US1] En `src/components/Practice.tsx`, disposición compacta: pintar `<HomeLink />` tras el botón Atrás de `.practice-row`; disposición normal: `<TopBar title={song.title} back={back} home />`.
- [X] T012 [P] [US1] Pasar `home` a `TopBar` en `src/screens/CourseItem.tsx`, `src/screens/CourseLesson.tsx`, `src/screens/CourseTip.tsx`, `src/screens/CourseTest.tsx` (las tres variantes), `src/screens/ReadingScreen.tsx` (las dos), `src/screens/PlanView.tsx` y `src/screens/LessonScreen.tsx` (aclaración 1). No en `CourseMap`, `Songs`, `FreePiano`, `ProgressScreen`, `PieceHistory`, `SettingsScreen` ni `Home`.
- [X] T013 [P] [US1] En `src/styles.css`, estilo de `.home-link` (el SVG ocupa el botón, esquinas como `icon-btn`) que funcione en tema claro y oscuro y en `.practice-row .icon-btn`.

**Checkpoint**: [quickstart.md](quickstart.md) § 1 completo.

---

## Phase 4: User Story 2 - La pantalla no se apaga mientras se practica (Priority: P1)

**Goal**: pantalla encendida con intento en curso y en Piano libre hasta 5 min tras la última tecla.

**Independent Test**: con apagado a 30 s, Escuchar 2 min sin tocar → sigue encendida; Parar → se
apaga ([quickstart.md](quickstart.md) § 2).

### Tests (deben fallar primero)

- [X] T014 [P] [US2] Crear `src/ui/wakeLock.test.ts` ([data-model.md](data-model.md) § Bloqueo, contrato § 3) con un `request` falso que devuelve sentinelas espiadas:
  - `set(true)` visible → una petición; `set(true)` otra vez → ninguna más; `held === true` al resolverse.
  - `set(false)` → `release()` del sentinela; `held === false`.
  - `set(true)` oculto → sin petición; `onVisibility()` al volver visible → una petición.
  - El navegador suelta el bloqueo (evento `release` del sentinela) y luego `onVisibility()` → nueva petición.
  - `set(false)` con la petición en vuelo → el sentinela se suelta al llegar.
  - `request` que rechaza → sin excepción y `held === false`; sin `request` → nada.

### Implementación

- [X] T015 [US2] Implementar `ScreenKeeper` en `src/ui/wakeLock.ts` según el contrato § 3, y `useKeepScreenOn(active)`: un `ScreenKeeper` por montaje con `request: navigator.wakeLock ? () => navigator.wakeLock.request("screen") : undefined` y `visible: () => document.visibilityState === "visible"`; `useEffect` que llama a `set(active)`; listener de `visibilitychange` → `onVisibility()`; al desmontar, `set(false)`. Hace pasar T014.
- [X] T016 [US2] Usar `useKeepScreenOn` con el mismo `active` de T006–T008 en `src/components/Practice.tsx`, `src/screens/ReadingScreen.tsx` y `src/screens/CourseTest.tsx` (FR-008, FR-009).
- [X] T017 [US2] En `src/screens/FreePiano.tsx` (FR-008a): estado `awake` que pasa a `true` en cada `press` y un temporizador de 5 min (reiniciado en cada pulsación, limpiado al desmontar) que lo pone a `false`; `useKeepScreenOn(awake)`.

**Checkpoint**: `npm test` pasa; [quickstart.md](quickstart.md) § 2 en un dispositivo real.

---

## Phase 5: User Story 3 - Aviso y reconexión del teclado MIDI (Priority: P1)

**Goal**: aviso al perder el teclado con el que se tocaba, pausa o parada sin puntuar, y uso
automático al volver.

**Independent Test**: Aprender tocando con el piano → desenchufar → aviso y pausa; enchufar →
«Teclado conectado» y las notas cuentan ([quickstart.md](quickstart.md) § 3).

### Tests (deben fallar primero)

- [X] T018 [P] [US3] Crear `src/midi/link.test.ts` con la tabla de [data-model.md](data-model.md) § Enlace MIDI: `["A"]→[]` = `"lost"`; `[]→["A"]` = `"back"`; `["A","B"]→["A"]` = `null`; `["A"]→["B"]` = `null`; `[]→[]` = `null`.

### Implementación

- [X] T019 [US3] Implementar `linkChange` en `src/midi/link.ts`. Hace pasar T018.
- [X] T020 [US3] En `src/midi/useMidi.ts` (research R5): si ya hay acceso (`access.current`), volver a llamar a `bind(access.current)` al pasar `document.visibilityState` a `"visible"` (listener de `visibilitychange` en un `useEffect`, retirado al desmontar).
- [X] T021 [US3] En `src/midi/MidiProvider.tsx`, añadir `useMidiLink(onChange)`: guarda los `devices` anteriores en una ref y, en un `useEffect` sobre `devices`, llama a `onChange(c, devices)` cuando `linkChange(prev, devices)` no es `null` (no en el primer render).
- [X] T022 [P] [US3] Crear `src/components/MidiNotice.tsx` ([contrato § 5](contracts/practice-control.md)): franja `role="alert"` con clase `midi-notice`; con `{ kind: "lost" }`, título «Se ha desconectado el teclado MIDI», texto «Comprueba que está encendido y el cable o el Bluetooth. Puedes seguir con el teclado de la pantalla.» y botón cerrar (`aria-label="Cerrar aviso"`); con `{ kind: "back", name }`, «Teclado conectado: {name}»; con `null`, nada.
- [X] T023 [US3] En `src/components/Practice.tsx` (research R6, contrato § 6):
  - Ref `usedMidi`: `true` en el manejador de `useMidiInput`; `false` en `toggleRun` al empezar.
  - Estado `notice: { kind: "lost" } | { kind: "back"; name: string } | null`; `useMidiLink`:
    - `"lost"` con `phase !== "idle"` y `usedMidi.current` → `setNotice({ kind: "lost" })` y: Escuchar/Aprender en marcha → `pauseNow(l)`; Tocar en marcha (sin `needsMidi`) → `l.stop()`, `l.reset()`, `addPractice` del tiempo desde `startedAt` y `startedAt = null`, `setRunning(false)`, estado «Teclado MIDI desconectado», sin `recordAttempt` ni `onAttempt`; con `needsMidi`, solo el aviso (el efecto `blockedNow` de 012 ya para).
    - `"back"` con `notice?.kind === "lost"` → `setNotice({ kind: "back", name: devices.join(", ") })` y cerrarlo a los 3 s (temporizador limpiado al desmontar o al cambiar el aviso).
  - Pintar `<MidiNotice state={notice} onClose={() => setNotice(null)} />` dentro de `.board`, encima de la partitura, en las dos disposiciones.
- [X] T024 [US3] En `src/screens/ReadingScreen.tsx` (`RoundView` y `ReadingScreen`): ref `usedMidi` en su `useMidiInput`; con `"lost"` durante la ronda y `usedMidi` → abandonar la ronda sin `recordRound` (volver a `{ kind: "start" }`) y mostrar `MidiNotice` en la pantalla de inicio de la lectura; `"back"` como en T023.
- [X] T025 [P] [US3] En `src/styles.css`, `.midi-notice` (franja sobre la partitura con color de aviso, legible en claro y oscuro, que no tape el teclado ni desplace la partitura en móvil apaisado: posición absoluta dentro de `.board`, que pasa a `position: relative`).

**Checkpoint**: `npm test` y `npm run build` pasan; [quickstart.md](quickstart.md) § 3 con un teclado real.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T026 Ejecutar `npm test` y `npm run build`; corregir lo que falle.
- [X] T027 Recorrer [quickstart.md](quickstart.md) completo en escritorio y en un móvil apaisado con teclado MIDI, y anotar desviaciones.
- [X] T028 [P] En `old_docs/ROADMAP.md`, marcar con ✅ los puntos 4 a 6 de la v0.9 cuando T027 pase.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (1)** → **Foundational (2)** → US1, US2 y US3.
- **US1 (3)** y **US2 (4)** dependen de la fase 2 (registro de intento).
- **US3 (5)** no depende del registro (usa la fase de `Practice` y de la ronda); solo de la fase 1.
- **Polish (6)** al final.

### Within Each User Story

- Tests antes que implementación.
- `Practice.tsx`, `ReadingScreen.tsx` y `styles.css` se tocan en varias historias: esas tareas van en secuencia.

### Parallel Opportunities

- Setup: T001, T002 y T003.
- Foundational: T007 y T008 en paralelo tras T005.
- US1: T012 y T013 en paralelo tras T009–T010.
- US2: T014 en paralelo con US1.
- US3: T018 y T022 en paralelo; T025 en paralelo con T023.

---

## Parallel Example: Setup y tests

```text
Task: "T001 src/ui/attempt.ts"
Task: "T002 src/ui/wakeLock.ts"
Task: "T003 src/midi/link.ts"
Task: "T014 src/ui/wakeLock.test.ts"
Task: "T018 src/midi/link.test.ts"
```

---

## Implementation Strategy

### MVP First (US1)

1. Fases 1 y 2.
2. Fase 3: logotipo con confirmación.
3. Validar [quickstart.md](quickstart.md) § 1.

### Incremental Delivery

1. US1 → logotipo (MVP).
2. US2 → pantalla encendida.
3. US3 → aviso y reconexión MIDI.
4. Polish → verificación en dispositivo real y hoja de ruta.

---

## Notes

- Ningún cambio en `src/engine/`, `src/music/` ni `src/state/`.
- Sin dependencias nuevas ni datos guardados.
- Hacer commit al terminar cada fase.
