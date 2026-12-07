import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Color, MeshBasicMaterial } from 'three'

/**
 * Parpadeo sutil de tubo de neón: casi siempre encendido, con una ondulación leve
 * y, de vez en cuando, una caída corta. Devuelve la ref que va en el material.
 * "base" es el color con valores > 1 para que el bloom lo haga brillar.
 */
export function useParpadeoNeon(base: Color, caidasPorSegundo = 0.4) {
  const material = useRef<MeshBasicMaterial>(null)
  const caidaHasta = useRef(0)

  useFrame(({ clock }, delta) => {
    if (!material.current) return
    const t = clock.elapsedTime

    // Probabilidad de caída por frame proporcional a delta: el ritmo no depende de los FPS.
    if (t > caidaHasta.current && Math.random() < caidasPorSegundo * delta) {
      caidaHasta.current = t + 0.06 + Math.random() * 0.1
    }
    const enCaida = t < caidaHasta.current
    const intensidad = enCaida ? 0.35 : 0.92 + Math.sin(t * 3) * 0.08

    material.current.color.copy(base).multiplyScalar(intensidad)
  })

  return material
}
