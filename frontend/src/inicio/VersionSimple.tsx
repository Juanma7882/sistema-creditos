import { Link } from 'react-router'
import { EnlacesContacto } from '../shared/EnlacesContacto'
import { SaludoEscrito } from '../shared/SaludoEscrito'
import { NOMBRE } from './marca'

/**
 * Versión sin 3D para celulares, equipos lentos, "reducir movimiento" o sin WebGL.
 * Mismo mensaje y mismo acceso a la app, sin descargar three.js.
 */
export function VersionSimple() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-[radial-gradient(ellipse_at_top,#1e3a8a,var(--color-fondo)_65%)] px-6 text-center">
      <div className="space-y-3">
        <p className="text-sm tracking-[0.35em] text-acento-fuerte uppercase">Level up</p>
        <h1 className="text-4xl font-bold drop-shadow-[0_0_16px_var(--color-acento)] sm:text-6xl">{NOMBRE}</h1>
        <p className="font-mono text-sm tracking-widest text-texto-suave">pensar. CREAR. probar. repetir.</p>
      </div>

      <p className="max-w-md text-texto-suave">
        Mini feature full stack de solicitudes de crédito: Spring Boot, PostgreSQL y React.
      </p>

      <Link
        to="/app"
        className="rounded-xl bg-acento px-6 py-3 font-semibold text-white shadow-[0_0_30px_-6px_var(--color-acento)] hover:bg-acento-fuerte"
      >
        Entrar a la app
      </Link>

      <EnlacesContacto />

      <SaludoEscrito className="w-full max-w-md" />
    </main>
  )
}
