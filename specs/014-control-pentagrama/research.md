# Research: Control sobre el pentagrama

Decisiones de diseño de la funcionalidad 014. Cada una indica qué se elige, por qué y qué se
descartó.

## R1. Pausa en el motor: `running` sigue en `true`

**Decisión**: `Lesson` gana un estado `paused` (booleano). `pause()` cancela el fotograma y los
temporizadores y apaga lo que suena, pero deja `running === true`. `resume()` reanuda desde la
posición guardada.

**Por qué**: `Practice` usa `l.running` para saber si hay práctica en curso (guardar el intento al
salir, cambiar de paso, desconexión MIDI). Una pausa es práctica en curso: al salir en pausa
se guarda lo mismo que al salir en marcha (FR, US1-5).

**Descartado**: `stop()` + recordar la posición. `stop()` va seguido de `reset()` en `Practice` y
borra las marcas de Aprender (FR-002 pide conservarlas), y la lógica de bucle (`rep`, `closed`,
`reps`) se perdería.

## R2. Reanudar Escuchar: desplazar el origen del reloj

**Decisión**: Escuchar mide la posición como `beat() = (now − t0) / spb`. Al pausar se guarda el
pulso actual `p`; al reanudar, `t0 = now − p·spb·1000`, sin los 300 ms de margen de `start()` y
sin cuenta atrás (FR-004). Con bucle, `p` es el pulso global `g` (vueltas incluidas), así que la
repetición en curso y `closed` no cambian (FR-017).

**Por qué**: es el mismo mecanismo que ya usa el motor; no hay segundo reloj que sincronizar, y
cambiar el tempo en pausa sigue funcionando (el pulso es la unidad guardada, no los ms).

**Descartado**: acumular «tiempo en pausa» y restarlo en `beat()`: dos fuentes de verdad y más
casos con el cambio de tempo.

## R3. Reanudar Aprender

**Decisión**:
- **A tempo**: `pos` ya está en pulsos; al reanudar basta `lastFrame = now` y volver a pedir
  fotograma.
- **Espera libre**: no hay reloj; lo pendiente es el grupo `gi` y, como mucho, acompañamiento
  programado con temporizadores. Al reanudar se llama a `learnFrom(desde)`, generalizada para
  empezar en cualquier pulso: suena el acompañamiento entre `desde` y el grupo pendiente y luego
  se muestra el grupo. `desde` es la posición de un arrastre o, si no lo hubo, el inicio del grupo
  `gi` (la cola del acompañamiento interrumpido no se recupera, como dice la especificación).
- Si la pausa llegó tras el último grupo (esperando el final), reanudar cierra la repetición o
  termina la pieza como lo habría hecho el temporizador cancelado.

**Por qué**: reutiliza `learnFrom` y `showGroup`; el estado de aciertos (`rt[].done`,
`mistakes`) no se toca, que es justo lo que pide FR-002/US1-4.

## R4. Teclas en pausa

**Decisión**: `input()` trata la pausa como «sin práctica en marcha»: la tecla suena y se ilumina
(`tone` + `flash "down"`), sin juicio. Es la rama que ya existe para `running === false`.

**Por qué**: respuesta de la aclaración 4 («suenan, pero no cuentan»), sin código nuevo.

## R5. Posición y búsqueda: `seek(beat)` con «primera nota en o después»

**Decisión**: `Lesson.seek(beat)` coloca la práctica en la primera nota (de cualquier mano) que
empieza en `beat` o después, dentro de `[start0, end)`. Si no queda ninguna, en la última nota del
rango (US2-7). Devuelve el pulso elegido para que la interfaz coloque la línea. Deja la práctica
en pausa (FR-010). Además:

- **Escuchar**: `played = true` en las notas anteriores al destino y `false` en las demás, para
  que no suene lo ya pasado ni se salte lo que viene; se limpian las marcas «now».
- **Aprender**: `gi` pasa al primer grupo del alumno con `s ≥ destino`. Las notas desde el
  destino en adelante vuelven a pendientes (`done = false`) y sin marca; las saltadas hacia delante
  quedan sin marca (FR-012). En a tempo, `pos = destino`; el acompañamiento anterior se marca
  `played`.
- **Con bucle**: el destino se recorta a la repetición en curso; en Escuchar se recalcula `t0`
  con la vuelta actual (`closed`), así que no cuenta una repetición nueva (FR-017).
- **Tocar**: `pause`, `resume` y `seek` no hacen nada y devuelven `false`/`null` (FR-014). La
  regla vive en el motor, no solo en la interfaz.

Se elige «cualquier mano» porque la especificación habla de «la nota» bajo la línea; con una sola
mano en Aprender, si el destino es una nota del acompañamiento, esta suena al reanudar y luego se
espera el grupo del alumno, que es lo natural.

## R6. Empezar desde un punto: `start(from?)`

**Decisión**: `start(from?: number)`. Sin `from`, igual que hoy. Con `from`, equivale a empezar y
hacer `seek(from)` sin quedar en pausa: Escuchar arranca con su margen de 300 ms desde ese pulso;
Aprender, desde ese grupo. Tocar ignora `from` (FR-015).

`Practice` guarda el punto de partida (FR-013) en una referencia que se borra cuando se recrea la
lección (cambio de paso, pieza, manos, «A tempo» o bucle), así que siempre vuelve al principio en
esos casos. Parar también lo borra.

## R7. Convertir la línea de tiempo en pulso: `Layout.beatAt(x)`

**Decisión**: nueva función pura `beatAt(x)` en `src/music/layout.ts`, inversa de `xAt` sobre los
mismos anclajes (búsqueda binaria e interpolación lineal; extrapolación con `px` fuera de rango).

**Por qué**: `xAt` es estrictamente creciente y lineal a trozos, así que la inversa es exacta y
barata. Se prueba con la propiedad `beatAt(xAt(b)) ≈ b` en todas las piezas del repertorio.

## R8. Gestos en `ScoreView`: Pointer Events propios

**Decisión**: el contenedor de la partitura (`.staff-wrap`) maneja `pointerdown/move/up/cancel`
con captura de puntero cuando la interfaz le pasa un controlador de gestos. Reglas:

- Solo el botón principal del ratón; dedo y lápiz siempre.
- Umbral de **10 px** de pantalla (dentro del rango 8–10 de la especificación; en móvil el dedo
  tiembla más). Por debajo, al levantar es un **toque**; al superarlo, empieza un **arrastre**.
- Durante el arrastre, la posición deseada es `x0 − dx/escala` (coordenadas de la partitura),
  recortada a los límites (pieza o bucle). Se aplica con `scrollTo(x, false)` (deja la línea al
  30 % de la anchura, como en la práctica) y `setPlayhead(x)`. Cerca del principio, donde el
  desplazamiento ya es 0, `scrollTo` no puede moverse más y es la línea la que se mueve: así se
  cumple FR-007 sin un caso especial.
- Todo se aplica directamente al DOM (como ya hace la línea de tiempo), sin estado de React por
  movimiento: es lo que da suavidad (FR-009, SC-003). Los tramos de VexFlow se dibujan con el
  `onScroll` que ya existe.
- Con gestos activos, el contenedor lleva `touch-action: pan-y` (el navegador no desplaza en
  horizontal por su cuenta) y el desplazamiento nativo horizontal queda solo para la rueda o el
  trackpad cuando la práctica está sin empezar.
- El toque sustituye al `onClick` actual del SVG, que también se dispararía al final de un
  arrastre. La elección de compás del bucle pasa por el mismo toque (aclaración 1).
- Un `pointerdown` sobre la barra de desplazamiento del contenedor (fuera del SVG) se ignora.

**Descartado**:
- Desplazamiento nativo + leer `scrollLeft` al acabar: el navegador añade inercia, no deja
  recortar al bucle y no distingue bien toque de arrastre.
- Una biblioteca de gestos: añadiría una dependencia (Principio V) para dos gestos simples.

## R9. Tocar en marcha: partitura bloqueada

**Decisión**: con Tocar en marcha, `ScoreView` recibe el controlador de gestos desactivado y el
contenedor lleva `touch-action: none` y `overflow-x: hidden`, así que ni el dedo ni la rueda
mueven la partitura (FR-014). Sin empezar, Tocar se comporta como hoy (se puede mirar).

## R10. Botones y estado visible

**Decisión**: `Practice` pasa de `running: boolean` a `phase: "idle" | "running" | "paused"`.

- Escuchar y Aprender: principal «Empezar» → «Pausa» → «Continuar»; secundario «Parar» visible
  en marcha y en pausa. En móvil apaisado el secundario es un botón de icono (■) con
  `aria-label="Parar"`, para no ensanchar la barra.
- Tocar: «Empezar»/«Parar» como hoy.
- En pausa, la barra de estado muestra «En pausa · toca la partitura para seguir» y la línea de
  tiempo se queda visible (clase `paused` en el tablero para un estilo discreto).
- El botón principal y el toque llaman a la misma función (FR-005).

## R11. Tiempo de práctica e intentos

**Decisión**:
- Al pausar, `Practice` suma el tiempo transcurrido (`addPractice`) y pone `startedAt = null`; al
  reanudar vuelve a fijarlo. El tiempo en pausa no cuenta (FR-017).
- Pausar no registra intento ni cambia el contador del bucle.
- **Aprender con saltos hacia delante** no se registra como intento en el Historial (como el
  bucle, es práctica parcial): si no, arrastrar hasta el final daría un Aprender «perfecto» sin
  tocar. El resultado se muestra, sí, y el tiempo cuenta. Retroceder no lo impide. Escuchar no
  genera intentos y Tocar no puede saltar.

**Por qué**: la especificación protege la puntuación de Tocar; Aprender no da estrellas del
Curso, pero sus intentos sí salen en el Historial y las estadísticas, y no deben inflarse.

## R12. Pruebas

- Motor (`lesson.test.ts`, con el `testHost` de reloj y fotogramas manuales): pausa y reanuda en
  Escuchar (misma nota, sin margen), Aprender libre y a tempo (marcas y fallos intactos, teclas sin
  juicio en pausa), `seek` hacia atrás y hacia delante (marcas y pendientes), recorte al bucle,
  repetición sin cambios, última nota, `start(from)`, Tocar ignora todo.
- `layout.test.ts`: `beatAt` inversa de `xAt`.
- Gestos de `ScoreView` y botones: verificación manual en escritorio y móvil apaisado
  ([quickstart.md](quickstart.md)), como pide el Principio II para componentes visuales. La
  clasificación toque/arrastre y el cálculo de la posición durante el arrastre se escriben como
  funciones puras en `src/engine/scrub.ts` (`isDrag`, `scrubX`) para poder probarlas sin
  navegador.
