# Feature Specification: Un Curso que prepara para sus canciones

**Feature Branch**: `017-curso-prepara-canciones`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "v0.9.1 de la hoja de ruta, «Un Curso que prepara para sus canciones»: que todo lo que pide cada canción del Curso se haya enseñado antes, en su nivel o en uno anterior. 1) Test automático de requisitos [...] 12) Paso «Prepara» antes de cada canción recomendada: los 2–4 compases más difíciles con el bucle ya puesto." (texto completo en la hoja de ruta, v0.9.1)

## Contexto

Una revisión del Curso cruzando sus 23 lecciones con lo que pide cada canción encontró que varias
piezas exigen conceptos que el Curso no enseña, o que enseña más tarde:

| Hueco | Canciones afectadas |
|---|---|
| Negra con puntillo y corchea llegan en el nivel 2 | *Oda a la alegría* (canción recomendada del nivel 1) |
| Blanca con puntillo llega en el nivel 2 | *Los santos* (nivel 1) |
| Notas agudas de clave de sol (Do5–La5) | *Para Elisa*, *Minueto*, *Noche de paz*, variaciones de *Estrellita*, *Canon* |
| Alteraciones sueltas (♯, ♭, ♮) | *Para Elisa*, *Greensleeves*, *Preludio*, *Canon* |
| Ligadura de prolongación | *Para Elisa* a dos manos, *Greensleeves*, *Rema*, *Martinillo* en canon, *Pregunta* |
| Pasar el pulgar dentro de una melodía | *Para Elisa*, *Minueto* |
| Anacrusa | *Para Elisa* |
| Graves de clave de fa por debajo del Fa2 | *Canon* |
| Corchea con puntillo y semicorchea | *Greensleeves* |
| Dos sostenidos y tonalidad menor | *Canon*, *Greensleeves*, *Para Elisa* |

Además, del ejercicio de una lección se pasa directamente a la canción entera, sin practicar
antes lo más difícil. Y los niveles 3 y 4 no tienen canciones recomendadas: el alumno no sabe
qué pieza le toca tras cada lección.

## Clarifications

### Session 2026-12-01

Decisiones tomadas al escribir la especificación (revisables en `/speckit-clarify`):

- Q: ¿Se adelanta la lección o se mueven las piezas en el nivel 1? → A: Se adelanta «El puntillo»
  (con la corchea) al nivel 1, antes de la *Oda*, y la blanca con puntillo entra en «Redondas y
  silencios». Las piezas no cambian de nivel.
- Q: ¿Qué canciones tienen paso «Prepara»? → A: Las canciones recomendadas de cada nivel (los
  niveles 3 y 4 las reciben en esta versión).
- Q: ¿Qué canciones deben ser las recomendadas de los niveles 3 y 4? → A: Nivel 3: *Canción de
  cuna* (al principio), *Noche de paz*, *Minueto* y *Para Elisa*. Nivel 4: *Rema, rema* (al
  principio), *Greensleeves* y *Canon*. Cada una tras la lección que la prepara.
- Q: Para un alumno nuevo, ¿las lecciones nuevas son obligatorias para abrir el nivel siguiente?
  → A: Sí, cuentan como las demás. A quien ya tenía abierto el nivel siguiente no se le cierra.
- Q: ¿Deben las pruebas de nivel incluir ejercicios de los conceptos nuevos? → A: Sí: cada prueba
  añade un ejercicio corto por concepto nuevo del nivel que permite saltar (la del nivel 2, el
  puntillo del nivel 1; la del nivel 4, los conceptos nuevos del nivel 3).
- Q: ¿Quién elige los compases de «Prepara»? → A: Se eligen a mano para cada canción
  recomendada, como las partes de las piezas largas (013).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ninguna canción pide algo que no se ha enseñado (Priority: P1)

El alumno sigue el Curso en orden. Cada vez que llega a una canción de su nivel, ya ha visto en
una lección todo lo que esa canción pide: figuras y puntillos, notas que salen del pentagrama,
alteraciones, armadura, compás y ligaduras.

**Why this priority**: es el objetivo de la versión; sin ello, el alumno se atasca en las piezas
más atractivas y abandona.

**Independent Test**: comprobar con el test automático (US2) que ninguna canción falla; y,
siguiendo el nivel 1 en orden, llegar a la *Oda* habiendo practicado ya la negra con puntillo.

**Acceptance Scenarios**:

1. **Given** el nivel 1, **When** el alumno llega a la *Oda a la alegría*, **Then** ya ha hecho
   la lección del puntillo y la corchea.
2. **Given** el nivel 1, **When** llega a *Los santos*, **Then** ya ha visto la blanca con
   puntillo.
3. **Given** el nivel 3, **When** llega a *Para Elisa*, **Then** ya ha visto las notas agudas de
   clave de sol, las alteraciones sueltas, la anacrusa y cómo pasar el pulgar en una melodía.
4. **Given** el nivel 4, **When** llega a *Greensleeves*, **Then** ya ha visto la corchea con
   puntillo y la semicorchea, la ligadura de prolongación, las alteraciones y la tonalidad menor.
5. **Given** el nivel 4, **When** llega al *Canon*, **Then** ya ha visto los dos sostenidos, las
   notas graves de clave de fa y las agudas de clave de sol.

---

### User Story 2 - Un test que vigila el Curso (Priority: P1)

Quien mantiene Tecla tiene una comprobación automática: cada lección dice qué conceptos enseña, y
la comprobación falla, nombrando la canción y el concepto, si una canción de un nivel pide algo
que ninguna lección de ese nivel o de los anteriores enseña.

**Why this priority**: evita que el problema vuelva al añadir canciones o mover lecciones, y hace
verificable US1.

**Independent Test**: añadir temporalmente al nivel 1 una canción con una corchea con puntillo y
comprobar que la comprobación falla con un mensaje que nombra la canción y «corchea con
puntillo».

**Acceptance Scenarios**:

1. **Given** el Curso tras esta versión, **When** se ejecutan las comprobaciones, **Then** todas
   las canciones de los cuatro niveles pasan.
2. **Given** una canción que pide un concepto no enseñado, **When** se ejecutan, **Then** fallan
   con el nombre de la canción, su nivel y el concepto que falta.
3. **Given** una lección que se mueve a un nivel posterior, **When** se ejecutan, **Then** fallan
   las canciones que dependían de ella.

---

### User Story 3 - Lecciones nuevas en los niveles 3 y 4 (Priority: P1)

El alumno encuentra lecciones nuevas, cada una con explicación (texto, teclado y partitura de
ejemplo) y un ejercicio:

- Nivel 3: «Más arriba en clave de sol» (Do5–La5 con líneas adicionales), «Sostenidos, bemoles y
  becuadros», «La ligadura de prolongación», «Pasar el pulgar en una melodía» y la anacrusa (en «El
  compás de 3/4»).
- Nivel 4: «Más abajo en clave de fa» (por debajo del Fa2), «Corchea con puntillo y semicorchea» y
  «Dos sostenidos y tonalidad menor».

**Why this priority**: son el contenido que cierra los huecos.

**Independent Test**: abrir cada lección nueva, leer sus páginas, completar su ejercicio con 2
estrellas y comprobar que el «Siguiente recomendado» la propone en su sitio.

**Acceptance Scenarios**:

1. **Given** el nivel 3, **When** el alumno abre «Sostenidos, bemoles y becuadros», **Then** ve
   que la alteración vale hasta el final del compás y que el becuadro la anula, con ejemplos en
   teclado y partitura.
2. **Given** «La ligadura de prolongación», **When** la lee, **Then** ve que une dos notas iguales
   en una sola más larga y en qué se diferencia de la ligadura de expresión.
3. **Given** el progreso guardado de un alumno, **When** se actualiza el Curso, **Then** conserva
   las lecciones superadas y estrellas que tenía; las lecciones nuevas aparecen pendientes y no le
   cierran niveles ya abiertos.

---

### User Story 4 - Ejercicios con la canción que viene (Priority: P2)

El ejercicio de cada lección que precede a una canción recomendada usa un fragmento real de esa
canción, para que el alumno practique el concepto en el contexto en que lo va a necesitar.

**Why this priority**: mejora la transferencia de la lección a la pieza; el Curso ya es coherente
sin ello.

**Independent Test**: en el nivel 1, el ejercicio de «El puntillo» es el ritmo del compás de la
*Oda* con la negra con puntillo.

**Acceptance Scenarios**:

1. **Given** una lección inmediatamente anterior a una canción recomendada, **When** el alumno
   hace su ejercicio, **Then** reconoce después ese fragmento en la canción.
2. **Given** un alumno que ya tenía estrellas en el ejercicio antiguo, **When** cambia el
   ejercicio, **Then** sus estrellas se conservan.

---

### User Story 5 - «Prepara» antes de cada canción recomendada (Priority: P2)

Antes de cada canción recomendada, el alumno puede pulsar «Prepara»: se abre la canción con el
bucle ya puesto en sus 2–4 compases más difíciles, para practicarlos antes de tocarla entera.

**Why this priority**: es la forma más rápida de aprender una pieza; es opcional y se apoya en el
bucle que ya existe.

**Independent Test**: en la *Oda a la alegría* del Curso, pulsar «Prepara» y comprobar que se abre
con el bucle puesto en el compás del puntillo; pulsar «Tocar entera» y comprobar que se abre sin
bucle.

**Acceptance Scenarios**:

1. **Given** una canción recomendada del Curso, **When** el alumno la abre, **Then** ve las
   opciones «Prepara» (los compases difíciles) y «Tocar entera».
2. **Given** «Prepara», **When** se abre, **Then** la práctica empieza con el bucle en esos
   compases y un texto breve que explica por qué son difíciles.
3. **Given** «Prepara», **When** el alumno lo hace o no lo hace, **Then** no cambia nada para
   abrir el siguiente nivel ni para las estrellas de la canción (es opcional).

### Edge Cases

- **Progreso antiguo**: lecciones movidas de nivel (el puntillo, del 2 al 1) conservan su
  identificador y sus estrellas. Un alumno con el nivel 2 abierto no lo pierde porque una lección
  pase al nivel 1.
- **Prueba de nivel**: cubre los temas del nivel que permite saltar, también los nuevos (ver
  FR-009a).
- **Canciones importadas**: quedan fuera de la comprobación (no son del Curso).
- **Canciones no recomendadas de un nivel**: también deben pasar la comprobación (el alumno puede
  tocarlas).
- **Ligadura de prolongación que no cruza la barra** (nota escrita como dos figuras ligadas dentro
  del compás): cuenta igual como «ligadura de prolongación».
- **Notas de la mano que acompaña**: la comprobación mira las dos manos con sus claves.
- **Canción recomendada sin compases difíciles claros**: «Prepara» usa los compases de la primera
  dificultad que introduce su lección previa.

## Requirements *(mandatory)*

### Functional Requirements

#### Comprobación de requisitos

- **FR-001**: Cada lección del Curso MUST declarar los conceptos que enseña, de este catálogo:
  figuras y puntillos (redonda, blanca, negra, corchea, semicorchea, blanca con puntillo, negra con
  puntillo, corchea con puntillo), silencios, rango de notas por clave, alteraciones sueltas,
  armaduras (sin alteraciones, 1♯, 1♭, 2♯), modo menor, compases (4/4, 3/4, 6/8), ligadura de
  prolongación, anacrusa, acordes en la mano izquierda y dos manos.
- **FR-002**: Una comprobación automática MUST calcular los conceptos que pide cada canción del
  Curso a partir de su partitura y MUST fallar si alguno no lo enseña ninguna lección de su nivel o
  de los anteriores, indicando canción, nivel y concepto.
- **FR-003**: La comprobación MUST pasar para todas las canciones de los cuatro niveles al terminar
  esta versión.

#### Contenido

- **FR-004**: «El puntillo» (negra con puntillo y corchea) MUST estar en el nivel 1 antes de la
  *Oda a la alegría*, y la blanca con puntillo MUST explicarse en «Redondas y silencios».
- **FR-005**: El nivel 3 MUST incluir lecciones de notas agudas en clave de sol (Do5–La5),
  alteraciones sueltas, ligadura de prolongación (frente a la de expresión) y pasar el pulgar en
  una melodía, y la anacrusa en la lección de 3/4.
- **FR-006**: El nivel 4 MUST incluir lecciones de notas graves en clave de fa (por debajo del
  Fa2), corchea con puntillo y semicorchea, y dos sostenidos con la tonalidad menor.
- **FR-007**: Cada lección nueva MUST tener al menos una página de explicación con ejemplo en
  partitura o teclado y un ejercicio superable con el teclado en pantalla.
- **FR-008**: Los niveles 3 y 4 MUST tener canciones recomendadas, cada una después de la lección
  que la prepara: nivel 3, *Canción de cuna* (la primera), *Noche de paz*, *Minueto* y *Para
  Elisa*; nivel 4, *Rema, rema* (la primera), *Greensleeves* y *Canon*.
- **FR-009**: Las lecciones nuevas MUST contar para abrir el nivel siguiente igual que las demás.
  Aun así, las lecciones y recomendadas nuevas MUST NOT cerrar niveles ya abiertos ni borrar
  estrellas o lecciones superadas del progreso guardado; la prueba de nivel sigue permitiendo
  saltar.

- **FR-009a**: Cada prueba de nivel MUST añadir un ejercicio corto por concepto nuevo del nivel que
  permite saltar: la del nivel 2, el puntillo (ahora en el nivel 1); la del nivel 4, las notas
  agudas, las alteraciones, la ligadura de prolongación, el paso del pulgar y la anacrusa del nivel
  3. La del nivel 3 no cambia. Los ejercicios nuevos MUST pasar la misma comprobación de
  requisitos que las canciones.

#### Ejercicios y «Prepara»

- **FR-010**: El ejercicio de cada lección inmediatamente anterior a una canción recomendada MUST
  usar un fragmento real de esa canción (melodía o ritmo).
- **FR-011**: Cada canción recomendada MUST ofrecer «Prepara», que abre la práctica con el bucle
  en sus 2–4 compases más difíciles (elegidos a mano) y un texto breve sobre la dificultad, y
  «Tocar entera».
- **FR-012**: «Prepara» MUST ser opcional: no cuenta para abrir niveles ni cambia las estrellas de
  la canción.

### Key Entities

- **Concepto**: algo que una canción pide y una lección enseña (catálogo de FR-001).
- **Lección**: gana la lista de conceptos que enseña.
- **Canción recomendada**: gana sus compases de «Prepara» y el texto de la dificultad.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: El 100 % de las canciones de los niveles 1 a 4 pasan la comprobación de requisitos.
- **SC-002**: Siguiendo el Curso en orden, un alumno no encuentra en ninguna canción una figura,
  alteración, armadura, compás ni nota fuera del pentagrama que no haya visto antes en una
  lección.
- **SC-003**: Cada nivel tiene al menos dos canciones recomendadas, y cada una ofrece «Prepara».
- **SC-004**: Ningún alumno con progreso guardado pierde niveles abiertos, lecciones superadas ni
  estrellas al actualizar.

## Assumptions

- Los rangos se cuentan por clave: en clave de sol, notas fuera del Do4–Sol5 enseñado; en clave de
  fa, fuera del Fa2–Sol3 enseñado. Ampliarlos es enseñar las notas nuevas.
- La comprobación mira el repertorio incluido que el Curso muestra; las piezas largas completas se
  comprueban igual que sus fragmentos.
- Las lecciones nuevas siguen el formato actual (páginas con texto, teclado y partitura, y un
  ejercicio con estrellas).
- Fuera del alcance: dinámicas (piano, forte), que las partituras no muestran; nuevos tipos de
  ejercicio; cambios en el motor de práctica.
