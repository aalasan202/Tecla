# Data Model: Control de la práctica

Sin datos guardados nuevos: no hay stores nuevos ni campos nuevos en `tecla-progress` ni en
`tecla-history`. Todo vive en memoria.

## Intento en curso (`src/ui/attempt.ts`)

| Campo | Tipo | Significado |
|---|---|---|
| `active` | `boolean` | Hay una práctica en marcha o en pausa, una ronda de lectura sin terminar o una prueba empezada. |
| `pause` | `(() => void) \| undefined` | Pausa la práctica al abrir la confirmación del logotipo (solo Escuchar y Aprender). |

Una sola entrada a la vez: la registra la pantalla montada y la retira al desmontarse. Si una
pantalla anidada (la prueba de nivel con su `Practice`) registra también, cuenta como activo si
cualquiera lo está (`active` es la disyunción de los registros vivos; `pause` es la del último
registro con `pause`).

## Bloqueo de pantalla (`ScreenKeeper`)

| Estado | Entra con | Sale con |
|---|---|---|
| `off` | inicio; `set(false)`; pestaña oculta | `set(true)` con la página visible |
| `requesting` | `set(true)` o `onVisibility()` con `active` | promesa resuelta (`on`) o rechazada (`off`, sin aviso) |
| `on` | bloqueo concedido | `set(false)` (se suelta) o el navegador lo suelta al ocultar (`off`) |

## Enlace MIDI (`linkChange`)

| `prev` (teclados) | `next` (teclados) | Resultado |
|---|---|---|
| ≥ 1 | 0 | `"lost"` |
| 0 | ≥ 1 | `"back"` |
| ≥ 1 | ≥ 1 | `null` (aunque cambie la lista) |
| 0 | 0 | `null` |

## Aviso MIDI (`MidiNotice`, estado de la pantalla)

```text
  oculto ──(lost, intento activo y usedMidi)──▶ desconectado ──(back)──▶ conectado ──(3 s)──▶ oculto
                                                  │  ▲                                        ▲
                                                  │  └──────────── (lost otra vez) ───────────┘
                                                  └──(cerrar)──▶ oculto
```

`usedMidi` (ref por pantalla): `false` al empezar cada intento; `true` con la primera nota que
llega por MIDI.
