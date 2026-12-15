import { Canvas } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { NOMBRE } from '../inicio/marca'
import { Escena } from './Escena'
import { EnlacesContacto } from '../shared/EnlacesContacto'
import { SaludoEscrito } from '../shared/SaludoEscrito'
import { LLEGADA_ARBOL, TRAMO_MONITOR } from './recorrido'

type Seccion = 'cuarto' | 'monitor' | 'girando' | 'final'

function seccionDe(progreso: number): Seccion {
  if (progreso < TRAMO_MONITOR.desde) return 'cuarto'
  if (progreso <= TRAMO_MONITOR.hasta) return 'monitor'
  if (progreso < LLEGADA_ARBOL) return 'girando'
  return 'final'
}

const LEYENDAS: Record<Seccion, string> = {
  cuarto: 'Scrolleá para entrar ↓',
  monitor: 'Esta es la app real: probala acá mismo. Seguí scrolleando ↓',
  girando: '↓',
  final: 'Clic en el árbol para volver a armarlo',
}

/**
 * El canvas queda fijo y un bloque alto genera el scroll nativo del navegador.
 * El progreso (0 a 1) se guarda en una ref y no en estado: cambia en cada scroll y la escena
 * lo lee en cada frame sin re-renderizar React. Solo la sección actual es estado,
 * porque cambia pocas veces y sí modifica lo que se ve en el HTML.
 */
export default function Experiencia({ onLista }: { onLista: () => void }) {
  const progreso = useRef(0)
  const [seccion, setSeccion] = useState<Seccion>('cuarto')

  useEffect(() => {
    window.scrollTo(0, 0)
    function leerScroll() {
      const maximo = document.documentElement.scrollHeight - window.innerHeight
      progreso.current = maximo > 0 ? window.scrollY / maximo : 0
      setSeccion(seccionDe(progreso.current)) // si es la misma sección, React no re-renderiza
    }
    window.addEventListener('scroll', leerScroll, { passive: true })
    window.addEventListener('resize', leerScroll)
    return () => {
      window.removeEventListener('scroll', leerScroll)
      window.removeEventListener('resize', leerScroll)
      window.scrollTo(0, 0) // al ir a /app, que no arranque scrolleada
    }
  }, [])

  return (
    <>
      <h1 className="sr-only">{NOMBRE}: presentación en 3D con la app de solicitudes de crédito</h1>

      {/* Sin aria-hidden: el Html de drei pone acá adentro el iframe de la app, que tiene que ser accesible. */}
      <div className="fixed inset-0">
        <Canvas dpr={[1, 1.5]} camera={{ fov: 45, position: [0.3, 1.75, 4.2] }} onCreated={onLista}>
          <Escena progreso={progreso} />
        </Canvas>
      </div>

      {/* El saludo se escribe al llegar al árbol (se vuelve a montar cada vez que se llega). */}
      {seccion === 'final' && (
        <SaludoEscrito className="pointer-events-none fixed inset-x-0 top-[4%] z-20 mx-auto w-[min(90vw,46rem)]" />
      )}

      {/* Solo genera el largo del scroll: 7 pantallas de alto. */}
      <div style={{ height: '700vh' }} />

      <Link
        to="/app"
        className="fixed top-4 right-4 z-30 rounded-full border border-borde bg-fondo/70 px-4 py-2 text-sm backdrop-blur hover:border-acento"
      >
        {seccion === 'final' ? 'Ir a la app →' : 'Saltar intro'}
      </Link>

      {/* Al final del recorrido: Portfolio, LinkedIn y GitHub, encima de la leyenda. */}
      {seccion === 'final' && <EnlacesContacto className="pointer-events-none fixed inset-x-0 bottom-14 z-30 px-4" />}

      {LEYENDAS[seccion] && (
        <p className="pointer-events-none fixed inset-x-0 bottom-6 z-30 text-center text-sm text-texto-suave">
          {LEYENDAS[seccion]}
        </p>
      )}
    </>
  )
}
