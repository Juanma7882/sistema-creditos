"""
Dibuja los personajes de la sala (diseño propio, 16 x 16 px cada cuadro).

Cada personaje se arma con piezas: cabeza (filas 0-8), torso (9-12) y piernas (13-15).
Las piezas son grillas de texto con letras genéricas que cada personaje pinta con su paleta:
  k contorno · s/S piel y sombra · H pelo · T/U ropa y sombra · C camisa o remera
  X detalle (corbata, placa) · G gorra · B cinturón · L pantalón · F calzado

Uso:  python dibujar-personajes.py ../src/sala/graficos
Genera personaje.png (3 x 3: filas abajo, costado y arriba; columnas parado, paso, paso)
y npcs.png (una fila por personaje: empleada, guardia, ejecutivo, clienta, señor; columnas
de frente, de costado mirando a la derecha y de espaldas).
Después hay que correr armar-atlas.py. Necesita Pillow.
"""
import sys
from PIL import Image

# ---------------------------------------------------------------- cabezas
CABEZAS = {
    'corto': {
        'frente': [
            "................",
            ".....kkkkkk.....",
            "....kHHHHHHk....",
            "...kHHHHHHHHk...",
            "...kHHHHHHHHk...",
            "...kHsssssHHk...",
            "...kskssssksk...",
            "...kSssssssSk...",
            "....kSssssSk....",
        ],
        'lado': [
            "................",
            ".....kkkkkk.....",
            "....kHHHHHHk....",
            "...kHHHHHHHHk...",
            "...kHHHHHHHsk...",
            "...kHHHsssssk...",
            "...kHHssssksk...",
            "...kHSsssssk....",
            "....kSssssk.....",
        ],
        'espalda': [
            "................",
            ".....kkkkkk.....",
            "....kHHHHHHk....",
            "...kHHHHHHHHk...",
            "...kHHHHHHHHk...",
            "...kHHHHHHHHk...",
            "...kHHHHHHHHk...",
            "...ksHHHHHHsk...",
            "....kSSSSSSk....",
        ],
    },
    'rodete': {
        'frente': [
            "......kkkk......",
            ".....kHHHHk.....",
            "....kHHHHHHk....",
            "...kHHHHHHHHk...",
            "...kHHHHHHHHk...",
            "...kHssssssHk...",
            "...kskssssksk...",
            "...kSssssssSk...",
            "....kSssssSk....",
        ],
    },
    'gorra': {  # gorra de guardia con placa
        'frente': [
            "................",
            "....kkkkkkkk....",
            "...kGGGXXGGGk...",
            "...kGGGGGGGGk...",
            "..kkkkkkkkkkkk..",
            "...kHssssssHk...",
            "...kskssssksk...",
            "...kSssssssSk...",
            "....kSssssSk....",
        ],
    },
    'largo': {
        'frente': [
            "................",
            ".....kkkkkk.....",
            "....kHHHHHHk....",
            "...kHHHHHHHHk...",
            "...kHHHHHHHHk...",
            "...kHHssssHHk...",
            "...kHksssskHk...",
            "...kHSssssSHk...",
            "...kHHSssSHHk...",
        ],
    },
    'calvo': {
        'espalda': [
            "................",
            ".....kkkkkk.....",
            "....kssssssk....",
            "...kssssssssk...",
            "...kHssssssHk...",
            "...kHHHHHHHHk...",
            "...kHHHHHHHHk...",
            "...ksHHHHHHsk...",
            "....kSSSSSSk....",
        ],
    },
}

# Vistas que solo usan los personajes del banco (para que se den vuelta).
CABEZAS['rodete']['lado'] = [
    "................",
    ".....kkkkkk.....",
    "..kkkHHHHHHk....",
    ".kHHHHHHHHHHk...",
    ".kHHHHHHHHHsk...",
    "..kkkHHsssssk...",
    "...kHHssssksk...",
    "...kHSsssssk....",
    "....kSssssk.....",
]
CABEZAS['rodete']['espalda'] = [
    "......kkkk......",
    ".....kHHHHk.....",
    "....kHHHHHHk....",
    "...kHHHHHHHHk...",
    "...kHHHHHHHHk...",
    "...kHHHHHHHHk...",
    "...kHHHHHHHHk...",
    "...ksHHHHHHsk...",
    "....kSSSSSSk....",
]
CABEZAS['gorra']['lado'] = [
    "................",
    "....kkkkkkk.....",
    "...kGGGGGXXk....",
    "...kGGGGGGGGk...",
    "...kkkkkkkkkkkk.",
    "...kHHHsssssk...",
    "...kHHssssksk...",
    "...kHSsssssk....",
    "....kSssssk.....",
]
CABEZAS['gorra']['espalda'] = [
    "................",
    "....kkkkkkkk....",
    "...kGGGGGGGGk...",
    "...kGGGGGGGGk...",
    "...kkkkkkkkkk...",
    "...kHHHHHHHHk...",
    "...kHHHHHHHHk...",
    "...ksHHHHHHsk...",
    "....kSSSSSSk....",
]
CABEZAS['largo']['lado'] = [
    "................",
    ".....kkkkkk.....",
    "....kHHHHHHk....",
    "...kHHHHHHHHk...",
    "...kHHHHHHHsk...",
    "...kHHHHssssk...",
    "...kHHHsssksk...",
    "...kHHHSsssk....",
    "...kHHHkSssk....",
]
CABEZAS['largo']['espalda'] = [
    "................",
    ".....kkkkkk.....",
    "....kHHHHHHk....",
] + ["...kHHHHHHHHk..."] * 6
CABEZAS['calvo']['frente'] = [
    "................",
    ".....kkkkkk.....",
    "....kssssssk....",
    "...kssssssssk...",
    "...kHssssssHk...",
    "...kHssssssHk...",
    "...kskssssksk...",
    "...kSssHHssSk...",
    "....kSssssSk....",
]
CABEZAS['calvo']['lado'] = [
    "................",
    ".....kkkkkk.....",
    "....kssssssk....",
    "...kssssssssk...",
    "...kHsssssssk...",
    "...kHHssssssk...",
    "...kHHssssksk...",
    "...kHSsssHHk....",
    "....kSssssk.....",
]

# ---------------------------------------------------------------- torsos
TORSOS = {
    'abierta': {
        'frente': [
            "...kTTTCCTTTk...",
            "..kTUTTCCTTUTk..",
            "..ksUTTCCTTUsk..",
            "...kUUUUUUUUk...",
        ],
        'lado': [
            "....kTTCTTk.....",
            "....kTUTTTk.....",
            "....kTUsTTk.....",
            "....kUUUUUk.....",
        ],
        'espalda': [
            "...kTTTTTTTTk...",
            "..kTUTTTTTTUTk..",
            "..ksUTTTTTTUsk..",
            "...kUUUUUUUUk...",
        ],
    },
    'traje': {
        'frente': [
            "...kTTCXXCTTk...",
            "..kTUTCXXCTUTk..",
            "..ksUTTXXTTUsk..",
            "...kUUUUUUUUk...",
        ],
    },
    'uniforme': {
        'frente': [
            "...kTTTTTTTTk...",
            "..kTUXTTTTTUTk..",
            "..ksUTTTTTTUsk..",
            "...kBBBXXBBBk...",
        ],
        'lado': [
            "....kTTTTTk.....",
            "....kTUTTTk.....",
            "....kTUsTTk.....",
            "....kBBBBBk.....",
        ],
        'espalda': [
            "...kTTTTTTTTk...",
            "..kTUTTTTTTUTk..",
            "..ksUTTTTTTUsk..",
            "...kBBBBBBBBk...",
        ],
    },
}
TORSOS['traje']['lado'] = [
    "....kTTTCXk.....",
    "....kTUTTXk.....",
    "....kTUsTTk.....",
    "....kUUUUUk.....",
]
TORSOS['traje']['espalda'] = TORSOS['abierta']['espalda']

# ---------------------------------------------------------------- piernas
PIERNAS = {
    'frente_parado': ["....kLLkkLLk....", "....kLLkkLLk....", "...kFFk..kFFk..."],
    'frente_paso': ["....kLLkkLLk....", "....kLLkkFFk....", "...kFFk........."],
    # De costado las piernas no pasan del ancho del torso (columnas 4 a 10) más un píxel.
    'lado_parado': [".....kLLLk......", ".....kLLLk......", ".....kFFFFk....."],
    'lado_paso_a': [".....kLLLk......", "....kLLkLLk.....", "...kFFk.kFFk...."],
    'lado_paso_b': [".....kLLLk......", "......kLLk......", "......kFFFk....."],
}

# ---------------------------------------------------------------- colores
CONTORNO = (42, 31, 46)
PIELES = {
    'clara': ((242, 201, 160), (217, 160, 122)),
    'media': ((217, 160, 110), (176, 122, 76)),
    'oscura': ((141, 90, 59), (107, 64, 41)),
}

PERSONAJES = {
    'jugador': dict(piel='clara', H=(90, 58, 34), T=(59, 111, 214), U=(36, 71, 154), C=(244, 240, 255),
                    L=(47, 59, 92), F=(238, 238, 238)),
    'empleada': dict(piel='media', H=(43, 29, 22), T=(31, 138, 122), U=(18, 89, 79), C=(244, 240, 255),
                     L=(91, 96, 112), F=(34, 34, 42)),
    'guardia': dict(piel='oscura', H=(34, 30, 34), G=(31, 42, 74), X=(232, 184, 48), T=(143, 179, 224),
                    U=(95, 132, 184), B=(29, 29, 36), L=(31, 42, 74), F=(29, 29, 36)),
    'ejecutivo': dict(piel='clara', H=(154, 154, 166), T=(58, 61, 70), U=(36, 38, 44), C=(244, 240, 255),
                      X=(192, 57, 43), L=(58, 61, 70), F=(29, 29, 36)),
    'clienta': dict(piel='clara', H=(224, 176, 74), T=(63, 154, 82), U=(42, 107, 56), C=(243, 230, 196),
                    L=(122, 46, 74), F=(90, 58, 34)),
    'senor': dict(piel='media', H=(184, 184, 192), T=(138, 90, 58), U=(94, 59, 36), C=(232, 222, 196),
                  L=(184, 162, 122), F=(90, 58, 34)),
}


def pintar(filas, colores):
    assert len(filas) == 16, len(filas)
    piel, sombra = PIELES[colores['piel']]
    paleta = {'.': (0, 0, 0, 0), 'k': CONTORNO + (255,), 's': piel + (255,), 'S': sombra + (255,)}
    for letra, color in colores.items():
        if letra != 'piel':
            paleta[letra] = color + (255,)
    im = Image.new('RGBA', (16, 16))
    for y, fila in enumerate(filas):
        assert len(fila) == 16, (y, fila)
        for x, letra in enumerate(fila):
            im.putpixel((x, y), paleta[letra])
    return im


def ojos_al_medio(fila):
    # Los ojos van en las columnas 6 y 9 (un píxel más adentro que el borde de la cara).
    letras = list(fila)
    letras[5], letras[10] = 's', 's'
    letras[6], letras[9] = 'k', 'k'
    return ''.join(letras)


def cuadro(nombre, cabeza, torso, vista, piernas):
    cara = list(CABEZAS[cabeza][vista])
    if vista == 'frente':
        cara[6] = ojos_al_medio(cara[6])
    filas = cara + TORSOS[torso][vista] + PIERNAS[piernas]
    return pintar(filas, PERSONAJES[nombre])


def espejo(im):
    return im.transpose(Image.FLIP_LEFT_RIGHT)


def hoja(cuadros, columnas):
    filas = (len(cuadros) + columnas - 1) // columnas
    salida = Image.new('RGBA', (columnas * 16, filas * 16))
    for i, c in enumerate(cuadros):
        salida.paste(c, ((i % columnas) * 16, (i // columnas) * 16))
    return salida


def main(destino):
    j = 'jugador'
    abajo = [cuadro(j, 'corto', 'abierta', 'frente', 'frente_parado'),
             cuadro(j, 'corto', 'abierta', 'frente', 'frente_paso')]
    abajo.append(espejo(abajo[1]))
    lado = [cuadro(j, 'corto', 'abierta', 'lado', p) for p in ('lado_parado', 'lado_paso_a', 'lado_paso_b')]
    arriba = [cuadro(j, 'corto', 'abierta', 'espalda', 'frente_parado'),
              cuadro(j, 'corto', 'abierta', 'espalda', 'frente_paso')]
    arriba.append(espejo(arriba[1]))
    hoja(abajo + lado + arriba, 3).save(f'{destino}/personaje.png')

    # Cada personaje del banco: de frente, de costado (mira a la derecha) y de espaldas.
    piezas = [('empleada', 'rodete', 'abierta'), ('guardia', 'gorra', 'uniforme'),
              ('ejecutivo', 'corto', 'traje'), ('clienta', 'largo', 'abierta'), ('senor', 'calvo', 'abierta')]
    npcs = []
    for nombre, cabeza, torso in piezas:
        npcs += [cuadro(nombre, cabeza, torso, 'frente', 'frente_parado'),
                 cuadro(nombre, cabeza, torso, 'lado', 'lado_parado'),
                 cuadro(nombre, cabeza, torso, 'espalda', 'frente_parado')]
    hoja(npcs, 3).save(f'{destino}/npcs.png')


if __name__ == '__main__':
    main(sys.argv[1])
