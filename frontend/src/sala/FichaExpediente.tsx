import { DatosSolicitud } from '../features/solicitudes/componentes/DatosSolicitud'
import { InsigniaEstado } from '../features/solicitudes/componentes/InsigniaEstado'
import type { EstadoSolicitud, Solicitud } from '../features/solicitudes/tipos'
import { formatearFecha } from '../shared/formato'

export type Decision = Exclude<EstadoSolicitud, 'PENDIENTE'>

interface Props {
  solicitud: Solicitud
  recienDecidida: boolean // el sello entra con un golpe en vez de estar quieto
  ocupada: boolean // hay un pedido en curso para esta ficha
  onDecidir: (solicitud: Solicitud, decision: Decision) => void
  onEditar: (solicitud: Solicitud) => void
  onBorrar: (solicitud: Solicitud) => void
}

const BOTON = 'rounded-md border px-3 py-1.5 text-sm font-medium disabled:opacity-50'

/** Una solicitud como ficha de papel. Las decididas llevan el sello y solo se pueden borrar. */
export function FichaExpediente({ solicitud: s, recienDecidida, ocupada, onDecidir, onEditar, onBorrar }: Props) {
  const pendiente = s.estado === 'PENDIENTE'
  const aQuien = <span className="sr-only">la solicitud de {s.nombreSolicitante}</span>

  return (
    <article aria-labelledby={`ficha-${s.id}`} className="ficha relative flex flex-col">
      <div className="mb-1 flex items-start justify-between gap-3">
        <h3 id={`ficha-${s.id}`} className="font-semibold">
          {s.nombreSolicitante}
        </h3>
        <InsigniaEstado estado={s.estado} />
      </div>
      <p className="mb-3 text-sm text-texto-suave">
        DNI {s.dni} · {formatearFecha(s.fechaCreacion)}
      </p>
      <DatosSolicitud solicitud={s} className="mb-4" />

      {!pendiente && (
        <span
          aria-hidden="true"
          className={`sello ${s.estado === 'APROBADA' ? 'sello-aprobada' : 'sello-rechazada'} ${
            recienDecidida ? 'sello-nuevo' : ''
          }`}
        >
          {s.estado}
        </span>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-2">
        {pendiente && (
          <>
            <button
              type="button"
              disabled={ocupada}
              onClick={() => onDecidir(s, 'APROBADA')}
              className={`${BOTON} border-exito/60 text-exito hover:bg-exito/10`}
            >
              Aprobar{' '}
              {aQuien}
            </button>
            <button
              type="button"
              disabled={ocupada}
              onClick={() => onDecidir(s, 'RECHAZADA')}
              className={`${BOTON} border-peligro/60 text-peligro hover:bg-peligro/10`}
            >
              Rechazar{' '}
              {aQuien}
            </button>
            <button
              type="button"
              disabled={ocupada}
              onClick={() => onEditar(s)}
              className={`${BOTON} border-borde hover:border-acento`}
            >
              Editar{' '}
              {aQuien}
            </button>
          </>
        )}
        <button
          type="button"
          disabled={ocupada}
          onClick={() => onBorrar(s)}
          className="ml-auto rounded-md px-3 py-1.5 text-sm text-peligro hover:bg-peligro/10 disabled:opacity-50"
        >
          Borrar{' '}
          {aQuien}
        </button>
      </div>
    </article>
  )
}
