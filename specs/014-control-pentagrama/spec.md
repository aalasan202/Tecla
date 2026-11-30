# Feature Specification: Control sobre el pentagrama

**Feature Branch**: `014-control-pentagrama`

**Created**: 2026-11-30

**Status**: Draft

**Input**: User description: "v0.9 de la hoja de ruta (primeros tres puntos), control sobre el pentagrama: 1) Al hacer clic o tocar sobre el pentagrama en los modos Escuchar y Aprender, la reproducción se detiene o se reanuda. Un gesto que se mueve menos de unos 8–10 px cuenta como toque; si se mueve más, es un arrastre. 2) Al arrastrar el pentagrama hacia atrás o hacia delante con el ratón o el dedo, se retrocede o avanza. Cuando el usuario deja de arrastrar (levanta el botón izquierdo o el dedo), se detiene en la próxima nota donde quede la línea de tiempo y queda en pausa. Durante el arrastre no suena nada y el movimiento debe ser suave. En modo bucle no se puede sobrepasar el inicio ni el fin del bucle. 3) En el modo Tocar el pentagrama no se puede pausar ni arrastrar, para no falsear la puntuación."

## Contexto

Hoy la práctica de una pieza (Canciones y Curso) solo tiene un botón Empezar/Parar. Parar
**reinicia** el paso: al volver a Empezar, Escuchar y Aprender arrancan otra vez desde el
principio (o desde el inicio del bucle). La partitura se puede desplazar a mano, pero solo para
mirar: no cambia el punto donde va la práctica.

Eso obliga a escuchar o recorrer de nuevo todo lo anterior cada vez que el alumno quiere:

- **Parar un momento** para mirar una nota, colocar la mano o atender a otra cosa, y seguir
  donde estaba.
- **Volver unos compases atrás** para escuchar otra vez un pasaje, o **saltar adelante** a la
  parte que quiere aprender, sin montar un bucle.

Esta funcionalidad convierte el pentagrama en un control directo de la práctica en **Escuchar**
y **Aprender**:

| Gesto sobre el pentagrama | Qué hace | Ejemplo |
|---|---|---|
| Toque o clic | Pausa o reanuda donde estaba | Escuchando *Para Elisa*, toca la partitura para pararla en el compás 9 y otra vez para seguir |
| Arrastre | Retrocede o avanza y deja la práctica en pausa en la nota más cercana | Arrastra hacia la derecha para volver tres compases atrás y escucharlos otra vez |
| Cualquiera, en Tocar | Nada mientras se toca: la puntuación no se puede falsear | — |

## Clarifications

### Session 2026-11-30

- Q: Con el bucle activo y la práctica sin empezar, ¿qué hace un toque sobre la partitura? → A:
  Sin empezar, el toque marca compases del bucle como hoy; en marcha o en pausa, pausa o reanuda.
- Q: En Escuchar y Aprender sin empezar, ¿arrastrar la partitura fija el punto de partida? → A:
  Sí: coloca la línea de tiempo y Empezar arranca desde esa nota.
- Q: Durante el arrastre, ¿se mueve la partitura bajo una línea de tiempo fija o la línea sobre
  una partitura quieta? → A: La línea de tiempo se queda fija en pantalla (donde va durante la
  práctica) y la partitura se desliza bajo ella siguiendo el dedo.
- Q: En Aprender, con la práctica en pausa, ¿qué pasa cuando el alumno pulsa teclas? → A:
  Suenan, pero no cuentan como acierto ni fallo.
- Q: En Escuchar y Aprender, ¿cómo quedan los botones de control en marcha y en pausa? → A: En
  marcha, el botón principal es «Pausa» y hay un botón secundario Parar; en pausa, el principal
  es «Continuar» y Parar sigue al lado.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Pausar y reanudar tocando la partitura (Priority: P1)

Mientras suena una pieza en **Escuchar**, o mientras practica en **Aprender**, el alumno toca la
partitura (o hace clic en ella) y la práctica se **detiene en el punto exacto** donde estaba:
deja de sonar, la línea de tiempo se queda quieta y las notas ya marcadas se conservan. Al
volver a tocar la partitura, la práctica **sigue desde ese mismo punto**.

**Why this priority**: es el gesto más frecuente y el más sencillo; por sí solo evita volver a
empezar cada vez que el alumno necesita un momento.

**Independent Test**: en Escuchar, empezar una pieza de 16 compases, tocar la partitura en el
compás 6, esperar unos segundos, volver a tocarla y comprobar que la música sigue desde el
compás 6 y no desde el principio.

**Acceptance Scenarios**:

1. **Given** Escuchar en marcha, **When** el alumno toca la partitura, **Then** la música deja
   de sonar en ese instante (también las notas que estaban sonando), la línea de tiempo se queda
   quieta en su sitio y se indica que la práctica está en pausa.
2. **Given** Escuchar en pausa, **When** el alumno vuelve a tocar la partitura, **Then** la
   música sigue desde la posición de la línea de tiempo, al tempo elegido.
3. **Given** Aprender en marcha (con o sin «A tempo»), **When** el alumno toca la partitura,
   **Then** la práctica se pausa: la línea de tiempo deja de avanzar, el acompañamiento deja de
   sonar y las teclas que pulse suenan, pero no cuentan como aciertos ni fallos.
4. **Given** Aprender en pausa, **When** el alumno vuelve a tocar la partitura, **Then** la
   práctica sigue esperando la misma nota en la que estaba, con los aciertos y fallos anteriores
   intactos.
5. **Given** la práctica en pausa, **When** el alumno pulsa Parar, cambia de paso o sale de la
   pieza, **Then** la práctica termina como hoy (se reinicia el paso y se guarda el tiempo de
   práctica).
6. **Given** Escuchar o Aprender en marcha, **When** el alumno mira los controles, **Then** el
   botón principal es «Pausa» y hay un botón secundario Parar; en pausa, el principal es
   «Continuar» y Parar sigue al lado. El botón principal hace lo mismo que tocar la partitura,
   para quien no descubra el gesto.

---

### User Story 2 - Retroceder o avanzar arrastrando la partitura (Priority: P1)

En **Escuchar** o **Aprender**, el alumno arrastra la partitura con el dedo o con el ratón
hacia un lado o hacia el otro. La partitura se desliza con el gesto bajo la línea de tiempo,
que se queda fija en pantalla, de forma suave y sin sonido. Al soltar, la práctica se coloca en la **nota más próxima por delante**
de la línea de tiempo y queda **en pausa**; al tocar la partitura (o pulsar continuar) sigue
desde ahí.

**Why this priority**: es lo que permite repetir un pasaje o saltar a la parte que interesa sin
volver a empezar ni montar un bucle; junto con la pausa forma el control completo del
pentagrama.

**Independent Test**: en Escuchar, dejar que suene hasta el compás 8, arrastrar la partitura
hasta que la línea de tiempo quede en mitad del compás 4, soltar, tocar la partitura y comprobar
que la música sigue desde la primera nota que queda a la derecha de donde se soltó.

**Acceptance Scenarios**:

1. **Given** Escuchar o Aprender en marcha o en pausa, **When** el alumno arrastra la partitura,
   **Then** deja de sonar todo y la partitura se desliza sin saltos bajo la línea de tiempo, que
   se queda fija en pantalla; lo que pasa bajo la línea es la nueva posición.
2. **Given** un arrastre en curso, **When** el alumno levanta el dedo o suelta el botón del
   ratón, **Then** la línea de tiempo se coloca en la siguiente nota a partir de donde quedó y la
   práctica queda en pausa en esa nota.
3. **Given** la práctica en pausa tras un arrastre, **When** el alumno reanuda, **Then** en
   Escuchar la música sigue desde esa nota; en Aprender la práctica espera esa nota.
4. **Given** Aprender tras un arrastre hacia atrás, **When** el alumno reanuda, **Then** las
   notas desde la nueva posición en adelante vuelven a estar pendientes y su marca anterior
   (acierto o fallo) se limpia.
5. **Given** Aprender tras un arrastre hacia delante, **When** el alumno reanuda, **Then** las
   notas que se ha saltado quedan sin marcar (ni acierto ni fallo).
6. **Given** el bucle activo, **When** el alumno arrastra, **Then** la línea de tiempo no pasa
   del inicio ni del fin del fragmento: al llegar a un extremo se queda en él aunque el gesto
   siga.
7. **Given** un arrastre que termina después de la última nota (sin bucle), **When** el alumno
   suelta, **Then** la práctica se coloca en la última nota de la pieza.

---

### User Story 3 - Tocar no se puede manipular (Priority: P1)

En **Tocar**, mientras la pieza está en marcha, tocar o arrastrar la partitura no hace nada: no
pausa, no mueve la línea de tiempo y no altera la puntuación. La única forma de detener Tocar
sigue siendo el botón Parar.

**Why this priority**: sin esta regla, la pausa y el arrastre permitirían saltarse los pasajes
difíciles o pararse antes de cada nota y obtener estrellas sin tocar a tempo; las estadísticas,
el progreso del Curso y las pruebas de nivel perderían su valor.

**Independent Test**: en Tocar, con la pieza en marcha, tocar y arrastrar la partitura varias
veces y comprobar que la música, la línea de tiempo y la puntuación final no cambian respecto a
no haberlo hecho.

**Acceptance Scenarios**:

1. **Given** Tocar en marcha, **When** el alumno toca o arrastra la partitura, **Then** la pieza
   sigue a tempo sin cambios y la partitura no se mueve con el gesto.
2. **Given** Tocar en marcha, **When** el alumno quiere detenerse, **Then** solo puede hacerlo
   con Parar, que termina el intento como hoy.
3. **Given** Tocar sin empezar, **When** el alumno desplaza la partitura, **Then** puede mirarla
   como hoy, pero Tocar siempre empieza desde el principio de la pieza o del fragmento del bucle.

---

### Edge Cases

- **Gesto corto que se mueve un poco**: un toque cuyo dedo o ratón se desplaza menos de unos
  8–10 px se trata como toque (pausa o reanuda), no como arrastre.
- **Arrastre muy corto que vuelve al punto de partida**: si el gesto superó el umbral, es un
  arrastre: al soltar, la práctica queda en pausa en la nota más próxima, aunque sea la misma.
- **Arrastre en pausa**: se puede arrastrar estando en pausa; al soltar sigue en pausa.
- **Toque con la práctica sin empezar**: no empieza la práctica (para eso está Empezar); con el
  bucle activo, sigue marcando compases del fragmento como hoy.
- **Arrastre con la práctica sin empezar** en Escuchar o Aprender: elige el punto de partida;
  la línea de tiempo queda visible en esa nota y, al pulsar Empezar, la práctica arranca desde
  ella en lugar de desde el principio. Para volver al principio basta arrastrar hasta el inicio.
- **Pieza a dos manos practicando una sola mano** (Aprender): al reanudar tras un arrastre, el
  acompañamiento de la otra mano también sigue desde la nueva posición.
- **Notas que estaban sonando al pausar o arrastrar**: se cortan; al reanudar no se recupera la
  cola de una nota larga ya empezada, se sigue desde la siguiente nota.
- **Cuenta atrás**: si la práctica usa cuenta atrás al empezar, reanudar tras una pausa o un
  arrastre no la repite; arranca al momento.
- **Bucle en Escuchar o Aprender**: tras pausar o arrastrar dentro del fragmento, al reanudar la
  repetición en curso continúa y al llegar al fin vuelve al inicio como hoy; el contador de
  repeticiones no aumenta por pausar ni por arrastrar.
- **Ejercicio que exige MIDI** sin teclado conectado: el bloqueo actual tiene prioridad; ni la
  pausa ni el arrastre permiten empezar el ejercicio.
- **Controles sobre la partitura** (por ejemplo, el panel o los botones del bucle): tocarlos no
  pausa la práctica ni inicia un arrastre.
- **Pausa al salir de la app** (cambio de pestaña o pantalla bloqueada): fuera del alcance; se
  mantiene el comportamiento actual.

## Requirements *(mandatory)*

### Functional Requirements

#### Pausa con un toque

- **FR-001**: En Escuchar y Aprender, con la práctica en marcha, un toque o clic sobre la
  partitura MUST pausar la práctica en su posición actual.
- **FR-002**: En pausa, la app MUST cortar todo el sonido de la pieza (notas, acompañamiento y
  metrónomo), detener la línea de tiempo y conservar las marcas de acierto y fallo.
- **FR-003**: En Aprender en pausa, las teclas pulsadas MUST NOT contar como acierto ni fallo;
  sí suenan, como en el piano libre.
- **FR-004**: En pausa, un toque o clic sobre la partitura MUST reanudar la práctica desde la
  posición de la línea de tiempo, sin cuenta atrás.
- **FR-005**: En Escuchar y Aprender en marcha, el botón principal MUST ser «Pausa» y MUST haber
  un botón secundario Parar; en pausa, el principal MUST ser «Continuar», Parar MUST seguir
  visible y la interfaz MUST indicar que la práctica está en pausa. El botón principal MUST hacer
  lo mismo que un toque sobre la partitura. Parar MUST seguir terminando la práctica como hoy.
  En Tocar los botones no cambian (Empezar/Parar).
- **FR-006**: Un gesto sobre la partitura MUST contar como toque si el puntero se desplaza menos
  de un umbral de unos 8–10 px (en píxeles de pantalla) entre que se apoya y se levanta; si lo
  supera, MUST contar como arrastre.

#### Arrastre

- **FR-007**: En Escuchar y Aprender, arrastrar la partitura con el dedo o el ratón MUST deslizar
  la partitura bajo la línea de tiempo, que se queda fija en la misma posición de la pantalla que
  ocupa durante la práctica. Arrastrar hacia la derecha retrocede y hacia la izquierda avanza.
  Cerca del principio o del final de la pieza, donde la partitura ya no puede desplazarse más, la
  línea de tiempo MUST moverse sobre ella hasta la primera o la última nota.
- **FR-008**: Al empezar un arrastre, la app MUST dejar de sonar al momento y MUST NOT emitir
  sonido mientras dure.
- **FR-009**: El desplazamiento durante el arrastre MUST ser continuo y seguir el gesto sin
  saltos apreciables, también en piezas largas y en móvil apaisado.
- **FR-010**: Al soltar, la app MUST colocar la práctica en la primera nota que empiece en la
  posición de la línea de tiempo o después de ella (dentro de los límites de la pieza o del
  bucle) y dejarla en pausa.
- **FR-011**: Con el bucle activo, la línea de tiempo MUST NOT sobrepasar el inicio ni el fin
  del fragmento durante el arrastre ni al soltar.
- **FR-012**: En Aprender, al reanudar tras un arrastre, las notas desde la nueva posición en
  adelante MUST quedar pendientes y sin marca; las notas saltadas hacia delante MUST quedar sin
  marca.
- **FR-013**: En Escuchar y Aprender sin empezar, un arrastre MUST fijar el punto de partida: la
  línea de tiempo MUST quedar visible en esa nota y, al pulsar Empezar, la práctica MUST arrancar
  en ella. Cambiar de paso o de pieza MUST devolver el punto de partida al principio (o al inicio
  del bucle).

#### Tocar

- **FR-014**: En Tocar con la pieza en marcha, los toques y arrastres sobre la partitura MUST
  NOT pausar la práctica, mover la línea de tiempo ni desplazar la partitura.
- **FR-015**: Tocar MUST empezar siempre desde el principio de la pieza o del fragmento del
  bucle, y su puntuación MUST calcularse como hoy.

#### Coherencia con lo existente

- **FR-016**: Con la práctica sin empezar y el bucle activo, un toque sobre la partitura MUST
  seguir marcando compases del fragmento como hoy; con la práctica en marcha o en pausa, el
  toque MUST pausar o reanudar.
- **FR-017**: Pausar y arrastrar MUST NOT aumentar el contador de repeticiones del bucle ni
  registrar un intento; el tiempo en pausa MUST NOT sumarse al tiempo de práctica.
- **FR-018**: Pausa y arrastre MUST funcionar igual con ratón, pantalla táctil y teclado MIDI
  conectado, en Canciones y en todas las piezas y ejercicios del Curso que usan la pantalla de
  práctica.

### Key Entities

- **Posición de la práctica**: punto de la pieza donde está la línea de tiempo; se mide en el
  tiempo musical de la pieza y, al soltar un arrastre, se ajusta a una nota concreta.
- **Estado de la práctica**: sin empezar, en marcha, en pausa (nuevo) o terminada. La pausa
  conserva la posición, las marcas de Aprender y la repetición del bucle en curso.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Tras pausar en cualquier punto de Escuchar o Aprender, reanudar sigue desde la
  misma nota en el 100 % de los casos, sin volver al principio.
- **SC-002**: Pausar o empezar un arrastre corta el sonido en menos de 100 ms desde el gesto.
- **SC-003**: Durante un arrastre, la partitura sigue al dedo o al ratón sin saltos visibles en
  escritorio y en un móvil de gama media en apaisado.
- **SC-004**: En pruebas manuales, al menos 19 de cada 20 toques normales se reconocen como
  toque y al menos 19 de cada 20 arrastres como arrastre.
- **SC-005**: Al soltar un arrastre, la práctica queda en la primera nota a partir de la línea
  de tiempo en el 100 % de los casos, y nunca fuera del fragmento cuando el bucle está activo.
- **SC-006**: En Tocar en marcha, ningún toque ni arrastre sobre la partitura cambia la
  puntuación ni el desarrollo de la pieza.
- **SC-007**: Un alumno que vuelve a un pasaje de 4 compases atrás tarda menos de 5 segundos,
  frente a tener que escuchar la pieza desde el principio.

## Assumptions

- «Toque» incluye el clic del ratón y el toque con el dedo; el teclado del ordenador no se usa
  como atajo porque ya hace de piano.
- El arrastre usa el botón principal del ratón (normalmente el izquierdo).
- En pausa, la línea de tiempo se queda visible donde estaba, para que el alumno vea en qué nota
  se ha parado.
- Al reanudar no hay cuenta atrás: la pausa es corta y el alumno decide cuándo seguir.
- En Tocar sin empezar, la partitura se puede desplazar para mirarla como hoy; el bloqueo solo
  rige con la pieza en marcha.
- El reconocimiento de gestos no afecta a los botones ni paneles superpuestos a la partitura.
- Fuera del alcance: el resto de la v0.9 (botón de inicio con el logotipo, pantalla encendida,
  aviso MIDI, metrónomo, control con el piano y latencia), el juego de lectura (no usa esta
  partitura) y el zoom con dos dedos.
