import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  type Group,
  type InstancedMesh,
  LatheGeometry,
  type Mesh,
  type MeshStandardMaterial,
  Object3D,
  Plane,
  type PointLight,
  Shape,
  Vector2,
  Vector3,
} from 'three'
import { ARBOL } from '../cuarto/medidas'
import { INICIO_ARBOL } from '../recorrido'
import {
  ALTURA,
  BASE,
  COLOR_COMETA,
  crearPiezas,
  cuantasAparecieron,
  DURACION_ARMADO,
  perfil,
  posicionCometa,
  RADIO,
  TIRAS,
  VERDES,
  type Luz,
} from './modeloArbol'

const limitar = (v: number) => Math.min(1, Math.max(0, v))
const suave = (x: number) => -(Math.cos(Math.PI * x) - 1) / 2
// Pasa un poquito de 1 y vuelve: hace que las cosas "salten" al aparecer.
const rebote = (x: number) => 1 + 2.70158 * (x - 1) ** 3 + 1.70158 * (x - 1) ** 2

// Las luces multiplican su color por más de 1: así superan el umbral del bloom y brillan.
const BRILLO_TIRA = 2.4
const BRILLO_SUELTAS = 1.7

/** Punto blanco difuminado: la textura de cada luz (el color lo pone cada vértice). */
function crearDestello() {
  const lienzo = document.createElement('canvas')
  lienzo.width = lienzo.height = 64
  const ctx = lienzo.getContext('2d')!
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.15, 'rgba(255,255,255,.9)')
  g.addColorStop(0.35, 'rgba(255,255,255,.35)')
  g.addColorStop(0.65, 'rgba(255,255,255,.08)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 64)
  return new CanvasTexture(lienzo)
}

function geometriaLuces(luces: Luz[]) {
  const geometria = new BufferGeometry()
  geometria.setAttribute('position', new BufferAttribute(new Float32Array(luces.flatMap((l) => l.posicion)), 3))
  geometria.setAttribute('color', new BufferAttribute(new Float32Array(luces.length * 3), 3))
  geometria.setDrawRange(0, 0)
  return geometria
}

// Cada luz titila a su ritmo; se escribe el color directo en el buffer (sin crear objetos por frame).
function titilar(geometria: BufferGeometry, luces: Luz[], visibles: number, t: number, brillo: number) {
  const colores = geometria.getAttribute('color') as BufferAttribute
  const datos = colores.array as Float32Array
  for (let i = 0; i < visibles; i++) {
    const luz = luces[i]
    const k = brillo * (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * luz.velocidad + luz.fase)))
    datos[i * 3] = luz.color[0] * k
    datos[i * 3 + 1] = luz.color[1] * k
    datos[i * 3 + 2] = luz.color[2] * k
  }
  colores.needsUpdate = true
  geometria.setDrawRange(0, visibles)
}

function crearEstrella() {
  const forma = new Shape()
  for (let i = 0; i <= 10; i++) {
    const radio = i % 2 === 0 ? 0.12 : 0.05
    const angulo = Math.PI / 2 + (i * Math.PI) / 5
    if (i === 0) forma.moveTo(Math.cos(angulo) * radio, Math.sin(angulo) * radio)
    else forma.lineTo(Math.cos(angulo) * radio, Math.sin(angulo) * radio)
  }
  return forma
}

function Regalo({ posicion, tam, color, giro }: { posicion: [number, number]; tam: number; color: string; giro: number }) {
  return (
    <group position={[posicion[0], tam / 2, posicion[1]]} rotation-y={giro}>
      <mesh>
        <boxGeometry args={[tam, tam, tam]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      <mesh>
        <boxGeometry args={[tam + 0.004, tam + 0.004, tam * 0.18]} />
        <meshStandardMaterial color="#e8c15a" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh>
        <boxGeometry args={[tam * 0.18, tam + 0.004, tam + 0.004]} />
        <meshStandardMaterial color="#e8c15a" metalness={0.6} roughness={0.3} />
      </mesh>
    </group>
  )
}

/**
 * Árbol de Navidad 3D a la derecha del escritorio. No está hasta que la cámara deja el monitor
 * (INICIO_ARBOL): ahí aparece la maceta y el árbol se arma solo mientras la cámara gira hacia él.
 * Las piezas se calculan una vez; "armarlo" es ir dibujando más de cada lista (setDrawRange / count),
 * y el follaje oscuro de adentro se va descubriendo de abajo hacia arriba con un plano de recorte.
 * Un clic en el árbol lo vuelve a armar.
 */
export function Arbol({ progreso }: { progreso: RefObject<number> }) {
  const reloj = useThree((estado) => estado.clock)

  const grupo = useRef<Group>(null)
  const giratorio = useRef<Group>(null)
  const adornos = useRef<InstancedMesh>(null)
  const estrella = useRef<Mesh>(null)
  const luz = useRef<PointLight>(null)
  const inicio = useRef(0)
  const activo = useRef(false)
  const velocidadGiro = useRef(0.9)
  const follaje = useRef<MeshStandardMaterial>(null)

  const recursos = useMemo(() => {
    const piezas = crearPiezas()

    // Agujas: un solo LineSegments (una llamada de dibujo para miles de agujas).
    const agujas = new BufferGeometry()
    agujas.setAttribute('position', new BufferAttribute(new Float32Array(piezas.agujas.flatMap((a) => [...a.desde, ...a.hasta])), 3))
    agujas.setAttribute('color', new BufferAttribute(new Float32Array(piezas.agujas.flatMap((a) => [...VERDES[a.verde], ...VERDES[a.verde]])), 3))
    agujas.setDrawRange(0, 0)

    // Follaje oscuro de adentro, con la silueta escalonada del perfil: hace que el árbol se vea lleno.
    const silueta = [new Vector2(0, BASE)]
    for (let h = 0; h <= 1.0001; h += 0.01) silueta.push(new Vector2(perfil(h) * RADIO * 0.88, BASE + h * ALTURA))
    const cuerpo = new LatheGeometry(silueta, 48)

    const cometas = new BufferGeometry()
    cometas.setAttribute('position', new BufferAttribute(new Float32Array(TIRAS * 3), 3))

    return {
      piezas,
      agujas,
      cuerpo,
      cometas,
      lucesTira: geometriaLuces(piezas.lucesTira),
      lucesSueltas: geometriaLuces(piezas.lucesSueltas),
      destello: crearDestello(),
      estrella: crearEstrella(),
    }
  }, [])

  useEffect(() => {
    const { agujas, cuerpo, cometas, lucesTira, lucesSueltas, destello } = recursos
    return () => [agujas, cuerpo, cometas, lucesTira, lucesSueltas, destello].forEach((r) => r.dispose())
  }, [recursos])

  // Los adornos son esferas instanciadas: posición y color se cargan una vez.
  useLayoutEffect(() => {
    const malla = adornos.current
    if (!malla) return
    const auxiliar = new Object3D()
    const color = new Color()
    recursos.piezas.adornos.forEach((adorno, i) => {
      auxiliar.position.set(...adorno.posicion)
      auxiliar.scale.setScalar(adorno.tam)
      auxiliar.updateMatrix()
      malla.setMatrixAt(i, auxiliar.matrix)
      malla.setColorAt(i, color.setRGB(...adorno.color))
    })
    malla.count = 0
    malla.instanceMatrix.needsUpdate = true
  }, [recursos])

  // Plano de recorte del follaje: deja verlo solo por debajo de cierta altura (en coordenadas del mundo).
  useLayoutEffect(() => {
    if (follaje.current) follaje.current.clippingPlanes = [new Plane(new Vector3(0, -1, 0), 0)]
  }, [])

  function armarDeNuevo() {
    inicio.current = reloj.elapsedTime
  }

  useFrame(({ gl }, delta) => {
    gl.localClippingEnabled = true // sin esto, los planos de recorte se ignoran
    const g = grupo.current
    if (!g) return

    // Aparece al dejar el monitor y se arma desde cero cada vez que se vuelve.
    const debeVerse = progreso.current >= INICIO_ARBOL
    if (debeVerse !== activo.current) {
      activo.current = debeVerse
      g.visible = debeVerse
      if (debeVerse) armarDeNuevo()
    }
    if (!debeVerse) return

    const t = reloj.elapsedTime
    const avance = limitar((t - inicio.current) / DURACION_ARMADO)
    const armado = avance >= 1 ? 2 : suave(avance) * 1.06
    const { piezas } = recursos

    // Gira rápido mientras se arma y después más lento.
    velocidadGiro.current += ((avance < 1 ? 0.9 : 0.3) - velocidadGiro.current) * delta * 0.8
    if (giratorio.current) giratorio.current.rotation.y += velocidadGiro.current * delta

    recursos.agujas.setDrawRange(0, cuantasAparecieron(piezas.agujas, armado) * 2)
    titilar(recursos.lucesTira, piezas.lucesTira, cuantasAparecieron(piezas.lucesTira, armado), t, BRILLO_TIRA)
    titilar(recursos.lucesSueltas, piezas.lucesSueltas, cuantasAparecieron(piezas.lucesSueltas, armado), t, BRILLO_SUELTAS)
    if (adornos.current) adornos.current.count = cuantasAparecieron(piezas.adornos, armado)

    if (follaje.current?.clippingPlanes?.length) {
      follaje.current.clippingPlanes[0].constant = g.position.y + BASE + Math.min(1, armado * 0.95) * ALTURA
    }

    // Cabezas de las cometas que suben en espiral armando el árbol.
    const posiciones = recursos.cometas.getAttribute('position') as BufferAttribute
    for (let tira = 0; tira < TIRAS; tira++) posiciones.setXYZ(tira, ...posicionCometa(tira, armado))
    posiciones.needsUpdate = true
    recursos.cometas.setDrawRange(0, avance < 1 ? TIRAS : 0)

    // La estrella salta al terminar el armado.
    if (estrella.current) {
      const k = rebote(limitar((t - inicio.current - DURACION_ARMADO) / 0.8))
      estrella.current.visible = avance >= 1
      estrella.current.scale.setScalar(Math.max(0.001, k))
    }
    if (luz.current) luz.current.intensity = 3 * Math.min(1, armado)
  })

  return (
    <group ref={grupo} position={ARBOL.posicion} visible={false}>
      {/* Maceta y tronco */}
      <mesh position={[0, 0.09, 0]}>
        <cylinderGeometry args={[0.2, 0.16, 0.18, 24]} />
        <meshStandardMaterial color="#4a1426" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.05, 0.06, 0.08, 12]} />
        <meshStandardMaterial color="#4a2a16" roughness={0.9} />
      </mesh>

      <group ref={giratorio}>
        <mesh
          geometry={recursos.cuerpo}
          onClick={(e) => {
            e.stopPropagation()
            armarDeNuevo()
          }}
          onPointerOver={() => (document.body.style.cursor = 'pointer')}
          onPointerOut={() => (document.body.style.cursor = '')}
        >
          <meshStandardMaterial color="#061a0e" roughness={0.9} ref={follaje} />
        </mesh>

        <lineSegments geometry={recursos.agujas}>
          <lineBasicMaterial vertexColors />
        </lineSegments>

        <instancedMesh ref={adornos} args={[undefined, undefined, recursos.piezas.adornos.length]}>
          <sphereGeometry args={[1, 16, 12]} />
          <meshStandardMaterial metalness={0.55} roughness={0.25} />
        </instancedMesh>

        <points geometry={recursos.lucesTira}>
          <pointsMaterial
            size={0.1}
            map={recursos.destello}
            vertexColors
            transparent
            depthWrite={false}
            blending={AdditiveBlending}
            toneMapped={false}
          />
        </points>
        <points geometry={recursos.lucesSueltas}>
          <pointsMaterial
            size={0.05}
            map={recursos.destello}
            vertexColors
            transparent
            depthWrite={false}
            blending={AdditiveBlending}
            toneMapped={false}
          />
        </points>
        <points geometry={recursos.cometas}>
          <pointsMaterial
            size={0.22}
            map={recursos.destello}
            color={COLOR_COMETA.map((c) => c * 3) as [number, number, number]}
            transparent
            depthWrite={false}
            blending={AdditiveBlending}
            toneMapped={false}
          />
        </points>

        <mesh ref={estrella} position={[0, BASE + ALTURA + 0.06, 0]} visible={false}>
          <extrudeGeometry args={[recursos.estrella, { depth: 0.03, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 }]} />
          <meshStandardMaterial color="#ffd46e" emissive="#ffb84a" emissiveIntensity={2.2} toneMapped={false} />
        </mesh>
      </group>

      {/* Luz cálida del árbol: tiñe el piso y el costado del escritorio. */}
      <pointLight ref={luz} position={[0, 1.1, 1]} color="#ffb070" intensity={0} distance={3.5} />

      <Regalo posicion={[-0.55, 0.35]} tam={0.24} color="#9c1430" giro={0.4} />
      <Regalo posicion={[0.45, 0.5]} tam={0.18} color="#2c4a9c" giro={-0.3} />
    </group>
  )
}
