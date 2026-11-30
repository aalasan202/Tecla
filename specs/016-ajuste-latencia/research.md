# Research: Ajuste de latencia

## R1. Dónde se descuenta: en el motor, solo al juzgar Tocar

**Decisión**: `LessonOptions.latency` (ms, por defecto 0). En `Lesson`:
- `beat(at = host.now())` acepta un instante; al juzgar una pulsación en Tocar se usa
  `at = now − latency` (también en `where(at)` con bucle).
- El fallo por nota no pulsada se decide con el pulso «juzgado» (`beat − latencia en pulsos`), así
  que llega `latencia` ms más tarde.
- El final de la pieza y el cierre de cada repetición del bucle se retrasan lo mismo, para que una
  última nota tardía aún cuente.
- La fusión de golpes del ritmo y la ventana de acordes siguen con el reloj real: son intervalos
  entre pulsaciones, no posiciones respecto al pulso.

**Por qué**: el motor ya centraliza la puntuación (Principio I) y así lo cubren los tests de
Tocar; el bucle, el ritmo y la prueba de nivel lo heredan sin cambios (FR-007).

**Descartado**: retrasar la música y los clics la misma cantidad (complica audio, cursor y
acompañamiento, y no corrige la entrada MIDI lenta).

## R2. Cálculo: mediana de retrasos emparejados

**Decisión**: función pura `estimateLatency(clicks, presses, interval)` en
`src/engine/latency.ts`:
1. Para cada pulsación, el clic más cercano; descartar si está a ≥ `interval / 2` o si ese clic ya
   tiene pulsación (vale la primera).
2. Menos de 5 válidas → `null`.
3. Retrasos ordenados; si el rango intercuartílico supera 80 ms → `null` (toque irregular).
4. Mediana, recortada a 0–300 y redondeada a 5 → resultado.

**Por qué**: la mediana ignora una pulsación despistada; el emparejamiento tolera anticipaciones
(retraso negativo).

## R3. La prueba en Ajustes

**Decisión**: componente `LatencyTest` en `src/components/LatencyTest.tsx`. 90 ppm (intervalo
667 ms), 4 clics de preparación y 8 de medida, programados con `setTimeout` desde un origen común;
el instante de cada clic se toma con `performance.now()` al sonar (`playClick`). Cuentan: una zona
grande «Toca aquí» (`pointerdown`), cualquier tecla del ordenador (`keydown`, sin repetición) y el
MIDI (`useMidiInput`). Duración ≈ 8 s (SC-001).

**Por qué**: el error de `setTimeout` (unos ms) es despreciable frente a la latencia que se busca.

## R4. Ajuste guardado

**Decisión**: `Settings.latencyMs` (número, por defecto 0) en `tecla-settings`, normalizado al
cargar a un múltiplo de 5 entre 0 y 300 (valores no numéricos → 0). `Practice` lo pasa al motor
como `latency`.

## R5. Pruebas

- `src/engine/latency.test.ts`: retraso constante, con ruido, con despistes, pocas pulsaciones,
  irregular, negativo → 0, recorte a 300, redondeo.
- `src/engine/lesson.latency.test.ts`: con latencia 200, pulsar 200 ms tarde puntúa perfecto; la
  nota no se da por fallada hasta 200 ms después; con bucle; con 0 igual que siempre.
- `src/state/settings.test.ts`: por defecto 0, normalización y persistencia.
