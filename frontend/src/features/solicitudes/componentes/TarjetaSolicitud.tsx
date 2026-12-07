import { Link } from 'react-router'
import { formatearFecha, formatearMoneda, formatearTasa } from '../../../shared/formato'
import type { Solicitud } from '../tipos'
import { InsigniaEstado } from './InsigniaEstado'

interface Props {
  solicitud: Solicitud
  borrando: boolean
  onBorrar: (solicitud: Solicitud) => void
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div>
      <dt className="text-xs text-texto-suave">{etiqueta}</dt>
      <dd className="font-medium tabular-nums">{valor}</dd>
    </div>
  )
}

export function TarjetaSolicitud({ solicitud, borrando, onBorrar }: Props) {
  const s = solicitud
  return (
    <article
      aria-labelledby={`solicitud-${s.id}`}
      className="flex w-full flex-col rounded-2xl border border-borde bg-superficie p-5 transition-colors hover:border-acento/50"
    >
      <div className="mb-1 flex items-start justify-between gap-3">
        <h2 id={`solicitud-${s.id}`} className="font-semibold">
          {s.nombreSolicitante}
        </h2>
        <InsigniaEstado estado={s.estado} />
      </div>
      <p className="mb-4 text-sm text-texto-suave">
        DNI {s.dni} · {formatearFecha(s.fechaCreacion)}
      </p>

      <dl className="mb-5 grid grid-cols-2 gap-3 text-sm">
        <Dato etiqueta="Monto" valor={formatearMoneda(s.monto)} />
        <Dato etiqueta="Plazo y tasa" valor={`${s.plazoMeses} meses · ${formatearTasa(s.tasaAnual)}`} />
        <Dato etiqueta="Cuota mensual" valor={formatearMoneda(s.cuota)} />
        <Dato etiqueta="Total a pagar" valor={formatearMoneda(s.totalAPagar)} />
      </dl>

      <div className="mt-auto flex items-center gap-2">
        {s.estado === 'PENDIENTE' ? (
          <Link
            to={`/app/${s.id}/editar`}
            className="rounded-lg border border-borde px-3 py-1.5 text-sm hover:border-acento hover:text-acento-fuerte"
          >
            Editar<span className="sr-only"> la solicitud de {s.nombreSolicitante}</span>
          </Link>
        ) : (
          <span className="text-xs text-texto-suave">Solo se editan las pendientes</span>
        )}
        <button
          type="button"
          onClick={() => onBorrar(s)}
          disabled={borrando}
          className="ml-auto rounded-lg px-3 py-1.5 text-sm text-peligro hover:bg-peligro/10 disabled:opacity-50"
        >
          {borrando ? 'Borrando…' : 'Borrar'}
          <span className="sr-only"> la solicitud de {s.nombreSolicitante}</span>
        </button>
      </div>
    </article>
  )
}
