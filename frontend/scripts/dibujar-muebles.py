"""
Dibuja los muebles del banco (diseño propio) en tiles de 16 x 16 px.

Los muebles de más de un tile se dibujan enteros y después se cortan en tiles, así el
dibujo queda continuo. Todo se pinta con rectángulos y píxeles sueltos sobre una paleta chica.

Uso:  python dibujar-muebles.py ../src/sala/graficos
Genera muebles.png (8 tiles por fila) y muebles.txt con el nombre de cada tile en orden.
Después hay que correr armar-atlas.py. Necesita Pillow.
"""
import sys
from PIL import Image, ImageDraw

T = 16

# ---------------------------------------------------------------- paleta
CONTORNO = (59, 42, 30)
MADERA = (200, 149, 92)
MADERA_MEDIA = (168, 116, 63)
MADERA_OSCURA = (122, 79, 42)
MARMOL = (236, 233, 226)
MARMOL_SOMBRA = (201, 196, 184)
METAL = (138, 147, 163)
METAL_OSCURO = (91, 99, 114)
VIDRIO = (170, 215, 235, 95)
BRILLO = (255, 255, 255, 150)
TAPIZ = (47, 74, 122)
TAPIZ_CLARO = (69, 102, 160)
TAPIZ_OSCURO = (34, 53, 90)
TAPIZ_BRILLO = (110, 140, 196)
MADERA_CLARA = (226, 182, 126)
CUERO_BOTON = (80, 16, 26)
CUERO_BRILLO = (186, 64, 76)
HOJA = (63, 154, 82)
HOJA_OSCURA = (42, 112, 58)
HOJA_CLARA = (108, 192, 112)
MACETA = (192, 100, 58)
MACETA_OSCURA = (143, 69, 38)
PAPEL = (247, 245, 238)
RENGLON = (201, 196, 184)
DORADO = (232, 184, 48)
DORADO_OSCURO = (170, 125, 25)
ROJO = (150, 36, 48)
ROJO_OSCURO = (110, 24, 36)
VERDE_BANCO = (24, 74, 64)
AZUL = (59, 111, 214)
PANTALLA = (24, 40, 70)
PANTALLA_LUZ = (110, 200, 255)


def lienzo(ancho_tiles, alto_tiles):
    im = Image.new('RGBA', (ancho_tiles * T, alto_tiles * T))
    return im, ImageDraw.Draw(im)


def caja(d, x0, y0, x1, y1, relleno, borde=CONTORNO):
    """Rectángulo con contorno; las coordenadas incluyen ambos extremos."""
    d.rectangle([x0, y0, x1, y1], fill=borde)
    if x1 - x0 >= 2 and y1 - y0 >= 2:
        d.rectangle([x0 + 1, y0 + 1, x1 - 1, y1 - 1], fill=relleno)


def cortar(im):
    """Corta una imagen en tiles: de izquierda a derecha y de arriba abajo."""
    return [im.crop((x, y, x + T, y + T)) for y in range(0, im.height, T) for x in range(0, im.width, T)]


# ---------------------------------------------------------------- muebles
def mostrador():
    """Frente del mostrador: tapa de mármol y paneles de madera. 3 tiles: izquierda, centro, derecha."""
    im, d = lienzo(3, 1)
    caja(d, 0, 0, 3 * T - 1, T - 1, MADERA)
    d.rectangle([1, 1, 3 * T - 2, 4], fill=MARMOL)
    d.line([1, 5, 3 * T - 2, 5], fill=MARMOL_SOMBRA)
    d.line([1, 6, 3 * T - 2, 6], fill=MADERA_OSCURA)
    for i in range(3):
        caja(d, i * T + 3, 8, i * T + 12, 13, MADERA_MEDIA, MADERA_OSCURA)
    return cortar(im)


def mostrador_lado():
    """Retorno del mostrador visto desde arriba: tapa de mármol larga y un poco de frente."""
    im, d = lienzo(1, 1)
    caja(d, 0, 0, T - 1, T - 1, MADERA)
    d.rectangle([1, 1, T - 2, 10], fill=MARMOL)
    d.line([1, 11, T - 2, 11], fill=MARMOL_SOMBRA)
    d.line([1, 12, T - 2, 12], fill=MADERA_OSCURA)
    return cortar(im)


def vidrio():
    """Mampara de vidrio sobre el mostrador: izquierda, centro, derecha y ventanilla (con abertura)."""
    tiles = []
    for tipo in ('izquierda', 'centro', 'derecha', 'ventanilla'):
        im, d = lienzo(1, 1)
        d.rectangle([0, 4, T - 1, T - 1], fill=VIDRIO)
        d.line([0, 3, T - 1, 3], fill=METAL_OSCURO)
        d.line([0, 4, T - 1, 4], fill=METAL)
        if tipo == 'izquierda':
            d.rectangle([0, 3, 1, T - 1], fill=METAL_OSCURO)
        if tipo == 'derecha':
            d.rectangle([T - 2, 3, T - 1, T - 1], fill=METAL_OSCURO)
        if tipo == 'ventanilla':
            d.rectangle([4, 11, 11, T - 1], fill=(0, 0, 0, 0))  # el hueco para pasar papeles
            d.rectangle([3, 10, 12, 10], fill=METAL)
        # reflejos en diagonal
        for k in range(2):
            x = 4 + k * 6
            d.line([x, 13, x + 4, 6], fill=BRILLO)
        tiles += cortar(im)
    return tiles


def mesa_formularios():
    """Mesa de dos tiles con una pila de formularios y un vaso con lapiceras."""
    im, d = lienzo(2, 1)
    caja(d, 0, 1, 2 * T - 1, 11, MADERA)
    d.line([1, 2, 2 * T - 2, 2], fill=(222, 178, 120))
    d.rectangle([1, 10, 2 * T - 2, 11], fill=MADERA_MEDIA)
    d.rectangle([0, 12, 2 * T - 1, 12], fill=CONTORNO)
    for x in (2, 2 * T - 4):  # patas
        d.rectangle([x, 12, x + 1, 15], fill=CONTORNO)
        d.point((x, 12), fill=MADERA_OSCURA)
    # pila de formularios
    for i, y in enumerate((3, 4, 5)):
        caja(d, 5 - i, y, 15 - i, y + 4, PAPEL, RENGLON)
    for y in (5, 7):
        d.line([5, y, 11, y], fill=RENGLON)
    d.rectangle([5, 4, 7, 4], fill=AZUL)  # membrete
    # vaso con lapiceras
    caja(d, 22, 4, 26, 9, AZUL, CONTORNO)
    for x, color in ((23, ROJO), (24, (30, 30, 30)), (25, AZUL)):
        d.line([x, 1, x, 4], fill=color)
    # sello
    caja(d, 18, 6, 20, 9, MADERA_OSCURA)
    return cortar(im)


def silla():
    """Silla vista de atrás (mirando a la mesa): asiento arriba y respaldo abajo."""
    im, d = lienzo(1, 1)
    # Asiento tapizado (se ve por encima del respaldo).
    caja(d, 3, 1, 12, 7, TAPIZ_CLARO)
    d.line([4, 2, 11, 2], fill=TAPIZ_BRILLO)
    d.line([4, 6, 11, 6], fill=TAPIZ)
    # Respaldo: travesaño curvo arriba, dos listones y las patas traseras que siguen a los parantes.
    caja(d, 2, 6, 13, 9, MADERA)
    d.line([3, 7, 12, 7], fill=MADERA_CLARA)
    d.point((2, 6), fill=(0, 0, 0, 0))
    d.point((13, 6), fill=(0, 0, 0, 0))
    for x0 in (2, 11):                                # parantes que bajan como patas
        caja(d, x0, 9, x0 + 2, 14, MADERA_MEDIA)
        d.line([x0 + 1, 13, x0 + 1, 13], fill=MADERA_OSCURA)
    for x0 in (5, 8):                                 # listones del respaldo
        caja(d, x0, 9, x0 + 2, 12, MADERA_MEDIA)
    d.line([4, 12, 11, 12], fill=CONTORNO)            # travesaño de abajo
    return cortar(im)


def banco_espera():
    """Banco tapizado de tres tiles con apoyabrazos de madera y patas de metal."""
    im, d = lienzo(3, 1)
    ancho = 3 * T
    caja(d, 2, 1, ancho - 3, 6, TAPIZ_OSCURO)         # respaldo
    d.line([3, 2, ancho - 4, 2], fill=TAPIZ)
    caja(d, 2, 6, ancho - 3, 11, TAPIZ_CLARO)         # asiento
    d.line([3, 7, ancho - 4, 7], fill=(110, 140, 196))
    for x in (T, 2 * T):                              # costuras entre almohadones
        d.line([x, 2, x, 10], fill=TAPIZ_OSCURO)
    for x0 in (0, ancho - 3):                         # apoyabrazos
        caja(d, x0, 3, x0 + 2, 12, MADERA)
    for x in (4, T + 6, 2 * T + 9, ancho - 6):        # patas
        d.rectangle([x, 12, x + 1, 15], fill=METAL_OSCURO)
    return cortar(im)


def planta():
    """Planta grande en maceta: dos tiles de alto (hojas arriba, maceta abajo)."""
    im, d = lienzo(1, 2)
    # maceta
    d.polygon([(3, 22), (12, 22), (11, 30), (4, 30)], fill=CONTORNO)
    d.polygon([(4, 23), (11, 23), (10, 29), (5, 29)], fill=MACETA)
    d.line([4, 23, 11, 23], fill=(222, 130, 86))
    d.line([5, 27, 10, 27], fill=MACETA_OSCURA)
    d.rectangle([2, 21, 13, 22], fill=CONTORNO)
    d.rectangle([3, 21, 12, 21], fill=MACETA_OSCURA)
    # hojas: elipses superpuestas de oscuro a claro
    for (x0, y0, x1, y1), color in [
        ((1, 9, 9, 20), HOJA_OSCURA), ((6, 7, 14, 19), HOJA_OSCURA), ((3, 3, 12, 14), HOJA_OSCURA),
        ((2, 10, 8, 18), HOJA), ((7, 8, 13, 17), HOJA), ((4, 4, 11, 12), HOJA),
        ((5, 5, 8, 8), HOJA_CLARA), ((9, 10, 11, 12), HOJA_CLARA), ((3, 12, 5, 14), HOJA_CLARA),
    ]:
        d.ellipse([x0, y0, x1, y1], fill=color)
    d.line([7, 14, 7, 21], fill=HOJA_OSCURA)
    return cortar(im)


def cajero():
    """Cajero automático apoyado en la pared: dos tiles de alto."""
    im, d = lienzo(1, 2)
    caja(d, 1, 2, 14, 31, (186, 196, 210))
    caja(d, 1, 2, 14, 7, VERDE_BANCO)                 # cartel con el color del banco
    d.rectangle([5, 4, 10, 5], fill=DORADO)
    caja(d, 3, 9, 12, 15, PANTALLA)                   # pantalla
    d.rectangle([5, 11, 10, 11], fill=PANTALLA_LUZ)
    d.rectangle([5, 13, 8, 13], fill=PANTALLA_LUZ)
    for fila in range(3):                             # teclado
        for col in range(3):
            d.point((5 + col * 2, 18 + fila * 2), fill=METAL_OSCURO)
    d.rectangle([11, 18, 12, 19], fill=(60, 180, 90))
    d.rectangle([11, 21, 12, 22], fill=(210, 60, 60))
    d.rectangle([4, 25, 11, 25], fill=CONTORNO)       # ranura de billetes
    d.rectangle([2, 28, 13, 30], fill=METAL)
    return cortar(im)


def dispenser():
    """Dispenser de agua: bidón azul arriba y cuerpo blanco; dos tiles de alto."""
    im, d = lienzo(1, 2)
    d.ellipse([3, 2, 12, 13], fill=CONTORNO)
    d.ellipse([4, 3, 11, 12], fill=(120, 190, 240))
    d.line([6, 5, 6, 9], fill=(200, 235, 255))
    caja(d, 2, 13, 13, 31, (232, 236, 240))
    d.rectangle([4, 17, 5, 18], fill=(70, 130, 220))
    d.rectangle([10, 17, 11, 18], fill=(220, 70, 70))
    caja(d, 4, 21, 11, 24, (160, 168, 180))
    d.rectangle([3, 29, 12, 30], fill=METAL)
    return cortar(im)


def reloj():
    im, d = lienzo(1, 1)
    d.ellipse([2, 2, 13, 13], fill=CONTORNO)
    d.ellipse([3, 3, 12, 12], fill=PAPEL)
    d.line([7, 4, 7, 8], fill=CONTORNO)
    d.line([7, 8, 10, 8], fill=CONTORNO)
    d.point((7, 8), fill=ROJO)
    return cortar(im)


# Letras de 3 x 5 para el cartel.
LETRAS = {
    'B': ["##.", "#.#", "##.", "#.#", "##."],
    'A': [".#.", "#.#", "###", "#.#", "#.#"],
    'N': ["##.", "#.#", "#.#", "#.#", "#.#"],
    'C': [".##", "#..", "#..", "#..", ".##"],
    'O': [".#.", "#.#", "#.#", "#.#", ".#."],
    'G': [".##", "#..", "#.#", "#.#", ".##"],
    'E': ["###", "#..", "##.", "#..", "###"],
    'R': ["##.", "#.#", "##.", "#.#", "#.#"],
    'I': ["#", "#", "#", "#", "#"],
}


def escribir(d, texto, x, y, color):
    """Escribe con LETRAS desde (x, y), con un píxel entre letras. Devuelve dónde terminó."""
    for letra in texto:
        patron = LETRAS[letra]
        for fila, linea in enumerate(patron):
            for col, c in enumerate(linea):
                if c == '#':
                    d.point((x + col, y + fila), fill=color)
        x += len(patron[0]) + 1
    return x


def cartel():
    """Cartel "BANCO" de dos tiles, verde con borde dorado."""
    im, d = lienzo(2, 1)
    caja(d, 0, 3, 2 * T - 1, 12, VERDE_BANCO, DORADO_OSCURO)
    d.rectangle([1, 4, 2 * T - 2, 4], fill=DORADO)
    x = 7
    for letra in 'BANCO':
        for fila, patron in enumerate(LETRAS[letra]):
            for col, c in enumerate(patron):
                if c == '#':
                    d.point((x + col, 6 + fila), fill=DORADO)
        x += 4
    return cortar(im)


def cuadros():
    """Dos cuadros con marco dorado: un paisaje y un edificio (la casa central)."""
    tiles = []
    im, d = lienzo(1, 1)
    caja(d, 1, 3, 14, 13, (120, 180, 230), DORADO_OSCURO)
    d.polygon([(2, 12), (6, 6), (9, 10), (11, 7), (13, 12)], fill=(70, 120, 90))
    d.ellipse([10, 4, 12, 6], fill=(255, 230, 120))
    tiles += cortar(im)
    im, d = lienzo(1, 1)
    caja(d, 1, 3, 14, 13, (238, 226, 200), DORADO_OSCURO)
    d.polygon([(4, 7), (8, 4), (12, 7)], fill=MARMOL_SOMBRA)
    for x in (5, 7, 9, 11):
        d.line([x, 8, x, 11], fill=MARMOL_SOMBRA)
    d.line([4, 12, 12, 12], fill=MARMOL_SOMBRA)
    tiles += cortar(im)
    return tiles


def alfombra():
    """Alfombra roja de dos tiles de ancho, de la puerta al mostrador: arriba, medio y abajo."""
    tiles = []
    for tipo in ('arriba', 'medio', 'abajo'):
        im, d = lienzo(2, 1)
        d.rectangle([0, 0, 2 * T - 1, T - 1], fill=ROJO)
        d.rectangle([0, 0, 0, T - 1], fill=ROJO_OSCURO)
        d.rectangle([2 * T - 1, 0, 2 * T - 1, T - 1], fill=ROJO_OSCURO)
        d.rectangle([2, 0, 2, T - 1], fill=DORADO)
        d.rectangle([2 * T - 3, 0, 2 * T - 3, T - 1], fill=DORADO)
        if tipo == 'arriba':
            d.rectangle([0, 0, 2 * T - 1, 0], fill=ROJO_OSCURO)
            d.rectangle([2, 2, 2 * T - 3, 2], fill=DORADO)
            d.rectangle([0, 1, 1, 2], fill=(0, 0, 0, 0))
            d.rectangle([2 * T - 2, 1, 2 * T - 1, 2], fill=(0, 0, 0, 0))
        if tipo == 'abajo':
            d.rectangle([0, T - 1, 2 * T - 1, T - 1], fill=ROJO_OSCURO)
            d.rectangle([2, T - 3, 2 * T - 3, T - 3], fill=DORADO)
        # rombo central
        if tipo == 'medio':
            d.polygon([(T - 1, 5), (T + 2, 8), (T - 1, 11), (T - 4, 8)], fill=ROJO_OSCURO)
            d.point((T - 1, 8), fill=DORADO)
        tiles += cortar(im)
    return tiles


def puerta_gerencia():
    """Puerta abierta en la pared del fondo, 2 x 2 tiles, con el cartel "GERENCIA" en el dintel.
    Se pinta sobre la pared (lo de afuera del marco queda transparente) y por el hueco se ve la oficina."""
    im, d = lienzo(2, 2)
    ancho = 2 * T
    caja(d, 0, 0, ancho - 1, 2 * T - 1, MADERA_MEDIA)            # marco
    d.rectangle([3, 9, ancho - 4, 2 * T - 1], fill=CONTORNO)     # hueco
    d.rectangle([4, 10, ancho - 5, 2 * T - 1], fill=(92, 70, 52))
    d.rectangle([4, 10, ancho - 5, 13], fill=(64, 48, 36))       # sombra del dintel adentro
    for y in range(17, 2 * T, 4):                                # piso de madera de la oficina
        d.line([4, y, ancho - 5, y], fill=(120, 90, 62))
    # la hoja de la puerta, abierta hacia adentro sobre la izquierda
    d.polygon([(4, 10), (8, 12), (8, 2 * T - 1), (4, 2 * T - 1)], fill=MADERA_OSCURA)
    d.line([7, 20, 7, 21], fill=DORADO)                          # picaporte
    # cartel
    caja(d, 0, 0, ancho - 1, 8, VERDE_BANCO, DORADO_OSCURO)
    escribir(d, 'GERENCIA', 2, 2, DORADO)
    return cortar(im)


def escritorio():
    """Escritorio de gerencia de 3 tiles: papeles, cuadernos de colores, sello y lámpara."""
    im, d = lienzo(3, 1)
    ancho = 3 * T
    caja(d, 0, 0, ancho - 1, 12, MADERA_MEDIA)
    d.rectangle([1, 1, ancho - 2, 8], fill=MADERA)
    d.line([1, 1, ancho - 2, 1], fill=(222, 178, 120))
    d.line([1, 9, ancho - 2, 9], fill=MADERA_OSCURA)
    for x0 in (3, ancho - 13):                                   # cajones
        caja(d, x0, 10, x0 + 9, 12, MADERA_MEDIA, MADERA_OSCURA)
        d.point((x0 + 4, 11), fill=DORADO)
    d.rectangle([0, 13, ancho - 1, 13], fill=CONTORNO)
    for x in (1, ancho - 3):                                     # patas
        d.rectangle([x, 13, x + 1, 15], fill=CONTORNO)
    # lámpara verde de banco, a la izquierda
    d.rectangle([4, 7, 8, 7], fill=DORADO_OSCURO)
    d.line([6, 3, 6, 6], fill=DORADO_OSCURO)
    d.polygon([(2, 3), (10, 3), (9, 1), (3, 1)], fill=VERDE_BANCO)
    d.line([3, 3, 9, 3], fill=(250, 230, 150))
    # pila de cuadernos de colores
    for i, color in enumerate((ROJO, AZUL, (220, 180, 40))):
        caja(d, 12 + i, 6 - i * 2, 19 + i, 8 - i * 2, color)
    # papeles sueltos en el centro
    caja(d, 21, 2, 29, 8, PAPEL, RENGLON)
    caja(d, 24, 3, 32, 9, PAPEL, RENGLON)
    for y in (5, 7):
        d.line([26, y, 30, y], fill=RENGLON)
    d.rectangle([26, 4, 28, 4], fill=AZUL)
    # sello y almohadilla, a la derecha
    caja(d, 36, 6, 41, 8, (40, 40, 60))
    d.rectangle([37, 7, 40, 7], fill=ROJO)
    caja(d, 43, 3, 45, 7, MADERA_OSCURA)
    d.rectangle([42, 7, 46, 8], fill=CONTORNO)
    return cortar(im)


def sillon():
    """Sillón de cuero detrás del escritorio, visto de frente: respaldo alto arriba."""
    im, d = lienzo(1, 1)
    vacio = (0, 0, 0, 0)
    # Respaldo alto con esquinas redondeadas, brillo del cuero y capitoné.
    caja(d, 3, 0, 12, 9, ROJO_OSCURO)
    for p in ((3, 0), (12, 0)):
        d.point(p, fill=vacio)
    d.point((4, 1), fill=CONTORNO)
    d.point((11, 1), fill=CONTORNO)
    d.line([5, 1, 10, 1], fill=ROJO)
    d.line([4, 2, 4, 7], fill=ROJO)
    for x, y in ((6, 3), (9, 3), (6, 6), (9, 6)):
        d.point((x, y), fill=CUERO_BOTON)
    # Apoyabrazos a los costados y almohadón del asiento.
    for x0 in (1, 12):
        caja(d, x0, 6, x0 + 2, 11, ROJO_OSCURO)
        d.point((x0 + 1, 7), fill=ROJO)
    caja(d, 3, 9, 12, 12, ROJO)
    d.line([4, 10, 11, 10], fill=CUERO_BRILLO)
    # Columna y base de cinco rayos con ruedas.
    d.rectangle([7, 13, 8, 13], fill=METAL_OSCURO)
    d.line([4, 14, 11, 14], fill=METAL)
    for x in (3, 7, 12):
        d.point((x, 15), fill=CONTORNO)
    return cortar(im)


def archivero():
    """Archivero de metal de tres cajones con una carpeta asomando: dos tiles de alto."""
    im, d = lienzo(1, 2)
    caja(d, 1, 4, 14, 31, METAL)
    d.rectangle([2, 5, 13, 6], fill=(170, 178, 192))
    for i in range(3):
        y = 8 + i * 7
        caja(d, 3, y, 12, y + 5, (160, 168, 182), METAL_OSCURO)
        d.rectangle([6, y + 2, 9, y + 2], fill=CONTORNO)
        d.rectangle([7, y + 1, 8, y + 1], fill=PAPEL)              # etiqueta
    d.polygon([(4, 4), (6, 0), (11, 0), (11, 4)], fill=(220, 180, 40))  # carpeta encima
    d.line([6, 0, 11, 0], fill=CONTORNO)
    d.rectangle([2, 30, 13, 31], fill=METAL_OSCURO)
    return cortar(im)


def biblioteca():
    """Biblioteca de madera con libros y biblioratos: dos tiles de alto."""
    im, d = lienzo(1, 2)
    caja(d, 0, 1, T - 1, 31, MADERA_OSCURA)
    colores = [ROJO, AZUL, VERDE_BANCO, (220, 180, 40), TAPIZ_CLARO, ROJO_OSCURO, PAPEL]
    for estante, y in enumerate((3, 12, 21)):
        d.rectangle([1, y, T - 2, y + 7], fill=(70, 46, 26))
        x = 2
        k = estante * 2
        while x < T - 3:
            ancho = 2 if k % 3 else 3
            alto = 7 - (k % 2)
            d.rectangle([x, y + 7 - alto, x + ancho - 1, y + 7], fill=colores[k % len(colores)])
            x += ancho + 0
            k += 1
        d.rectangle([1, y + 8, T - 2, y + 8], fill=MADERA)
    d.rectangle([1, 30, T - 2, 30], fill=MADERA)
    return cortar(im)


def ventana():
    """Ventana de dos tiles en la pared del fondo: cielo, edificios y cortinas."""
    im, d = lienzo(2, 1)
    ancho = 2 * T
    caja(d, 1, 1, ancho - 2, 14, (150, 200, 240), MADERA_OSCURA)
    for x0, alto in ((4, 7), (9, 10), (15, 6), (20, 9), (25, 5)):   # edificios a lo lejos
        d.rectangle([x0, 14 - alto, x0 + 4, 13], fill=(120, 140, 170))
    d.line([T - 1, 2, T - 1, 13], fill=MADERA_OSCURA)               # parante
    d.line([2, 7, ancho - 3, 7], fill=MADERA_OSCURA)
    for x0 in (1, ancho - 5):                                       # cortinas
        d.rectangle([x0, 0, x0 + 3, 15], fill=ROJO)
        d.line([x0 + 1, 1, x0 + 1, 14], fill=ROJO_OSCURO)
    d.rectangle([0, 0, ancho - 1, 0], fill=MADERA_OSCURA)
    return cortar(im)


MUEBLES = [
    (['mostradorI', 'mostradorC', 'mostradorD'], mostrador),
    (['mostradorLado'], mostrador_lado),
    (['vidrioI', 'vidrioC', 'vidrioD', 'ventanilla'], vidrio),
    (['mesaI', 'mesaD'], mesa_formularios),
    (['silla'], silla),
    (['bancoI', 'bancoC', 'bancoD'], banco_espera),
    (['plantaArriba', 'plantaAbajo'], planta),
    (['cajeroArriba', 'cajeroAbajo'], cajero),
    (['aguaArriba', 'aguaAbajo'], dispenser),
    (['reloj'], reloj),
    (['cartelI', 'cartelD'], cartel),
    (['cuadroPaisaje', 'cuadroEdificio'], cuadros),
    (['alfombraArribaI', 'alfombraArribaD', 'alfombraI', 'alfombraD', 'alfombraAbajoI', 'alfombraAbajoD'], alfombra),
    (['puertaArribaI', 'puertaArribaD', 'puertaAbajoI', 'puertaAbajoD'], puerta_gerencia),
    (['escritorioI', 'escritorioC', 'escritorioD'], escritorio),
    (['sillon'], sillon),
    (['archiveroArriba', 'archiveroAbajo'], archivero),
    (['bibliotecaArriba', 'bibliotecaAbajo'], biblioteca),
    (['ventanaI', 'ventanaD'], ventana),
]


def main(destino):
    nombres, tiles = [], []
    for lista, funcion in MUEBLES:
        hechos = funcion()
        assert len(hechos) == len(lista), (lista, len(hechos))
        nombres += lista
        tiles += hechos
    columnas = 8
    filas = (len(tiles) + columnas - 1) // columnas
    hoja = Image.new('RGBA', (columnas * T, filas * T))
    for i, t in enumerate(tiles):
        hoja.paste(t, ((i % columnas) * T, (i // columnas) * T))
    hoja.save(f'{destino}/muebles.png')
    with open(f'{destino}/muebles.txt', 'w', encoding='utf-8') as archivo:
        archivo.write('\n'.join(nombres) + '\n')


if __name__ == '__main__':
    main(sys.argv[1])
