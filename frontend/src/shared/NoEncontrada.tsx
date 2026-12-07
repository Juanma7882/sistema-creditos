import { Link } from 'react-router'

export function NoEncontrada() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-semibold">Esta página no existe</h1>
      <Link to="/app" className="rounded-lg bg-acento px-4 py-2 font-medium text-white hover:bg-acento-fuerte">
        Ir a las solicitudes
      </Link>
    </main>
  )
}
