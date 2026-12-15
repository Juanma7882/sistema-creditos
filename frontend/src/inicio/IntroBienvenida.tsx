import { useEffect, useState, type CSSProperties } from 'react'
import { fuenteCss, PALABRA, TIPOGRAFIA_INICIAL, TIPOGRAFIAS, type Tipografia } from './marca'

// Una vuelta por todas las tipografías dura 1,5 s.
const CAMBIO_MS = 1500 / TIPOGRAFIAS.length
// Aunque la escena cargue al toque, la intro queda al menos esto para que se lea.
const MINIMO_MS = 2500
// Si las fuentes tardan, no se espera más que esto para empezar a cambiarlas.
const ESPERA_FUENTES_MS = 1500
const SALIDA_MS = 700

// El mismo corazón pixelado del mural de la pared.
const CORAZON = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000']

function estilo({ familia, peso, estilo }: Tipografia): CSSProperties {
  return { fontFamily: `"${familia}", system-ui, sans-serif`, fontWeight: peso, fontStyle: estilo ?? 'normal' }
}

function CorazonPixel() {
  return (
    <svg
      viewBox="0 0 7 6"
      aria-hidden="true"
      shapeRendering="crispEdges"
      className="h-[4vw] min-h-8 w-auto animate-[latido_1.2s_ease-in-out_infinite] fill-[#60a5fa] drop-shadow-[0_0_14px_#3b82f6]"
    >
      {CORAZON.flatMap((fila, y) =>
        [...fila].map((c, x) => (c === '1' ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} /> : null)),
      )}
    </svg>
  )
}

/**
 * Pantalla de entrada: fondo negro, BIENVENIDOS cambiando de tipografía y un corazón que late.
 * Hace también de pantalla de carga: se va (fundido) cuando `listo` y pasó el mínimo.
 */
export function IntroBienvenida({ listo, onFin }: { listo: boolean; onFin: () => void }) {
  // -1 = todavía en la tipografía inicial.
  const [indice, setIndice] = useState(-1)
  const [minimoCumplido, setMinimoCumplido] = useState(false)
  const saliendo = listo && minimoCumplido

  useEffect(() => {
    const temporizador = setTimeout(() => setMinimoCumplido(true), MINIMO_MS)
    return () => clearTimeout(temporizador)
  }, [])

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    let cancelado = false
    let intervalo: ReturnType<typeof setInterval> | undefined
    const arrancar = () => {
      if (!cancelado) intervalo = setInterval(() => setIndice((i) => (i + 1) % TIPOGRAFIAS.length), CAMBIO_MS)
    }
    const cargas =
      'fonts' in document
        ? Promise.all([TIPOGRAFIA_INICIAL, ...TIPOGRAFIAS].map((f) => document.fonts.load(fuenteCss(f, 40))))
        : Promise.resolve()
    Promise.race([cargas, new Promise((r) => setTimeout(r, ESPERA_FUENTES_MS))]).then(arrancar, arrancar)
    return () => {
      cancelado = true
      clearInterval(intervalo)
    }
  }, [])

  useEffect(() => {
    if (!saliendo) return
    const temporizador = setTimeout(onFin, SALIDA_MS)
    return () => clearTimeout(temporizador)
  }, [saliendo, onFin])

  const tipografia = indice < 0 ? TIPOGRAFIA_INICIAL : TIPOGRAFIAS[indice]

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center gap-[2vw] bg-black transition-opacity ease-out ${
        saliendo ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{ transitionDuration: `${SALIDA_MS}ms` }}
    >
      <p
        style={estilo(tipografia)}
        className="text-[8vw] leading-none text-texto drop-shadow-[0_0_14px_#3b82f6] min-[1001px]:text-[3vw]"
      >
        {PALABRA}
      </p>
      <CorazonPixel />
      <p role="status" className="sr-only">
        Cargando experiencia
      </p>
    </div>
  )
}
