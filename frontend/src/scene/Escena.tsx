import { PerformanceMonitor, Sparkles, Stars } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { Bloom, EffectComposer } from '@react-three/postprocessing'
import { useState, type RefObject } from 'react'
import { Accesorios } from './cuarto/Accesorios'
import { Auriculares } from './cuarto/Auriculares'
import { Control } from './cuarto/Control'
import { Cuarto } from './cuarto/Cuarto'
import { Escritorio } from './cuarto/Escritorio'
import { Monitor } from './cuarto/Monitor'
import { Pared } from './cuarto/Pared'
import { Teclado } from './cuarto/Teclado'
import { RigCamara } from './RigCamara'

export function Escena({ progreso }: { progreso: RefObject<number> }) {
  const [calidadAlta, setCalidadAlta] = useState(true)
  const setDpr = useThree((estado) => estado.setDpr)

  return (
    <>
      {/* Si los FPS caen, se apaga el bloom y se baja la resolución. */}
      <PerformanceMonitor
        onDecline={() => {
          setCalidadAlta(false)
          setDpr(1)
        }}
      />

      <color attach="background" args={['#0b0618']} />
      <ambientLight intensity={0.35} color="#a78bfa" />
      <pointLight position={[0, 2.6, 1.2]} intensity={8} color="#c4b5fd" distance={8} />
      <pointLight position={[-2, 1.5, 1]} intensity={3} color="#f0abfc" distance={6} />
      {/* Luz violeta detrás del monitor: tiñe la pared como el resplandor de la referencia. */}
      <pointLight position={[0, 1.3, -1.2]} intensity={3} color="#a855f7" distance={3} />

      <RigCamara progreso={progreso} />

      <Cuarto />
      <Escritorio />
      <Monitor progreso={progreso} />
      <Teclado />
      <Auriculares />
      <Control />
      <Accesorios />
      <Pared />
      <Sparkles count={30} scale={[6, 3, 4]} position={[0, 1.6, 0]} size={2} speed={0.3} color="#c4b5fd" />

      <Stars radius={60} depth={40} count={2500} factor={3} saturation={0.4} fade speed={0.6} />

      {/* Bloom: solo brillan los colores que superan 1 (luminanceThreshold). */}
      {calidadAlta && (
        <EffectComposer>
          <Bloom mipmapBlur luminanceThreshold={1} intensity={1.1} radius={0.7} />
        </EffectComposer>
      )}
    </>
  )
}
