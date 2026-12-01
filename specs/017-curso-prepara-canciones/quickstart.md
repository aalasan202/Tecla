# Quickstart: Un Curso que prepara para sus canciones

```bash
npm test        # incluye la comprobación de requisitos de todo el Curso
npm run build
npm run dev
```

Para ver todo el Curso sin superar niveles: Ajustes → «Desbloquear todo» (solo con `npm run dev`).

## 1. Comprobación (US2)

1. `npm test`. ✅ `requirements.test.ts` pasa.
2. Añade temporalmente al nivel 1 una canción con `[[60, 0.75], [60, 0.25]]`. ✅ Falla con
   «… (nivel 1) pide: dot:8, dur:16». Quítala.

## 2. Orden y lecciones (US1, US3)

1. Nivel 1, Lecciones: ✅ «El puntillo» va antes de la *Oda*; «Redondas y silencios» explica la
   blanca con puntillo.
2. Nivel 3: ✅ lecciones nuevas «Más arriba en clave de sol», «Pasar el pulgar en una melodía» y
   «Sostenidos, bemoles y becuadros»; «El compás de 3/4» con la anacrusa y «Ligaduras y frases» con
   la de prolongación. Canciones recomendadas: *Oda con acordes*, *Canción de cuna*, *Noche de
   paz*, *Minueto* y *Para Elisa*.
3. Nivel 4: ✅ «Corchea con puntillo y semicorchea», «Dos sostenidos y tonalidad menor» y «Clave de
   fa: más grave y más agudo»; recomendadas *Rema, rema*, *Greensleeves* y *Canon*.
4. «Siguiente recomendado» en el nivel 3 sin haber hecho «Sostenidos…»: ✅ no propone *Para Elisa*.

## 3. Progreso antiguo (FR-009)

1. Con un progreso guardado antes de 017 que tiene el nivel 2 abierto sin «El puntillo» superado:
   ✅ el nivel 2 sigue abierto; «El puntillo» aparece hecho si lo estaba.
2. Un alumno nuevo: ✅ necesita superar «El puntillo» para abrir el nivel 2.

## 4. «Prepara» (US5)

1. Nivel 1 → Canciones → *Oda a la alegría*: ✅ enlace «Prepara». Ábrelo: ✅ la práctica empieza con
   el bucle en los compases del puntillo y una pista que lo explica.
2. Toca el fragmento en Tocar: ✅ no cambian las estrellas de la canción ni el avance.
3. «Tocar entera»: ✅ la canción sin bucle.

## 5. Pruebas de nivel (FR-009a)

1. Prueba del nivel 2: ✅ incluye el puntillo.
2. Prueba del nivel 4: ✅ incluye notas agudas, alteraciones, ligadura de prolongación, paso del
   pulgar y anacrusa.
