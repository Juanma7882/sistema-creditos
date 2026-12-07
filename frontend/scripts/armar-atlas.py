"""
Arma graficos/atlas.png (tiles de 16 px, 8 por fila) y src/sala/atlas.ts con el índice de cada tile.

Fuentes, todas en src/sala/graficos/:
  kenney-salon.png  piso y paredes del Roguelike pack de Kenney (CC0), uno al lado del otro
  muebles.png       muebles propios (dibujar-muebles.py), con sus nombres en muebles.txt
  personaje.png     el jugador (dibujar-personajes.py): 3 x 3
  npcs.png          la gente del banco (dibujar-personajes.py): 3 vistas por personaje

Uso (desde frontend/):
  python scripts/dibujar-personajes.py src/sala/graficos
  python scripts/dibujar-muebles.py src/sala/graficos
  python scripts/armar-atlas.py
Necesita Pillow.
"""
from pathlib import Path
from PIL import Image

T = 16
COLUMNAS = 8
RAIZ = Path(__file__).resolve().parent.parent
GRAFICOS = RAIZ / 'src' / 'sala' / 'graficos'
SALIDA_TS = RAIZ / 'src' / 'sala' / 'atlas.ts'

DIRECCIONES_JUGADOR = ['Abajo', 'Lado', 'Arriba']
PERSONAS = ['empleada', 'guardia', 'ejecutivo', 'clienta', 'senor']
VISTAS_PERSONA = ['Frente', 'Lado', 'Espalda']


def tiles_en_fila(imagen, nombres):
    """Corta una imagen de tiles (de izquierda a derecha y de arriba abajo) y le pone nombre a cada uno."""
    columnas = imagen.width // T
    return [(n, imagen.crop(((i % columnas) * T, (i // columnas) * T, (i % columnas) * T + T, (i // columnas) * T + T)))
            for i, n in enumerate(nombres)]


def leer_nombres(archivo):
    return [linea.strip() for linea in archivo.read_text(encoding='utf-8').splitlines() if linea.strip()]


def main():
    tiles = []
    tiles += tiles_en_fila(Image.open(GRAFICOS / 'kenney-salon.png').convert('RGBA'),
                           leer_nombres(GRAFICOS / 'kenney-salon.txt'))
    tiles += tiles_en_fila(Image.open(GRAFICOS / 'muebles.png').convert('RGBA'),
                           leer_nombres(GRAFICOS / 'muebles.txt'))
    tiles += tiles_en_fila(Image.open(GRAFICOS / 'personaje.png').convert('RGBA'),
                           [f'jugador{d}{c}' for d in DIRECCIONES_JUGADOR for c in range(3)])
    tiles += tiles_en_fila(Image.open(GRAFICOS / 'npcs.png').convert('RGBA'),
                           [f'{p}{v}' for p in PERSONAS for v in VISTAS_PERSONA])

    filas = (len(tiles) + COLUMNAS - 1) // COLUMNAS
    atlas = Image.new('RGBA', (COLUMNAS * T, filas * T))
    for i, (_, tile) in enumerate(tiles):
        atlas.paste(tile, ((i % COLUMNAS) * T, (i // COLUMNAS) * T))
    atlas.save(GRAFICOS / 'atlas.png')

    lineas = [
        '// Generado por frontend/scripts/armar-atlas.py: no editar a mano.',
        '// Posición de cada tile en graficos/atlas.png (de izquierda a derecha y de arriba abajo).',
        '',
        f'export const TILES_POR_FILA_ATLAS = {COLUMNAS}',
        '',
        'export const TILE = {',
        *[f'  {nombre}: {i},' for i, (nombre, _) in enumerate(tiles)],
        '} as const',
        '',
    ]
    SALIDA_TS.write_text('\n'.join(lineas), encoding='utf-8')
    print(f'{len(tiles)} tiles -> {GRAFICOS / "atlas.png"} y {SALIDA_TS}')


if __name__ == '__main__':
    main()
