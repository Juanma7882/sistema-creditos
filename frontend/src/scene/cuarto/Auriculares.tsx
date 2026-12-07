import { RoundedBox } from '@react-three/drei'
import { useMemo } from 'react'
import { Color } from 'three'
import { crearTexturaCarita } from '../texturasCuarto'
import { useParpadeoNeon } from '../useParpadeoNeon'
import { ALTO_ESCRITORIO } from './medidas'

const VIOLETA_NEON = new Color(2, 0.7, 3.2)
const ALTO_SOPORTE = 0.2

// Auriculares negros con orejas de gato violetas, apoyados sobre un soporte con carita.
export function Auriculares() {
  const carita = useMemo(() => crearTexturaCarita(), [])
  // Un parpadeo por oreja: cada material tiene su propia ref y titilan por separado.
  const orejaIzquierda = useParpadeoNeon(VIOLETA_NEON, 0.2)
  const orejaDerecha = useParpadeoNeon(VIOLETA_NEON, 0.2)

  return (
    <group position={[0.8, ALTO_ESCRITORIO, -0.08]} rotation-y={-0.3}>
      {/* Soporte: una caja redondeada con la carita al frente */}
      <RoundedBox args={[0.15, ALTO_SOPORTE, 0.1]} radius={0.03} position={[0, ALTO_SOPORTE / 2, 0]}>
        <meshStandardMaterial color="#16101f" roughness={0.5} />
      </RoundedBox>
      <mesh position={[0, ALTO_SOPORTE * 0.55, 0.051]}>
        <planeGeometry args={[0.1, 0.1]} />
        <meshBasicMaterial map={carita} />
      </mesh>

      <group position={[0, ALTO_SOPORTE, 0]}>
        {/* Vincha: medio toroide que abraza la parte de arriba del soporte */}
        <mesh>
          <torusGeometry args={[0.1, 0.014, 12, 32, Math.PI]} />
          <meshStandardMaterial color="#0d0a14" roughness={0.4} />
        </mesh>

        {/* Almohadillas */}
        {[-1, 1].map((lado) => (
          <mesh key={lado} position={[lado * 0.1, -0.03, 0]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.05, 0.05, 0.035, 24]} />
            <meshStandardMaterial color="#0d0a14" roughness={0.6} />
          </mesh>
        ))}

        {/* Orejas de gato: conos que brillan */}
        {[-1, 1].map((lado) => (
          <mesh key={lado} position={[lado * 0.06, 0.1, 0]} rotation-z={-lado * 0.35}>
            <coneGeometry args={[0.028, 0.055, 3]} />
            <meshBasicMaterial ref={lado === -1 ? orejaIzquierda : orejaDerecha} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  )
}
