import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'
import { Color, Object3D, type InstancedMesh } from 'three'
import { ALTO_ESCRITORIO } from './medidas'

const COLUMNAS = 14
const FILAS = 4
const TECLA = 0.032
const SEPARACION = 0.04

const ayudante = new Object3D()
const color = new Color()

/**
 * Las 56 teclas son UNA sola malla instanciada (InstancedMesh): la GPU dibuja la misma
 * geometría 56 veces en una sola llamada, en vez de 56 mallas separadas.
 * La luz es una onda violeta que recorre el teclado de izquierda a derecha (como en la referencia).
 */
export function Teclado() {
  const teclas = useRef<InstancedMesh>(null)

  // Ubica cada tecla una sola vez.
  useLayoutEffect(() => {
    const malla = teclas.current
    if (!malla) return
    for (let fila = 0; fila < FILAS; fila++) {
      for (let col = 0; col < COLUMNAS; col++) {
        ayudante.position.set((col - (COLUMNAS - 1) / 2) * SEPARACION, 0, (fila - (FILAS - 1) / 2) * SEPARACION)
        ayudante.updateMatrix()
        malla.setMatrixAt(fila * COLUMNAS + col, ayudante.matrix)
        // Color inicial: así el material ya se compila sabiendo que cada tecla tiene su color.
        malla.setColorAt(fila * COLUMNAS + col, color.set('#8b5cf6'))
      }
    }
    malla.instanceMatrix.needsUpdate = true
  }, [])

  // Cada frame, un color por tecla según su columna y el tiempo.
  useFrame(({ clock }) => {
    const malla = teclas.current
    if (!malla) return
    for (let fila = 0; fila < FILAS; fila++) {
      for (let col = 0; col < COLUMNAS; col++) {
        // Onda entre 0 y 1 que avanza por columnas: mueve el tono entre violeta y lila, y el brillo.
        const onda = (Math.sin(col * 0.6 - clock.elapsedTime * 2) + 1) / 2
        color.setHSL(0.72 + onda * 0.1, 0.9, 0.5 + onda * 0.15).multiplyScalar(1.2 + onda * 0.8)
        malla.setColorAt(fila * COLUMNAS + col, color)
      }
    }
    if (malla.instanceColor) malla.instanceColor.needsUpdate = true
  })

  return (
    <group position={[0, ALTO_ESCRITORIO, 0.22]}>
      <mesh position={[0, 0.01, 0]}>
        <boxGeometry args={[0.62, 0.02, 0.2]} />
        <meshStandardMaterial color="#0f0a1f" roughness={0.4} />
      </mesh>
      <instancedMesh ref={teclas} args={[undefined, undefined, COLUMNAS * FILAS]} position={[0, 0.028, 0]}>
        <boxGeometry args={[TECLA, 0.014, TECLA]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  )
}
