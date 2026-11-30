# Data Model: Ajuste de latencia

## Ajuste guardado (`tecla-settings`)

| Campo | Tipo | Regla |
|---|---|---|
| `latencyMs` | `number` | «entero múltiplo de 5 entre 0 y 300; por defecto 0». Al cargar: no numérico → 0; fuera de rango → recortado; redondeado a 5. |

## Prueba de latencia (memoria)

| Campo | Tipo | Significado |
|---|---|---|
| `clicks` | `number[]` (ms) | Instantes de los 8 clics de medida. |
| `presses` | `number[]` (ms) | Pulsaciones desde medio intervalo antes del primer clic de medida hasta medio intervalo después del último. |
| `interval` | `number` (ms) | 667 (90 ppm). |

Estados: `idle → lead-in (4 clics) → measuring (8 clics) → result (ms | repetir) → idle`;
«Cancelar» o salir → `idle` sin cambios.

## Motor

`LessonOptions.latency?: number` (ms). Solo se usa con `mode === "play"`.
