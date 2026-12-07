## Decisiones

- **Scroll nativo del navegador** en lugar de `ScrollControls` de drei: el canvas
  queda fijo y un bloque alto genera el scroll. El progreso (0 a 1) se lee de
  `window.scrollY`. Es más simple de explicar y no interfiere con los clicks sobre la
  app embebida.
- **Recorrido como datos:** una lista de puntos clave {progreso, posición, mira} y
  una función pura que interpola entre ellos (`recorrido.ts`, con tests). La cámara
  se suaviza con un lerp para que el movimiento no sea brusco.
- **App en el monitor con `<iframe src="/app">` dentro del `<Html transform>` de drei.**
  El `Html` de drei renderiza en otra raíz de React y no hereda los contexts de Redux
  ni del router; el iframe carga la app real, completa y aislada. Solo se muestra
  cuando la cámara está frente al monitor; el resto del tiempo la pantalla muestra la
  ciudad nocturna.
- **Textos y ciudad en texturas de canvas 2D** (`texturas.ts`): sin archivos de fuentes
  ni modelos que descargar. Las ventanas de la ciudad se redibujan para que parpadeen.
- **Bloom selectivo:** solo brillan los materiales con color por encima de 1
  (`toneMapped={false}`), así el neón brilla y el resto no se lava.
- **El loader vive fuera del chunk 3D:** se ve al instante mientras se descarga
  three.js, que es justo cuando hace falta.
- **Rendimiento:** `dpr` limitado a 1,5 y `PerformanceMonitor` de drei: si los FPS
  caen, se apaga el bloom y baja la resolución.
- **Detección de la versión simple** en una función pura (`deteccion.ts`, con tests):
  reducir movimiento, pantalla táctil chica, ≤ 2 núcleos o sin WebGL.
