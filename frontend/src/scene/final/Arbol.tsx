import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { Color, ExtrudeGeometry, Object3D, Shape, type InstancedMesh, type Mesh } from 'three'

// Provisional: se ajusta cuando lleguen las referencias visuales del árbol.

const PISOS = [
  { radio: 1.2, alto: 1.3, y: 0.95 },
  { radio: 0.95, alto: 1.1, y: 1.65 },
  { radio: 0.7, alto: 0.9, y: 2.3 },
]
const ALTO_TOTAL = 2.75

const CANTIDAD_LUCES = 60
const VUELTAS = 6
const COLORES_LUCES = ['#f472b6', '#facc15', '#38bdf8', '#a78bfa', '#4ade80'].map((c) => new Color(c))

const ayudante = new Object3D()
const color = new Color()

// Estrella de 5 puntas: se dibuja el contorno alternando radio largo y corto, y se le da volumen.
function crearEstrella() {
  const forma = new Shape()
  for (let i = 0; i < 10; i++) {
    const radio = i % 2 === 0 ? 0.22 : 0.09
    const angulo = (i / 10) * Math.PI * 2 + Math.PI / 2
    const x = Math.cos(angulo) * radio
    const y = Math.sin(angulo) * radio
    if (i === 0) forma.moveTo(x, y)
    else forma.lineTo(x, y)
  }
  const geometria = new ExtrudeGeometry(forma, { depth: 0.05, bevelEnabled: false })
  geometria.center()
  return geometria
}

// Posición de cada luz: una espiral que sube pegada a la superficie del cono.
function posicionLuz(i: number): [number, number, number] {
  const t = i / CANTIDAD_LUCES
  const y = 0.35 + t * (ALTO_TOTAL - 0.4)
  const radio = 1.15 * (1 - t) + 0.08
  const angulo = t * Math.PI * 2 * VUELTAS
  return [Math.cos(angulo) * radio, y, Math.sin(angulo) * radio]
}

export function Arbol({ posicion }: { posicion: [number, number, number] }) {
  const luces = useRef<InstancedMesh>(null)
  const estrella = useRef<Mesh>(null)
  const geometriaEstrella = useMemo(() => crearEstrella(), [])

  useLayoutEffect(() => {
    const malla = luces.current
    if (!malla) return
    for (let i = 0; i < CANTIDAD_LUCES; i++) {
      ayudante.position.set(...posicionLuz(i))
      ayudante.updateMatrix()
      malla.setMatrixAt(i, ayudante.matrix)
      malla.setColorAt(i, COLORES_LUCES[i % COLORES_LUCES.length])
    }
    malla.instanceMatrix.needsUpdate = true
  }, [])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const malla = luces.current
    if (malla) {
      for (let i = 0; i < CANTIDAD_LUCES; i++) {
        // Cada luz con su propio desfase: titilan a destiempo, como una guirnalda de verdad.
        const brillo = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7))
        color.copy(COLORES_LUCES[i % COLORES_LUCES.length]).multiplyScalar(2.8 * brillo)
        malla.setColorAt(i, color)
      }
      if (malla.instanceColor) malla.instanceColor.needsUpdate = true
    }
    if (estrella.current) estrella.current.rotation.y = t * 0.8
  })

  return (
    <group position={posicion}>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.12, 0.14, 0.4, 12]} />
        <meshStandardMaterial color="#4a2c1a" />
      </mesh>

      {PISOS.map((piso) => (
        <mesh key={piso.y} position={[0, piso.y, 0]}>
          <coneGeometry args={[piso.radio, piso.alto, 32]} />
          <meshStandardMaterial color="#14532d" emissive="#052e16" roughness={0.7} />
        </mesh>
      ))}

      <instancedMesh ref={luces} args={[undefined, undefined, CANTIDAD_LUCES]}>
        <sphereGeometry args={[0.035, 10, 10]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      <mesh ref={estrella} geometry={geometriaEstrella} position={[0, ALTO_TOTAL + 0.12, 0]}>
        <meshBasicMaterial color={[3, 2.4, 0.6]} toneMapped={false} />
      </mesh>

      {/* Suelo nevado */}
      <mesh rotation-x={-Math.PI / 2}>
        <circleGeometry args={[2.2, 48]} />
        <meshStandardMaterial color="#f5f3ff" emissive="#4c1d95" emissiveIntensity={0.25} roughness={1} />
      </mesh>

      <pointLight position={[0, 1.8, 1.8]} intensity={4} color="#fff7ed" distance={6} />
    </group>
  )
}
