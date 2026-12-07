import { lazy } from 'react'
import { Route, Routes } from 'react-router'
import { ListaPage } from './features/solicitudes/paginas/ListaPage'
import { Inicio } from './inicio/Inicio'
import { AppLayout } from './shared/AppLayout'
import { NoEncontrada } from './shared/NoEncontrada'

// Lazy loading por ruta: Vite genera un archivo .js aparte para cada import() dinámico.
// La lista, que es la pantalla de entrada, carga normal; los formularios (y Zod, que solo
// usan ellos) se descargan recién cuando alguien va a crear o editar.
// La escena 3D tiene su propio lazy() dentro de Inicio: /app nunca descarga three.js.
const NuevaSolicitudPage = lazy(() => import('./features/solicitudes/paginas/NuevaSolicitudPage'))
const EditarSolicitudPage = lazy(() => import('./features/solicitudes/paginas/EditarSolicitudPage'))

export function App() {
  return (
    <Routes>
      {/* Recorrido 3D (o versión simple) con acceso a la app. */}
      <Route path="/" element={<Inicio />} />
      <Route path="/app" element={<AppLayout />}>
        <Route index element={<ListaPage />} />
        <Route path="nueva" element={<NuevaSolicitudPage />} />
        <Route path=":id/editar" element={<EditarSolicitudPage />} />
      </Route>
      <Route path="*" element={<NoEncontrada />} />
    </Routes>
  )
}
