import { Color } from 'three'
import { useParpadeoNeon } from '../useParpadeoNeon'

// Colores con valores > 1: solo lo que supera 1 brilla con el bloom.
const NEON_VIOLETA = new Color(1.6, 0.6, 3)

// Piso y dos paredes (como un diorama abierto): la cámara puede salir por arriba hacia el cielo.
export function Cuarto() {
  const tira = useParpadeoNeon(NEON_VIOLETA, 0.15)

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[8, 6]} />
        <meshStandardMaterial color="#1a1030" roughness={0.8} />
      </mesh>

      <mesh position={[0, 1.75, -1.5]}>
        <planeGeometry args={[8, 3.5]} />
        <meshStandardMaterial color="#20123d" roughness={0.9} />
      </mesh>

      <mesh position={[-3, 1.75, 1.5]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[6, 3.5]} />
        <meshStandardMaterial color="#1c1036" roughness={0.9} />
      </mesh>

      {/* Tira LED en el borde superior de la pared del fondo */}
      <mesh position={[0, 3.4, -1.48]}>
        <boxGeometry args={[8, 0.04, 0.02]} />
        <meshBasicMaterial ref={tira} toneMapped={false} />
      </mesh>
    </group>
  )
}
