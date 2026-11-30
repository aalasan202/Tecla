# Feature Specification: Lectura y repertorio largo

**Feature Branch**: `013-lectura-repertorio-largo`

**Created**: 2026-11-29

**Status**: Draft

**Input**: User description: "v0.8 de la hoja de ruta: juego de lectura rápida de notas, con repaso de las notas que más se fallan; las canciones largas se aprenden en tres o cuatro lecciones, primero por partes (con el bucle de compases) y al final completas; historial y estadísticas por camino (lecciones, técnica, lectura y canciones)."

## Contexto

Tras la v0.7, el Curso tiene 4 niveles con tres caminos (Lecciones, Técnica y Canciones) y un
«Siguiente recomendado». Progreso (011) guarda cada intento y muestra estadísticas, pero solo
separa **Canciones** de **Curso**.

Quedan tres huecos:

- **Leer partitura cuesta**: las lecciones de lectura explican cada nota una vez, pero no hay un
  ejercicio corto y repetible para ganar soltura. Quien lee despacio se atasca en todas las
  piezas.
- **Las piezas largas abruman**: el repertorio incluido se queda en 32 compases como mucho. Una
  pieza más larga, incluida o importada, se practica entera o con un bucle que el alumno tiene
  que montar solo, sin un plan.
- **Las estadísticas no dicen en qué se trabaja**: no se distingue cuánto tiempo va a lecciones,
  a técnica o a canciones, así que el alumno no ve si su práctica está equilibrada.

Esta funcionalidad añade:

| Parte | Qué aporta | Ejemplo |
|-------|------------|---------|
| **Lectura rápida** | Rondas cortas de reconocer notas en el pentagrama tocándolas, con repaso de las que más se fallan | «Ronda de clave de sol: 20 notas» → «Repaso: Si, Re agudo y La» |
| **Canciones largas por partes** | Plan de 3 o 4 lecciones por pieza larga: cada parte con su bucle y, al final, la pieza completa | «Parte 1 de 3 · compases 1–16» |
| **Estadísticas por camino** | Tiempo, intentos y nota media de Lecciones, Técnica, Lectura y Canciones | «Esta semana: 40 % canciones, 10 % técnica» |

## Clarifications

### Session 2026-11-29

- Q: ¿La Lectura es un cuarto camino del Curso o va dentro de Técnica? → A: Dentro de Técnica, como un apartado de cada nivel. El Curso sigue con tres caminos; en las estadísticas, la Lectura se cuenta aparte de la Técnica.
- Q: ¿Se añaden piezas largas nuevas al repertorio? → A: Sí, 2 por nivel en los niveles 3 y 4 (4 en total), de dominio público y con sus partes definidas a mano.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ronda de lectura rápida (Priority: P1)

El alumno entra en Técnica y abre la Lectura de su nivel. Aparece una nota en el pentagrama y tiene que
tocar esa tecla (en el teclado en pantalla o en el MIDI). Si acierta, aparece la siguiente al
momento; si falla, la app marca el error, enseña cuál era la tecla correcta y sigue. Tras 20
notas ve su resultado: aciertos, tiempo medio de respuesta, estrellas y las notas que más le han
costado.

**Why this priority**: es lo nuevo de la versión con más uso diario. Funciona sola, con
cualquier teclado, y mejora todo lo demás (quien lee rápido aprende antes las piezas).

**Independent Test**: abrir la lectura del nivel 1, contestar 20 notas con algunos fallos a
propósito y comprobar el resultado, las estrellas y la lista de notas difíciles.

**Acceptance Scenarios**:

1. **Given** el nivel 1, **When** el alumno empieza una ronda, **Then** solo aparecen notas de la clave de sol dentro de la posición de Do (Do a Sol), una cada vez, sin tiempo límite por nota.
2. **Given** una nota en pantalla, **When** el alumno toca la tecla exacta (la misma altura, no solo el mismo nombre), **Then** cuenta como acierto y aparece la siguiente.
3. **Given** una nota en pantalla, **When** el alumno toca otra tecla, **Then** cuenta como fallo, la app señala la tecla correcta en el teclado y en la partitura, y pasa a la siguiente nota tras un instante.
4. **Given** una ronda terminada, **When** se muestra el resultado, **Then** el alumno ve aciertos sobre 20, tiempo medio por nota, estrellas (0–3) y hasta 3 notas que más le han costado.
5. **Given** el ajuste de notación (Do‑Re‑Mi o C‑D‑E) y el de nombres de nota, **When** se juega, **Then** los nombres del resultado y de las pistas siguen ese ajuste, y la nota en el pentagrama nunca muestra su nombre durante la ronda.
6. **Given** el alumno sale a mitad de la ronda, **When** vuelve, **Then** la ronda empieza de nuevo y la abandonada no cuenta.

---

### User Story 2 - Repaso de las notas que más se fallan (Priority: P1)

La app recuerda, para cada nota, cuántas veces se ha acertado, fallado y lo que se tarda en
leerla. Las rondas normales sacan más a menudo las notas débiles, y una **ronda de repaso** se
centra solo en ellas. Cuando una nota se acierta rápido varias veces seguidas, deja de ser débil.

**Why this priority**: es lo que convierte un juego en práctica útil; lo pide la hoja de ruta de
forma explícita.

**Independent Test**: fallar a propósito el Si y el Re en dos rondas; comprobar que aparecen
como notas débiles, que la ronda de repaso las pregunta sobre todo a ellas y que, tras
acertarlas rápido varias veces, dejan de estar en la lista.

**Acceptance Scenarios**:

1. **Given** una nota fallada o leída despacio en rondas anteriores, **When** empieza una ronda normal, **Then** esa nota sale más a menudo que las que se aciertan rápido, sin que la ronda la repita dos veces seguidas.
2. **Given** al menos una nota débil, **When** el alumno abre la lectura, **Then** ve la opción «Repaso» con las notas que incluye.
3. **Given** una ronda de repaso, **When** se juega, **Then** al menos 3 de cada 4 notas son notas débiles.
4. **Given** una nota débil acertada rápido 3 veces seguidas, **When** termina la ronda, **Then** deja de ser débil.
5. **Given** ninguna nota débil, **When** el alumno abre la lectura, **Then** el repaso no se ofrece y un texto explica que no hay notas que repasar.

---

### User Story 3 - Aprender una canción larga por partes (Priority: P2)

Al abrir una pieza larga, la app propone un plan: la pieza dividida en 2 o 3 partes de varios
compases, cada una como una lección, y una última lección con la pieza completa. En cada parte,
el bucle de compases ya está puesto en ese fragmento y se usan los tres pasos de siempre. Una
parte se supera con 2 estrellas en Tocar y el plan marca el avance («Parte 2 de 3»). La pieza
completa queda como objetivo final, pero se puede intentar en cualquier momento.

**Why this priority**: resuelve el abandono ante piezas largas y aprovecha el bucle que ya
existe (004). Depende de que haya piezas largas que aprender.

**Independent Test**: abrir una pieza de más de 32 compases, comprobar el plan, tocar la parte 1
con el bucle ya puesto hasta sacar 2 estrellas y ver que el plan avanza a la parte 2.

**Acceptance Scenarios**:

1. **Given** una pieza de más de 32 compases, **When** el alumno la abre, **Then** ve el plan con 2 o 3 partes (con sus compases) y la pieza completa, cada una con su estado y sus estrellas.
2. **Given** la parte 2 de un plan, **When** el alumno la empieza, **Then** el bucle está puesto en sus compases, la cuenta atrás y el acompañamiento funcionan como en el bucle de siempre y puede cambiar de paso (Escuchar, Aprender, Tocar).
3. **Given** una parte tocada en Tocar sin fallos de principio a fin del fragmento, **When** termina, **Then** recibe estrellas de esa parte, que se guardan aparte de las de la pieza completa.
4. **Given** todas las partes con 2 estrellas o más, **When** el alumno vuelve al plan, **Then** la lección final (pieza completa) aparece como siguiente paso.
5. **Given** una pieza con plan, **When** el alumno elige tocarla completa antes de acabar las partes, **Then** puede hacerlo, y sus estrellas son las de la pieza de siempre (las que ve en Canciones).
6. **Given** una pieza de 32 compases o menos, **When** se abre, **Then** se practica como hasta ahora, sin plan.

---

### User Story 4 - Estadísticas e historial por camino (Priority: P2)

En Progreso, el alumno ve cuánto ha practicado cada camino: Lecciones, Técnica, Lectura y
Canciones. En el periodo elegido ve el tiempo, los intentos y la nota media de cada uno, y en el
Historial puede filtrar por camino.

**Why this priority**: cierra la versión y ayuda a equilibrar la práctica, pero no cambia cómo se
practica.

**Independent Test**: hacer en un mismo día una lección, una escala, una ronda de lectura y una
canción; abrir Progreso y comprobar que cada camino tiene su tiempo e intento, y que el filtro
del Historial muestra solo los del camino elegido.

**Acceptance Scenarios**:

1. **Given** práctica en varios caminos en el periodo elegido, **When** el alumno abre Resumen, **Then** ve para cada camino el tiempo, los intentos terminados y la nota media, y qué parte del tiempo total supone.
2. **Given** el Historial, **When** el alumno elige un camino en el filtro, **Then** solo ve los intentos de ese camino; con «Todos» ve todos, como hasta ahora.
3. **Given** intentos guardados antes de esta versión, **When** se muestran, **Then** cada uno aparece en su camino (lección, técnica o canción) sin perderse ninguno.
4. **Given** un camino sin práctica en el periodo, **When** se muestra Resumen, **Then** aparece con cero y un texto breve, sin gráficos vacíos.

---

### Edge Cases

- **Sin teclado MIDI y móvil apaisado**: la lectura usa el teclado en pantalla. Muestra solo el tramo de teclas que corresponde a las notas de la ronda, sin desplazamiento (Principio IV).
- **Tecla del mismo nombre en otra octava**: cuenta como fallo, porque se trata de leer la altura exacta, y la pista señala la octava correcta.
- **Varias teclas a la vez o tecla pulsada antes de que aparezca la nota**: solo cuenta la primera pulsación tras mostrarse la nota.
- **Notas con alteración** (nivel 4 o armadura): una tecla negra cuenta igual se escriba con sostenido o con bemol; la partitura muestra la grafía de la ronda.
- **Pieza importada larga**: también tiene plan, con partes calculadas por la app; si la pieza tiene más de 96 compases, las partes pueden ser más de 3 para que ninguna pase de 32 compases.
- **Pieza cuyo número de compases no se reparte igual**: las partes pueden tener distinto tamaño, pero empiezan y acaban en compás completo.
- **Cambiar el bucle a mano en una parte**: se puede, pero entonces el intento no cuenta para esa parte (cuenta como fragmento, igual que en 011).
- **Borrar o reemplazar una pieza importada con plan**: se borra también su avance por partes.
- **Datos antiguos del historial sin camino**: se asignan por su origen (lecciones y pruebas → Lecciones, escalas e independencia → Técnica, piezas → Canciones).
- **«Borrar el progreso»**: borra también los datos de lectura (notas débiles, rondas) y el avance de los planes.

## Requirements *(mandatory)*

### Functional Requirements

**Lectura rápida**

- **FR-001**: La app MUST ofrecer un juego de lectura rápida por nivel, como un apartado **Lectura** dentro del camino Técnica de cada nivel abierto del Curso. El Curso sigue teniendo tres caminos.
- **FR-002**: Cada ronda MUST tener 20 notas, una cada vez, sin tiempo límite por nota. El alumno responde tocando la tecla; acierta solo si es la altura exacta.
- **FR-003**: Las notas de cada nivel MUST salir de este repertorio de alturas, que amplía el anterior:
  - **Nivel 1**: clave de sol, Do4–Sol4 (posición de Do).
  - **Nivel 2**: clave de sol, Do4–Do5, y clave de fa, Do3–Sol3.
  - **Nivel 3**: las dos claves, de Sol2 a Sol5, con líneas adicionales cercanas al Do central.
  - **Nivel 4**: lo anterior más notas con alteraciones (sostenidos y bemoles) y las armaduras de Sol, Fa y Re mayor.
- **FR-004**: Tras un fallo, la app MUST señalar la tecla correcta en el teclado y la nota en la partitura, y pasar a la siguiente en menos de 2 segundos.
- **FR-005**: Al terminar, la app MUST mostrar aciertos, tiempo medio por nota, estrellas y hasta 3 notas que más han costado. Las estrellas MUST depender de los aciertos y del tiempo medio: 3 estrellas con 19 o más aciertos y un tiempo medio bajo el objetivo del nivel; 2 con 16 o más; 1 con 12 o más.
- **FR-006**: Durante la ronda, la nota MUST NOT mostrar su nombre ni su dedo, aunque estén activados en Ajustes. Tras un fallo, la pista sí muestra el nombre con la notación elegida.
- **FR-007**: La lectura MUST funcionar igual con el teclado en pantalla y con el teclado MIDI (Principio III).
- **FR-008**: Las rondas de lectura MUST NOT ser requisito para abrir niveles ni para superar pruebas, ni cuentan para el avance del camino Técnica (que sigue midiendo escalas e independencia, 012 FR-006).
- **FR-008b**: El «Siguiente recomendado» MAY proponer una ronda de lectura como elemento del camino Técnica, y MUST proponer el repaso cuando haya 3 o más notas débiles en el nivel actual y el alumno no haya hecho ninguna ronda ese día.

**Repaso de notas débiles**

- **FR-009**: La app MUST guardar, por nivel y por nota, los aciertos, los fallos y el tiempo de respuesta reciente.
- **FR-010**: Una nota es **débil** si se ha fallado en alguna de sus 5 últimas apariciones o su tiempo medio reciente supera el doble del tiempo medio del alumno en ese nivel. Deja de ser débil tras 3 aciertos rápidos seguidos.
- **FR-011**: Las rondas normales MUST sacar las notas débiles más a menudo que las demás, sin repetir la misma nota dos veces seguidas.
- **FR-012**: Si hay notas débiles, la lectura MUST ofrecer una ronda de **Repaso** en la que al menos el 75 % de las notas son débiles; si hay menos de 3 notas débiles, las demás se rellenan con notas del nivel.

**Canciones largas por partes**

- **FR-013**: Una pieza es **larga** si tiene más de 32 compases. Cada pieza larga MUST tener un plan con partes y una lección final con la pieza completa: 2 o 3 partes para piezas de hasta 96 compases, y las que hagan falta por encima para que ninguna parte pase de 32 compases.
- **FR-014**: Las partes de las piezas del repertorio incluido MUST estar definidas a mano siguiendo sus frases. Las de las piezas importadas MUST calcularse automáticamente, en compases completos y de tamaño parecido.
- **FR-015**: Al abrir una parte, el bucle de compases MUST quedar puesto en su fragmento y funcionar como el bucle de siempre en los tres pasos.
- **FR-016**: Cada parte MUST guardar sus mejores estrellas en Tocar, aparte de las de la pieza completa. Una parte se **supera** con 2 estrellas o más.
- **FR-017**: El plan MUST mostrar el estado de cada parte, proponer la primera no superada y, cuando todas lo están, la pieza completa. Ninguna parte bloquea a otra ni a la pieza completa.
- **FR-018**: Las estrellas de la pieza completa MUST ser las mismas que las de Canciones y del camino Canciones del Curso. Las estrellas de las partes MUST NOT contar como estrellas de la pieza.
- **FR-019**: El repertorio incluido MUST añadir 2 piezas largas (más de 32 compases y no más de 96) en el nivel 3 y otras 2 en el nivel 4. Todas MUST ser de dominio público, documentar su origen, superar la validación del repertorio y aparecer en Canciones y en el camino Canciones del Curso. El límite de 32 compases del repertorio (008) pasa a aplicarse solo a las piezas sin plan.
- **FR-020**: El «Siguiente recomendado» MUST proponer la siguiente parte pendiente de una pieza larga cuando esa pieza es lo recomendado.

**Estadísticas e historial por camino**

- **FR-021**: Cada intento del historial MUST guardar su categoría para las estadísticas: Lecciones (lecciones y pruebas de nivel), Técnica (escalas e independencia), Lectura (rondas) o Canciones (piezas del repertorio, importadas y sus partes). La Lectura se cuenta aparte aunque en el Curso viva dentro de Técnica.
- **FR-022**: Los intentos guardados antes de esta versión MUST asignarse a su camino a partir de su origen, sin perder ninguno.
- **FR-023**: Resumen MUST mostrar, para el periodo elegido, el tiempo, los intentos terminados y la nota media de cada camino, y qué parte del tiempo total supone cada uno.
- **FR-024**: Historial MUST permitir filtrar por camino; por defecto muestra todos.
- **FR-025**: Las rondas de lectura MUST registrarse en el historial con nivel, tipo (normal o repaso), aciertos, tiempo medio y estrellas, y MUST contar para el tiempo de práctica y la racha.
- **FR-026**: Los intentos de una parte MUST aparecer en el historial con el nombre de la pieza y la parte, y MUST NOT contar para la evolución de la pieza completa (regla de fragmentos de 011, FR-007).

**Conservación y coherencia**

- **FR-027**: Todo el progreso existente (estrellas, Curso, historial, rachas, días) MUST conservarse al actualizar.
- **FR-028**: «Borrar el progreso» MUST borrar también los datos de lectura y el avance de los planes, y su texto de confirmación MUST mencionarlo.
- **FR-029**: Las pantallas nuevas MUST respetar notación, tema y la regla de móvil apaisado sin desplazamiento, y MUST guardar los datos solo en el dispositivo (Principios IV y V).

### Key Entities *(include if feature involves data)*

- **Ronda de lectura**: nivel, tipo (normal o repaso), las 20 notas pedidas, las respuestas con su acierto y su tiempo, aciertos totales, tiempo medio y estrellas.
- **Ficha de nota**: por nivel y altura, las últimas apariciones (acierto y tiempo) y si es débil.
- **Plan de pieza larga**: la pieza, sus partes (compás de inicio y fin) y la lección final completa.
- **Avance del plan**: mejores estrellas por parte y qué partes están superadas.
- **Intento** (existente, ampliado): añade el camino y, si es de una parte, qué parte.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Una ronda de lectura de 20 notas se empieza con 2 toques como mucho desde el camino Técnica y se completa en menos de 2 minutos para quien conoce las notas.
- **SC-002**: Tras 5 rondas en las que un alumno falla siempre las mismas 2 notas, esas 2 notas aparecen en la ronda de repaso y suponen al menos el 75 % de ella.
- **SC-003**: En una prueba con 5 personas que empiezan, tras una semana de rondas diarias, al menos 4 reducen su tiempo medio de lectura en el nivel 1 o 2.
- **SC-004b**: Los niveles 3 y 4 tienen cada uno al menos 2 piezas largas con plan por partes.
- **SC-004**: El 100 % de las piezas de más de 32 compases (incluidas e importadas) tienen plan por partes, y ninguna parte pasa de 32 compases.
- **SC-005**: Abrir una parte del plan deja el bucle puesto en su fragmento sin ningún ajuste manual (0 pasos de configuración).
- **SC-006**: Tras actualizar, el 100 % de los intentos anteriores aparecen asignados a un camino, y la suma del tiempo de los caminos coincide con el tiempo total del periodo.
- **SC-007**: Tanto la lectura como los planes por partes se pueden usar completos con el teclado en pantalla en móvil apaisado, sin desplazamiento.

## Assumptions

- **Respuesta por teclado**: en la lectura se responde tocando la tecla, no eligiendo el nombre en botones. Así se entrena leer y tocar a la vez, y funciona igual con MIDI y en pantalla.
- **Tiempo objetivo de lectura**: cada nivel tiene un tiempo medio objetivo por nota para las 3 estrellas (orientativo: 3 s en el nivel 1 y 2 s en el 4). Se ajustará al probarlo.
- **Lectura en el Curso**: la lectura se juega por nivel abierto, dentro de Técnica. Para la regla de alternar caminos de 012, una ronda cuenta como elemento de Técnica.
- **Umbral de pieza larga**: 32 compases, el máximo actual del repertorio incluido (008). Ninguna pieza incluida hoy tiene plan; las 4 nuevas son las primeras.
- **Piezas largas nuevas**: se eligen y arreglan como el resto del repertorio (dominio público, arreglos del proyecto si hace falta), y las revisan personas antes de publicarse. Esta especificación fija cuántas y de qué nivel, no cuáles.
- **Partes y bucle**: las partes reutilizan el bucle de compases (004) y sus reglas (cuenta atrás, acompañamiento de la otra mano, repeticiones). No se crea un modo de práctica nuevo.
- **Datos antiguos**: el historial de 011 ya guarda el origen de cada intento (Canciones o Curso) y el elemento, lo que basta para asignar su camino.
- **Fuera de alcance**: lectura de ritmo (solo alturas), lectura de acordes, el juego compitiendo contra otros y la sincronización entre dispositivos (v1.0).
