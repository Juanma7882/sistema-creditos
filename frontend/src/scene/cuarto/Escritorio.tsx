import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { MeshBasicMaterial } from 'three'
import { ALTO_ESCRITORIO } from './medidas'

const ANCHO = 2.4
const PROFUNDIDAD = 1
const GROSOR = 0.05

const PATAS: [number, number][] = [
  [-ANCHO / 2 + 0.08, -PROFUNDIDAD / 2 + 0.08],
  [ANCHO / 2 - 0.08, -PROFUNDIDAD / 2 + 0.08],
  [-ANCHO / 2 + 0.08, PROFUNDIDAD / 2 - 0.08],
  [ANCHO / 2 - 0.08, PROFUNDIDAD / 2 - 0.08],
]

export function Escritorio() {
  const led = useRef<MeshBasicMaterial>(null)

  // LED RGB bajo el borde del escritorio: recorre el círculo cromático lentamente.
  useFrame(({ clock }) => {
    led.current?.color.setHSL((clock.elapsedTime * 0.05) % 1, 1, 0.5).multiplyScalar(2.5)
  })

  return (
    <group>
      <mesh position={[0, ALTO_ESCRITORIO - GROSOR / 2, 0]}>
        <boxGeometry args={[ANCHO, GROSOR, PROFUNDIDAD]} />
        <meshStandardMaterial color="#2a1b4a" roughness={0.5} metalness={0.2} />
      </mesh>

      {PATAS.map(([x, z]) => (
        <mesh key={`${x},${z}`} position={[x, (ALTO_ESCRITORIO - GROSOR) / 2, z]}>
          <boxGeometry args={[0.06, ALTO_ESCRITORIO - GROSOR, 0.06]} />
          <meshStandardMaterial color="#120a24" />
        </mesh>
      ))}

      <mesh position={[0, ALTO_ESCRITORIO - GROSOR - 0.01, PROFUNDIDAD / 2 - 0.01]}>
        <boxGeometry args={[ANCHO - 0.1, 0.015, 0.015]} />
        <meshBasicMaterial ref={led} toneMapped={false} />
      </mesh>
    </group>
  )
}
