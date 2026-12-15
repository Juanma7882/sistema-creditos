import { lazy, Suspense, useState } from 'react'
import { LimiteDeError } from '../shared/LimiteDeError'
import { elegirModo, leerEntorno } from './deteccion'
import { IntroBienvenida } from './IntroBienvenida'
import { VersionSimple } from './VersionSimple'

// El chunk más pesado de la app (three.js + la escena). Solo se descarga si se va a mostrar.
const Experiencia = lazy(() => import('../scene/Experiencia'))

export function Inicio() {
  // Se decide una sola vez, al montar.
  const [modo] = useState(() => elegirModo(leerEntorno()))
  // La intro hace también de pantalla de carga: no termina de abrirse hasta que la escena está lista.
  const [escenaLista, setEscenaLista] = useState(modo !== '3d')
  const [introTerminada, setIntroTerminada] = useState(false)

  return (
    <>
      {modo === '3d' ? (
        // Si el 3D falla (WebGL, descarga cortada), se cae a la versión simple en vez de romper la página.
        <LimiteDeError alternativa={<VersionSimple />} onError={() => setEscenaLista(true)}>
          <Suspense fallback={null}>
            <Experiencia onLista={() => setEscenaLista(true)} />
          </Suspense>
        </LimiteDeError>
      ) : (
        <VersionSimple />
      )}
      {!introTerminada && <IntroBienvenida listo={escenaLista} onFin={() => setIntroTerminada(true)} />}
    </>
  )
}
