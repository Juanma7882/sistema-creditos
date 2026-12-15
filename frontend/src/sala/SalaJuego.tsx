import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { AvisoSala } from './AvisoSala'
import { ALTO_LOGICO, ANCHO_LOGICO, calcularCamara, dibujar } from './dibujo'
import { Expediente } from './Expediente'
import atlasUrl from './graficos/atlas.png'
import { HojaSolicitud } from './HojaSolicitud'
import { objetoCercano, puertaPisada, type Interactuable } from './interaccion'
import { crearSala, type IdHabitacion } from './mapa'
import { crearJugador, mover, SIN_TECLAS, type Jugador, type Teclas } from './movimiento'

const SALA = crearSala()

// Fundido desde negro al cambiar de habitación; durante ese rato el personaje no se mueve.
const MS_FUNDIDO = 250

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

function prefiereMenosMovimiento(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

interface Props {
  // Dónde arranca el personaje, en tiles, y en qué habitación. Por defecto, la entrada del salón
  // (los tests lo ponen junto a la mesa, al escritorio o en una puerta).
  inicio?: { x: number; y: number; habitacion?: IdHabitacion }
}

/**
 * Sala del banco: un canvas 2D con su propio loop (requestAnimationFrame) y dos habitaciones,
 * el salón y la oficina, unidas por una puerta.
 * Lo que cambia en cada cuadro (posición, teclas, habitación) vive en refs para no re-renderizar React
 * 60 veces por segundo; en el estado de React queda solo lo que cambia lo que se ve en HTML:
 * la habitación (para anunciarla), qué hay cerca, si alguien habla y qué diálogo está abierto.
 */
export default function SalaJuego({ inicio = SALA.salon.inicio }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const habitacionInicial = inicio.habitacion ?? 'salon'
  const habitacionActual = useRef<IdHabitacion>(habitacionInicial)
  const jugador = useRef<Jugador>(crearJugador(inicio.x, inicio.y))
  const teclas = useRef<Teclas>(SIN_TECLAS)
  const fundidoHasta = useRef(0)
  const [habitacion, setHabitacion] = useState<IdHabitacion>(habitacionInicial)
  const [anuncioHabitacion, setAnuncioHabitacion] = useState('')
  const [cercano, setCercano] = useState<Interactuable | null>(() =>
    objetoCercano(crearJugador(inicio.x, inicio.y), SALA[habitacionInicial]),
  )
  const cercanoActual = useRef(cercano)
  const [hablando, setHablando] = useState(false)
  const [ultimoAviso, setUltimoAviso] = useState<string | null>(null)
  const [hojaAbierta, setHojaAbierta] = useState(false)
  const [versionHoja, setVersionHoja] = useState(0) // cambia al crear: la hoja vuelve en blanco
  const [expedienteAbierto, setExpedienteAbierto] = useState(false)
  // Sin foco, las teclas no le llegan al juego (por ejemplo, tras un clic afuera): se avisa encima.
  const [conFoco, setConFoco] = useState(true)
  const pausada = useRef(false)
  // Tras crear una solicitud, una flecha sobre la puerta "Gerencia" indica adónde ir a verla;
  // se apaga al entrar a la oficina.
  const guiandoAGerencia = useRef(false)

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

    function actualizarCercano() {
      const cerca = objetoCercano(jugador.current, SALA[habitacionActual.current])
      if (cerca !== cercanoActual.current) {
        cercanoActual.current = cerca
        setCercano(cerca)
        setHablando(false)
        setUltimoAviso(null)
      }
    }

    const arranque = performance.now()
    let anterior = arranque
    let pedido = 0
    function cuadro(ahora: number) {
      const dt = (ahora - anterior) / 1000
      anterior = ahora
      if (!pausada.current && ahora >= fundidoHasta.current) {
        const mapa = SALA[habitacionActual.current]
        jugador.current = mover(jugador.current, teclas.current, dt, mapa)
        const puerta = puertaPisada(jugador.current, mapa)
        if (puerta) {
          const { habitacion: destino, x, y, mira } = puerta.destino
          habitacionActual.current = destino
          if (destino === 'oficina') guiandoAGerencia.current = false
          jugador.current = { ...crearJugador(x, y), direccion: mira }
          teclas.current = SIN_TECLAS // que no siga caminando de largo en la otra habitación
          if (!prefiereMenosMovimiento()) fundidoHasta.current = ahora + MS_FUNDIDO
          setHabitacion(destino)
          setAnuncioHabitacion(SALA[destino].nombre)
        }
        actualizarCercano()
      }
      if (atlasListo && ctx) {
        const mapa = SALA[habitacionActual.current]
        ctx.setTransform(escala, 0, 0, escala, 0, 0)
        dibujar(ctx, atlas, {
          mapa,
          jugador: jugador.current,
          camara: calcularCamara(jugador.current, mapa),
          cercano: cercanoActual.current,
          tiempo: (ahora - arranque) / 1000,
          guiarA: guiandoAGerencia.current && mapa.id === 'salon' ? mapa.puertas[0].zona : null,
        })
        const falta = fundidoHasta.current - ahora
        if (falta > 0) {
          ctx.fillStyle = `rgba(0, 0, 0, ${falta / MS_FUNDIDO})`
          ctx.fillRect(0, 0, ANCHO_LOGICO, ALTO_LOGICO)
        }
      }
      pedido = requestAnimationFrame(cuadro)
    }
    pedido = requestAnimationFrame(cuadro)

    return () => {
      cancelAnimationFrame(pedido)
      window.removeEventListener('resize', ajustarTamano)
    }
  }, [])

  // La sala toma el foco al entrar y lo recupera al cerrar la hoja o el expediente. Corre después del
  // efecto de esos diálogos (los hijos van primero), así que el <dialog> ya está cerrado y no lo bloquea.
  useEffect(() => {
    if (!hojaAbierta && !expedienteAbierto) canvas.current?.focus({ preventScroll: true })
  }, [hojaAbierta, expedienteAbierto])

  function pausar() {
    teclas.current = SIN_TECLAS
    pausada.current = true
    setHablando(false)
  }

  function abrirHoja() {
    pausar()
    setUltimoAviso(null)
    setHojaAbierta(true)
  }

  function cerrarHoja() {
    pausada.current = false
    setHojaAbierta(false)
  }

  function alCrear() {
    cerrarHoja()
    setVersionHoja((v) => v + 1)
    guiandoAGerencia.current = true
    setUltimoAviso('Solicitud creada. Seguí la flecha hasta la Gerencia para verla.')
  }

  function abrirExpediente() {
    pausar()
    setExpedienteAbierto(true)
  }

  function cerrarExpediente() {
    pausada.current = false
    setExpedienteAbierto(false)
  }

  function usar() {
    if (cercanoActual.current === 'mesa') abrirHoja()
    else if (cercanoActual.current === 'escritorio') abrirExpediente()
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

  const persona = SALA[habitacion].personas.find((p) => p.id === cercano)

  return (
    // El ancho también depende del alto: así la sala entra entera en el monitor del recorrido 3D (1024×576).
    <section aria-labelledby="titulo-sala" className="mx-auto max-w-[min(56rem,calc((100svh_-_14rem)*16/9))]">
      <div className="mb-4">
        <h1 id="titulo-sala" className="text-2xl font-semibold tracking-tight">
          Sala del banco
        </h1>
        <p id="instrucciones-sala" className="mt-1 text-sm text-texto-suave">
          Mové a tu personaje con las flechas o WASD. Acercate a la mesa con la hoja y apretá E para completar la
          solicitud. Por la puerta “Gerencia” se pasa a la oficina, donde el escritorio sirve para ver y decidir las
          solicitudes.
        </p>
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
          onFocus={() => setConFoco(true)}
          onBlur={() => {
            teclas.current = SIN_TECLAS // que el personaje no siga caminando solo
            setConFoco(false)
          }}
          className="sala-canvas block aspect-video w-full focus:outline-none focus-visible:ring-4 focus-visible:ring-acento/60"
        />
        <p className="pointer-events-none absolute left-3 top-3 rounded bg-black/60 px-2 py-0.5 font-mono text-xs text-white/90">
          {SALA[habitacion].nombre}
        </p>
        {/* Con la hoja o el expediente abiertos el foco está en el diálogo a propósito: ahí no se avisa. */}
        {!conFoco && !hojaAbierta && !expedienteAbierto && (
          <button
            type="button"
            onClick={() => canvas.current?.focus({ preventScroll: true })}
            className="absolute inset-0 flex items-center justify-center bg-black/45"
          >
            <span className="rounded-lg border-2 border-white/80 bg-[#0b1426]/90 px-4 py-2 font-mono text-sm text-white shadow-lg">
              Hacé clic en el juego para seguir moviéndote
            </span>
          </button>
        )}
        <p role="status" className="sr-only">
          {anuncioHabitacion}
        </p>
        <div
          aria-live="polite"
          className="absolute inset-x-3 bottom-3 rounded-lg border-2 border-white/80 bg-[#0b1426]/90 px-4 py-2 font-mono text-sm text-white shadow-lg"
        >
          <AvisoSala
            cercano={cercano}
            persona={persona}
            hablando={hablando}
            habitacion={habitacion}
            ultimoAviso={ultimoAviso}
            onUsarMesa={abrirHoja}
            onUsarEscritorio={abrirExpediente}
          />
        </div>
      </div>

      <HojaSolicitud key={versionHoja} abierta={hojaAbierta} onCerrar={cerrarHoja} onCreada={alCrear} />
      <Expediente abierto={expedienteAbierto} onCerrar={cerrarExpediente} />
    </section>
  )
}
