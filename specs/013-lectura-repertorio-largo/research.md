# Research: Lectura y repertorio largo (013)

No quedan incógnitas en el Technical Context. Estas son las decisiones de diseño, con su razón y
las alternativas descartadas.

## R1 · La Lectura como elemento de Técnica

- **Decision**: nuevo tipo de elemento del Curso, `{ type: "reading"; id: "lectura-<n>"; level }`,
  uno por nivel, **al principio** de la lista `technique` de cada nivel. Lo leen así:
  - `courseState`: su estado es siempre `available` si el nivel está abierto, y no entra en
    `progress.technique` (FR-008). Así, el avance de Técnica sigue contando escalas e
    independencia, como en 012.
  - `recommend`: no lo propone por la regla 3 (lo pendiente), solo con la regla nueva del repaso
    (R9).
  - `CourseItem`: abre la pantalla de lectura (`#curso/lectura-<n>`, ruta de elemento que ya
    existe; no hace falta ruta nueva).
- **Rationale**: el Curso sigue con tres caminos (aclaración Q1). Reutiliza la navegación
  nivel → camino → elemento sin pantallas nuevas en el mapa.
- **Alternatives**: un subapartado con sus propias pestañas dentro de Técnica (más interfaz para
  un solo elemento); una ruta aparte `#lectura` (lo sacaría del Curso, opción C descartada).

## R2 · Motor de lectura puro en `src/reading/`

- **Decision**: carpeta nueva `src/reading/` con lógica pura, sin DOM ni almacenamiento:
  - `pool.ts`: alturas, clave y grafía de cada nivel (R3).
  - `round.ts`: `ReadingRound`, máquina de estados de una ronda (nota mostrada → respuesta →
    pausa → siguiente → resultado). El reloj y el azar se inyectan (`now()`, `rand()`), como
    `fakeHost` en el motor de lección.
  - `weak.ts`: fichas de nota, regla de nota débil y elección ponderada (R5, R6).
  - `stars.ts`: estrellas y nota de la ronda (R4).
- **Rationale**: Principio I (separado de la interfaz) y II (probado). El motor de `Lesson`
  sirve para piezas con tempo; la lectura no tiene tempo ni partitura que avanza, así que
  forzarla en `Lesson` lo complicaría para nada.
- **Alternatives**: una canción generada con 20 notas en Aprender (no mide el tiempo de cada
  respuesta ni pasa de nota tras un fallo); meterlo en `src/course/` (es otro dominio, con sus
  propios tests; `src/course/` solo lo enlaza como elemento).

## R3 · Alturas, claves y grafías por nivel

- **Decision** (FR-003), con números MIDI y solo teclas blancas salvo en el nivel 4:

  | Nivel | Clave de sol | Clave de fa | Alteraciones |
  |-------|--------------|-------------|--------------|
  | 1 | Do4–Sol4 (60–67) | — | no |
  | 2 | Do4–Do5 (60–72) | Do3–Sol3 (48–55) | no |
  | 3 | Sol3–Sol5 (55–79) | Sol2–Mi4 (43–64) | no |
  | 4 | como el 3 | como el 3 | sí |

  - En el nivel 3 hay alturas que salen en las dos claves (Sol3–Mi4, alrededor del Do central,
    con líneas adicionales). Por eso la **ficha** se lleva por clave y altura (`"G:60"`,
    `"F:60"`): leer un Do4 en clave de fa es otra habilidad.
  - **Nivel 4**: cada ronda elige al azar uno de cuatro contextos: sin armadura (con sostenidos y
    bemoles escritos), Sol mayor, Fa mayor o Re mayor. Con armadura, las notas afectadas salen
    sin alteración escrita y la tecla correcta es la alterada. La ficha usa la altura que suena.
  - La respuesta es correcta si la altura MIDI coincide; la grafía (sostenido o bemol) no
    importa al responder (caso límite de la especificación).
- **Rationale**: progresión de los métodos habituales (posición de Do → octava central → dos
  claves con líneas adicionales → alteraciones y armaduras), alineada con las lecciones de
  lectura del Curso (pentagrama, clave de fa, armaduras, dos claves).
- **Alternatives**: rangos más amplios en el nivel 3 (no caben en el teclado en pantalla en
  móvil apaisado, R7); ficha por altura sin clave (mezclaría dos lecturas distintas).

## R4 · Estrellas, nota y tiempo objetivo

- **Decision**:
  - Tiempo de respuesta = desde que se muestra la nota hasta la primera pulsación. Cuenta en la
    media aunque sea un fallo.
  - Tiempo objetivo por nivel: 3,0 s · 2,7 s · 2,3 s · 2,0 s (orientativo; constantes en
    `stars.ts`, como `LEVEL_RULES` en la importación).
  - Estrellas (FR-005): 3 con 19 o más aciertos **y** tiempo medio ≤ objetivo; 2 con 16 o más;
    1 con 12 o más; si no, 0.
  - Nota (0–1) para el historial: aciertos / 20.
- **Rationale**: premia primero acertar y después la velocidad, que es lo que mide la lectura
  rápida. Usar la misma escala de 0–3 estrellas que el resto de la app.
- **Alternatives**: puntos por velocidad en cada nota (más opaco para quien empieza); límite de
  tiempo por nota (la especificación lo descarta: «sin tiempo límite»).

## R5 · Nota débil

- **Decision**: cada ficha guarda sus 5 últimas apariciones (`ok`, `ms`), un indicador `weak` y
  una racha de aciertos rápidos. Tras cada respuesta:
  1. Si es fallo, o si el tiempo supera el doble del tiempo medio del alumno en ese nivel
     (media de las apariciones recientes de todas sus fichas), la ficha pasa a `weak` y la racha
     vuelve a 0.
  2. Si es acierto y el tiempo es ≤ el objetivo del nivel, la racha sube; con 3, `weak` pasa a
     false (FR-010).
  - Con menos de 10 respuestas en el nivel no se aplica la regla del tiempo (no hay media
    fiable); solo cuentan los fallos.
- **Rationale**: regla explícita, comprobable en tests y explicable al alumno. El indicador con
  histéresis evita que una nota entre y salga de la lista en cada ronda.
- **Alternatives**: repetición espaciada completa (tipo Leitner con fechas): más de lo que pide
  la versión; peso continuo sin estado «débil» (no permite mostrar la lista ni el repaso).

## R6 · Elección de notas

- **Decision**: `pickNotes(pool, cards, kind, rand)` devuelve las 20 notas de la ronda:
  - **Normal**: peso 4 a las débiles, 2 a las no vistas, 1 al resto. Nunca la misma altura y
    clave dos veces seguidas.
  - **Repaso** (FR-012): 15 de 20 notas débiles (repetidas en turno si hay menos de 15, sin
    repetir seguidas), y el resto con la elección normal. Si solo hay 1 nota débil, se alterna
    con otras para no repetirla seguida, y el repaso puede quedar por debajo del 75 %: el
    caso se documenta en la pantalla («Solo tienes una nota que repasar»).
  - `rand` inyectado: los tests usan un generador con semilla.
- **Rationale**: cumple FR-011 y FR-012 con una regla simple y determinista en tests.
- **Alternatives**: rondas solo de débiles (aburridas y, con 1–2 notas, imposibles sin repetir
  seguidas).

## R7 · Pantalla de lectura

- **Decision**: pantalla nueva `ReadingScreen` (elemento del Curso), con:
  - `NoteCard`: componente nuevo que dibuja **una** nota en un pentagrama con su clave y, en el
    nivel 4, su armadura. Reutiliza el grabado de VexFlow que ya usa `ScoreView`. `MiniStaff`
    no sirve: solo pinta la clave de sol.
  - `Keyboard` existente con `low`/`high` del rango del nivel y `fit` en móvil apaisado.
    Rango del nivel 3 y 4 (Sol2–Sol5): 22 teclas blancas; a 28 px caben en 616 px, por debajo
    del ancho útil de un móvil apaisado (≥ 640 px).
  - Entrada por `useMidi` y teclado en pantalla con el mismo manejador (Principio III). Solo
    cuenta la primera pulsación tras mostrar la nota; durante la pausa se ignoran.
  - Pausa tras acierto: 250 ms; tras fallo: 1,2 s, con la tecla correcta resaltada (`guide`) y
    la nota en rojo y su nombre según la notación (FR-004, FR-006).
  - Al pulsar suena la nota (mismo piano que el resto); sin metrónomo.
  - Pantalla inicial: botones **Ronda** y **Repaso** (si hay notas débiles, con su lista) y el
    mejor resultado del nivel.
- **Rationale**: lo mínimo para el juego; todo lo demás (piano, MIDI, teclado, notación) ya
  existe.
- **Alternatives**: reutilizar `Practice` (pasos, tempo y bucle sobran y estorban).

## R8 · Canciones largas: plan por partes

- **Decision**:
  - `SongDef` gana `parts?: [from: number, to: number][]` (compases en base 1, inclusive),
    escritos a mano en las piezas largas del repertorio (FR-014).
  - `src/music/plan.ts` (puro):
    - `planOf(song)`: `null` si la pieza tiene 32 compases o menos; si no, `{ parts, bars }`
      con `song.parts` o, si falta (importadas), con `autoParts(bars)`.
    - `autoParts(bars)`: número de partes = 2 hasta 48 compases, 3 hasta 96, y `⌈bars / 32⌉`
      por encima (FR-013). Tamaños parecidos; cada corte se mueve al múltiplo de 4 más cercano
      si eso no desequilibra las partes en más de 2 compases (frases de 4 compases, lo habitual).
    - `validatePlan(parts, bars)`: partes contiguas que cubren toda la pieza, cada una de 32
      compases o menos, y 2–3 partes si la pieza no pasa de 96. Se añade a `validateSong` para
      las piezas con `parts`.
  - El test de repertorio de 008 «no pasa de 32 compases» pasa a exigir, si pasa de 32, un plan
    válido y no más de 96 compases (FR-019).
- **Rationale**: datos mínimos en el repertorio y una sola función que sirve para incluidas e
  importadas. Partes a mano en las incluidas porque las frases reales importan (FR-014).
- **Alternatives**: detectar frases automáticamente en las incluidas (poco fiable y no
  necesario con solo 4 piezas); partes de tamaño fijo (cortan frases).

## R9 · Practicar una parte

- **Decision**:
  - `Practice` gana `initialLoop?: { from: number; to: number }` (base 0): la selección del
    bucle empieza puesta en ese fragmento. El alumno puede moverla (caso límite).
  - `Practice` gana `onLoopResult?(best, range, hands)`: al detener un bucle en Tocar, entrega
    la mejor repetición (ya calculada por `loopSummary`) y el rango usado.
  - La pantalla de la parte guarda las estrellas de la parte **solo** si el rango coincide con
    la parte y, en piezas a dos manos, se tocó con las dos (como las estrellas de la pieza).
  - El intento va al historial como hoy (fragmento, `counts: false`), con el título
    «<pieza> · Parte k de n» (FR-026).
- **Rationale**: reutiliza el bucle de 004 sin tocar el motor. «Una parte tocada sin fallos de
  principio a fin» es una repetición del bucle; la mejor repetición ya es el resultado del
  bucle.
- **Alternatives**: puntuar una parte como pieza recortada (una `SongDef` nueva por parte):
  perdería la cuenta atrás y el acompañamiento del bucle, y duplicaría la partitura.

## R10 · Pantallas y rutas de las piezas largas

- **Decision**:
  - `#leccion/<id>`: si la pieza tiene plan, muestra la **vista del plan** (partes con estado y
    estrellas, «Siguiente», y «Pieza completa»). Si no, la práctica de siempre.
  - `#leccion/<id>/parte/<k>`: práctica de la parte k (1‑based) con el bucle puesto.
  - `#leccion/<id>/completa`: práctica de la pieza completa (lo de siempre).
  - El camino Canciones del Curso abre las mismas rutas.
  - «Continuar» de Inicio (`LastSession`) gana `part?: number` para volver a la parte.
- **Rationale**: rutas por hash como el resto (constitución); `#leccion/<id>` sigue valiendo
  para enlaces antiguos.
- **Alternatives**: un modal de plan dentro de la práctica (tapa la partitura en móvil).

## R11 · Avance de las partes

- **Decision**: store nuevo `tecla-parts`:
  `Record<songId, { bars: number; best: number[] }>` (mejores estrellas por parte).
  - Si la pieza cambia de número de compases (importada reemplazada o versión cambiada), se
    descarta su avance (`bars` no coincide).
  - Al borrar una importada se borra su entrada (como `forgetSong`).
  - «Borrar el progreso» lo vacía (FR-028).
- **Rationale**: separado de `tecla-progress.best`, que alimenta las estrellas de Canciones y no
  debe mezclar partes (FR-018).
- **Alternatives**: claves `"<id>#p2"` en `progress.best` (rompería totales y listas que
  recorren `best`).

## R12 · Recomendación

- **Decision**: dos cambios en `recommend`:
  1. **Repaso de lectura** (FR-008b): si el nivel abierto más alto tiene 3 o más notas débiles y
     hoy no hay ninguna ronda en el historial, el recomendado es su lectura en modo repaso, con
     el motivo «Repasa las notas que más te cuestan». Se evalúa después de la regla de MIDI y
     antes de las demás, pero respeta la de alternar caminos (si las dos últimas fueron de
     Técnica, se aplaza).
  2. **Piezas largas** (FR-020): si el recomendado es una canción con plan, la ruta apunta a su
     primera parte sin superar (o a la pieza completa), y el motivo lo dice («Parte 2 de 3»).
  - Las notas débiles y «ronda hoy» entran como argumentos (`readingWeak`, `readToday`): la
    función sigue siendo pura.
- **Rationale**: la lectura se recomienda cuando de verdad aporta, sin inundar Técnica.
- **Alternatives**: recomendar la lectura como cualquier elemento pendiente (nunca está
  «hecha», así que siempre sería lo pendiente y taparía las escalas).

## R13 · Categoría de cada intento (estadísticas por camino)

- **Decision**: la categoría **no se guarda**: se deriva de la clave del intento con
  `categoryOf(key, lookup)` (puro, en `src/stats/`):
  - `song:*` → Canciones (incluidas, importadas y partes).
  - `course:reading:<n>` → Lectura (clave nueva de las rondas).
  - `course:test:*` → Lecciones.
  - `course:<itemId>`: según el tipo del elemento (`lookup`): lección → Lecciones; escala o
    independencia → Técnica; desconocido → Lecciones.
- **Rationale**: los intentos antiguos se clasifican igual que los nuevos, sin migración
  (FR-022, SC-006). `src` (Canciones/Curso) sigue igual para lo de 011.
- **Alternatives**: guardar `path` en cada intento y migrar los antiguos (dos fuentes de verdad
  y una migración que puede fallar a medias).

## R14 · Tiempo por categoría

- **Decision**: hoy el tiempo se guarda solo por día (`progress.days`). Se añade
  `progress.daysBy?: Record<day, Partial<Record<TimeBucket, number>>>`, con
  `TimeBucket = Category | "free"` (Piano libre). `addPractice(seconds, bucket)` suma en los dos.
  - En Resumen, el tiempo de cada camino sale de `daysBy`. La diferencia con el total del día
    (días anteriores a esta versión) se muestra como **«Sin clasificar»**, así que la suma
    siempre coincide con el total (SC-006). Piano libre se muestra aparte.
  - Intentos y nota media por camino salen del historial (R13).
- **Rationale**: el tiempo no se puede reconstruir de los intentos antiguos (no guardan
  duración); inventarlo sería engañoso.
- **Alternatives**: repartir el tiempo antiguo en proporción a los intentos (inventado);
  guardar la duración en cada intento (no cubre el tiempo sin intento terminado, que también
  cuenta para la racha).

## R15 · Historial: rondas de lectura y filtro

- **Decision**:
  - Las rondas se guardan con `recordAttempt` (011) y `makeAttempt` con: clave
    `course:reading:<n>`, `src: "course"`, título «Lectura · nivel n» (o «Repaso · nivel n»),
    `mode: "play"`, `hands: "both"`, `tempo: 0`, nota = aciertos/20, estrellas, y un campo
    opcional nuevo `reading?: { kind: "round" | "review"; hits: number; avgMs: number }`.
    `counts` es true en rondas normales y false en repaso (el repaso no mide el nivel general).
  - Historial gana un filtro (Todos, Lecciones, Técnica, Lectura, Canciones) que usa
    `categoryOf`. El filtro elegido no se guarda.
  - La ficha de la lectura de cada nivel (`#progreso/pieza/course:reading:<n>`) muestra la
    evolución de las rondas como cualquier pieza.
- **Rationale**: reutiliza historial, fichas y evolución de 011 sin otra estructura.
- **Alternatives**: historial aparte para la lectura (duplicaría pantalla y límites).

## R16 · Piezas largas nuevas (FR-019)

- **Decision** (revisada en la implementación): 5 piezas de dominio público, escritas con `r`/`l`,
  con origen y `parts` a mano. Todas alargan una pieza que el alumno ya conoce en versión corta,
  y cada parte es una vuelta completa de la melodía:

  | Pieza | Nivel | Compases | Partes | Cómo crece |
  |-------|-------|----------|--------|------------|
  | Canción de la despedida completa | 3 | 33 | 1–17 · 18–33 | 2 estrofas; la 2.ª con dos notas en la izquierda |
  | Himno a la alegría completo | 3 | 48 | 1–16 · 17–32 · 33–48 | Tema completo (A A B A) 3 veces; izquierda en redondas, redondas con dos notas y blancas |
  | Estrellita con variaciones | 4 | 36 | 1–12 · 13–24 · 25–36 | Tema y 2 variaciones (izquierda en negras; melodía una octava arriba y dos notas abajo) |
  | Canon de Pachelbel completo | 4 | 33 | 1–16 · 17–33 | 4 líneas de la melodía (blancas, negras, corcheas) dos veces; en la 2.ª, la izquierda en negras |
  | Greensleeves completa | 4 | 33 | 1–17 · 18–33 | Estrofa y estribillo dos veces; en la 2.ª, la izquierda en negras con puntillo |

  - **Nivel de cada pieza**: se comprobó con la regla de nivel sugerido de 006 (`suggestLevel`).
    Si las dos manos empiezan a la vez en el 40 % de las notas o más, es nivel 4. Por eso la
    Estrellita con variaciones (65 %) pasó al nivel 4, y la izquierda del Himno se dejó en notas
    largas (38 %). El nivel 4 queda con 3 piezas largas, por encima del mínimo de 2 (SC-004b).
  - Las versiones cortas existentes **no cambian** ni de id ni de notas (regresión de 008).
- **Rationale**: melodías reconocibles y seguras de transcribir; la variación del
  acompañamiento hace que cada parte enseñe algo y no sea una mera repetición.
- **Alternatives**: Minueto en Sol completo (sin sus repeticiones no pasa de 32 compases; con
  ellas, las partes repetirían notas idénticas); Para Elisa con toda la sección A (no se pudo
  asegurar la transcripción completa sin la partitura delante).
