import { useMemo } from 'react'
import { Color } from 'three'
import {
  crearTexturaJoystickNeon,
  crearTexturaLevelUp,
  crearTexturaMural,
  crearTexturaNota,
  crearTexturaPolaroid,
  crearTexturaPolaroidVideo,
} from '../texturasCuarto'
import miniaturaPatrones from './video-patrones.jpg'
import { useParpadeoNeon } from '../useParpadeoNeon'

// Todo lo que va en la pared del fondo (z = -1.5). Cada cosa se separa unos milímetros
// de la pared para que no "pelee" con ella al dibujarse (z-fighting).
const Z = -1.49

const VIOLETA_NEON = new Color(2.2, 0.9, 3.2)

// Multiplicar el color de una textura por algo > 1 hace que solo lo claro supere 1 y brille con el bloom;
// el fondo oscuro sigue oscuro.
const BRILLO_PINTURA: [number, number, number] = [1.15, 1.1, 1.3]
const BRILLO_CUADRO: [number, number, number] = [1.4, 1.35, 1.5]

function Mural() {
  const textura = useMemo(() => crearTexturaMural(), [])
  return (
    <mesh position={[0, 2.5, Z]}>
      <planeGeometry args={[2.6, 1.75]} />
      <meshBasicMaterial map={textura} color={BRILLO_PINTURA} transparent toneMapped={false} />
    </mesh>
  )
}

function CuadroLevelUp() {
  const textura = useMemo(() => crearTexturaLevelUp(), [])
  return (
    <mesh position={[1.75, 2.55, Z + 0.01]}>
      <boxGeometry args={[0.52, 0.65, 0.02]} />
      <meshBasicMaterial map={textura} color={BRILLO_CUADRO} toneMapped={false} />
    </mesh>
  )
}

function JoystickNeon() {
  const textura = useMemo(() => crearTexturaJoystickNeon(), [])
  const material = useParpadeoNeon(VIOLETA_NEON, 0.3)
  return (
    <mesh position={[1.75, 1.85, Z + 0.02]}>
      <planeGeometry args={[0.62, 0.44]} />
      <meshBasicMaterial ref={material} map={textura} transparent toneMapped={false} depthWrite={false} />
    </mesh>
  )
}

const NOTAS = [
  { lineas: ["don't", 'stop now'], fondo: '#f9a8d4', posicion: [1.57, 1.4, Z + 0.01], giro: 0.08 },
  { lineas: ['you got', 'this'], fondo: '#c4b5fd', posicion: [1.93, 1.38, Z + 0.01], giro: -0.06 },
] as const

function Notas() {
  const texturas = useMemo(() => NOTAS.map((n) => crearTexturaNota([...n.lineas], n.fondo)), [])
  return NOTAS.map((nota, i) => (
    <mesh key={nota.fondo} position={[...nota.posicion]} rotation-z={nota.giro}>
      <planeGeometry args={[0.2, 0.2]} />
      <meshBasicMaterial map={texturas[i]} color={[0.85, 0.85, 0.85]} toneMapped={false} />
    </mesh>
  ))
}

// Grilla de alambre con polaroids colgadas, a la izquierda del mural.
const POLAROIDS = [
  { tono: 270, motivo: 'luna', posicion: [-1.95, 2.35], giro: 0.1 },
  { tono: 300, motivo: 'corazon', posicion: [-1.6, 2.4], giro: -0.07 },
  { tono: 250, motivo: 'estrellas', posicion: [-1.92, 1.88], giro: -0.05 },
] as const

// La cuarta polaroid es la miniatura del video del usuario sobre patrones de diseño; al tocarla
// se abre el video en YouTube en otra pestaña.
const VIDEO_PATRONES = 'https://youtu.be/e4BVCD-TrU8'

function PolaroidVideo() {
  const textura = useMemo(() => crearTexturaPolaroidVideo(miniaturaPatrones, 'patrones'), [])
  return (
    <mesh
      position={[-1.57, 1.92, Z + 0.025]}
      rotation-z={0.09}
      onClick={(e) => {
        e.stopPropagation()
        window.open(VIDEO_PATRONES, '_blank', 'noopener,noreferrer')
      }}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = '')}
    >
      <planeGeometry args={[0.24, 0.29]} />
      <meshBasicMaterial map={textura} color={[0.9, 0.88, 0.95]} toneMapped={false} />
    </mesh>
  )
}

const ALAMBRES = [-0.4, -0.2, 0, 0.2, 0.4]

function GrillaFotos() {
  const texturas = useMemo(() => POLAROIDS.map((p) => crearTexturaPolaroid(p.tono, p.motivo)), [])
  return (
    <group>
      {/* Grilla: varillas finas horizontales y verticales */}
      <group position={[-1.76, 2.13, Z + 0.01]}>
        {ALAMBRES.map((d) => (
          <group key={d}>
            <mesh position={[0, d * 1.25, 0]}>
              <boxGeometry args={[0.8, 0.008, 0.008]} />
              <meshStandardMaterial color="#d6d3e0" metalness={0.6} roughness={0.3} />
            </mesh>
            <mesh position={[d, 0, 0]}>
              <boxGeometry args={[0.008, 1, 0.008]} />
              <meshStandardMaterial color="#d6d3e0" metalness={0.6} roughness={0.3} />
            </mesh>
          </group>
        ))}
      </group>
      {POLAROIDS.map((p, i) => (
        <mesh key={i} position={[p.posicion[0], p.posicion[1], Z + 0.025]} rotation-z={p.giro}>
          <planeGeometry args={[0.24, 0.29]} />
          <meshBasicMaterial map={texturas[i]} color={[0.9, 0.88, 0.95]} toneMapped={false} />
        </mesh>
      ))}
      <PolaroidVideo />
    </group>
  )
}

export function Pared() {
  return (
    <group>
      <Mural />
      <CuadroLevelUp />
      <JoystickNeon />
      <Notas />
      <GrillaFotos />
    </group>
  )
}
