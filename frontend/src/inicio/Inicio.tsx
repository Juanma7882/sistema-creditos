import { lazy, Suspense, useEffect, useState } from 'react'
import { LimiteDeError } from '../shared/LimiteDeError'
import { elegirModo, leerEntorno } from './deteccion'
import { LoaderNombre } from './LoaderNombre'
import { VersionSimple } from './VersionSimple'

// El chunk más pesado de la app (three.js + la escena). Solo se descarga si se va a mostrar.
const Experiencia = lazy(() => import('../scene/Experiencia'))

// Aunque la escena cargue al toque, el loader queda un mínimo para que se vea el nombre.
const LOADER_MINIMO_MS = 2500

function Inicio3D() {
  const [escenaLista, setEscenaLista] = useState(false)
  const [tiempoCumplido, setTiempoCumplido] = useState(false)

  useEffect(() => {
    const temporizador = setTimeout(() => setTiempoCumplido(true), LOADER_MINIMO_MS)
    return () => clearTimeout(temporizador)
  }, [])

  return (
    <>
      {/* Si el 3D falla (WebGL, descarga cortada), se cae a la versión simple en vez de romper la página. */}
      <LimiteDeError alternativa={<VersionSimple />} onError={() => setEscenaLista(true)}>
        <Suspense fallback={null}>
          <Experiencia onLista={() => setEscenaLista(true)} />
        </Suspense>
      </LimiteDeError>
      <LoaderNombre visible={!(escenaLista && tiempoCumplido)} />
    </>
  )
}

export function Inicio() {
  // Se decide una sola vez, al montar.
  const [modo] = useState(() => elegirModo(leerEntorno()))
  return modo === '3d' ? <Inicio3D /> : <VersionSimple />
}
