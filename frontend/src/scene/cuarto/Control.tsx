import { RoundedBox } from '@react-three/drei'
import { Color } from 'three'
import { useParpadeoNeon } from '../useParpadeoNeon'
import { ALTO_ESCRITORIO } from './medidas'

const LUZ_NEON = new Color(0.9, 1.8, 3.2)

// Mando acostado sobre la mesa, botones arriba, gatillos hacia el monitor y agarres hacia el jugador.
const ANCHO = 0.16
const ALTO = 0.026
const FONDO = 0.07
const ARRIBA = ALTO + 0.001

const COLOR_CUERPO = '#d6d0ea'
const COLOR_OSCURO = '#141020'

const BOTONES: { posicion: [number, number, number]; color: Color }[] = [
  { posicion: [0.052, ARRIBA, -0.022], color: new Color(0.5, 3, 1) },
  { posicion: [0.066, ARRIBA, -0.008], color: new Color(3, 0.5, 0.8) },
  { posicion: [0.038, ARRIBA, -0.008], color: new Color(3, 0.6, 2.6) },
  { posicion: [0.052, ARRIBA, 0.006], color: new Color(0.6, 1.2, 3) },
]

function Material({ color = COLOR_CUERPO }: { color?: string }) {
  return <meshStandardMaterial color={color} roughness={0.45} metalness={0.05} />
}

export function Control() {
  const luz = useParpadeoNeon(LUZ_NEON, 0.25)

  return (
    <group position={[-0.62, ALTO_ESCRITORIO, 0.25]} rotation-y={0.35}>
      {/* Cuerpo */}
      <RoundedBox args={[ANCHO, ALTO, FONDO]} radius={0.012} position={[0, ALTO / 2, 0]}>
        <Material />
      </RoundedBox>

      {/* Agarres: largos, abiertos hacia afuera y hacia el jugador */}
      {[-1, 1].map((lado) => (
        <group key={lado} position={[lado * 0.058, ALTO / 2, 0.012]} rotation-y={lado * 0.4}>
          <mesh position={[0, 0, 0.035]} rotation-x={Math.PI / 2}>
            <capsuleGeometry args={[ALTO / 2, 0.05, 6, 14]} />
            <Material />
          </mesh>
        </group>
      ))}

      {/* Gatillos en el borde de atrás */}
      {[-1, 1].map((lado) => (
        <RoundedBox
          key={lado}
          args={[0.04, 0.014, 0.016]}
          radius={0.005}
          position={[lado * 0.052, ALTO - 0.004, -FONDO / 2 - 0.002]}
        >
          <Material color={COLOR_OSCURO} />
        </RoundedBox>
      ))}

      {/* Panel táctil al centro y barra de luz delante de él */}
      <RoundedBox args={[0.05, 0.004, 0.03]} radius={0.0015} position={[0, ALTO, -0.014]}>
        <Material color={COLOR_OSCURO} />
      </RoundedBox>
      <mesh position={[0, ALTO + 0.001, 0.006]}>
        <boxGeometry args={[0.034, 0.002, 0.006]} />
        <meshBasicMaterial ref={luz} toneMapped={false} />
      </mesh>

      {/* Cruceta */}
      <mesh position={[-0.052, ARRIBA, -0.008]}>
        <boxGeometry args={[0.028, 0.004, 0.009]} />
        <Material color={COLOR_OSCURO} />
      </mesh>
      <mesh position={[-0.052, ARRIBA, -0.008]}>
        <boxGeometry args={[0.009, 0.004, 0.028]} />
        <Material color={COLOR_OSCURO} />
      </mesh>

      {/* Palancas analógicas: base y tapa */}
      {[-1, 1].map((lado) => (
        <group key={lado} position={[lado * 0.026, ALTO, 0.024]}>
          <mesh position={[0, 0.004, 0]}>
            <cylinderGeometry args={[0.006, 0.007, 0.008, 14]} />
            <Material color={COLOR_OSCURO} />
          </mesh>
          <mesh position={[0, 0.009, 0]}>
            <cylinderGeometry args={[0.011, 0.011, 0.003, 18]} />
            <Material color={COLOR_OSCURO} />
          </mesh>
        </group>
      ))}

      {BOTONES.map(({ posicion, color }) => (
        <mesh key={posicion.join()} position={posicion}>
          <sphereGeometry args={[0.005, 12, 12]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}
