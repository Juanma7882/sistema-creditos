import { Color } from 'three'
import { useParpadeoNeon } from '../useParpadeoNeon'
import { ALTO_ESCRITORIO } from './medidas'

const LILA_NEON = new Color(2.2, 1.2, 3.2)

const BOTONES: { posicion: [number, number, number]; color: Color }[] = [
  { posicion: [0.06, 0.03, -0.015], color: new Color(3, 0.5, 0.8) },
  { posicion: [0.08, 0.03, 0.005], color: new Color(0.5, 3, 1) },
  { posicion: [0.04, 0.03, 0.005], color: new Color(0.6, 1.2, 3) },
  { posicion: [0.06, 0.03, 0.025], color: new Color(3, 2.4, 0.4) },
]

// Joystick a la izquierda del teclado: cuerpo, dos agarres, cruceta y botones de neón.
export function Control() {
  const borde = useParpadeoNeon(LILA_NEON, 0.25)

  return (
    <group position={[-0.62, ALTO_ESCRITORIO + 0.015, 0.25]} rotation-y={0.35}>
      <mesh>
        <boxGeometry args={[0.18, 0.03, 0.08]} />
        <meshStandardMaterial color="#1e1338" roughness={0.4} />
      </mesh>
      {[-1, 1].map((lado) => (
        <mesh key={lado} position={[lado * 0.085, -0.002, 0.03]} rotation-x={Math.PI / 2}>
          <capsuleGeometry args={[0.03, 0.05, 6, 12]} />
          <meshStandardMaterial color="#1e1338" roughness={0.4} />
        </mesh>
      ))}

      {/* Línea de neón que recorre el frente */}
      <mesh position={[0, 0, 0.041]}>
        <boxGeometry args={[0.17, 0.006, 0.004]} />
        <meshBasicMaterial ref={borde} toneMapped={false} />
      </mesh>

      {/* Cruceta */}
      <mesh position={[-0.06, 0.018, 0.005]}>
        <boxGeometry args={[0.035, 0.008, 0.011]} />
        <meshStandardMaterial color="#0b0618" />
      </mesh>
      <mesh position={[-0.06, 0.018, 0.005]}>
        <boxGeometry args={[0.011, 0.008, 0.035]} />
        <meshStandardMaterial color="#0b0618" />
      </mesh>

      {BOTONES.map(({ posicion, color }) => (
        <mesh key={posicion.join()} position={posicion}>
          <sphereGeometry args={[0.008, 12, 12]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}
