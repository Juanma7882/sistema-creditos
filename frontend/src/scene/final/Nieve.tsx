import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { Points } from 'three'
import { crearTexturaCopo } from '../texturas'

const COPOS = 900
const ANCHO = 10
const ALTO = 8
const VELOCIDAD = 0.6 // metros por segundo

// Posiciones al azar, creadas una sola vez al cargar el módulo (fuera del render de React).
// Es un solo Float32Array [x, y, z, x, y, z, ...]: three.js lo usa tal cual en la GPU.
function posicionesIniciales() {
  const datos = new Float32Array(COPOS * 3)
  for (let i = 0; i < COPOS; i++) {
    datos[i * 3] = (Math.random() - 0.5) * ANCHO
    datos[i * 3 + 1] = Math.random() * ALTO
    datos[i * 3 + 2] = (Math.random() - 0.5) * ANCHO
  }
  return datos
}
const POSICIONES = posicionesIniciales()

/**
 * Cada copo es un punto. En cada frame baja un poco; al llegar abajo, vuelve a aparecer arriba.
 * Hay una sola nieve en la escena, así que puede usar directamente el arreglo del módulo.
 */
export function Nieve({ centro }: { centro: [number, number, number] }) {
  const puntos = useRef<Points>(null)
  const copo = useMemo(() => crearTexturaCopo(), [])

  useFrame(({ clock }, delta) => {
    const atributo = puntos.current?.geometry.attributes.position
    if (!atributo) return
    const posiciones = atributo.array as Float32Array // es POSICIONES: three.js no lo copia
    const t = clock.elapsedTime
    for (let i = 0; i < COPOS; i++) {
      let y = posiciones[i * 3 + 1] - VELOCIDAD * delta
      if (y < 0) y += ALTO
      posiciones[i * 3 + 1] = y
      // Vaivén leve de costado, distinto para cada copo.
      posiciones[i * 3] += Math.sin(t + i) * 0.002
    }
    atributo.needsUpdate = true
  })

  return (
    <points ref={puntos} position={[centro[0], centro[1] - 1, centro[2]]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[POSICIONES, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.09} map={copo} color="#f5f3ff" transparent opacity={0.9} depthWrite={false} />
    </points>
  )
}
