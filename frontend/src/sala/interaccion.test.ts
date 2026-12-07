import { describe, expect, it } from 'vitest'
import { miradaDe, miradaHacia, objetoCercano } from './interaccion'
import { crearMapa } from './mapa'
import { crearJugador } from './movimiento'

const mapa = crearMapa()

describe('objetoCercano', () => {
  it('junto a la mesa, por arriba, da "mesa"', () => {
    expect(objetoCercano(crearJugador(4, 7.9), mapa)).toBe('mesa')
  })

  it('junto a la mesa, por el costado, da "mesa"', () => {
    expect(objetoCercano(crearJugador(2.7, 8.6), mapa)).toBe('mesa')
    expect(objetoCercano(crearJugador(5.3, 8.6), mapa)).toBe('mesa')
  })

  it('frente al mostrador da "empleada"', () => {
    expect(objetoCercano(crearJugador(11.5, 5.4), mapa)).toBe('empleada')
  })

  it('junto a otro personaje da su id', () => {
    expect(objetoCercano(crearJugador(8.5, 12.6), mapa)).toBe('guardia') // a la izquierda del guardia
    expect(objetoCercano(crearJugador(20.5, 6.6), mapa)).toBe('ejecutivo') // debajo del ejecutivo
  })

  it('gana lo más cercano: en la cola, el señor antes que la empleada', () => {
    expect(objetoCercano(crearJugador(13.5, 6.6), mapa)).toBe('senor')
  })

  it('lejos de todo da null', () => {
    expect(objetoCercano(crearJugador(mapa.inicio.x, mapa.inicio.y), mapa)).toBeNull()
    expect(objetoCercano(crearJugador(4, 6.5), mapa)).toBeNull()
  })
})

describe('miradaHacia', () => {
  const guardia = mapa.personas.find((p) => p.id === 'guardia')!

  it('mira al jugador en el eje en que está más lejos', () => {
    expect(miradaHacia(guardia, crearJugador(8.4, 12.9))).toBe('izquierda')
    expect(miradaHacia(guardia, crearJugador(10.6, 12.9))).toBe('derecha')
    expect(miradaHacia(guardia, crearJugador(9.5, 11.8))).toBe('arriba')
    expect(miradaHacia(guardia, crearJugador(9.5, 14))).toBe('abajo')
  })

  it('la empleada mira hacia abajo a quien está frente al mostrador', () => {
    const empleada = mapa.personas.find((p) => p.id === 'empleada')!
    expect(miradaHacia(empleada, crearJugador(11.5, 5.4))).toBe('abajo')
  })
})

describe('miradaDe', () => {
  const senor = mapa.personas.find((p) => p.id === 'senor')!

  it('sin el jugador cerca, cada uno mira hacia donde suele mirar', () => {
    expect(miradaDe(senor, crearJugador(4, 6.5), null)).toBe('arriba')
    expect(miradaDe(senor, crearJugador(4, 6.5), 'guardia')).toBe('arriba')
  })

  it('con el jugador al alcance, se da vuelta hacia él', () => {
    expect(miradaDe(senor, crearJugador(13.5, 6.6), 'senor')).toBe('abajo')
    expect(miradaDe(senor, crearJugador(14.6, 5.9), 'senor')).toBe('derecha')
  })
})
