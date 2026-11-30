# Feature Specification: Control de la práctica

**Feature Branch**: `015-control-practica`

**Created**: 2026-11-30

**Status**: Draft

**Input**: User description: "v0.9 de la hoja de ruta (puntos 4 a 6), control de la práctica: 1) Dentro del curso, todas las lecciones, juegos y canciones tienen, junto al botón Atrás en la esquina superior izquierda, el logotipo de Tecla para volver al inicio. Si hay un intento en curso, se pide confirmación antes de salir. 2) La pantalla no se apaga mientras se practica (Wake Lock), aunque se toque solo con el teclado MIDI. 3) Aviso claro si el teclado MIDI se desconecta a mitad de una pieza, y reconexión automática cuando vuelve."

## Contexto

Tras la 014, la partitura controla la práctica (pausa y arrastre). Quedan tres molestias que
interrumpen la práctica sin que el alumno lo haya decidido:

- **Volver al inicio cuesta**: dentro del Curso, una lección, un ejercicio, el juego de lectura o
  una canción están dos o tres pantallas por debajo del inicio. El botón Atrás sube de una en una;
  no hay forma directa de volver al inicio de Tecla.
- **La pantalla se apaga**: quien toca con teclado MIDI no toca la pantalla, y el móvil o la
  tableta la apagan a mitad de la pieza tras el tiempo de reposo del sistema.
- **El teclado MIDI se desconecta sin avisar**: con Bluetooth o un cable flojo, el teclado se
  pierde a mitad de la pieza. Hoy solo cambia el pequeño indicador de la barra superior; el alumno
  sigue tocando sin sonido ni respuesta y cree que la app ha dejado de funcionar. Al volver el
  teclado, hay que pulsar el indicador para que la app lo use otra vez.

Esta funcionalidad añade:

| Parte | Qué aporta | Ejemplo |
|---|---|---|
| Logotipo de inicio | Volver al inicio desde cualquier pantalla del Curso con un toque, sin perder un intento por error | En la prueba del nivel 3, toca el logotipo; la app pregunta si quiere salir y perder el intento |
| Pantalla encendida | La pantalla no se apaga mientras se practica | Tocando *Para Elisa* solo con el teclado MIDI durante 5 minutos, el móvil no se apaga |
| Aviso y reconexión MIDI | Aviso claro al perder el teclado y uso automático cuando vuelve | Se apaga el piano en Aprender: la práctica se pausa y aparece «Se ha desconectado el teclado MIDI»; al encenderlo, el aviso cambia a «Teclado conectado» y se puede seguir |

## Clarifications

### Session 2026-11-30

- Q: ¿En qué pantallas debe aparecer el logotipo de Tecla para volver al inicio? → A: En el Curso
  y también en las pantallas de práctica de Canciones (la pieza y su plan por partes).
- Q: Si el teclado MIDI se desconecta en mitad de Tocar, ¿qué pasa con el intento? → A: Se
  detiene sin puntuar ni registrarse; el alumno vuelve a pulsar Empezar cuando el teclado vuelva.
- Q: Si el teclado MIDI se desconecta durante la práctica, ¿se avisa y se detiene siempre o solo
  si el alumno tocaba con él? → A: Solo si en este intento ya ha llegado al menos una nota desde
  el teclado MIDI; si no, solo cambia el indicador.
- Q: ¿Debe mantenerse la pantalla encendida también en Piano libre? → A: Sí, mientras haya
  pulsaciones: se mantiene encendida y se deja apagar tras 5 minutos sin tocar ninguna tecla.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Volver al inicio desde el Curso (Priority: P1)

En cualquier pantalla del Curso (lección, consejo, ejercicio, juego de lectura, canción, plan de
una pieza larga o prueba de nivel) y en las pantallas de práctica de Canciones, junto al botón
Atrás aparece el logotipo de Tecla. Al tocarlo,
la app vuelve a la pantalla de inicio. Si en ese momento hay un intento en marcha o en pausa, la
app pregunta antes de salir.

**Why this priority**: es el cambio que más se usa (cada vez que se termina una sesión dentro del
Curso) y el que evita perder un intento por error.

**Independent Test**: abrir un ejercicio de técnica del nivel 2 desde el Curso, tocar el logotipo
sin haber empezado y comprobar que se llega al inicio; volver a entrar, pulsar Empezar en Tocar,
tocar el logotipo y comprobar que aparece la confirmación.

**Acceptance Scenarios**:

1. **Given** una pantalla del Curso, **When** el alumno la abre, **Then** ve el logotipo de Tecla
   junto al botón Atrás, en la esquina superior izquierda, también en la disposición compacta de
   móvil apaisado.
2. **Given** una pantalla del Curso sin intento en curso, **When** el alumno toca el logotipo,
   **Then** la app va directamente a la pantalla de inicio.
3. **Given** una práctica en marcha o en pausa, una ronda de lectura empezada o una prueba de
   nivel empezada, **When** el alumno toca el logotipo, **Then** aparece una confirmación que dice
   que se perderá el intento, con las opciones «Salir» y «Seguir practicando».
4. **Given** la confirmación abierta, **When** el alumno elige «Salir», **Then** la app termina el
   intento como al pulsar Parar o salir hoy (guarda el tiempo practicado, no puntúa el intento a
   medias) y va al inicio.
5. **Given** la confirmación abierta, **When** el alumno elige «Seguir practicando» o la cierra,
   **Then** vuelve a la práctica tal como estaba.
6. **Given** Escuchar o Aprender en marcha, **When** se abre la confirmación, **Then** la práctica
   se pausa mientras dura la pregunta; al elegir «Seguir practicando» queda en pausa para que el
   alumno siga cuando quiera.
7. **Given** Tocar en marcha, **When** se abre la confirmación, **Then** Tocar no se pausa (no se
   puede, 014) y sigue a tempo detrás de la pregunta.

---

### User Story 2 - La pantalla no se apaga mientras se practica (Priority: P1)

Mientras el alumno practica (una pieza en marcha o en pausa, una ronda de lectura o una prueba de
nivel), la pantalla del dispositivo no se apaga por inactividad, aunque no la toque. Al terminar,
parar o salir, el dispositivo vuelve a su comportamiento normal.

**Why this priority**: con teclado MIDI, que es como más se practica en serio, la pantalla se
apaga a mitad de cada pieza larga; es una molestia constante.

**Independent Test**: en un móvil con apagado de pantalla a 30 segundos, empezar Escuchar en una
pieza larga, no tocar la pantalla durante 2 minutos y comprobar que sigue encendida; pulsar Parar,
esperar 1 minuto y comprobar que se apaga como siempre.

**Acceptance Scenarios**:

1. **Given** el dispositivo con apagado automático de pantalla, **When** una práctica está en
   marcha o en pausa, **Then** la pantalla no se apaga por inactividad.
2. **Given** la práctica parada, terminada o fuera de una pantalla de práctica, **When** pasa el
   tiempo de reposo del sistema, **Then** la pantalla se apaga como siempre.
3. **Given** una práctica en marcha, **When** el alumno cambia de aplicación o de pestaña y
   vuelve, **Then** la pantalla vuelve a mantenerse encendida sin que tenga que hacer nada.
4. **Given** un navegador que no permite mantener la pantalla encendida, **When** se practica,
   **Then** todo funciona igual que hoy y no aparece ningún error.
5. **Given** Piano libre, **When** el alumno toca teclas (en pantalla o MIDI), **Then** la
   pantalla no se apaga; tras 5 minutos sin tocar ninguna tecla, se apaga como siempre.

---

### User Story 3 - Aviso y reconexión del teclado MIDI (Priority: P1)

Si el teclado MIDI se desconecta mientras el alumno practica una pieza, la app lo avisa de forma
visible sobre la práctica y la detiene para que no pierda nada. Cuando el teclado vuelve, la app lo
usa sola, sin pulsar ningún botón, y el aviso lo indica; el alumno sigue desde donde estaba.

**Why this priority**: sin aviso, el alumno toca sin respuesta y cree que la app falla; en Tocar,
además, la puntuación se arruina por notas que sí tocó.

**Independent Test**: con un teclado MIDI conectado, empezar Aprender, desenchufar el teclado y
comprobar que aparece el aviso y la práctica se pausa; volver a enchufarlo y comprobar que el aviso
cambia a «Teclado conectado» y que, al seguir, las teclas del piano vuelven a contar.

**Acceptance Scenarios**:

1. **Given** una práctica en marcha en la que el alumno ya ha tocado alguna nota con el teclado
   MIDI, **When** el teclado se desconecta, **Then** en menos de 2 segundos aparece sobre la
   práctica un aviso claro («Se ha desconectado el teclado MIDI») con una explicación breve de qué
   comprobar.
2. **Given** Escuchar o Aprender en marcha, **When** el teclado se desconecta, **Then** la
   práctica se pausa (como con un toque en la partitura, 014) y conserva lo hecho.
3. **Given** Tocar en marcha, **When** el teclado se desconecta, **Then** el intento se detiene
   sin puntuar ni registrarse, porque ya no es justo.
4. **Given** el aviso de desconexión visible, **When** el teclado vuelve a conectarse, **Then** la
   app lo usa sin que el alumno pulse nada, el aviso pasa a «Teclado conectado» con el nombre del
   teclado y desaparece solo a los pocos segundos.
5. **Given** el teclado reconectado, **When** el alumno sigue (Continuar en Escuchar/Aprender, o
   Empezar en Tocar), **Then** las notas del piano vuelven a sonar y a contar.
6. **Given** el aviso visible, **When** el alumno decide seguir con el teclado en pantalla,
   **Then** puede cerrar el aviso y continuar sin MIDI (Principio III).
7. **Given** una pantalla sin práctica en curso (por ejemplo, el mapa del Curso), **When** el
   teclado se desconecta o vuelve, **Then** solo cambia el indicador de la barra superior, sin
   aviso que interrumpa; al volver, también se usa sin pulsar nada.

---

### Edge Cases

- **Logotipo en el inicio**: la pantalla de inicio no lo muestra (ya se está en el inicio).
- **Atrás con intento en curso**: el botón Atrás se comporta como hoy, sin confirmación; la
  confirmación es solo para el logotipo (salto largo y fácil de pulsar por error).
- **Confirmación y desconexión a la vez**: si el teclado se desconecta con la confirmación
  abierta, el aviso MIDI se muestra cuando se cierre la confirmación (si el alumno sigue
  practicando).
- **Teclado conectado pero sin usar**: si el alumno practica con el teclado en pantalla (o solo
  escucha) y el teclado MIDI se desconecta, no hay aviso ni pausa; solo cambia el indicador.
- **Varios teclados**: si hay dos teclados y se desconecta uno, el aviso solo aparece cuando ya no
  queda ninguno conectado.
- **Desconexión en pausa**: si la práctica ya estaba en pausa, se muestra el aviso y sigue en
  pausa.
- **Desconexión de un ejercicio que exige MIDI** (independencia de manos, 012): se mantiene su
  comportamiento actual (se para sin puntuar) y se usa el mismo aviso nuevo; al volver el teclado,
  el ejercicio se puede empezar otra vez sin recargar.
- **Teclado que vuelve con otro nombre o por otro puerto**: cuenta como reconexión.
- **Permiso MIDI nunca concedido**: no hay nada que reconectar; la reconexión automática solo
  actúa si el alumno ya conectó un teclado en esta sesión o el permiso estaba concedido.
- **Mantener la pantalla encendida denegado** (modo ahorro de batería, permiso del sistema): se
  ignora sin aviso.
- **Pestaña oculta**: con la app en segundo plano no se mantiene la pantalla encendida; al volver
  con la práctica en curso, se recupera.
- **Juego de lectura y prueba de nivel**: cuentan como práctica para la pantalla encendida y para
  la confirmación del logotipo; la prueba sin empezar, no.

## Requirements *(mandatory)*

### Functional Requirements

#### Logotipo de inicio

- **FR-001**: Todas las pantallas del Curso que no son el mapa del Curso (lección, consejo,
  ejercicio, juego de lectura, canción del Curso, plan de una pieza larga del Curso y prueba de
  nivel) y las pantallas de práctica de Canciones (la pieza, sus partes y su plan por partes) MUST
  mostrar el logotipo de Tecla junto al botón Atrás, en la esquina superior izquierda, en la
  disposición normal y en la compacta de móvil apaisado.
- **FR-002**: Tocar el logotipo MUST llevar a la pantalla de inicio de Tecla.
- **FR-003**: El logotipo MUST tener un nombre accesible («Ir al inicio») y un tamaño táctil igual
  al del botón Atrás.
- **FR-004**: Si hay un intento en curso (práctica en marcha o en pausa, ronda de lectura sin
  terminar o prueba de nivel empezada y sin terminar), tocar el logotipo MUST pedir confirmación
  antes de salir, avisando de que el intento se perderá, con «Salir» y «Seguir practicando».
- **FR-005**: «Salir» MUST terminar el intento igual que salir de la pantalla hoy (se guarda el
  tiempo practicado; el intento a medias no puntúa) e ir al inicio.
- **FR-006**: «Seguir practicando», Escape o tocar fuera MUST cerrar la confirmación sin salir.
  Escuchar y Aprender MUST quedar en pausa mientras la confirmación está abierta y después; Tocar
  MUST seguir sin pausarse.
- **FR-007**: El botón Atrás MUST seguir funcionando como hoy, sin confirmación.

#### Pantalla encendida

- **FR-008**: Mientras haya una práctica en marcha o en pausa, una ronda de lectura sin terminar o
  una prueba de nivel empezada, la app MUST pedir al dispositivo que no apague la pantalla por
  inactividad.
- **FR-008a**: En Piano libre, la app MUST pedirlo desde la primera tecla pulsada (en pantalla o
  MIDI) y MUST dejar de pedirlo tras 5 minutos sin ninguna pulsación o al salir de Piano libre;
  una nueva pulsación lo vuelve a pedir.
- **FR-009**: Al parar, terminar o salir de la práctica, la app MUST dejar de pedirlo.
- **FR-010**: Si la app pasa a segundo plano y vuelve con la práctica aún en curso, la app MUST
  volver a pedirlo sin intervención del alumno.
- **FR-011**: Si el navegador o el sistema no lo permiten, la app MUST seguir funcionando igual,
  sin errores ni avisos.

#### Aviso y reconexión MIDI

- **FR-012**: Cuando el último teclado MIDI conectado se desconecta con una práctica en marcha o
  en pausa en la que ya ha llegado al menos una nota desde el teclado MIDI, la app MUST mostrar en
  menos de 2 segundos un aviso visible sobre la práctica, con el texto «Se ha desconectado el
  teclado MIDI» y qué comprobar (cable, Bluetooth, encendido). Si en ese intento no se ha tocado
  con MIDI, solo cambia el indicador de la barra superior (como en FR-017).
- **FR-013**: En el caso de FR-012, Escuchar y Aprender en marcha MUST pausarse; Tocar en
  marcha MUST detenerse sin puntuar ni registrar el intento; los ejercicios que exigen MIDI
  mantienen su comportamiento actual (012).
- **FR-014**: Cuando un teclado MIDI vuelve a estar disponible, la app MUST usarlo
  automáticamente, sin que el alumno pulse ningún botón, en cualquier pantalla.
- **FR-015**: Si el aviso de desconexión está visible cuando el teclado vuelve, MUST cambiar a
  «Teclado conectado: <nombre>» y desaparecer solo a los pocos segundos (unos 3 s). La práctica
  MUST NOT reanudarse sola: el alumno decide cuándo seguir.
- **FR-016**: El aviso MUST poder cerrarse para seguir con el teclado en pantalla.
- **FR-017**: Fuera de una práctica en curso, las desconexiones y reconexiones MUST reflejarse
  solo en el indicador de la barra superior, sin aviso que interrumpa.

### Key Entities

- **Intento en curso**: estado que comparten las pantallas de práctica (pieza en marcha o en
  pausa, ronda de lectura sin terminar, prueba empezada). Decide si el logotipo pide confirmación,
  si la pantalla se mantiene encendida y si una desconexión MIDI muestra el aviso.
- **Aviso MIDI**: mensaje sobre la práctica con dos estados («desconectado» y «conectado de
  nuevo»), que se puede cerrar.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Desde cualquier pantalla del Curso, volver al inicio cuesta un toque (dos con
  intento en curso), frente a hasta tres toques de Atrás hoy.
- **SC-002**: En pruebas manuales, ningún intento se pierde por tocar el logotipo sin
  confirmarlo.
- **SC-003**: Con el apagado de pantalla del sistema a 30 s, una práctica de 5 minutos sin tocar
  la pantalla termina con la pantalla encendida, en los navegadores que lo permiten.
- **SC-004**: Al desconectar el teclado durante una práctica, el aviso aparece en menos de 2 s en
  el 100 % de las pruebas.
- **SC-005**: Al reconectar el teclado, las notas vuelven a contar sin pulsar ningún botón de
  conexión en el 100 % de las pruebas con un teclado ya autorizado.
- **SC-006**: Ninguna desconexión MIDI deja registrado un intento de Tocar con puntuación.

## Assumptions

- «Pantallas del Curso» son las que se abren desde el mapa del Curso. La lista de Canciones, Piano
  libre, Progreso y Ajustes ya están a un paso del inicio y no muestran el logotipo.
- El logotipo es el mismo icono de la app (la tecla de Tecla), a tamaño de botón.
- La confirmación usa el diálogo modal que ya tiene la app.
- Mantener la pantalla encendida es una mejora del navegador: donde no existe (por ejemplo, algunos
  navegadores antiguos) no se ofrece alternativa.
- La reconexión automática usa el permiso MIDI ya concedido; no pide permisos nuevos.
- Fuera del alcance: metrónomo, control con el propio piano y ajuste de latencia (resto de la
  v0.9).
