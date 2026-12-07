import { lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { ListaPage } from './features/solicitudes/paginas/ListaPage'
import { AppLayout } from './shared/AppLayout'
import { NoEncontrada } from './shared/NoEncontrada'

// Lazy loading por ruta: Vite genera un archivo .js aparte para cada import() dinámico.
// La lista, que es la pantalla de entrada, carga normal; los formularios (y Zod, que solo
// usan ellos) se descargan recién cuando alguien va a crear o editar.
// En la etapa 4 la escena 3D entra igual, con su propio lazy(): /app nunca descarga three.js.
const NuevaSolicitudPage = lazy(() => import('./features/solicitudes/paginas/NuevaSolicitudPage'))
const EditarSolicitudPage = lazy(() => import('./features/solicitudes/paginas/EditarSolicitudPage'))

export function App() {
  return (
    <Routes>
      {/* Hasta la etapa 4, la raíz lleva directo a la app. */}
      <Route path="/" element={<Navigate to="/app" replace />} />
      <Route path="/app" element={<AppLayout />}>
        <Route index element={<ListaPage />} />
        <Route path="nueva" element={<NuevaSolicitudPage />} />
        <Route path=":id/editar" element={<EditarSolicitudPage />} />
      </Route>
      <Route path="*" element={<NoEncontrada />} />
    </Routes>
  )
}
