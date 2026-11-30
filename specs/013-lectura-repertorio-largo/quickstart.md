# Quickstart: validar lectura y repertorio largo (013)

## 1. Automático

```sh
npm test        # lectura, planes, categorías, recomendación, repertorio y no regresión
npm run build   # tipos
```

Esperado: todo en verde, incluida `src/music/regression.test.ts` **sin regenerar** la línea base
(las piezas cortas no cambian). Tests nuevos: `src/reading/*.test.ts`, `src/music/plan.test.ts`,
`src/stats/category.test.ts` y casos nuevos en `period`, `recommend`, `state` y `repertoire`.
Garantías en [contracts/reading-plans-stats.md](contracts/reading-plans-stats.md).

## 2. Manual (`npm run dev`)

Para probar los niveles 3 y 4 sin superarlos, usa la opción de desarrollo que abre todos los
niveles (012).

### Lectura (US1, US2)

1. Curso → nivel 1 → Técnica: la **Lectura** sale la primera y no cuenta en «Técnica x de y».
2. Ronda: 20 notas de Do4 a Sol4 en clave de sol, sin nombre ni dedo aunque estén activados.
   Acierta 10 y falla 10 a propósito (una vez tocando la misma nota en otra octava): el fallo
   resalta la tecla correcta y sigue en menos de 2 s. Resultado: 10/20, tiempo medio, 0
   estrellas y hasta 3 notas difíciles con la notación elegida (prueba Do‑Re‑Mi y C‑D‑E).
3. Vuelve a la Lectura: aparece **Repaso** con las notas falladas. En el repaso, al menos 15 de
   20 son esas notas. Acierta cada una rápido 3 veces: dejan de salir en la lista.
4. Sal a mitad de una ronda: al volver empieza de cero y no hay intento nuevo en el Historial.
5. Nivel 3: salen notas en las dos claves alrededor del Do central. Nivel 4: rondas con
   armadura (Sol, Fa o Re mayor) y con alteraciones; una tecla negra vale escrita con ♯ o ♭.
6. Con teclado MIDI: la ronda funciona igual. Móvil apaisado: pentagrama y teclado del nivel 4
   sin desplazamiento.

### Piezas largas (US3)

7. Canciones: los niveles 3 y 4 tienen 2 piezas largas nuevas cada uno. Al abrirlas aparece el
   plan (2 o 3 partes con sus compases y «Pieza completa»).
8. Parte 1: el bucle ya está puesto en sus compases. En Tocar, detén el bucle tras una
   repetición buena: la parte recibe estrellas y el plan propone la parte 2. Las estrellas de
   la pieza en Canciones no cambian.
9. Mueve el bucle un compás y detén: el intento sale en el Historial como fragmento y la parte
   no cambia de estrellas.
10. Importa `dev-fixtures/larga.mid` (más de 96 compases): tiene plan automático y ninguna parte
    pasa de 32 compases.
11. «Continuar» en Inicio vuelve a la última parte practicada.
12. Una pieza corta (p. ej. Oda a la alegría) se abre como siempre, sin plan.

### Estadísticas por camino (US4)

13. En un mismo día: una lección, una escala, una ronda de lectura y una canción. Progreso →
    Resumen: cada camino tiene su tiempo, intentos y nota media; la suma (con Piano libre y
    «Sin clasificar») coincide con el total del periodo.
14. Historial → filtro «Lectura»: solo las rondas. «Todos»: todo, como antes.
15. Con datos de antes de la actualización: los intentos antiguos salen en su camino y su
    tiempo en «Sin clasificar».
16. Ajustes → Borrar el progreso: el texto menciona lectura y planes; después no quedan notas
    débiles ni estrellas de partes.
