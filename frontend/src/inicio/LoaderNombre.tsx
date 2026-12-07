import { useEffect, useState } from 'react'

export const NOMBRE = 'Juan Fernández'

// Tipografías que ya trae el sistema: nada que descargar mientras se carga la escena.
const FUENTES = [
  'Georgia, serif',
  '"Courier New", monospace',
  'Impact, "Arial Black", sans-serif',
  '"Brush Script MT", "Segoe Script", cursive',
  '"Trebuchet MS", sans-serif',
  '"Lucida Console", Consolas, monospace',
  '"Palatino Linotype", Palatino, serif',
]

const CAMBIO_MS = 500

/**
 * Se muestra mientras se descarga el código 3D. Vive fuera de ese código a propósito:
 * aparece al instante, justo cuando hace falta.
 * Cada 500 ms cambia la tipografía; el "key" hace que React cree un elemento nuevo
 * y la animación de fundido (aparecer, en index.css) arranque de nuevo.
 */
export function LoaderNombre({ visible }: { visible: boolean }) {
  const [indice, setIndice] = useState(0)

  useEffect(() => {
    if (!visible) return
    const intervalo = setInterval(() => setIndice((i) => (i + 1) % FUENTES.length), CAMBIO_MS)
    return () => clearInterval(intervalo)
  }, [visible])

  return (
    <div
      aria-hidden={!visible}
      className={`fixed inset-0 z-40 flex flex-col items-center justify-center gap-6 bg-fondo transition-opacity duration-700 ${
        visible ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      <p
        key={indice}
        style={{ fontFamily: FUENTES[indice] }}
        className="animate-[aparecer_450ms_ease-out] text-5xl text-texto drop-shadow-[0_0_18px_var(--color-acento)] sm:text-7xl"
      >
        {NOMBRE}
      </p>
      <p role="status" className="text-sm tracking-[0.3em] text-texto-suave uppercase">
        Cargando experiencia
      </p>
    </div>
  )
}
