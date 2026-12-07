import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type RefObject } from 'react'
import type { MeshBasicMaterial } from 'three'
import { ENTRADA_PANTALLA, TRAMO_MONITOR } from '../recorrido'
import { crearTexturaCiudad } from '../texturas'
import { ALTO_ESCRITORIO, PANTALLA } from './medidas'

// Tamaño en píxeles con el que se dibuja la app dentro de la pantalla (16:9, como el monitor).
const APP_ANCHO_PX = 1024
const APP_ALTO_PX = 576

// Con "transform", drei mide el Html en unidades del mundo: cada píxel CSS ocupa distanceFactor / 400.
// Despejando, este valor hace que los 1024 px ocupen justo el ancho de la pantalla.
const FACTOR_DISTANCIA = (PANTALLA.ancho * 400) / APP_ANCHO_PX

const CADA_CUANTO_CAMBIA_LA_CIUDAD = 0.35 // segundos

/**
 * Monitor con dos "contenidos":
 * - La ciudad nocturna: una textura de canvas con ventanas que se prenden y apagan.
 * - La app real: un <iframe src="/app"> pegado a la pantalla con <Html transform> de drei.
 *   Se usa iframe porque el Html de drei renderiza en otra raíz de React y no recibiría
 *   el store de Redux ni el router; el iframe carga la app completa y aislada.
 * La app se enciende solo cuando la cámara está frente al monitor.
 */
export function Monitor({ progreso }: { progreso: RefObject<number> }) {
  const ciudad = useMemo(() => crearTexturaCiudad(), [])
  const capaApp = useRef<HTMLDivElement>(null)
  const appEncendida = useRef(false)
  const acumulado = useRef(0)
  const oscuridad = useRef<MeshBasicMaterial>(null)

  useFrame((_, delta) => {
    acumulado.current += delta
    if (acumulado.current > CADA_CUANTO_CAMBIA_LA_CIUDAD) {
      acumulado.current = 0
      ciudad.actualizar()
    }

    // Se toca el DOM directo (sin setState): esto corre en cada frame y no debe re-renderizar React.
    const p = progreso.current

    // Al entrar en la pantalla, un velo del color del fondo del árbol la va tapando:
    // así el cambio a la capa del árbol no se nota.
    if (oscuridad.current) {
      const avance = (p - ENTRADA_PANTALLA.desde) / (ENTRADA_PANTALLA.hasta - ENTRADA_PANTALLA.desde)
      oscuridad.current.opacity = Math.min(Math.max(avance, 0), 1)
    }
    const encendida = p >= TRAMO_MONITOR.desde && p <= TRAMO_MONITOR.hasta
    const capa = capaApp.current
    if (capa && encendida !== appEncendida.current) {
      appEncendida.current = encendida
      capa.style.opacity = encendida ? '1' : '0'
      capa.style.pointerEvents = encendida ? 'auto' : 'none'
      capa.inert = !encendida // apagada, tampoco se llega con Tab
    }
  })

  const [x, y, z] = PANTALLA.centro

  return (
    <group position={[x, y, z]}>
      {/* Marco */}
      <mesh position={[0, 0, -0.025]}>
        <boxGeometry args={[PANTALLA.ancho + 0.06, PANTALLA.alto + 0.06, 0.04]} />
        <meshStandardMaterial color="#0b0618" roughness={0.3} metalness={0.4} />
      </mesh>

      {/* Pantalla con la ciudad. Color > 1 para que las ventanas encendidas brillen con el bloom. */}
      <mesh>
        <planeGeometry args={[PANTALLA.ancho, PANTALLA.alto]} />
        <meshBasicMaterial map={ciudad.textura} color={[1.35, 1.35, 1.35]} toneMapped={false} />
      </mesh>

      <mesh position={[0, 0, 0.001]}>
        <planeGeometry args={[PANTALLA.ancho, PANTALLA.alto]} />
        <meshBasicMaterial ref={oscuridad} color="#160d2c" transparent opacity={0} />
      </mesh>

      {/* Pie */}
      <mesh position={[0, -(y - ALTO_ESCRITORIO) / 2 - 0.1, -0.06]}>
        <boxGeometry args={[0.06, y - ALTO_ESCRITORIO - 0.2, 0.04]} />
        <meshStandardMaterial color="#120a24" />
      </mesh>
      <mesh position={[0, ALTO_ESCRITORIO - y + 0.006, -0.06]}>
        <boxGeometry args={[0.36, 0.012, 0.2]} />
        <meshStandardMaterial color="#120a24" />
      </mesh>

      <Html transform position={[0, 0, 0.002]} distanceFactor={FACTOR_DISTANCIA} pointerEvents="none">
        <div
          ref={capaApp}
          style={{ width: APP_ANCHO_PX, height: APP_ALTO_PX, opacity: 0, pointerEvents: 'none' }}
          className="overflow-hidden bg-fondo transition-opacity duration-500"
          inert
        >
          <iframe src="/app" title="Aplicación de solicitudes de crédito" className="size-full border-0" />
        </div>
      </Html>
    </group>
  )
}
