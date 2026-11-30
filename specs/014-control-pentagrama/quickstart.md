# Quickstart: Control sobre el pentagrama

Guía para comprobar la funcionalidad de principio a fin. Detalle de interfaces en
[contracts/score-control.md](contracts/score-control.md).

## Requisitos

```bash
npm install
npm test        # motor: pausa, seek, start(from), Tocar bloqueado; layout.beatAt; scrub
npm run build   # comprobación de tipos
npm run dev     # http://localhost:5173
```

Probar en escritorio (ratón) y en un móvil o tablet en apaisado (dedo). Para el móvil, `npm run
dev -- --host` y abrir la IP local.

## Escenarios

### 1. Pausa con un toque (US1)

1. Canciones → una pieza de nivel 2 o 3 → **Escuchar** → Empezar. El botón principal dice
   **Pausa** y aparece **Parar** al lado.
2. Toca la partitura a mitad de pieza. ✅ Se corta el sonido al momento, la línea se queda
   quieta, la barra de estado dice «En pausa…» y el botón dice **Continuar**.
3. Toca otra vez. ✅ Sigue desde la misma nota, sin cuenta atrás.
4. Repite con el botón Pausa/Continuar. ✅ Hace lo mismo.
5. **Aprender** (sin «A tempo»): acierta dos notas, falla una, pausa. Pulsa teclas en pausa.
   ✅ Suenan, pero el contador de fallos no cambia. Continúa: ✅ espera la misma nota y conserva
   las marcas.
6. Igual con «A tempo» activado. ✅ El cursor y el acompañamiento se detienen y siguen desde el
   mismo punto.
7. En pausa, pulsa **Parar**. ✅ Vuelve a «Empezar» y la siguiente vez empieza desde el principio.

### 2. Arrastre (US2)

1. **Escuchar** en marcha hasta el compás 8. Arrastra la partitura hacia la derecha. ✅ Se
   silencia al pasar el umbral; la línea se queda fija en pantalla y la partitura se desliza
   suave bajo ella.
2. Suelta en mitad del compás 4. ✅ La línea salta a la siguiente nota y queda en pausa. Toca:
   ✅ suena desde esa nota.
3. Arrastra hasta el principio. ✅ Cuando la partitura ya no puede moverse, es la línea la que
   llega hasta la primera nota.
4. Arrastra más allá del final. ✅ Queda en la última nota.
5. **Aprender**: avanza unos pasos, arrastra hacia atrás dos compases. ✅ Las notas desde ahí
   vuelven a estar pendientes y sin marca. Arrastra hacia delante: ✅ las saltadas quedan sin
   marca. Termina la pieza: ✅ se muestra el resultado, pero **no** aparece un intento nuevo de
   Aprender en Progreso → Historial.
6. Activa el bucle (compases 3–5), Empezar en Escuchar y arrastra a ambos lados. ✅ La línea no
   sale del fragmento y el contador «Repetición N» no cambia.
7. Sin empezar, en Escuchar: arrastra hasta el compás 6 y pulsa **Empezar**. ✅ Arranca en esa
   nota. Cambia a Aprender: ✅ el punto de partida vuelve al principio.

### 3. Tocar (US3)

1. **Tocar** → Empezar. Toca y arrastra la partitura varias veces. ✅ Nada cambia: ni pausa ni
   desplazamiento; los botones son Empezar/Parar.
2. Sin empezar, en Tocar: ✅ la partitura se puede desplazar para mirarla; al pulsar Empezar
   siempre empieza desde el principio (o el inicio del bucle).

### 4. Gestos límite

- Toque «tembloroso» (el dedo se mueve un poco): ✅ cuenta como toque. Prueba 20 toques y 20
  arrastres: al menos 19 de cada 20 bien reconocidos (SC-004).
- Con el bucle activo y sin empezar: un toque ✅ marca compases como hoy.
- Clic derecho o rueda del ratón sobre la partitura: ✅ no pausa ni arrastra.
- Curso → un ejercicio de técnica y una canción del curso: ✅ mismo comportamiento.
- Progreso: el tiempo de práctica de hoy no aumenta mientras está en pausa (FR-017).
