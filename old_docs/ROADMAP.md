# Hoja de ruta

Objetivo: un producto público para aprender piano desde cero con un teclado MIDI o con el teclado en pantalla.

## v0.2 · Base del proyecto ✅
- Paso del prototipo de un archivo a Vite + React + TypeScript, con la misma funcionalidad.
- Motor de lección separado de la interfaz y cubierto por tests.
- Tests y despliegue automático en GitHub Pages.

## v0.3 · Menú principal ✅
- Pantalla de inicio con Continuar (última pieza y paso) y accesos a Canciones, Piano libre, Progreso y Ajustes.
- Rutas propias para cada pantalla y botón Atrás.
- Progreso guardado: estrellas, última sesión, tiempo de práctica y racha.
- Ajustes: notación Do‑Re‑Mi o C‑D‑E, nombres, dedos y tema claro u oscuro.
- Diseño apaisado para móvil y tablet, con aviso de girar en vertical.

## v0.4 · Calidad de práctica ✅
- Pantalla de lección adaptada a móvil apaisado (partitura y teclado sin desplazamiento). ✅
- Sonido de piano real (muestras) en lugar del sintetizador. ✅
- Bucle de compases: repetir un fragmento difícil.✅
- Aprender con espera a tempo (la partitura avanza pero se detiene si fallas). ✅
- App instalable (PWA) y uso sin conexión. ✅

## v0.5 · Contenido ✅
- Importar MIDI y MusicXML para no escribir las notas a mano.✅
- Partitura con motor profesional (VexFlow) cuando el repertorio lo necesite: ligaduras, acordes, armaduras.✅
- Ampliar el repertorio de dominio público por niveles.✅
- Introducir el pedal sustain en las piezas a partir del nivel 3.  Sale en la partitura pero no puntua para evaluar.✅

## v0.6 · Curso y ejercicios✅
- Ruta de aprendizaje: lecciones de lectura, ritmo, posiciones de mano y acordes.✅
- Estadísticas, historial y rachas.✅

## v0.7 · Curso en tres caminos y técnica ✅
- Curso de los niveles 1 a 4. Cada nivel se abre al superar las lecciones del anterior o su prueba de nivel.✅
- Dentro de cada nivel hay tres caminos libres que el alumno elige en cada momento: 1. Lecciones y consejos. 2. Técnica (escalas e independencia de manos). 3. Canciones.✅
- «Siguiente recomendado»: la app propone siempre qué hacer a continuación, mezclando los tres caminos, sin bloquear el resto.✅
- Lecciones y consejos nuevos para los niveles 3 y 4.✅
- Ejercicios de escalas generados automáticamente, de una octava y por tonalidades (Do, Sol, Fa, Re…), con la digitación y el paso del pulgar a la vista. La digitación se enseña, pero no se puntúa: la app no puede saber qué dedo pulsa.✅
- Ejercicios de independencia de manos (melodía en una mano y notas largas o acompañamiento en la otra). Solo con teclado MIDI; sin él se muestran con un aviso que lo explica (excepción al Principio III, a registrar en la constitución).✅
- Se conserva el progreso del Curso actual (lecciones superadas, unidades saltadas y estrellas).✅

## v0.8 · Lectura y repertorio largo ✅
- Juego de lectura rápida de notas, con repaso de las notas que más se fallan.✅
- Las canciones largas se aprenden en tres o cuatro lecciones: primero por partes (con el bucle de compases) y al final completas.✅
- Historial y estadísticas por camino (lecciones, técnica, lectura y canciones).✅

## v0.9 · Control sobre el pentagrama y la práctica ✅
- Al hacer clic o tocar sobre el pentagrama en los modos Escuchar y Aprender, la reproducción se detiene o se reanuda. Un gesto que se mueve menos de unos 8–10 px cuenta como toque; si se mueve más, es un arrastre.✅
- Al arrastrar el pentagrama hacia atrás o hacia delante con el ratón o el dedo, se retrocede o avanza. Cuando el usuario deja de arrastrar (levanta el botón izquierdo o el dedo), se detiene en la próxima nota donde quede la línea de tiempo y queda en pausa. Durante el arrastre no suena nada y el movimiento debe ser suave. En modo bucle no se puede sobrepasar el inicio ni el fin del bucle.✅
- En el modo Tocar el pentagrama no se puede pausar ni arrastrar, para no falsear la puntuación.✅
- Dentro del curso, todas las lecciones, juegos y canciones tienen, junto al botón Atrás en la esquina superior izquierda, el logotipo de Tecla para volver al inicio. Si hay un intento en curso, se pide confirmación antes de salir.✅
- La pantalla no se apaga mientras se practica (Wake Lock), aunque se toque solo con el teclado MIDI.✅
- Aviso claro si el teclado MIDI se desconecta a mitad de una pieza, y reconexión automática cuando vuelve.✅

- Ajuste de latencia en Ajustes (en milisegundos), con una pequeña prueba para calcularlo, para que con Bluetooth o en algunos móviles no se marquen como tarde notas tocadas a tiempo.✅

## v0.9.1 · Un Curso que prepara para sus canciones ✅
Objetivo: que todo lo que pide cada canción del Curso se haya enseñado antes, en su nivel o en uno anterior.
- Test automático de requisitos: cada lección declara lo que enseña (duraciones, rango de notas, alteraciones, armaduras, compases, ligaduras de prolongación) y el test falla si una canción del nivel N pide algo que no se ha enseñado antes.✅
- Nivel 1: la negra con puntillo y la corchea llegan antes de la *Oda a la alegría*, y la blanca con puntillo antes de *Los santos* (o se mueven esas piezas al nivel 2).✅
- Nivel 3: notas agudas en clave de sol con líneas adicionales (Do5–La5), para *Para Elisa*, el *Minueto*, *Noche de paz* y las variaciones de *Estrellita*.✅
- Nivel 3: alteraciones sueltas (sostenido, bemol y becuadro, que valen hasta el final del compás), antes de *Para Elisa*.✅
- Nivel 3: ligadura de prolongación (una sola nota que dura más) frente a la ligadura de expresión.✅
- Nivel 3: pasar el pulgar y extender la mano dentro de una melodía, con un fragmento del *Minueto*, para enlazar las escalas de Técnica con las piezas.✅
- Nivel 3: la anacrusa (empezar a mitad de compás), en el compás de 3/4.✅
- Nivel 4: notas graves de clave de fa por debajo del Fa2, para el *Canon*.✅
- Nivel 4: corchea con puntillo y semicorchea, el ritmo de *Greensleeves*.✅
- Nivel 4: dos sostenidos (Re mayor) y la tonalidad menor, para el *Canon*, *Greensleeves* y *Para Elisa*.✅
- Los ejercicios de cada lección usan un fragmento real de la canción que viene después.✅
- Paso «Prepara» antes de cada canción recomendada: los 2–4 compases más difíciles con el bucle ya puesto.✅

## v1.0 · Cuentas
- Registro e inicio de sesión (Supabase) y progreso sincronizado entre dispositivos.
- Dominio propio, analítica respetuosa con la privacidad y página de presentación.
- Estudio de monetización (plan gratuito + repertorio o funciones premium).
