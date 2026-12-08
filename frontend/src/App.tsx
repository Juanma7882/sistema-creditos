import { lazy } from 'react'
import { Route, Routes } from 'react-router'
import { PantallaPrincipal } from './features/solicitudes/paginas/PantallaPrincipal'
import { Inicio } from './inicio/Inicio'
import { AppLayout } from './shared/AppLayout'
import { NoEncontrada } from './shared/NoEncontrada'

// Lazy loading por ruta: Vite genera un archivo .js aparte para cada import() dinámico.
// La entrada (la sala, o la lista en modo clásico) carga normal, salvo el canvas de la sala,
// que tiene su propio lazy(); los formularios clásicos se descargan recién al crear o editar.
// La escena 3D tiene su propio lazy() dentro de Inicio: /app nunca descarga three.js.
const NuevaSolicitudPage = lazy(() => import('./features/solicitudes/paginas/NuevaSolicitudPage'))
const EditarSolicitudPage = lazy(() => import('./features/solicitudes/paginas/EditarSolicitudPage'))

export function App() {
  return (
    <Routes>
      {/* Recorrido 3D (o versión simple) con acceso a la app. */}
      <Route path="/" element={<Inicio />} />
      <Route path="/app" element={<AppLayout />}>
        <Route index element={<PantallaPrincipal />} />
        <Route path="nueva" element={<NuevaSolicitudPage />} />
        <Route path=":id/editar" element={<EditarSolicitudPage />} />
      </Route>
      <Route path="*" element={<NoEncontrada />} />
    </Routes>
  )
}
