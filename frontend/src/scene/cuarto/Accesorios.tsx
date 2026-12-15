import { RoundedBox } from '@react-three/drei'
import { useMemo } from 'react'
import { Color } from 'three'
import { crearTexturaTexto } from '../texturas'
import { crearTexturaAlfombra } from '../texturasCuarto'
import { useParpadeoNeon } from '../useParpadeoNeon'
import { ALTO_ESCRITORIO } from './medidas'

// Objetos chicos sobre el escritorio, armados con geometrías básicas.

const CELESTE_NEON = new Color(0.9, 1.3, 1.9)
const AZUL_LUZ = new Color(0.6, 1.4, 3.2)

/** Cartel "GAME ON" iluminado, apoyado sobre el escritorio a la izquierda del monitor. */
function GameOn() {
  const { textura, aspecto } = useMemo(
    () => crearTexturaTexto('GAME ON', { fuente: 'bold {alto}px "Trebuchet MS", sans-serif' }),
    [],
  )
  const texto = useParpadeoNeon(CELESTE_NEON, 0.15)
  const ancho = 0.42

  return (
    <group position={[-0.92, ALTO_ESCRITORIO, -0.25]} rotation-y={0.25}>
      <RoundedBox args={[ancho + 0.06, ancho / aspecto + 0.06, 0.05]} radius={0.015} position={[0, 0.1, 0]}>
        <meshStandardMaterial color="#0b1330" roughness={0.4} />
      </RoundedBox>
      <mesh position={[0, 0.1, 0.027]}>
        <planeGeometry args={[ancho, ancho / aspecto]} />
        <meshBasicMaterial ref={texto} map={textura} transparent toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  )
}

// Hojas: esferas aplastadas y estiradas, inclinadas hacia afuera desde la maceta.
const HOJAS = Array.from({ length: 9 }, (_, i) => {
  const angulo = (i / 9) * Math.PI * 2
  return { angulo, inclinacion: 0.5 + (i % 3) * 0.2, alto: 0.1 + (i % 2) * 0.04 }
})

function Planta() {
  return (
    <group position={[1.02, ALTO_ESCRITORIO, -0.32]}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.07, 0.055, 0.12, 24]} />
        <meshStandardMaterial color="#e0ecff" roughness={0.6} />
      </mesh>
      {HOJAS.map(({ angulo, inclinacion, alto }) => (
        <group key={angulo} position={[0, 0.12, 0]} rotation={[0, angulo, inclinacion]}>
          <mesh position={[0, alto, 0]} scale={[0.035, alto, 0.012]}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshStandardMaterial color="#3f8f5a" roughness={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** Alfombrita con "FOCUS = WIN" y un mouse con luz violeta. */
function MouseYAlfombra() {
  const textura = useMemo(() => crearTexturaAlfombra(), [])
  const luz = useParpadeoNeon(AZUL_LUZ, 0)

  return (
    <group position={[0.2, ALTO_ESCRITORIO, 0.22]}>
      <mesh position={[0, 0.002, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.5, 0.45]} />
        <meshBasicMaterial map={textura} color={[1.3, 1.25, 1.4]} toneMapped={false} />
      </mesh>
      <group position={[0.58, 0.018, 0.02]}>
        <mesh scale={[0.032, 0.018, 0.055]}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshStandardMaterial color="#0a1224" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.012, -0.02]}>
          <boxGeometry args={[0.006, 0.006, 0.03]} />
          <meshBasicMaterial ref={luz} toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}

export function Accesorios() {
  return (
    <>
      <GameOn />
      <Planta />
      <MouseYAlfombra />
    </>
  )
}
