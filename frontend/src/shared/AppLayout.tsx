import { Suspense } from 'react'
import { Link, Outlet } from 'react-router'
import { LimiteDeError } from './LimiteDeError'

function CargandoPagina() {
  return (
    <div role="status" className="flex justify-center py-16 text-texto-suave">
      Cargando…
    </div>
  )
}

// Marco común de /app. El Suspense va acá adentro: mientras se descarga una página lazy,
// el encabezado queda fijo y solo el contenido muestra "Cargando…".
export function AppLayout() {
  return (
    <div className="min-h-screen">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded-lg focus:bg-acento focus:px-3 focus:py-2"
      >
        Saltar al contenido
      </a>
      <header className="border-b border-borde bg-superficie/60 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-4">
          <span aria-hidden="true" className="size-3 rounded-full bg-acento shadow-[0_0_12px_var(--color-acento)]" />
          <Link to="/app" className="text-lg font-semibold tracking-tight hover:text-acento-fuerte">
            Solicitudes de crédito
          </Link>
        </div>
      </header>
      <main id="contenido" className="mx-auto max-w-5xl px-4 py-8">
        <LimiteDeError>
          <Suspense fallback={<CargandoPagina />}>
            <Outlet />
          </Suspense>
        </LimiteDeError>
      </main>
    </div>
  )
}
