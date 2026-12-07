import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { Mesh } from 'three'
import { crearTexturaTexto } from '../texturas'

const ANCHO = 3.6

// Provisional: se ajusta cuando lleguen las referencias visuales del saludo.
export function FelicesFiestas({ posicion }: { posicion: [number, number, number] }) {
  const { textura, aspecto } = useMemo(
    () => crearTexturaTexto('¡Felices fiestas!', { fuente: 'bold italic {alto}px Georgia, serif', alto: 160 }),
    [],
  )
  const cartel = useRef<Mesh>(null)

  // Flota apenas, arriba y abajo.
  useFrame(({ clock }) => {
    if (cartel.current) cartel.current.position.y = posicion[1] + Math.sin(clock.elapsedTime * 1.2) * 0.06
  })

  return (
    <mesh ref={cartel} position={posicion}>
      <planeGeometry args={[ANCHO, ANCHO / aspecto]} />
      <meshBasicMaterial map={textura} color={[2.6, 1.6, 2.4]} transparent toneMapped={false} depthWrite={false} />
    </mesh>
  )
}
