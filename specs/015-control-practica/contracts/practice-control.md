# Contrato: logotipo, pantalla encendida y aviso MIDI

Interfaces internas entre módulos nuevos y pantallas.

## 1. Intento en curso — `src/ui/attempt.ts`

```ts
export interface AttemptInfo { active: boolean; pause?: () => void }
export function registerAttempt(info: AttemptInfo): () => void; // devuelve la baja
export function currentAttempt(): AttemptInfo;                   // { active: false } si no hay
export function useAttemptInProgress(active: boolean, pause?: () => void): void;
export function useCurrentAttempt(): AttemptInfo;                // useSyncExternalStore
```

| Pantalla | `active` | `pause` |
|---|---|---|
| `Practice` | `phase !== "idle"` | `togglePause` si `mode !== "play"` y `phase === "running"` |
| `ReadingScreen` | `phase.kind === "playing"` | — |
| `CourseTest` | `0 ≤ step < exercises.length` | — |

## 2. Logotipo — `src/components/HomeLink.tsx`

```tsx
<HomeLink />  // sin props
```

- Botón `icon-btn` con el dibujo de la marca, `aria-label="Ir al inicio"`, `title="Inicio"`.
- `goHome()` = `location.hash = hrefFor({ name: "home" })` (no hay `navigate` en `src/router.ts`).
- Clic sin intento → `goHome()`.
- Clic con intento → `pause?.()` y `Dialog` «¿Salir al inicio?» / «Se perderá el intento que
  estás haciendo.» con «Seguir practicando» (cierra; también Escape y tocar fuera) y «Salir»
  (`goHome()`).
- `TopBar` gana `home?: boolean` (pinta `HomeLink` tras Atrás). La fila compacta de `Practice`
  lo pinta tras su botón Atrás.

## 3. Pantalla encendida — `src/ui/wakeLock.ts`

```ts
export interface WakeLockSentinelLike { release(): Promise<void>; addEventListener(t: "release", f: () => void): void }
export class ScreenKeeper {
  constructor(deps: { request?: () => Promise<WakeLockSentinelLike>; visible: () => boolean });
  set(active: boolean): void;
  onVisibility(): void;
  readonly held: boolean;
}
export function useKeepScreenOn(active: boolean): void;
```

- `set(true)` visible → una sola petición aunque se llame varias veces.
- `set(false)` → `release()` del bloqueo vigente; una petición en vuelo que se resuelve después se
  suelta al llegar.
- `onVisibility()` con `active` y visible y sin bloqueo → nueva petición.
- Rechazos y ausencia de `request` → sin efecto ni excepción.

Usos: `Practice`, `ReadingScreen`, `CourseTest` con el `active` de la tabla § 1; `FreePiano` con
«última pulsación hace menos de 5 min».

## 4. Enlace MIDI — `src/midi/link.ts` y `MidiProvider`

```ts
export type LinkChange = "lost" | "back" | null;
export function linkChange(prev: readonly string[], next: readonly string[]): LinkChange;
export function useMidiLink(onChange: (c: Exclude<LinkChange, null>, devices: string[]) => void): void;
```

`useMidi` vuelve a enlazar (`bind`) también en `visibilitychange` → visible, si ya tiene acceso.

## 5. Aviso — `src/components/MidiNotice.tsx`

```tsx
<MidiNotice state={{ kind: "lost" } | { kind: "back"; name: string } | null} onClose={() => void} />
```

- `lost`: «Se ha desconectado el teclado MIDI» + «Comprueba que está encendido y el cable o el
  Bluetooth. Puedes seguir con el teclado de la pantalla.» y botón cerrar.
- `back`: «Teclado conectado: <name>»; la pantalla lo cierra a los 3 s.
- `role="alert"`; se pinta sobre la partitura, sin tapar el teclado.

## 6. Reacción de la práctica a `"lost"` (con intento activo y `usedMidi`)

| Pantalla y paso | Acción |
|---|---|
| `Practice` Escuchar/Aprender en marcha | pausa (014) |
| `Practice` en pausa | sigue en pausa |
| `Practice` Tocar en marcha | `stop()` + `reset()`, `addPractice` del tiempo, sin `recordAttempt` ni `onAttempt`, fase `idle` |
| `Practice` con `needsMidi` | efecto `blockedNow` de 012 (sin cambios) + aviso |
| `ReadingScreen` ronda | se abandona sin registrar; vuelve al inicio de la lectura |
