import { useMemo } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { elegirModoSolicitud, leerEntornoSolicitud, puedeOfrecerSala } from '../../../sala/deteccion'
import { FormularioSolicitud } from '../componentes/FormularioSolicitud'
import { FORMULARIO_VACIO, useCrearSolicitud } from '../useCrearSolicitud'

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
          <Link to="/app?modo=sala" className="text-sm text-acento-fuerte underline-offset-4 hover:underline">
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

// "export default" porque React.lazy necesita un módulo con export por defecto.
export default function NuevaSolicitudPage() {
  // Se vuelve a decidir si cambia ?modo= (los botones "Usar formulario clásico" / "Probar la sala").
  const { search } = useLocation()
  const entorno = useMemo(() => leerEntornoSolicitud(search), [search])

  // Donde se juega, la solicitud se hace en la sala, que es la entrada de /app.
  if (elegirModoSolicitud(entorno) === 'sala') return <Navigate to={{ pathname: '/app', search }} replace />

  return <FormularioClasico ofrecerSala={puedeOfrecerSala(entorno)} />
}
