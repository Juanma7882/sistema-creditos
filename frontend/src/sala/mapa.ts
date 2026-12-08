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

// Base del salón: paredes y piso. "p" es la puerta de la calle: se dibuja como piso pero no se puede
// salir. "D" y "d" son la puerta de la gerencia: pared que se puede pisar (el gráfico va encima).
const BASE_SALON = [
  'A----------------------B',
  '|FFFFDDFFFFFFFFFFFFFFFF|',
  '|ffffddffffffffffffffff|',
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

// Base de la oficina (casi del tamaño de la vista). "P" es su puerta al salón: piso que se puede pisar.
const BASE_OFICINA = [
  'A--------------------B',
  '|FFFFFFFFFFFFFFFFFFFF|',
  '|ffffffffffffffffffff|',
  '|....................|',
  '|....................|',
  '|....................|',
  '|....................|',
  '|....................|',
  '|....................|',
  '|....................|',
  '|....................|',
  '|....................|',
  'a---------PP---------b',
]

// Lo que se puede pisar en la base (todo lo demás es pared).
const PISABLE = new Set(['.', 'D', 'd', 'P'])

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
  P: TILE.piso,
  D: TILE.paredFrenteA,
  d: TILE.paredFrenteB,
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

export type IdHabitacion = 'salon' | 'oficina'
export type IdUsable = 'mesa' | 'escritorio'

// Un mueble que se usa con E: la mesa del formulario o el escritorio de gestión.
export interface Usable {
  id: IdUsable
  zona: Rect // el mueble; se usa desde cualquier lado que quede libre
}

// Al pisar la zona, el personaje pasa a otra habitación. El destino queda fuera de la zona de
// la puerta de llegada, así aparecer no lo devuelve.
export interface Puerta {
  zona: Rect
  destino: { habitacion: IdHabitacion; x: number; y: number; mira: Direccion }
}

export interface Mapa {
  id: IdHabitacion
  nombre: string // para el anuncio al entrar
  ancho: number
  alto: number
  base: number[][] // tile del atlas en cada celda
  solidos: boolean[][]
  objetos: Objeto[]
  inicio: { x: number; y: number }
  usables: Usable[]
  puertas: Puerta[]
  personas: Persona[]
}

export type Sala = Record<IdHabitacion, Mapa>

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

const OBJETOS_SALON: Objeto[] = [
  // Pared del fondo: puerta de la gerencia, cuadros, reloj y cartel.
  ...fila([TILE.puertaArribaI, TILE.puertaArribaD], 5, 1, { enElPiso: true }),
  ...fila([TILE.puertaAbajoI, TILE.puertaAbajoD], 5, 2, { enElPiso: true }),
  { tile: TILE.cuadroPaisaje, x: 3, y: 1 },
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

const OBJETOS_OFICINA: Objeto[] = [
  // Pared del fondo: ventana sobre el escritorio, cuadros y reloj.
  ...fila([TILE.ventanaI, TILE.ventanaD], 10, 1),
  { tile: TILE.cuadroPaisaje, x: 7, y: 1 },
  { tile: TILE.cuadroEdificio, x: 14, y: 1 },
  { tile: TILE.reloj, x: 5, y: 1 },
  // Escritorio con el sillón detrás y dos sillas para las visitas a los costados del frente.
  { tile: TILE.sillon, x: 10, y: 4, solido: true },
  ...fila([TILE.escritorioI, TILE.escritorioC, TILE.escritorioD], 9, 5, { solido: true }),
  { tile: TILE.silla, x: 8, y: 6, solido: true },
  { tile: TILE.silla, x: 12, y: 6, solido: true },
  // Alfombra desde la puerta hasta el escritorio.
  ...fila([TILE.alfombraArribaI, TILE.alfombraArribaD], 10, 7, { enElPiso: true }),
  ...[8, 9, 10].flatMap((y) => fila([TILE.alfombraI, TILE.alfombraD], 10, y, { enElPiso: true })),
  ...fila([TILE.alfombraAbajoI, TILE.alfombraAbajoD], 10, 11, { enElPiso: true }),
  // A la izquierda, archiveros y un banco de espera; a la derecha, bibliotecas y el dispenser.
  ...alto(TILE.archiveroArriba, TILE.archiveroAbajo, 1, 3),
  ...alto(TILE.archiveroArriba, TILE.archiveroAbajo, 2, 3),
  ...alto(TILE.archiveroArriba, TILE.archiveroAbajo, 3, 3),
  ...fila([TILE.bancoI, TILE.bancoC, TILE.bancoD], 2, 8, { solido: true }),
  ...alto(TILE.aguaArriba, TILE.aguaAbajo, 16, 3),
  ...alto(TILE.bibliotecaArriba, TILE.bibliotecaAbajo, 18, 3),
  ...alto(TILE.bibliotecaArriba, TILE.bibliotecaAbajo, 19, 3),
  ...alto(TILE.bibliotecaArriba, TILE.bibliotecaAbajo, 20, 3),
  // Plantas: junto a la ventana y en las esquinas de abajo.
  ...alto(TILE.plantaArriba, TILE.plantaAbajo, 7, 3),
  ...alto(TILE.plantaArriba, TILE.plantaAbajo, 14, 3),
  ...alto(TILE.plantaArriba, TILE.plantaAbajo, 1, 11),
  ...alto(TILE.plantaArriba, TILE.plantaAbajo, 20, 11),
]

interface Definicion {
  id: IdHabitacion
  nombre: string
  base: string[]
  objetos: Objeto[]
  personas: Persona[]
  inicio: { x: number; y: number }
  usables: Usable[]
  puertas: Puerta[]
}

function armar(def: Definicion): Mapa {
  const alto = def.base.length
  const ancho = def.base[0].length
  const base = def.base.map((texto) => [...texto].map((c) => LEYENDA[c]))
  const solidos = def.base.map((texto) => [...texto].map((c) => !PISABLE.has(c)))
  for (const objeto of def.objetos) {
    if (objeto.solido) solidos[objeto.y][objeto.x] = true
  }
  for (const persona of def.personas) {
    if (persona.id !== 'empleada') solidos[persona.y][persona.x] = true
  }
  const { base: _texto, ...resto } = def
  return { ...resto, ancho, alto, base, solidos }
}

export const NOMBRE_HABITACION: Record<IdHabitacion, string> = {
  salon: 'Salón del banco',
  oficina: 'Oficina de gerencia',
}

/** Las dos habitaciones: el salón y, atrás, la oficina, unidas por la puerta "Gerencia". */
export function crearSala(): Sala {
  const salon = armar({
    id: 'salon',
    nombre: NOMBRE_HABITACION.salon,
    base: BASE_SALON,
    objetos: OBJETOS_SALON,
    personas: PERSONAS,
    inicio: { x: 12, y: 12.5 }, // sobre la alfombra de la entrada
    usables: [{ id: 'mesa', zona: { x: 3, y: 8, ancho: 2, alto: 1 } }],
    // Hay que meterse en el marco (la mitad de arriba de la puerta) para pasar.
    puertas: [{ zona: { x: 5, y: 1, ancho: 2, alto: 1 }, destino: { habitacion: 'oficina', x: 11, y: 11.6, mira: 'arriba' } }],
  })
  const oficina = armar({
    id: 'oficina',
    nombre: NOMBRE_HABITACION.oficina,
    base: BASE_OFICINA,
    objetos: OBJETOS_OFICINA,
    personas: [],
    inicio: { x: 11, y: 11.6 },
    usables: [{ id: 'escritorio', zona: { x: 9, y: 5, ancho: 3, alto: 1 } }],
    puertas: [{ zona: { x: 10, y: 12.5, ancho: 2, alto: 0.5 }, destino: { habitacion: 'salon', x: 6, y: 3.6, mira: 'abajo' } }],
  })
  return { salon, oficina }
}

// Fuera del mapa cuenta como sólido: nunca se puede salir.
export function esSolido(mapa: Mapa, tx: number, ty: number): boolean {
  if (tx < 0 || ty < 0 || tx >= mapa.ancho || ty >= mapa.alto) return true
  return mapa.solidos[ty][tx]
}
