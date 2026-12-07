# Tareas

## 1. Gráficos

- [x] 1.1 Bajar uno o dos packs CC0 de Kenney (interior y personajes, 16 px), elegir los tiles del salón, del personaje y del empleado, y copiarlos con su `License.txt` a `frontend/src/sala/graficos/`. Verificar que la licencia dice CC0.

## 2. Lógica pura

- [x] 2.1 `sala/deteccion.ts` con `elegirModoSolicitud` y `leerEntornoSolicitud`. Verificar con tests cada regla del requisito "Elección entre sala y formulario clásico" (clásico forzado, reducir movimiento, táctil chico, iframe, sin canvas, sala forzada).
- [x] 2.2 `sala/mapa.ts` con el salón diseñado (paredes, puerta, mostrador, empleado, mesa, plantas, bancos). Verificar con un test que el inicio y los tiles junto a la mesa son libres y que el borde es sólido.
- [x] 2.3 `sala/movimiento.ts` con movimiento por `dt`, dirección y colisión por eje. Verificar con tests: avanza en espacio libre, no atraviesa paredes, se desliza en diagonal contra una pared, la diagonal no es más rápida.
- [x] 2.4 `sala/interaccion.ts` con `objetoCercano`. Verificar con tests: junto a la mesa da `'mesa'`, junto al mostrador da `'empleado'`, lejos da `null`.

## 3. Alta compartida

- [x] 3.1 Extraer `useCrearSolicitud()` de `NuevaSolicitudPage` y usarlo en el modo clásico. Verificar que `npm test` sigue verde, en especial `FormularioSolicitud.test.tsx`.

## 4. Sala

- [x] 4.1 `sala/dibujo.ts` y `SalaJuego.tsx`: canvas escalado nítido, loop con `dt` limitado, cámara, personaje con dirección y paso, "!" sobre la mesa. Verificar a ojo en `npm run dev` que se camina y se choca con todo.
- [x] 4.2 Teclado en el canvas (flechas/WASD, E/Enter, sin scroll, limpiar teclas en `blur`), aviso "E: completar solicitud", botón "Usar la mesa", burbuja del empleado y botón "Usar formulario clásico". Verificar a ojo y con un test de componente (contexto 2D simulado) que el botón "Usar la mesa" solo aparece junto a la mesa.
- [x] 4.3 `HojaSolicitud.tsx`: `<dialog>` modal con estilo de papel (tokens redefinidos) que monta `FormularioSolicitud` con `useCrearSolicitud`; pausa el loop, Escape/Cancelar cierran y devuelven el foco al canvas, lo escrito se conserva. Verificar con un test: abrir, escribir "Walter", cerrar, reabrir y que el valor siga; y que un envío inválido marca el DNI.
- [x] 4.4 Texto accesible: `aria-label="Sala del banco"`, instrucciones visibles y asociadas con `aria-describedby`. Verificar con un test de roles.

## 5. Integración

- [x] 5.1 `NuevaSolicitudPage` elige modo al montar, carga `SalaJuego` con `lazy()` dentro de `LimiteDeError` (cae al clásico), y en el clásico muestra "Probar la sala" si el equipo la soporta. Verificar en el navegador `/app/nueva`, `?modo=clasico`, `?modo=sala` y dentro del monitor del recorrido 3D.
- [x] 5.2 Recorrido completo en el navegador: entrar, caminar a la mesa, apretar E, crear una solicitud válida y ver la lista con "Solicitud creada.". Probar también un 400 del backend y que el error quede debajo del campo.
- [x] 5.3 `npm test`, `npm run lint` y `npm run build` en verde; confirmar en la salida del build que la sala es un chunk aparte.

## 6. Documentación

- [x] 6.1 README: sección de la sala (controles, cómo forzar cada modo) y créditos del pack (autor, link, CC0). Actualizar el estado en `CLAUDE.md`. Verificar leyendo ambos archivos.

## 7. Personajes

- [x] 7.1 Personajes propios en `frontend/scripts/dibujar-personajes.py` (piezas de cabeza, torso y piernas, con paleta por personaje): jugador sin gorra y con campera azul (4 direcciones), empleada, guardia, ejecutivo de traje, clienta y señor de espaldas. Verificar las hojas ampliadas a ojo y que el atlas tiene los cuadros 47 a 60.
- [x] 7.2 Personajes en el mapa (sólidos) y diálogo con cada uno: `objetoCercano` elige lo más cercano entre la mesa y los personajes. Verificar con tests de interacción (guardia, ejecutivo, señor antes que la empleada) y un test de componente (E abre y cierra el diálogo), y a ojo en el navegador.
- [x] 7.3 Actualizar créditos (`ORIGEN.md`, README, `CLAUDE.md`) y verificar con `npm test`, `npm run lint`, `npm run build` y `openspec validate --strict`.

## 8. Muebles y personajes que se dan vuelta

- [x] 8.1 Muebles propios en `frontend/scripts/dibujar-muebles.py` y atlas armado por `frontend/scripts/armar-atlas.py`, que también genera `src/sala/atlas.ts`. Se saca el Indoor pack. Verificar la hoja de muebles ampliada a ojo.
- [x] 8.2 Tres vistas por personaje y ojos un píxel más al centro. `miradaDe`/`miradaHacia` con tests, y `dibujo.ts` espeja el costado para la izquierda. Verificar en el navegador que el guardia y el señor se dan vuelta.
- [x] 8.3 Nuevo salón en `mapa.ts` (muebles altos sólidos solo abajo) con tests. `npm test`, `npm run lint`, `npm run build`, `openspec validate --strict`; actualizar `ORIGEN.md`, README y `CLAUDE.md`.
