import { lazy, Suspense, useMemo } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { elegirModoSolicitud, leerEntornoSolicitud } from '../../../sala/deteccion'
import { LimiteDeError } from '../../../shared/LimiteDeError'
import { FormularioSolicitud } from '../componentes/FormularioSolicitud'
import { FORMULARIO_VACIO, useCrearSolicitud } from '../useCrearSolicitud'

// La sala (canvas, mapa y gráficos) va en su propio archivo: solo se descarga si se va a mostrar.
const SalaJuego = lazy(() => import('../../../sala/SalaJuego'))

function FormularioClasico({ ofrecerSala }: { ofrecerSala: boolean }) {
  const navigate = useNavigate()
  const { crear, enviando, error } = useCrearSolicitud()

  return (
    <section aria-labelledby="titulo-nueva" className="mx-auto max-w-2xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <h1 id="titulo-nueva" className="text-2xl font-semibold tracking-tight">
          Nueva solicitud
        </h1>
        {ofrecerSala && (
          <Link to="/app/nueva?modo=sala" className="text-sm text-acento-fuerte underline-offset-4 hover:underline">
            Probar la sala
          </Link>
        )}
      </div>
      <div className="rounded-2xl border border-borde bg-superficie p-6">
        <FormularioSolicitud
          modo="crear"
          valoresIniciales={FORMULARIO_VACIO}
          enviando={enviando}
          error={error}
          onEnviar={crear}
          onCancelar={() => navigate('/app')}
        />
      </div>
    </section>
  )
}

function CargandoSala() {
  return (
    <div role="status" className="flex justify-center py-16 text-texto-suave">
      Abriendo la sala…
    </div>
  )
}

// "export default" porque React.lazy necesita un módulo con export por defecto.
export default function NuevaSolicitudPage() {
  // Se vuelve a decidir si cambia ?modo= (los botones "Usar formulario clásico" / "Probar la sala").
  const { search } = useLocation()
  const entorno = useMemo(() => leerEntornoSolicitud(search), [search])

  if (elegirModoSolicitud(entorno) === 'sala') {
    return (
      // Si la sala falla (descarga cortada, canvas que no anda), queda el formulario de siempre.
      <LimiteDeError alternativa={<FormularioClasico ofrecerSala={false} />}>
        <Suspense fallback={<CargandoSala />}>
          <SalaJuego />
        </Suspense>
      </LimiteDeError>
    )
  }

  // "Probar la sala" solo donde la sala tiene sentido: con canvas, fuera del monitor 3D y no en celulares.
  const ofrecerSala = entorno.tieneCanvas2D && !entorno.enIframe && !entorno.pantallaTactilChica
  return <FormularioClasico ofrecerSala={ofrecerSala} />
}
