# Diseño

## Contexto

- `/app/nueva` renderiza `NuevaSolicitudPage`, que maneja el alta (`crearSolicitud`,
  `reiniciarGuardado`, navegar con aviso) y monta `FormularioSolicitud`. El formulario
  guarda sus valores en estado local y usa los tokens de Tailwind (`bg-fondo`,
  `border-borde`, `text-texto-suave`, `acento`…).
- `inicio/deteccion.ts` ya tiene el patrón: `leerEntorno()` lee el navegador y
  `elegirModo()` es una función pura testeada.
- El monitor del recorrido 3D muestra la app en un `<iframe src="/app">`.
- En jsdom (Vitest) `canvas.getContext('2d')` devuelve `null`.

## Objetivos / No objetivos

**Objetivos:** sala liviana y cargada con lazy, lógica de juego en funciones puras
testeables, cero cambios en las reglas del formulario.

**No objetivos:** motor reutilizable, varios mapas, física, animaciones complejas,
controles táctiles.

## Decisiones

### 1. Canvas 2D propio, sin librerías
Un `<canvas>` con un loop de `requestAnimationFrame` y paso de tiempo limitado
(`dt` como máximo de 50 ms, para que al volver de otra pestaña no salte). Se dibuja
a resolución lógica fija (por ejemplo 320×180 a 16 px por tile) y se escala por un
entero con `imageSmoothingEnabled = false` para que el pixel art quede nítido.
*Alternativas:* Phaser (≈1 MB y otro modelo de componentes) o three.js (se aleja del
estilo de las referencias). Para una sala, un loop propio alcanza y se entiende entero.

### 2. Estructura del módulo `frontend/src/sala/`
- `mapa.ts`: grilla de tiles del salón como datos (piso, pared, mostrador, mesa,
  plantas, puerta), qué tiles son sólidos, posición de inicio, de la mesa y de los personajes (con su frase).
- `movimiento.ts`: función pura `mover(jugador, teclas, dt, mapa)` → nuevo jugador.
  Colisión por caja contra los tiles sólidos, resolviendo cada eje por separado para
  que el personaje se deslice por las paredes.
- `interaccion.ts`: `objetoCercano(jugador, mapa)` → `'mesa' | id del personaje | null`
  según la distancia de los pies al mueble (sin mirar la dirección: es más fácil de usar).
- `dibujo.ts`: dibuja tiles, personaje (con cuadro según dirección y paso),
  indicador "!" que flota sobre la mesa, cámara que sigue al jugador limitada al mapa.
- `SalaJuego.tsx`: canvas, loop, teclado, aviso de interacción, diálogo con los personajes,
  botones "Usar la mesa" y "Usar formulario clásico", y la hoja.
- `HojaSolicitud.tsx`: `<dialog>` con estilo de papel que envuelve el formulario.

Lo testeable (`mapa`, `movimiento`, `interaccion`) no toca el DOM ni el canvas.

### 3. Teclado ligado al canvas, no a `window`
El canvas tiene `tabIndex={0}`, toma el foco al montar y escucha `keydown`/`keyup`.
Así las teclas nunca compiten con los inputs del formulario ni con el resto de la
página, y se hace `preventDefault` de flechas y espacio solo ahí. Al perder el foco se
sueltan todas las teclas (evita el personaje que sigue caminando solo). Un clic sobre
el canvas le devuelve el foco.

### 4. La hoja es un `<dialog>` modal que reusa `FormularioSolicitud` sin cambios
`showModal()` da gratis la trampa de foco, Escape y el fondo inerte. El formulario
queda **montado** aunque el diálogo esté cerrado, así lo escrito sobrevive al cerrar y
reabrir. Mientras está abierto el loop se pausa. El aspecto de papel se logra
redefiniendo los tokens de color en un contenedor (`.hoja { --color-fondo: …;
--color-superficie: …; --color-texto: …; }`), así que el formulario se ve como una
hoja color crema sin tocar sus clases. "Cancelar" cierra la hoja en lugar de navegar.
*Alternativa descartada:* un overlay hecho a mano (hay que reimplementar foco y Escape).

### 5. La lógica de alta se comparte con un hook
Se extrae de `NuevaSolicitudPage` un `useCrearSolicitud()` que devuelve
`{ crear, enviando, error }` (con el `reiniciarGuardado` al entrar y salir). Lo usan
el modo clásico y la hoja. El comportamiento del alta queda en un solo lugar.

### 6. Elección de modo: función pura nueva junto a la existente
`elegirModoSolicitud(entorno) → 'sala' | 'clasico'` en `sala/deteccion.ts`, con
`modoForzado` (`?modo=clasico|sala`), `reducirMovimiento`, `pantallaTactilChica`,
`enIframe` (`window.self !== window.top`) y `tieneCanvas2D`. No usa WebGL ni núcleos:
el canvas 2D es liviano. `NuevaSolicitudPage` decide una vez al montar y, si es sala,
carga `SalaJuego` con `lazy()`; si el canvas falla igual, un `LimiteDeError` cae al
clásico. Los botones de cambio de modo navegan con `?modo=` para que la elección
quede en la URL.

### 7. Gráficos: piso y paredes CC0 de Kenney; muebles y personajes propios
Piso y paredes vienen del "Roguelike pack" de Kenney (CC0, 16 px). Los muebles son
dibujo propio, hecho con rectángulos en `frontend/scripts/dibujar-muebles.py`:
mostrador con vidrio y ventanilla, mesa de formularios con los papeles, silla, bancos
tapizados, plantas, cajeros y dispenser (de dos tiles de alto), reloj, cartel, cuadros
y alfombra roja. `frontend/scripts/armar-atlas.py` junta todo en el atlas y genera
`src/sala/atlas.ts` con el índice de cada tile. Todos
los personajes son dibujo propio, generado con `frontend/scripts/dibujar-personajes.py`:
cada uno se arma con piezas en texto (cabeza, torso y piernas) y su paleta. Así se suman
personajes con pocas líneas y todos tienen el mismo estilo. El jugador camina en 4
direcciones; el resto tiene tres vistas (frente, costado y espalda). Cada uno mira hacia
un lado propio y se da vuelta hacia el jugador cuando este está a su alcance
(`miradaDe` en `interaccion.ts`: manda el eje en el que están más lejos). Los tiles
usados se juntan en `frontend/src/sala/graficos/atlas.png` (origen en `ORIGEN.md`,
licencias al lado) y se importan para que Vite les ponga hash. El salón es diseño propio
y no se usa arte de juegos comerciales.

### 8. Diseño del salón
Puerta abajo al centro (inicio del personaje), mostrador largo arriba con la empleada,
detrás de un vidrio con ventanilla, mesa de formularios a la izquierda con el indicador "!",
alfombra roja de la puerta al mostrador, dispenser de agua arriba a la izquierda, dos
cajeros arriba a la derecha, bancos de espera a la derecha y plantas en las esquinas.
En la pared del fondo hay cuadros, un reloj y el cartel "BANCO". Un guardia junto a la puerta, un ejecutivo a la derecha, una
clienta entre los bancos y un señor de espaldas en la cola del mostrador. Las paredes rodean todo. Un cartel
de texto arriba del canvas dice "Acercate a la mesa y apretá E para completar
la solicitud".

## Riesgos / Concesiones

- [El jugador no entiende qué hacer] → cartel con instrucciones, "!" sobre la mesa y
  la empleada y el guardia, que señalan la mesa al hablarles.
- [Teclas "pegadas" al cambiar de pestaña o abrir la hoja] → limpiar teclas en `blur`
  y al pausar.
- [Tests en jsdom sin canvas] → la detección ve `tieneCanvas2D = false` y cae al
  clásico, así los tests actuales de alta siguen igual. La sala se prueba con la lógica
  pura y con un test de componente que simula el contexto 2D.
- [Pixel art borroso al escalar] → escala entera y `image-rendering: pixelated`.
- [Peso] → chunk lazy aparte; las imágenes del pack son pocos KB. Se mide en el build.

## Plan de migración

Cambio solo de frontend. Volver atrás = que `NuevaSolicitudPage` siempre elija el
clásico. Ningún dato ni endpoint cambia.
