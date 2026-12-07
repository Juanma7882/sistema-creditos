import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { ALTO_LOGICO, ANCHO_LOGICO, calcularCamara, dibujar } from './dibujo'
import atlasUrl from './graficos/atlas.png'
import { HojaSolicitud } from './HojaSolicitud'
import { objetoCercano, type Interactuable } from './interaccion'
import { crearMapa } from './mapa'
import { crearJugador, mover, SIN_TECLAS, type Teclas } from './movimiento'

const MAPA = crearMapa()

const DIRECCION_DE_TECLA: Record<string, keyof Teclas> = {
  arrowup: 'arriba',
  w: 'arriba',
  arrowdown: 'abajo',
  s: 'abajo',
  arrowleft: 'izquierda',
  a: 'izquierda',
  arrowright: 'derecha',
  d: 'derecha',
}
const TECLAS_DE_USAR = new Set(['e', 'enter', ' '])

interface Props {
  // Dónde arranca el personaje, en tiles. Por defecto, la entrada (los tests lo ponen junto a la mesa).
  inicio?: { x: number; y: number }
}

/**
 * Sala del banco: un canvas 2D con su propio loop (requestAnimationFrame).
 * Lo que cambia en cada cuadro (posición, teclas) vive en refs para no re-renderizar React
 * 60 veces por segundo; en el estado de React queda solo lo que cambia lo que se ve en HTML:
 * qué hay cerca, si alguien está hablando y si la hoja está abierta.
 */
export default function SalaJuego({ inicio = MAPA.inicio }: Props) {
  const navigate = useNavigate()
  const canvas = useRef<HTMLCanvasElement>(null)
  const jugador = useRef(crearJugador(inicio.x, inicio.y))
  const teclas = useRef<Teclas>(SIN_TECLAS)
  const [cercano, setCercano] = useState<Interactuable | null>(() =>
    objetoCercano(crearJugador(inicio.x, inicio.y), MAPA),
  )
  const cercanoActual = useRef(cercano)
  const [hablando, setHablando] = useState(false)
  const [hojaAbierta, setHojaAbierta] = useState(false)
  const pausada = useRef(false)

  // Loop de juego.
  useEffect(() => {
    const elemento = canvas.current
    const ctx = elemento?.getContext('2d')
    if (!elemento || !ctx) return

    const atlas = new Image()
    let atlasListo = false
    atlas.onload = () => {
      atlasListo = true
    }
    atlas.src = atlasUrl

    // Resolución interna = lógica × un entero, para que cada píxel del arte mida lo mismo.
    let escala = 1
    function ajustarTamano() {
      if (!elemento) return
      const anchoEnPantalla = (elemento.clientWidth || ANCHO_LOGICO) * window.devicePixelRatio
      escala = Math.max(1, Math.round(anchoEnPantalla / ANCHO_LOGICO))
      elemento.width = ANCHO_LOGICO * escala
      elemento.height = ALTO_LOGICO * escala
    }
    ajustarTamano()
    window.addEventListener('resize', ajustarTamano)

    const arranque = performance.now()
    let anterior = arranque
    let pedido = 0
    function cuadro(ahora: number) {
      const dt = (ahora - anterior) / 1000
      anterior = ahora
      if (!pausada.current) {
        jugador.current = mover(jugador.current, teclas.current, dt, MAPA)
        const cerca = objetoCercano(jugador.current, MAPA)
        if (cerca !== cercanoActual.current) {
          cercanoActual.current = cerca
          setCercano(cerca)
          setHablando(false)
        }
      }
      if (atlasListo && ctx) {
        ctx.setTransform(escala, 0, 0, escala, 0, 0)
        dibujar(ctx, atlas, {
          mapa: MAPA,
          jugador: jugador.current,
          camara: calcularCamara(jugador.current, MAPA),
          cercano: cercanoActual.current,
          tiempo: (ahora - arranque) / 1000,
        })
      }
      pedido = requestAnimationFrame(cuadro)
    }
    pedido = requestAnimationFrame(cuadro)

    return () => {
      cancelAnimationFrame(pedido)
      window.removeEventListener('resize', ajustarTamano)
    }
  }, [])

  // La sala toma el foco al entrar y lo recupera al cerrar la hoja. Corre después del efecto de
  // HojaSolicitud (los hijos van primero), así que el <dialog> ya está cerrado y no lo bloquea.
  useEffect(() => {
    if (!hojaAbierta) canvas.current?.focus({ preventScroll: true })
  }, [hojaAbierta])

  function abrirHoja() {
    teclas.current = SIN_TECLAS
    pausada.current = true
    setHablando(false)
    setHojaAbierta(true)
  }

  function cerrarHoja() {
    pausada.current = false
    setHojaAbierta(false)
  }

  function usar() {
    if (cercanoActual.current === 'mesa') abrirHoja()
    else if (cercanoActual.current) setHablando((antes) => !antes)
  }

  function alApretar(evento: KeyboardEvent<HTMLCanvasElement>) {
    const tecla = evento.key.toLowerCase()
    const direccion = DIRECCION_DE_TECLA[tecla]
    if (direccion) {
      evento.preventDefault() // que las flechas no desplacen la página
      teclas.current = { ...teclas.current, [direccion]: true }
    } else if (TECLAS_DE_USAR.has(tecla)) {
      evento.preventDefault()
      if (!evento.repeat) usar()
    }
  }

  function alSoltar(evento: KeyboardEvent<HTMLCanvasElement>) {
    const direccion = DIRECCION_DE_TECLA[evento.key.toLowerCase()]
    if (direccion) teclas.current = { ...teclas.current, [direccion]: false }
  }

  const persona = MAPA.personas.find((p) => p.id === cercano)
  let aviso: ReactNode
  if (hablando && persona) {
    aviso = (
      <p>
        <span className="font-semibold text-amber-300">{persona.nombre}:</span> {persona.frase}
      </p>
    )
  } else if (cercano === 'mesa') {
    aviso = (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p>
          <kbd className="rounded border border-white/60 px-1.5">E</kbd>: completar solicitud
        </p>
        <button
          type="button"
          onClick={abrirHoja}
          className="rounded-md bg-amber-300 px-3 py-1 font-semibold text-black hover:bg-amber-200"
        >
          Usar la mesa
        </button>
      </div>
    )
  } else if (persona) {
    aviso = (
      <p>
        <kbd className="rounded border border-white/60 px-1.5">E</kbd>: hablar con {persona.conQuien}
      </p>
    )
  } else {
    aviso = <p>Buscá la mesa con el signo ! para completar la solicitud.</p>
  }

  return (
    <section aria-labelledby="titulo-sala" className="mx-auto max-w-4xl">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 id="titulo-sala" className="text-2xl font-semibold tracking-tight">
            Nueva solicitud
          </h1>
          <p id="instrucciones-sala" className="mt-1 text-sm text-texto-suave">
            Mové a tu personaje con las flechas o WASD. Acercate a la mesa con la hoja y apretá E para completar la
            solicitud.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/app/nueva?modo=clasico')}
          className="rounded-lg border border-borde px-4 py-2 text-sm hover:border-acento"
        >
          Usar formulario clásico
        </button>
      </div>

      <div className="relative overflow-hidden rounded-2xl border-4 border-borde bg-black">
        {/* role="application": el lector de pantalla deja pasar las teclas al juego. */}
        <canvas
          ref={canvas}
          role="application"
          tabIndex={0}
          aria-label="Sala del banco"
          aria-describedby="instrucciones-sala"
          onKeyDown={alApretar}
          onKeyUp={alSoltar}
          onBlur={() => {
            teclas.current = SIN_TECLAS // que el personaje no siga caminando solo
          }}
          className="sala-canvas block aspect-video w-full focus:outline-none focus-visible:ring-4 focus-visible:ring-acento/60"
        />
        <div
          aria-live="polite"
          className="absolute inset-x-3 bottom-3 rounded-lg border-2 border-white/80 bg-[#140f26]/90 px-4 py-2 font-mono text-sm text-white shadow-lg"
        >
          {aviso}
        </div>
      </div>

      <HojaSolicitud abierta={hojaAbierta} onCerrar={cerrarHoja} />
    </section>
  )
}
