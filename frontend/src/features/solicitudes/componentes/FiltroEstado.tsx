import type { EstadoSolicitud } from '../tipos'

const OPCIONES: { valor: EstadoSolicitud | undefined; texto: string }[] = [
  { valor: undefined, texto: 'Todas' },
  { valor: 'PENDIENTE', texto: 'Pendientes' },
  { valor: 'APROBADA', texto: 'Aprobadas' },
  { valor: 'RECHAZADA', texto: 'Rechazadas' },
]

interface Props {
  valor: EstadoSolicitud | undefined
  onCambiar: (estado: EstadoSolicitud | undefined) => void
}

// aria-pressed le dice al lector de pantalla cuál de los botones está activo.
export function FiltroEstado({ valor, onCambiar }: Props) {
  return (
    <div role="group" aria-label="Filtrar por estado" className="flex flex-wrap gap-2">
      {OPCIONES.map((opcion) => {
        const activo = opcion.valor === valor
        return (
          <button
            key={opcion.texto}
            type="button"
            aria-pressed={activo}
            onClick={() => onCambiar(opcion.valor)}
            className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
              activo
                ? 'border-acento bg-acento/20 text-texto'
                : 'border-borde text-texto-suave hover:border-acento/60 hover:text-texto'
            }`}
          >
            {opcion.texto}
          </button>
        )
      })}
    </div>
  )
}
