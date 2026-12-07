/**
 * El salón del banco como datos. Las unidades son tiles (1 tile = 16 px del atlas):
 * (0,0) es la esquina de arriba a la izquierda y las posiciones pueden tener decimales.
 */

import { TILE } from './atlas'
import type { Direccion } from './movimiento'

export { TILE, TILES_POR_FILA_ATLAS } from './atlas'

// Personaje: 3 cuadros por dirección (parado, paso, paso). El de costado mira a la derecha;
// para la izquierda se espeja.
export const CUADROS_JUGADOR = {
  abajo: [TILE.jugadorAbajo0, TILE.jugadorAbajo1, TILE.jugadorAbajo2],
  lado: [TILE.jugadorLado0, TILE.jugadorLado1, TILE.jugadorLado2],
  arriba: [TILE.jugadorArriba0, TILE.jugadorArriba1, TILE.jugadorArriba2],
} as const

export const TAMANO_TILE = 16

// Base del salón: paredes y piso. "p" es la puerta: se dibuja como piso pero no se puede salir.
const BASE = [
  'A----------------------B',
  '|FFFFFFFFFFFFFFFFFFFFFF|',
  '|ffffffffffffffffffffff|',
  '|......................|',
  '|......................|',
  '|......................|',
  '|......................|',
  '|......................|',
  '|......................|',
  '|......................|',
  '|......................|',
  '|......................|',
  '|......................|',
  '|......................|',
  'a----------pp----------b',
]

const LEYENDA: Record<string, number> = {
  A: TILE.paredEsqAI,
  B: TILE.paredEsqAD,
  a: TILE.paredEsqBI,
  b: TILE.paredEsqBD,
  '-': TILE.paredBorde,
  '|': TILE.paredLado,
  F: TILE.paredFrenteA,
  f: TILE.paredFrenteB,
  '.': TILE.piso,
  p: TILE.piso,
}

export interface Objeto {
  tile: number
  x: number
  y: number
  solido?: boolean // ocupa su tile (x e y enteros) y no se puede atravesar
  enElPiso?: boolean // alfombras: se dibujan siempre debajo del personaje
  orden?: number // para dibujar de atrás hacia adelante; por defecto, y + 1 (el borde de abajo)
}

export interface Rect {
  x: number
  y: number
  ancho: number
  alto: number
}

export type IdPersona = 'empleada' | 'guardia' | 'ejecutivo' | 'clienta' | 'senor'

// Las tres vistas de cada personaje. La de costado mira a la derecha; para la izquierda se espeja.
export interface Vistas {
  frente: number
  lado: number
  espalda: number
}

export interface Persona {
  id: IdPersona
  nombre: string // cómo aparece en el diálogo
  conQuien: string // para el aviso: "E: hablar con …"
  frase: string
  x: number // tile que ocupa
  y: number
  mira: Direccion // hacia dónde mira cuando nadie le habla
  vistas: Vistas
  zona: Rect // desde dónde se le puede hablar (la empleada, del otro lado del mostrador)
}

export interface Mapa {
  ancho: number
  alto: number
  base: number[][] // tile del atlas en cada celda
  solidos: boolean[][]
  objetos: Objeto[]
  inicio: { x: number; y: number }
  mesa: Rect // donde está el formulario
  personas: Persona[]
}

const MOSTRADOR: Rect = { x: 7, y: 4, ancho: 10, alto: 1 }

function vistas(frente: number): Vistas {
  return { frente, lado: frente + 1, espalda: frente + 2 }
}

function persona(datos: Omit<Persona, 'zona'> & { zona?: Rect }): Persona {
  return { zona: { x: datos.x, y: datos.y, ancho: 1, alto: 1 }, ...datos }
}

// Cada personaje ocupa su tile, que es sólido (salvo la empleada, que ya está encerrada detrás del mostrador).
const PERSONAS: Persona[] = [
  persona({
    id: 'empleada',
    nombre: 'Empleada',
    conQuien: 'la empleada',
    frase: '¡Hola! Las solicitudes de crédito se completan en la mesa de formularios, a la izquierda. Acercate y apretá E.',
    x: 11,
    y: 3,
    mira: 'abajo',
    vistas: vistas(TILE.empleadaFrente),
    zona: MOSTRADOR,
  }),
  persona({
    id: 'guardia',
    nombre: 'Guardia',
    conQuien: 'el guardia',
    frase: 'Bienvenido al banco. Si venís por un crédito, la mesa de formularios está a la izquierda.',
    x: 9,
    y: 12,
    mira: 'abajo',
    vistas: vistas(TILE.guardiaFrente),
  }),
  persona({
    id: 'ejecutivo',
    nombre: 'Ejecutivo',
    conQuien: 'el ejecutivo',
    frase: 'La cuota sale por sistema francés: es la misma todos los meses. Yo ya firmé la mía.',
    x: 20,
    y: 5,
    mira: 'izquierda',
    vistas: vistas(TILE.ejecutivoFrente),
  }),
  persona({
    id: 'clienta',
    nombre: 'Clienta',
    conQuien: 'la clienta',
    frase: 'Estoy esperando que me llamen. Vos completá la solicitud en la mesa, es rapidísimo.',
    x: 19,
    y: 9,
    mira: 'abajo',
    vistas: vistas(TILE.clientaFrente),
  }),
  persona({
    id: 'senor',
    nombre: 'Señor',
    conQuien: 'el señor de la cola',
    frase: 'Vengo a cobrar la jubilación. ¡Qué cola, che!',
    x: 13,
    y: 5,
    mira: 'arriba', // haciendo la cola en el mostrador
    vistas: vistas(TILE.senorFrente),
  }),
]

function fila(tiles: number[], x: number, y: number, extra: Partial<Objeto> = {}): Objeto[] {
  return tiles.map((tile, i) => ({ tile, x: x + i, y, ...extra }))
}

// Mueble de dos tiles de alto: la parte de abajo es sólida y la de arriba se dibuja con su mismo orden,
// así el personaje queda detrás de toda la pieza cuando pasa por arriba.
function alto(arriba: number, abajo: number, x: number, y: number): Objeto[] {
  return [
    { tile: arriba, x, y: y - 1, orden: y + 1 },
    { tile: abajo, x, y, solido: true },
  ]
}

const OBJETOS: Objeto[] = [
  // Pared del fondo: cuadros, reloj y cartel.
  { tile: TILE.cuadroPaisaje, x: 4, y: 1 },
  { tile: TILE.reloj, x: 8, y: 1 },
  { tile: TILE.cartelI, x: 11, y: 1 },
  { tile: TILE.cartelD, x: 12, y: 1 },
  { tile: TILE.cuadroEdificio, x: 15, y: 1 },
  // Mostrador con vidrio y una ventanilla frente a la empleada.
  { tile: TILE.mostradorLado, x: 7, y: 3, solido: true },
  { tile: TILE.mostradorLado, x: 16, y: 3, solido: true },
  ...fila(
    [TILE.vidrioI, TILE.vidrioC, TILE.vidrioC, TILE.ventanilla, TILE.vidrioC, TILE.vidrioC, TILE.vidrioC, TILE.vidrioD],
    8,
    3,
    { orden: 4.5 }, // delante de la empleada
  ),
  ...fila(
    [TILE.mostradorI, ...Array<number>(8).fill(TILE.mostradorC), TILE.mostradorD],
    7,
    4,
    { solido: true },
  ),
  // Alfombra roja desde la puerta hasta el mostrador.
  { tile: TILE.alfombraArribaI, x: 11, y: 6, enElPiso: true },
  { tile: TILE.alfombraArribaD, x: 12, y: 6, enElPiso: true },
  ...[7, 8, 9, 10, 11, 12].flatMap((y) => fila([TILE.alfombraI, TILE.alfombraD], 11, y, { enElPiso: true })),
  { tile: TILE.alfombraAbajoI, x: 11, y: 13, enElPiso: true },
  { tile: TILE.alfombraAbajoD, x: 12, y: 13, enElPiso: true },
  // Dispenser de agua, cajeros automáticos y plantas.
  ...alto(TILE.aguaArriba, TILE.aguaAbajo, 2, 3),
  ...alto(TILE.cajeroArriba, TILE.cajeroAbajo, 19, 3),
  ...alto(TILE.cajeroArriba, TILE.cajeroAbajo, 20, 3),
  ...alto(TILE.plantaArriba, TILE.plantaAbajo, 1, 3),
  ...alto(TILE.plantaArriba, TILE.plantaAbajo, 22, 3),
  ...alto(TILE.plantaArriba, TILE.plantaAbajo, 1, 13),
  ...alto(TILE.plantaArriba, TILE.plantaAbajo, 22, 13),
  // Mesa de formularios (los papeles ya vienen dibujados) y su silla.
  { tile: TILE.mesaI, x: 3, y: 8, solido: true },
  { tile: TILE.mesaD, x: 4, y: 8, solido: true },
  { tile: TILE.silla, x: 3, y: 9, solido: true },
  // Bancos de espera.
  ...fila([TILE.bancoI, TILE.bancoC, TILE.bancoD], 18, 8, { solido: true }),
  ...fila([TILE.bancoI, TILE.bancoC, TILE.bancoD], 18, 10, { solido: true }),
]

export function crearMapa(): Mapa {
  const alto = BASE.length
  const ancho = BASE[0].length
  const base = BASE.map((texto) => [...texto].map((c) => LEYENDA[c]))
  const solidos = BASE.map((texto) => [...texto].map((c) => c !== '.'))
  for (const objeto of OBJETOS) {
    if (objeto.solido) solidos[objeto.y][objeto.x] = true
  }
  for (const persona of PERSONAS) {
    if (persona.id !== 'empleada') solidos[persona.y][persona.x] = true
  }
  return {
    ancho,
    alto,
    base,
    solidos,
    objetos: OBJETOS,
    inicio: { x: 12, y: 12.5 }, // sobre la alfombra de la entrada
    mesa: { x: 3, y: 8, ancho: 2, alto: 1 },
    personas: PERSONAS,
  }
}

// Fuera del mapa cuenta como sólido: nunca se puede salir.
export function esSolido(mapa: Mapa, tx: number, ty: number): boolean {
  if (tx < 0 || ty < 0 || tx >= mapa.ancho || ty >= mapa.alto) return true
  return mapa.solidos[ty][tx]
}
