import { Color } from 'three'
import { useParpadeoNeon } from '../useParpadeoNeon'
import { ALTO_ESCRITORIO } from './medidas'

const ROSA_NEON = new Color(3, 0.7, 2)

// Auriculares con orejas de gato, colgados de un soporte a la derecha del monitor.
export function Auriculares() {
  // Un parpadeo por oreja: cada material tiene su propia ref y titilan por separado.
  const orejaIzquierda = useParpadeoNeon(ROSA_NEON, 0.2)
  const orejaDerecha = useParpadeoNeon(ROSA_NEON, 0.2)

  return (
    <group position={[0.85, ALTO_ESCRITORIO, -0.15]}>
      {/* Soporte */}
      <mesh position={[0, 0.005, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.01, 24]} />
        <meshStandardMaterial color="#120a24" />
      </mesh>
      <mesh position={[0, 0.17, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 0.34, 12]} />
        <meshStandardMaterial color="#120a24" />
      </mesh>

      <group position={[0, 0.34, 0]}>
        {/* Vincha: medio toroide */}
        <mesh>
          <torusGeometry args={[0.11, 0.014, 12, 32, Math.PI]} />
          <meshStandardMaterial color="#e9d5ff" roughness={0.4} />
        </mesh>

        {/* Almohadillas */}
        {[-1, 1].map((lado) => (
          <mesh key={lado} position={[lado * 0.11, -0.04, 0]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.05, 0.05, 0.035, 24]} />
            <meshStandardMaterial color="#c4b5fd" roughness={0.6} />
          </mesh>
        ))}

        {/* Orejas de gato: conos que brillan */}
        {[-1, 1].map((lado) => (
          <mesh key={lado} position={[lado * 0.065, 0.1, 0]} rotation-z={-lado * 0.35}>
            <coneGeometry args={[0.025, 0.05, 3]} />
            <meshBasicMaterial ref={lado === -1 ? orejaIzquierda : orejaDerecha} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  )
}
