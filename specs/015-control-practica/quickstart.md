# Quickstart: Control de la práctica

Interfaces en [contracts/practice-control.md](contracts/practice-control.md).

## Requisitos

```bash
npm test        # linkChange, ScreenKeeper, registro de intento
npm run build
npm run dev -- --host   # para probar en el móvil por la red local
```

Para la pantalla encendida y la reconexión MIDI hace falta un dispositivo real: móvil o tableta
con Chrome (o Safari ≥ 16.4) y un teclado MIDI (USB-OTG o Bluetooth). La Wake Lock API exige
`https` o `localhost`; con `--host` en la red local, usar la versión publicada o un túnel `https`.

## Escenarios

### 1. Logotipo (US1)

1. Curso → nivel 2 → Técnica → un ejercicio. ✅ Junto a Atrás aparece el logotipo; en apaisado
   también.
2. Tócalo sin empezar. ✅ Inicio directo.
3. Vuelve, Escuchar → Empezar, toca el logotipo. ✅ Se pausa y pregunta «¿Salir al inicio?».
   «Seguir practicando» → sigue en pausa. Otra vez → «Salir» → inicio.
4. Tocar → Empezar → logotipo. ✅ Pregunta; la pieza sigue sonando detrás.
5. Prueba de nivel empezada, lectura en una ronda, una canción desde Canciones y su plan por
   partes. ✅ Logotipo presente; pregunta solo con intento en curso.
6. Mapa del Curso, lista de Canciones, Piano libre: ✅ sin logotipo.

### 2. Pantalla encendida (US2)

1. Apagado de pantalla del sistema a 30 s. Escuchar una pieza larga sin tocar la pantalla 2 min.
   ✅ No se apaga. Parar y esperar 1 min: ✅ se apaga.
2. En marcha, cambia de app y vuelve. ✅ Se mantiene encendida otra vez.
3. Piano libre: toca una tecla y espera 2 min. ✅ Encendida. Sin tocar 5 min más: ✅ se apaga.
4. Navegador sin soporte (Firefox): ✅ todo igual, sin errores en consola.

### 3. Aviso y reconexión MIDI (US3)

1. Con teclado MIDI, Aprender → toca dos notas con el piano → desenchufa. ✅ Aviso en < 2 s y
   pausa.
2. Enchufa de nuevo. ✅ «Teclado conectado: …» y se cierra solo; Continuar → las notas del piano
   cuentan sin pulsar el indicador.
3. Tocar → toca con el piano → desenchufa. ✅ Aviso; el intento se detiene y no aparece en
   Progreso → Historial.
4. Aprender tocando solo con el ratón → desenchufa el piano. ✅ Sin aviso; solo cambia el
   indicador.
5. Con dos teclados, desenchufa uno. ✅ Sin aviso.
6. En el mapa del Curso, desenchufa y enchufa. ✅ Solo cambia el indicador; al volver, el piano
   funciona sin pulsar nada.
7. Con el aviso visible, ciérralo y sigue con el teclado en pantalla. ✅ Funciona.
