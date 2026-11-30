# Research: Control de la práctica

Decisiones de diseño de la funcionalidad 015. Cada una indica qué se elige, por qué y qué se
descartó.

## R1. «Intento en curso» compartido: un registro pequeño en memoria

**Decisión**: módulo `src/ui/attempt.ts` con un registro en memoria (sin `localStorage`) de la
práctica activa: `{ active: boolean; pause?: () => void }`. Las pantallas lo declaran con un hook
`useAttemptInProgress(active, pause?)` y lo retiran al desmontarse. El logotipo y la pantalla
encendida lo leen.

- `Practice`: activo con `phase !== "idle"`; `pause` = la pausa de 014 (solo Escuchar y
  Aprender; en Tocar no se pasa).
- `ReadingScreen`: activo durante la ronda (`phase.kind === "playing"`).
- `CourseTest`: activo con la prueba empezada y sin terminar (`0 ≤ step < exercises.length`).

**Por qué**: el logotipo vive en la barra superior (`TopBar`) o en la fila compacta de
`Practice`, lejos del estado de cada pantalla. Un registro con `useSyncExternalStore` evita pasar
props por todas las pantallas y no guarda nada (Principio V).

**Descartado**: un contexto de React por pantalla (más cableado y el mismo resultado); deducirlo
de la ruta (no sabe si la práctica está en marcha).

## R2. Logotipo de inicio: `HomeLink` con confirmación

**Decisión**: componente `HomeLink` en `src/components/HomeLink.tsx`: botón con la marca (el
dibujo de `public/icon.svg`, inline, 44 × 44 como `icon-btn`, `aria-label="Ir al inicio"`). Al
pulsarlo:
- Sin intento activo → `goHome()`.
- Con intento activo → llama a `pause?.()` y abre el `Dialog` existente: título «¿Salir al
  inicio?», texto «Se perderá el intento que estás haciendo.», acciones «Seguir practicando» y
  «Salir». «Salir» navega al inicio; el desmontaje de la pantalla ya guarda el tiempo y no puntúa
  el intento a medias (comportamiento actual de `Practice` y de la ronda).

`TopBar` gana la prop `home?: boolean`; la fila compacta de `Practice` pinta `HomeLink` tras el
botón Atrás. Pantallas con `home`: `CourseItem`, `CourseLesson`, `CourseTip`, `CourseTest`,
`ReadingScreen`, `PlanView`, `LessonScreen` y `Practice` (aclaración 1).

**Por qué**: reutiliza el diálogo accesible ya probado; el icono inline sigue el tema y no hace
otra petición de red.

## R3. Pantalla encendida: `ScreenKeeper` + `useKeepScreenOn`

**Decisión**: `src/ui/wakeLock.ts`:
- Clase `ScreenKeeper` con dependencias inyectadas (`request(): Promise<{ release(): Promise<void>; addEventListener… }>`, `visible(): boolean`) para poder probarla en Node:
  - `set(active)`: si pasa a `true` y la página está visible, pide el bloqueo; si pasa a
    `false`, lo suelta.
  - `onVisibility()`: al volver a visible con `active`, lo vuelve a pedir (el navegador lo suelta
    solo al ocultar la pestaña).
  - Errores de `request` (no permitido, ahorro de batería) se ignoran (FR-011).
  - Sin API (`navigator.wakeLock` ausente) → no hace nada.
- Hook `useKeepScreenOn(active)` que crea un `ScreenKeeper` con `navigator.wakeLock` y escucha
  `visibilitychange`.
- Se usa en las mismas tres pantallas del «intento en curso» con el mismo `active` (R1), y en
  `FreePiano` con `active = última pulsación hace < 5 min` (aclaración 4, FR-008a), con un
  temporizador que lo apaga a los 5 min.

**Por qué**: la Screen Wake Lock API es la vía estándar (Chrome, Edge, Safari ≥ 16.4); no hace
falta dependencia. Separar la lógica en una clase permite probar re-pedir al volver y soltar al
parar sin navegador.

**Descartado**: el truco del vídeo silencioso en bucle (NoSleep.js): gasta batería, añade una
dependencia o un recurso y ya no hace falta en los navegadores objetivo.

## R4. Detectar la caída y la vuelta del teclado: `linkChange`

**Decisión**: función pura `linkChange(prev: string[], next: string[]): "lost" | "back" | null`
en `src/midi/link.ts`: `"lost"` cuando se pasa de ≥ 1 teclado a 0; `"back"` cuando se pasa de 0
a ≥ 1; `null` en lo demás (perder uno de dos no cuenta, edge case «varios teclados»).

Hook `useMidiLink(onChange)` en `MidiProvider.tsx` que compara `devices` entre renders y llama a
`onChange` con el resultado y los nombres nuevos.

**Por qué**: `useMidi` ya actualiza `devices` en cada `statechange`; solo falta comparar.

## R5. Reconexión automática

**Decisión**: `useMidi` ya vuelve a enlazar los teclados en cada `statechange` desde que tiene
acceso (permiso concedido al abrir o al pulsar el indicador). Se completa con:
- Volver a enlazar al recuperar la visibilidad de la página (`visibilitychange`), porque algunos
  sistemas no emiten `statechange` tras suspender el dispositivo.
- Nada pide permiso nuevo: si nunca hubo acceso, no hay reconexión (edge case).

**Por qué**: cumple FR-014 sin cambiar el modelo de conexión única (Principio III).

## R6. Aviso MIDI en la práctica: `MidiNotice` y «se tocó con MIDI»

**Decisión**:
- `Practice` y la ronda de lectura llevan una referencia `usedMidi` que se pone a `true` cuando
  llega una nota por `useMidiInput` y se borra al empezar cada intento (aclaración 3).
- Con `useMidiLink`:
  - `"lost"` con intento activo y `usedMidi` → mostrar el aviso y actuar (FR-013):
    Escuchar/Aprender en marcha → la pausa de 014; Tocar → `stop()` + `reset()`, sumar el tiempo
    con `addPractice`, sin `recordAttempt` ni `onAttempt`; ronda de lectura → se abandona sin
    registrar (como Tocar: es una prueba cronometrada).
  - `"back"` con el aviso visible → pasa a «Teclado conectado: <nombre>» y se cierra a los 3 s.
- El aviso es un componente `MidiNotice` (franja `role="alert"` sobre la partitura, con botón
  cerrar), no un diálogo modal: así no tapa el teclado en pantalla y se puede seguir sin MIDI
  (FR-016).
- Los ejercicios que exigen MIDI (012) mantienen su efecto `blockedNow`; el aviso nuevo se
  muestra igual.
- Si la confirmación del logotipo está abierta al caer el teclado, el aviso queda pendiente y se
  ve al cerrarla (edge case): el aviso se renderiza en la pantalla, detrás del diálogo modal, así
  que aparece al cerrarlo sin lógica extra.

**Descartado**: diálogo modal para el aviso (bloquearía seguir con el teclado en pantalla);
reanudar sola la práctica al volver el teclado (aclaración del spec, FR-015).

## R7. Pruebas

- `src/midi/link.test.ts`: tabla de transiciones de `linkChange`.
- `src/ui/wakeLock.test.ts`: `ScreenKeeper` con `request` falso: pide al activar, suelta al
  desactivar, vuelve a pedir al recuperar visibilidad, no pide oculto, ignora errores, sin API no
  hace nada.
- `src/ui/attempt.test.ts`: registrar, leer y retirar el intento; el último en montarse manda.
- Logotipo, diálogo, aviso y botones: verificación manual ([quickstart.md](quickstart.md)).
