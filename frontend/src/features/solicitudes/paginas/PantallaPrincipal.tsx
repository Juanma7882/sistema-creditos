import { lazy, Suspense, useMemo } from 'react'
import { useLocation } from 'react-router'
import { elegirModoSolicitud, leerEntornoSolicitud, puedeOfrecerSala } from '../../../sala/deteccion'
import { LimiteDeError } from '../../../shared/LimiteDeError'
import { ListaPage } from './ListaPage'

// La sala (canvas, mapa y gráficos) va en su propio archivo: solo se descarga si se va a mostrar.
const SalaJuego = lazy(() => import('../../../sala/SalaJuego'))

function CargandoSala() {
  return (
    <div role="status" className="flex justify-center py-16 text-texto-suave">
      Abriendo la sala…
    </div>
  )
}

/**
 * Entrada de /app. Donde la sala se puede jugar, la app es la sala: en el salón se crea la
 * solicitud (la mesa) y en la oficina se gestionan (el escritorio). Si no, la lista de siempre.
 */
export function PantallaPrincipal() {
  const { search } = useLocation()
  const entorno = useMemo(() => leerEntornoSolicitud(search), [search])

  if (elegirModoSolicitud(entorno) === 'sala') {
    return (
      // Si la sala falla (descarga cortada, canvas que no anda), queda la lista.
      <LimiteDeError alternativa={<ListaPage ofrecerSala={false} />}>
        <Suspense fallback={<CargandoSala />}>
          <SalaJuego />
        </Suspense>
      </LimiteDeError>
    )
  }

  return <ListaPage ofrecerSala={puedeOfrecerSala(entorno)} />
}
