# Origen de los gráficos de la sala

`atlas.png` junta en una sola imagen todos los tiles de la sala (16 px, 8 por fila, sin
margen). No se edita a mano: lo arma `frontend/scripts/armar-atlas.py`, que además
genera `../atlas.ts` con el índice de cada tile (`TILE`).

| Archivo | Origen | Qué tiene |
|---------|--------|-----------|
| `kenney-salon.png` (+ `.txt` con los nombres) | *Roguelike pack* de **Kenney** (www.kenney.nl), CC0 1.0, https://opengameart.org/content/roguelikerpg-pack-1700-tiles. Licencia en `License-roguelike-pack.txt` | piso y paredes |
| `muebles.png` (+ `.txt`) | dibujo propio, `frontend/scripts/dibujar-muebles.py` | mostrador, vidrio y ventanilla, mesa de formularios, silla, bancos, plantas, cajeros, dispenser, reloj, cartel, cuadros y alfombra; para la oficina: puerta "Gerencia", escritorio con papeles, cuadernos, sello y lámpara, sillón, archivero, biblioteca y ventana |
| `personaje.png` | dibujo propio, `frontend/scripts/dibujar-personajes.py` | jugador: filas abajo, costado (mira a la derecha) y arriba, con 3 cuadros cada una (parado, paso, paso) |
| `npcs.png` | dibujo propio, `frontend/scripts/dibujar-personajes.py` | una fila por personaje (empleada, guardia, ejecutivo, clienta, señor) con frente, costado y espalda |

Para cambiar un gráfico: editar el script, correrlo y después correr `armar-atlas.py`.
No se usa arte de juegos comerciales.
