# Contrato: ajuste de latencia

## Motor — `src/engine/lesson.ts`

```ts
interface LessonOptions { /* … */ latency?: number } // ms; solo Tocar
```

- `inputPlay`: pulso juzgado = pulso en `now − latency`.
- Fallo por nota no pulsada: cuando el pulso juzgado supera `s + win.hit`.
- Final sin bucle: cuando el pulso juzgado supera `total + 0.6`; cierre de repetición del bucle:
  local juzgado ≥ `len + LOOP_CLOSE`.
- Con `latency` 0 o ausente: comportamiento idéntico al actual.

## Cálculo — `src/engine/latency.ts`

```ts
export const LATENCY_MAX = 300;
export const LATENCY_STEP = 5;
export function clampLatency(ms: unknown): number;   // no numérico → 0; recorta y redondea a 5
export function estimateLatency(clicks: number[], presses: number[], interval: number): number | null;
```

## Ajustes — `src/state/settings.ts`

`Settings.latencyMs: number` (por defecto 0), normalizado con `clampLatency` al cargar.

## Interfaz

- `src/components/LatencyTest.tsx`: `<LatencyTest onDone={(ms: number | null) => void} onCancel={() => void} />`.
- `src/screens/SettingsScreen.tsx`: sección «Latencia» con el valor, un `input type="range"`
  (0–300, paso 5), «Poner a 0» y «Calcular» (abre `LatencyTest`; con un número, lo guarda).
- `src/components/Practice.tsx`: pasa `latency: prefs.latencyMs` al motor.
