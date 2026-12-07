import { useFrame } from '@react-three/fiber'
import { useRef, type RefObject } from 'react'
import { Color, Vector3 } from 'three'
import { poseEnProgreso } from './recorrido'

const FONDO_CUARTO = new Color('#0b0618')
const FONDO_CIELO = new Color('#3b1a73')
const PARALLAX_MAX = { x: 0.25, y: 0.15 }
const SUAVIDAD = 4 // más alto = la cámara alcanza más rápido su destino

// Vectores reutilizados: crear objetos en cada frame genera basura que el navegador tiene que limpiar.
const destino = new Vector3()
const miraDestino = new Vector3()

/**
 * Cada frame: lee el progreso del scroll, pide la pose al recorrido, le suma el parallax
 * del mouse y acerca la cámara suavemente. También aclara el fondo hacia el cielo violeta.
 */
export function RigCamara({ progreso }: { progreso: RefObject<number> }) {
  const mira = useRef(new Vector3(0, 1.1, -0.4))

  useFrame(({ camera, pointer, scene }, delta) => {
    const p = progreso.current
    const pose = poseEnProgreso(p)

    destino.set(...pose.posicion)
    destino.x += pointer.x * PARALLAX_MAX.x * pose.parallax
    destino.y += pointer.y * PARALLAX_MAX.y * pose.parallax
    miraDestino.set(...pose.mira)

    // Acercamiento exponencial: se comporta igual a 30 o a 144 FPS.
    const factor = 1 - Math.exp(-SUAVIDAD * delta)
    camera.position.lerp(destino, factor)
    mira.current.lerp(miraDestino, factor)
    camera.lookAt(mira.current)

    // El fondo pasa a violeta claro a partir de la salida del monitor.
    const haciaCielo = Math.min(Math.max((p - 0.6) / 0.25, 0), 1)
    if (scene.background instanceof Color) scene.background.lerpColors(FONDO_CUARTO, FONDO_CIELO, haciaCielo)
  })

  return null
}
