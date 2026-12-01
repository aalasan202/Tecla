# Research: Un Curso que prepara para sus canciones

## R1. Cómo se calculan los requisitos de una canción: a partir del grabado

**Decisión**: función pura `requirementsOf(song): Set<Concept>` en `src/course/requirements.ts`,
que usa `buildScore` y `engrave` (los mismos datos con los que se dibuja la partitura):

| Concepto | Cómo se detecta |
|---|---|
| `dur:w`, `dur:h`, `dur:q`, `dur:8`, `dur:16` | figuras de nota (`Figure.dur`) |
| `dot:h`, `dot:q`, `dot:8` | figuras con `dots === 1` |
| `rest` | figuras de silencio que no son de compás entero |
| `range:<banda>` | cada `EngravedKey` según la clave de su pentagrama y su altura (bandas en R2) |
| `accidental` | alguna `EngravedKey.acc` (sostenido, bemol o becuadro que se escribe) |
| `key:0`, `key:1`, `key:-1`, `key:2` | armadura inicial y cambios (`score.keys`) |
| `minor` | campo nuevo opcional `SongDef.minor` (R3) |
| `time:4/4`, `time:3/4`, `time:6/8` | `song.time` y `bar` |
| `tie` | alguna `Figure.tieToNext` |
| `anacrusis` | la primera nota de la pieza empieza después del pulso 0 y antes del primer compás completo |
| `chord` | dos o más alturas en el mismo `unit` de una mano |
| `two-hands` | la pieza tiene `l` (mano izquierda) |
| `tuplet` | algún tresillo (no se enseña: cualquier canción con tresillos falla) |

**Por qué**: el grabado ya resuelve las ligaduras de prolongación, las figuras con puntillo y las
alteraciones que hay que escribir (teniendo en cuenta armadura y compás). Calcularlo aparte sería
duplicar esa lógica y divergir.

**Fuera**: dinámicas (no existen en el modelo) y el pedal (no se puntúa y se muestra solo desde el
nivel 3; el Curso ya lo enseña en el nivel 3 y no aparece antes).

## R2. Bandas de registro

| Banda | Clave | Alturas (MIDI) | Se enseña en |
|---|---|---|---|
| `range:treble-low` | sol | 55–59 (Sol3–Si3) | Nivel 2, «Notas fuera de la posición» |
| `range:treble-mid` | sol | 60–67 (Do4–Sol4) | Nivel 1, «Pentagrama» |
| `range:treble-upper` | sol | 68–71 (La4–Si4) | Nivel 2, «Notas fuera de la posición» |
| `range:treble-high` | sol | 72–83 (Do5–Si5) | Nivel 3, nueva «Más arriba en clave de sol» |
| `range:bass-low` | fa | 36–40 (Do2–Mi2) | Nivel 4, nueva «Clave de fa: más grave y más agudo» |
| `range:bass-mid` | fa | 41–55 (Fa2–Sol3) | Nivel 2, «La clave de fa» |
| `range:bass-high` | fa | 56–62 (La3–Re4) | Nivel 4, la misma lección nueva |

Fuera de estas bandas, la comprobación falla siempre. La banda `treble-high` llega al Si5 (y no al
La5 de la hoja de ruta) porque el *Canon* sube hasta el Si5. La banda `bass-high` no estaba en la
revisión: la detectó este análisis (*Noche de paz* a dos manos, *Para Elisa* a dos manos, el
*Canon* completo y las variaciones de *Estrellita* bajan la mano izquierda hasta La3–Re4).

## R3. Tonalidad menor

**Decisión**: campo opcional `SongDef.minor?: true` en las piezas en menor (*Para Elisa* y su
versión a dos manos, *Greensleeves* y su completa). La comprobación lo trata como el concepto
`minor`, que enseña la lección nueva del nivel 4.

**Por qué**: no se puede deducir con seguridad de las notas; es un dato de la pieza como su
armadura.

## R4. Qué enseña cada lección

**Decisión**: `Lesson.teaches: Concept[]`, escrito a mano en `src/course/content.ts`. La
comprobación (`src/course/requirements.test.ts`) recorre los niveles: lo enseñado en el nivel N es
la unión de `teaches` de las lecciones de los niveles 1…N; cada canción de `level.songs` del nivel
N debe pedir solo conceptos de esa unión. Los ejercicios de la prueba del nivel N se comprueban
contra lo enseñado en los niveles 1…N−1 (FR-009a). El mensaje de fallo nombra canción, nivel y
conceptos que faltan.

La comprobación no mira el orden dentro del nivel (FR-002 dice «su nivel o anteriores»); el orden
lo cuida la recomendación (R6).

## R5. Orden del Curso y contenido nuevo

**Nivel 1** (U1): …«Redondas y silencios» (añade una página de blanca con puntillo) → «Pasos y
saltos» → «El puntillo» (movida desde U2, mismo id `l-puntillo`; su ejercicio pasa a ser el ritmo
de la *Oda*) → hito *Oda*.

**Nivel 2** (U2 y U3): igual, sin «El puntillo». El hito *Oda con acordes* (`oda-acordes`) pide
dos manos, que se enseñan en el nivel 3: **se mueve al principio del nivel 3** como canción
recomendada (tras «Las dos manos a la vez»). La comprobación lo exigía; la aclaración 1 no lo
contemplaba porque la revisión no lo había detectado.

**Nivel 3** (U4), orden propuesto:
1. Consejo manos separadas → «Las dos manos a la vez» → hito *Oda con acordes*.
2. «El compás de 3/4» (+ página de anacrusa) → consejo pedal → «El pedal» → hito *Canción de cuna*.
3. Nueva «Más arriba en clave de sol» → «Ligaduras y frases» (+ página de prolongación) → hito
   *Noche de paz*.
4. «Armaduras» → nueva «Pasar el pulgar en una melodía» (fragmento del *Minueto*) → hito *Minueto*.
5. Nueva «Sostenidos, bemoles y becuadros» (fragmento de *Para Elisa*) → hito *Para Elisa* →
   consejo frase.

**Nivel 4** (U5):
1. Consejo sin parar → «El compás de 6/8» (fragmento de *Rema*) → hito *Rema, rema*.
2. «Semicorcheas» → nueva «Corchea con puntillo y semicorchea» (fragmento de *Greensleeves*) →
   nueva «Dos sostenidos y tonalidad menor» → hito *Greensleeves*.
3. «Dos voces» → consejo dedos difíciles → «Leer en dos claves» → nueva «Clave de fa: más grave y
   más agudo» → «Arpegios» → hito *Canon* → consejo grabarse.

Si la comprobación descubre otro hueco al implementar, se cierra añadiendo una página a la lección
que corresponda; no se quita ninguna canción.

**Cambios al implementar** (los dictó la comprobación o FR-010):
- La anacrusa ya hace falta en el nivel 1 (*Cuando los santos*) y en el 2 (*Oh! Susana*): se
  explica en «Redondas y silencios» (nivel 1), junto a la blanca con puntillo; la página del 3/4 la
  repasa en compás de vals.
- Nivel 4: «Dos sostenidos y tonalidad menor» va antes de «Corchea con puntillo y semicorchea», y
  «Clave de fa: más grave y más agudo» justo antes del *Canon*, para que la lección inmediatamente
  anterior a cada recomendada use un fragmento suyo (FR-010).
- La regla de 012 «4–6 lecciones en los niveles 3 y 4» pasa a 4–8 (`src/course/checks.ts`).
- Las recomendadas nuevas de los niveles 3 y 4 conservan su id anterior (`cancion-<id>`) para no
  romper «Continuar» ni la lista de recientes.

## R6. Recomendación: la canción después de su lección

**Decisión**: cada canción recomendada guarda `after`: el id de la última lección que la precede
en su unidad (calculado en `split` de `content.ts`). `recommend` no propone una canción
recomendada hasta que esa lección esté hecha. El alumno puede abrirla igual (no se bloquea).

## R7. Progreso guardado: niveles abiertos que no se cierran

**Problema**: el nivel N+1 se abre al superar todas las lecciones del nivel N. Con lecciones nuevas
(o «El puntillo» pasando al nivel 1), un alumno con el nivel 2 ya abierto lo vería cerrarse.

**Decisión**: `CourseProgress.opened?: Partial<Record<"2"|"3"|"4", true>>`, niveles que el alumno
ya tuvo abiertos. `courseState` los trata como abiertos (como `tests`). Se rellena:
- Una sola vez, al cargar un progreso sin `opened` (anterior a 017), con la regla antigua: las
  lecciones marcadas `added: "017"` no cuentan.
- Cada vez que un nivel se abre, se apunta.

Las lecciones nuevas cuentan para los alumnos nuevos (aclaración 2). «El puntillo» conserva su id
y sus estrellas.

## R8. Pruebas de nivel

**Decisión**: `TEST_U2` (abre el nivel 2) ya tiene un ejercicio de ritmo; se le añade la negra con
puntillo y la corchea. `TEST_N4` añade cinco ejercicios cortos: notas agudas, alteraciones,
ligadura de prolongación, paso del pulgar y anacrusa. `TEST_N3` no cambia. Todos pasan la
comprobación contra los niveles anteriores.

## R9. «Prepara»

**Decisión**:
- `SongItem.prepare?: { from: number; to: number; text: string }` (compases en base 1, inclusive,
  2–4 compases), escrito a mano para cada canción recomendada.
- Ruta nueva `#curso/<itemId>/prepara` (`Route courseItem` con `prepare: true`).
- En el mapa del Curso, las canciones recomendadas con `prepare` muestran una acción secundaria
  «Prepara».
- `CourseItem` con `prepare` abre `LessonScreen` con `initialLoop` en esos compases (base 0) y el
  texto como pista de Escuchar/Aprender/Tocar. No llama a `recordCourseStars` ni guarda estrellas
  de parte: es opcional (FR-012). El tiempo cuenta como práctica de canciones.

**Por qué**: reutiliza el bucle ya puesto de 013 (`initialLoop`) y la pantalla de canción.

## R10. Pruebas

- `src/course/requirements.test.ts`: la comprobación de todo el Curso (US2), casos de
  `requirementsOf` con canciones sintéticas (puntillo, ligadura, alteración, anacrusa, bandas,
  armadura 2♯, menor, tresillo) y un caso negativo que inyecta una canción con un concepto no
  enseñado.
- `src/course/state.test.ts`: `opened` mantiene niveles abiertos; migración de progreso antiguo.
- `src/course/recommend.test.ts`: la canción recomendada espera a su lección.
- `src/router.test.ts`: ruta `prepara`.
- Las lecciones y pruebas nuevas pasan la validación de ejercicios existente (`EXERCISES`).
