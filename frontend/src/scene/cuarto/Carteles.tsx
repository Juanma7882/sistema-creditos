import { useMemo } from 'react'
import { Color } from 'three'
import { crearTexturaTexto } from '../texturas'
import { useParpadeoNeon } from '../useParpadeoNeon'

// Colores fuera del componente: se crean una sola vez y no en cada render.
const ROSA = new Color(3, 0.6, 2.2)
const AZUL = new Color(1.2, 1.4, 3.2)

interface PropsCartel {
  texto: string
  ancho: number
  posicion: [number, number, number]
  color: Color
  fuente?: string
  caidasPorSegundo?: number
}

// Un cartel de neón: un plano con el texto como textura y un color > 1 para que brille.
function CartelNeon({ texto, ancho, posicion, color, fuente, caidasPorSegundo }: PropsCartel) {
  // useMemo: la textura se dibuja una sola vez, no en cada render.
  const { textura, aspecto } = useMemo(() => crearTexturaTexto(texto, { fuente }), [texto, fuente])
  const material = useParpadeoNeon(color, caidasPorSegundo)

  return (
    <mesh position={posicion}>
      <planeGeometry args={[ancho, ancho / aspecto]} />
      <meshBasicMaterial ref={material} map={textura} transparent toneMapped={false} depthWrite={false} />
    </mesh>
  )
}

export function Carteles() {
  return (
    <group>
      <CartelNeon
        texto="LEVEL UP"
        ancho={1.5}
        posicion={[1.65, 2.45, -1.47]}
        color={ROSA}
        fuente='bold italic {alto}px "Trebuchet MS", sans-serif'
        caidasPorSegundo={0.5}
      />
      <CartelNeon
        texto="PLAY. FOCUS. WIN. REPEAT."
        ancho={2.1}
        posicion={[-1.35, 2.2, -1.47]}
        color={AZUL}
        fuente='bold {alto}px "Courier New", monospace'
        caidasPorSegundo={0.2}
      />
    </group>
  )
}
