# Feature Specification: Ajuste de latencia

**Feature Branch**: `016-ajuste-latencia`

**Created**: 2026-11-30

**Status**: Draft

**Input**: User description: "v0.9 de la hoja de ruta (último punto): Ajuste de latencia en Ajustes (en milisegundos), con una pequeña prueba para calcularlo, para que con Bluetooth o en algunos móviles no se marquen como tarde notas tocadas a tiempo."

## Contexto

En Tocar, cada nota se puntúa por lo cerca que cae de su pulso. Entre que el alumno oye el clic
o la música y la pulsación llega a la app pasa un tiempo que no depende de él: el retardo del
altavoz o los auriculares (mucho mayor con Bluetooth) y el del teclado (MIDI por Bluetooth,
pantallas táctiles de algunos móviles). Con 150–250 ms de retardo, notas tocadas a tiempo se
marcan como tardías o falladas, y el alumno baja el tempo o se frustra sin motivo.

Esta funcionalidad añade un **ajuste de latencia** en milisegundos que Tocar descuenta al
puntuar, y una **prueba corta** que lo calcula: el alumno toca al ritmo de unos clics y la app
mide su retraso medio.

## Clarifications

### Session 2026-11-30

Decisiones tomadas sin sesión de preguntas (el responsable pidió implementarlo directamente):

- Q: ¿Un solo valor o uno por forma de tocar (pantalla, MIDI)? → A: Un solo valor: la prueba se
  hace con la forma de tocar habitual; cambiar de dispositivo implica repetirla.
- Q: ¿Qué rango admite? → A: De 0 a 300 ms, en pasos de 5 ms.
- Q: ¿Afecta a Aprender? → A: No: Aprender espera la nota sin medir el tiempo. Solo Tocar (y el
  bucle en Tocar, los ejercicios de ritmo y la prueba de nivel, que usan Tocar).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Calcular la latencia con una prueba corta (Priority: P1)

En Ajustes, el alumno pulsa «Calcular». Suenan cuatro clics de preparación y después ocho clics
a tempo constante; el alumno toca una tecla (en pantalla, del ordenador o del teclado MIDI) a la
vez que cada clic. Al terminar, la app muestra el retraso medido y lo guarda como latencia.

**Why this priority**: casi nadie sabe cuántos milisegundos de retardo tiene su equipo; sin la
prueba, el ajuste no sirve.

**Independent Test**: con auriculares Bluetooth, hacer la prueba tocando a tiempo y comprobar que
el valor calculado está entre 100 y 300 ms; con altavoz del ordenador y teclado por cable, que
queda por debajo de 60 ms.

**Acceptance Scenarios**:

1. **Given** Ajustes, **When** el alumno pulsa «Calcular», **Then** ve una explicación corta
   («Toca una tecla a la vez que cada clic»), una zona grande para tocar y la cuenta de clics.
2. **Given** la prueba en marcha, **When** el alumno toca a la vez que los clics, **Then** al
   final ve «Latencia medida: N ms» y el ajuste queda en ese valor.
3. **Given** pulsaciones muy irregulares o demasiado pocas (menos de 5 de 8 cerca de un clic),
   **When** termina la prueba, **Then** la app pide repetirla y no cambia el ajuste.
4. **Given** la prueba en marcha, **When** el alumno pulsa «Cancelar», **Then** se detiene y el
   ajuste no cambia.

---

### User Story 2 - Tocar descuenta la latencia al puntuar (Priority: P1)

Con una latencia guardada, en Tocar cada pulsación se juzga como si hubiera llegado esa cantidad
de milisegundos antes. Un alumno que toca a tiempo con su equipo lento obtiene la misma
puntuación que con un equipo sin retardo.

**Why this priority**: es el objetivo de la funcionalidad; la prueba solo sirve para alimentarla.

**Independent Test**: con latencia 200 ms, en Tocar pulsar cada nota exactamente 200 ms después de
su pulso y comprobar que todas cuentan como perfectas.

**Acceptance Scenarios**:

1. **Given** latencia L, **When** el alumno pulsa una nota L ms después de su pulso, **Then**
   cuenta como si la hubiera pulsado en el pulso.
2. **Given** latencia L, **When** pasa el pulso de una nota sin pulsarla, **Then** no se marca como
   fallada hasta L ms más tarde de lo habitual (para que una pulsación a tiempo pero retrasada aún
   cuente).
3. **Given** latencia 0 (por defecto), **When** se toca, **Then** la puntuación es la de siempre.
4. **Given** el bucle en Tocar, un ejercicio de ritmo o la prueba de nivel, **When** se toca,
   **Then** también se descuenta la latencia.

---

### User Story 3 - Ajustar la latencia a mano (Priority: P2)

En Ajustes, el alumno ve la latencia actual en milisegundos y puede subirla o bajarla a mano, o
volverla a 0.

**Why this priority**: permite afinar tras la prueba o copiar un valor conocido; la prueba ya
cubre lo esencial.

**Acceptance Scenarios**:

1. **Given** Ajustes, **When** el alumno mueve el control de latencia, **Then** el valor cambia en
   pasos de 5 ms entre 0 y 300 y se guarda en el dispositivo.
2. **Given** una latencia distinta de 0, **When** pulsa «Poner a 0», **Then** vuelve a 0.

### Edge Cases

- **Ajustes guardados antes de esta versión**: la latencia empieza en 0.
- **Valor guardado fuera de rango o no numérico**: se corrige a 0–300 al cargar.
- **Pulsar antes de los clics de preparación**: no cuenta.
- **Tocar antes del clic** (anticipación): se mide como retraso negativo; si el resultado final es
  negativo, la latencia queda en 0.
- **Prueba sin audio** (navegador bloquea el sonido hasta una interacción): el botón «Calcular»
  activa el audio antes de empezar.
- **Salir de Ajustes con la prueba en marcha**: se cancela sin cambiar nada.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Ajustes MUST mostrar la latencia actual en milisegundos con un control para cambiarla
  entre 0 y 300 ms en pasos de 5 ms, y un botón «Poner a 0».
- **FR-002**: La latencia MUST guardarse en el dispositivo con los demás ajustes; por defecto 0.
- **FR-003**: Ajustes MUST ofrecer una prueba «Calcular» con 4 clics de preparación y 8 clics de
  medida a tempo constante (90 pulsos por minuto), en la que cuentan las pulsaciones del teclado en
  pantalla de la prueba, del teclado del ordenador y del teclado MIDI.
- **FR-004**: Cada pulsación de la fase de medida MUST emparejarse con el clic más cercano; solo
  cuentan las que caen a menos de medio intervalo de un clic, y como mucho una por clic.
- **FR-005**: Con al menos 5 pulsaciones válidas y una dispersión razonable (la mitad central de
  los retrasos dentro de 80 ms), la latencia MUST ser la mediana de los retrasos, recortada a
  0–300 ms y redondeada a 5 ms; si no, la app MUST pedir repetir la prueba sin cambiar el ajuste.
- **FR-006**: En Tocar, cada pulsación MUST juzgarse como si hubiera llegado `latencia` ms antes, y
  una nota sin pulsar MUST darse por fallada `latencia` ms más tarde de lo habitual.
- **FR-007**: El descuento MUST aplicarse también al bucle en Tocar, a los ejercicios de ritmo y a
  la prueba de nivel; MUST NOT cambiar Escuchar ni Aprender.
- **FR-008**: Con latencia 0 la puntuación MUST ser idéntica a la actual.

### Key Entities

- **Latencia**: número entero de milisegundos (0–300, múltiplo de 5) guardado en los ajustes.
- **Prueba de latencia**: secuencia de clics y pulsaciones en memoria; produce una latencia o un
  «repetir».

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: La prueba dura menos de 15 segundos.
- **SC-002**: Con un retardo simulado de 200 ms, la prueba devuelve 200 ± 20 ms si se toca a
  tiempo.
- **SC-003**: Con la latencia calculada, un alumno que toca a tiempo con auriculares Bluetooth
  obtiene en Tocar al menos la misma puntuación que con altavoz y latencia 0.
- **SC-004**: Con latencia 0, ninguna puntuación de Tocar cambia respecto a la versión anterior.

## Assumptions

- La prueba mide el retardo total (salida de audio + entrada + reacción media del alumno); es
  justo lo que hay que descontar, porque en Tocar el alumno sigue el sonido de la app.
- El valor es por dispositivo (se guarda en el navegador), no por cuenta.
- Fuera del alcance: medir la latencia automáticamente sin la prueba, y un valor distinto por
  dispositivo de entrada.
