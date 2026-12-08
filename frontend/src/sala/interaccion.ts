import type { IdPersona, IdUsable, Mapa, Persona, Puerta, Rect } from './mapa'
import type { Direccion, Jugador } from './movimiento'

export type Interactuable = IdUsable | IdPersona

// Distancia máxima (en tiles) entre los pies del personaje y lo que se quiere usar.
export const ALCANCE = 0.9

function distanciaARect(x: number, y: number, rect: Rect): number {
  const dx = Math.max(rect.x - x, 0, x - (rect.x + rect.ancho))
  const dy = Math.max(rect.y - y, 0, y - (rect.y + rect.alto))
  return Math.hypot(dx, dy)
}

/**
 * Qué se puede usar desde donde está el personaje: un mueble (mesa, escritorio) o alguien con quien
 * hablar. Gana lo más cercano dentro del alcance (ante un empate, el mueble). Se mide la distancia de los
 * pies, sin importar hacia dónde mira: es más fácil de usar que exigir que mire justo al objetivo.
 */
export function objetoCercano(jugador: Jugador, mapa: Mapa): Interactuable | null {
  // El pie queda en el borde de abajo de su caja; se mide desde el centro de la caja.
  const y = jugador.y - 0.15
  let elegido: Interactuable | null = null
  let menor = ALCANCE
  const candidatos: { id: Interactuable; zona: Rect }[] = [
    ...mapa.usables,
    ...mapa.personas.map((persona) => ({ id: persona.id, zona: persona.zona })),
  ]
  for (const { id, zona } of candidatos) {
    const distancia = distanciaARect(jugador.x, y, zona)
    if (distancia < menor || (elegido === null && distancia <= ALCANCE)) {
      elegido = id
      menor = distancia
    }
  }
  return elegido
}

/** La puerta que pisa el personaje (sus pies dentro de la zona), si hay una. */
export function puertaPisada(jugador: Jugador, mapa: Mapa): Puerta | null {
  const { x, y } = jugador
  return (
    mapa.puertas.find(
      ({ zona }) => x >= zona.x && x <= zona.x + zona.ancho && y >= zona.y && y <= zona.y + zona.alto,
    ) ?? null
  )
}

/** Hacia dónde tiene que mirar la persona para ver al jugador: el eje en que están más lejos manda. */
export function miradaHacia(persona: Persona, jugador: Jugador): Direccion {
  const dx = jugador.x - (persona.x + 0.5)
  const dy = jugador.y - (persona.y + 1) // pies contra pies
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'derecha' : 'izquierda'
  return dy > 0 ? 'abajo' : 'arriba'
}

/** Si el jugador está al alcance de una persona, ella se da vuelta hacia él; si no, mira hacia donde suele mirar. */
export function miradaDe(persona: Persona, jugador: Jugador, cercano: Interactuable | null): Direccion {
  return cercano === persona.id ? miradaHacia(persona, jugador) : persona.mira
}
