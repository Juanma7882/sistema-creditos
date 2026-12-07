// Tarjetas grises con la misma forma que las reales: la página no "salta" cuando llegan los datos.
export function ListaEsqueleto() {
  return (
    <div role="status" aria-label="Cargando solicitudes" className="grid gap-4 sm:grid-cols-2">
      {[1, 2, 3, 4].map((n) => (
        <div key={n} className="animate-pulse rounded-2xl border border-borde bg-superficie p-5">
          <div className="mb-3 h-5 w-2/3 rounded bg-superficie-alta" />
          <div className="mb-5 h-4 w-1/3 rounded bg-superficie-alta" />
          <div className="grid grid-cols-2 gap-3">
            <div className="h-10 rounded bg-superficie-alta" />
            <div className="h-10 rounded bg-superficie-alta" />
            <div className="h-10 rounded bg-superficie-alta" />
            <div className="h-10 rounded bg-superficie-alta" />
          </div>
        </div>
      ))}
    </div>
  )
}
