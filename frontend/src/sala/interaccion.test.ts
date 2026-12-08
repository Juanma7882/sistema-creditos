import { describe, expect, it } from 'vitest'
import { miradaDe, miradaHacia, objetoCercano, puertaPisada } from './interaccion'
import { crearSala } from './mapa'
import { crearJugador } from './movimiento'

const sala = crearSala()
const mapa = sala.salon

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

describe('en la oficina', () => {
  it('frente al escritorio da "escritorio"', () => {
    expect(objetoCercano(crearJugador(10.5, 6.4), sala.oficina)).toBe('escritorio')
  })

  it('en la puerta, lejos del escritorio, da null', () => {
    expect(objetoCercano(crearJugador(11, 11.6), sala.oficina)).toBeNull()
  })
})

describe('puertaPisada', () => {
  it('metido en el marco de la puerta del salón, da la puerta a la oficina', () => {
    expect(puertaPisada(crearJugador(6, 1.4), mapa)?.destino.habitacion).toBe('oficina')
  })

  it('delante de la puerta, sin meterse, no pasa nada', () => {
    expect(puertaPisada(crearJugador(6, 3.6), mapa)).toBeNull()
  })

  it('en la puerta de la oficina, da la puerta al salón', () => {
    expect(puertaPisada(crearJugador(11, 12.8), sala.oficina)?.destino.habitacion).toBe('salon')
  })

  it('al aparecer en un destino no se pisa ninguna puerta', () => {
    for (const habitacion of Object.values(sala)) {
      for (const { destino } of habitacion.puertas) {
        expect(puertaPisada(crearJugador(destino.x, destino.y), sala[destino.habitacion])).toBeNull()
      }
    }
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
