import { formatearMoneda, formatearTasa } from '../../../shared/formato'
import type { Solicitud } from '../tipos'

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div>
      <dt className="text-xs text-texto-suave">{etiqueta}</dt>
      <dd className="font-medium tabular-nums">{valor}</dd>
    </div>
  )
}

/** Los números de una solicitud: lo comparten la tarjeta de la lista y la ficha del expediente de la sala. */
export function DatosSolicitud({ solicitud: s, className = '' }: { solicitud: Solicitud; className?: string }) {
  return (
    <dl className={`grid grid-cols-2 gap-3 text-sm ${className}`}>
      <Dato etiqueta="Monto" valor={formatearMoneda(s.monto)} />
      <Dato etiqueta="Plazo y tasa" valor={`${s.plazoMeses} meses · ${formatearTasa(s.tasaAnual)}`} />
      <Dato etiqueta="Cuota mensual" valor={formatearMoneda(s.cuota)} />
      <Dato etiqueta="Total a pagar" valor={formatearMoneda(s.totalAPagar)} />
    </dl>
  )
}
