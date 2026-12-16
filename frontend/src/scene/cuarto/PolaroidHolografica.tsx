import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { Group, ShaderMaterial, Texture } from 'three'

/**
 * Polaroid "holográfica": la foto lleva un brillo tornasolado que se mueve, un reflejo que la
 * barre en diagonal y líneas de escaneo; el reflejo pasa de 1 y el bloom de la escena lo hace
 * brillar. El marco blanco de la polaroid se mantiene, sin borde luminoso. Además flota despegada
 * de la pared, se inclina despacio y crece un poco con el mouse encima. Al tocarla se abre "url" en otra pestaña.
 */

const VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const FRAGMENT = /* glsl */ `
  uniform sampler2D mapa;
  uniform float tiempo;
  uniform float foco;
  varying vec2 vUv;

  void main() {
    vec3 base = texture2D(mapa, vUv).rgb;

    // Tornasol: el tono cambia con la posición y con el tiempo, como una lámina holográfica.
    float tono = fract(vUv.x * 0.9 + vUv.y * 0.7 + tiempo * 0.12);
    vec3 arcoiris = 0.5 + 0.5 * cos(6.2832 * (tono + vec3(0.0, 0.33, 0.67)));

    // Reflejo: una franja diagonal que cruza la foto cada pocos segundos.
    float franja = fract((vUv.x + vUv.y) * 0.5 - tiempo * 0.22) * 1.8 - 0.4;
    float reflejo = smoothstep(0.14, 0.0, abs(franja));

    // Líneas de escaneo que bajan.
    float escaneo = 0.88 + 0.12 * sin(vUv.y * 320.0 - tiempo * 10.0);

    vec3 color = base * escaneo * 0.78;
    color += arcoiris * (0.12 + 0.12 * foco);
    color += arcoiris * reflejo * (1.1 + 0.6 * foco);

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`

interface Props {
  textura: Texture
  url: string
  posicion: [number, number, number]
  giro: number
  tamano: [number, number]
}

export function PolaroidHolografica({ textura, url, posicion, giro, tamano }: Props) {
  const grupo = useRef<Group>(null)
  const foto = useRef<ShaderMaterial>(null)
  const encima = useRef(false)
  const foco = useRef(0)

  const uniformsFoto = useMemo(() => ({ mapa: { value: textura }, tiempo: { value: 0 }, foco: { value: 0 } }), [textura])

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime
    // El foco sube y baja suave hacia 1 o 0 según el mouse, sin saltos.
    foco.current += ((encima.current ? 1 : 0) - foco.current) * Math.min(1, delta * 8)
    if (foto.current) {
      foto.current.uniforms.tiempo.value = t
      foto.current.uniforms.foco.value = foco.current
    }
    if (grupo.current) {
      grupo.current.position.y = posicion[1] + Math.sin(t * 1.3) * 0.012
      grupo.current.rotation.y = Math.sin(t * 0.7) * 0.18
      grupo.current.rotation.x = Math.sin(t * 0.9) * 0.06
      grupo.current.scale.setScalar(1 + foco.current * 0.15)
    }
  })

  return (
    <group ref={grupo} position={posicion} rotation-z={giro}>
      <mesh
        onClick={(e) => {
          e.stopPropagation()
          window.open(url, '_blank', 'noopener,noreferrer')
        }}
        onPointerOver={() => {
          encima.current = true
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          encima.current = false
          document.body.style.cursor = ''
        }}
      >
        <planeGeometry args={tamano} />
        <shaderMaterial
          ref={foto}
          vertexShader={VERTEX}
          fragmentShader={FRAGMENT}
          uniforms={uniformsFoto}
          toneMapped={false}
        />
      </mesh>
    </group>
  )
}
