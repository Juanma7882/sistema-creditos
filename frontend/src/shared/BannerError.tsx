interface Props {
  mensaje: string
  onReintentar?: () => void
  onCerrar?: () => void
}

// role="alert" hace que el lector de pantalla lo anuncie apenas aparece.
export function BannerError({ mensaje, onReintentar, onCerrar }: Props) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-3 rounded-xl border border-peligro/40 bg-peligro/10 px-4 py-3 text-sm"
    >
      <span aria-hidden="true">⚠</span>
      <p className="flex-1">{mensaje}</p>
      {onReintentar && (
        <button
          type="button"
          onClick={onReintentar}
          className="rounded-lg bg-peligro/20 px-3 py-1.5 font-medium hover:bg-peligro/30 focus-visible:outline-2 focus-visible:outline-peligro"
        >
          Reintentar
        </button>
      )}
      {onCerrar && (
        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar aviso"
          className="rounded-lg px-2 py-1 text-texto-suave hover:text-texto"
        >
          ✕
        </button>
      )}
    </div>
  )
}
