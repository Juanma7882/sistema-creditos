import { useEffect, useRef, useState, type KeyboardEvent, type SyntheticEvent } from 'react'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import type { ErrorApi } from '../features/solicitudes/api'
import { DialogoConfirmacion } from '../features/solicitudes/componentes/DialogoConfirmacion'
import { EstadoVacio } from '../features/solicitudes/componentes/EstadoVacio'
import { FormularioSolicitud } from '../features/solicitudes/componentes/FormularioSolicitud'
import { ListaEsqueleto } from '../features/solicitudes/componentes/ListaEsqueleto'
import { aDatosActualizacion, aValores } from '../features/solicitudes/conversion'
import {
  actualizarSolicitud,
  borrarSolicitud,
  cargarSolicitudes,
  reiniciarBorrado,
  reiniciarGuardado,
} from '../features/solicitudes/solicitudesSlice'
import type { DatosActualizacion, EstadoSolicitud, Solicitud } from '../features/solicitudes/tipos'
import { BannerError } from '../shared/BannerError'
import { FichaExpediente, type Decision } from './FichaExpediente'

// Cuánto se queda a la vista una ficha recién sellada que ya no corresponde al cuaderno elegido.
export const MS_SELLO_A_LA_VISTA = 1200

type Cuaderno = EstadoSolicitud | undefined

const CUADERNOS: { valor: Cuaderno; texto: string; clave: string }[] = [
  { valor: 'PENDIENTE', texto: 'Pendientes', clave: 'pendientes' },
  { valor: 'APROBADA', texto: 'Aprobadas', clave: 'aprobadas' },
  { valor: 'RECHAZADA', texto: 'Rechazadas', clave: 'rechazadas' },
  { valor: undefined, texto: 'Todas', clave: 'todas' },
]

type Vista = { tipo: 'fichas' } | { tipo: 'editando'; solicitud: Solicitud }
type Confirmacion = { solicitud: Solicitud; accion: Decision | 'borrar' }

const VERBO: Record<Decision, string> = { APROBADA: 'aprobar', RECHAZADA: 'rechazar' }
const PARTICIPIO: Record<Decision, string> = { APROBADA: 'aprobada', RECHAZADA: 'rechazada' }

interface Props {
  abierto: boolean
  onCerrar: () => void
}

/**
 * El expediente del escritorio de la oficina: ver, filtrar, aprobar, rechazar, editar y borrar
 * solicitudes sin salir de la sala. Usa los mismos thunks que la lista clásica.
 *
 * - El cuaderno elegido vive en estado local (no en la URL, como la lista): al cerrar vuelve a Pendientes.
 * - Los errores de sus guardados se manejan acá con el resultado del thunk y después se limpia
 *   `guardado` en Redux, para que no aparezcan en la hoja de la mesa, que comparte ese estado.
 * - Las confirmaciones se renderizan como hermanas del <dialog>, no adentro: en React los eventos
 *   "close" de un diálogo hijo subirían hasta este y lo cerrarían.
 */
export function Expediente({ abierto, onCerrar }: Props) {
  const dispatch = useAppDispatch()
  const { items, listado } = useAppSelector((state) => state.solicitudes)
  const dialogo = useRef<HTMLDialogElement>(null)
  const [cuaderno, setCuaderno] = useState<Cuaderno>('PENDIENTE')
  const [vista, setVista] = useState<Vista>({ tipo: 'fichas' })
  const [confirmacion, setConfirmacion] = useState<Confirmacion | null>(null)
  const [recienDecididas, setRecienDecididas] = useState<ReadonlySet<number>>(new Set())
  const [ocupadas, setOcupadas] = useState<ReadonlySet<number>>(new Set())
  const [error, setError] = useState<string | null>(null)
  const [anuncio, setAnuncio] = useState('')
  const [edicion, setEdicion] = useState<{ enviando: boolean; error: ErrorApi | null }>({
    enviando: false,
    error: null,
  })
  const temporizadores = useRef<number[]>([])

  useEffect(() => {
    const elemento = dialogo.current
    if (!elemento) return
    if (abierto && !elemento.open) {
      // jsdom (tests) no implementa showModal: ahí alcanza con el atributo open.
      if (typeof elemento.showModal === 'function') elemento.showModal()
      else elemento.setAttribute('open', '')
      document.getElementById(`cuaderno-${CUADERNOS[0].clave}`)?.focus()
    } else if (!abierto && elemento.open) {
      if (typeof elemento.close === 'function') elemento.close()
      else elemento.removeAttribute('open')
    }
  }, [abierto])

  // Las fichas se piden cada vez que se abre y cada vez que se cambia de cuaderno.
  useEffect(() => {
    if (abierto) dispatch(cargarSolicitudes(cuaderno))
  }, [abierto, cuaderno, dispatch])

  useEffect(() => {
    const pendientes = temporizadores.current
    return () => pendientes.forEach((id) => window.clearTimeout(id))
  }, [])

  function recargar() {
    dispatch(cargarSolicitudes(cuaderno))
  }

  function marcarOcupada(id: number, ocupada: boolean) {
    setOcupadas((antes) => {
      const despues = new Set(antes)
      if (ocupada) despues.add(id)
      else despues.delete(id)
      return despues
    })
  }

  // El sello queda a la vista un momento y después la ficha se va del cuaderno, si ya no le corresponde.
  function sellar(id: number) {
    setRecienDecididas((antes) => new Set(antes).add(id))
    const temporizador = window.setTimeout(() => {
      setRecienDecididas((antes) => {
        const despues = new Set(antes)
        despues.delete(id)
        return despues
      })
    }, MS_SELLO_A_LA_VISTA)
    temporizadores.current.push(temporizador)
  }

  async function decidir(solicitud: Solicitud, decision: Decision) {
    setError(null)
    marcarOcupada(solicitud.id, true)
    const resultado = await dispatch(
      actualizarSolicitud({ id: solicitud.id, datos: aDatosActualizacion(solicitud, decision) }),
    )
    dispatch(reiniciarGuardado())
    marcarOcupada(solicitud.id, false)
    if (actualizarSolicitud.fulfilled.match(resultado)) {
      sellar(solicitud.id)
      setAnuncio(`La solicitud de ${solicitud.nombreSolicitante} quedó ${PARTICIPIO[decision]}.`)
    } else {
      const mensaje = resultado.payload?.mensaje ?? 'Ocurrió un error inesperado.'
      setError(`No se pudo ${VERBO[decision]}: ${mensaje}`)
      recargar() // puede que otra persona ya la haya decidido: se trae lo que hay
    }
  }

  async function borrar(solicitud: Solicitud) {
    setError(null)
    const resultado = await dispatch(borrarSolicitud(solicitud.id))
    dispatch(reiniciarBorrado())
    if (borrarSolicitud.fulfilled.match(resultado)) {
      setAnuncio(`Se borró la solicitud de ${solicitud.nombreSolicitante}.`)
    } else {
      setError(`No se pudo borrar: ${resultado.payload?.mensaje ?? 'Ocurrió un error inesperado.'}`)
    }
  }

  function confirmar() {
    if (!confirmacion) return
    const { solicitud, accion } = confirmacion
    setConfirmacion(null)
    if (accion === 'borrar') void borrar(solicitud)
    else void decidir(solicitud, accion)
  }

  function editar(solicitud: Solicitud) {
    setError(null)
    setEdicion({ enviando: false, error: null })
    setVista({ tipo: 'editando', solicitud })
  }

  async function guardarEdicion(datos: DatosActualizacion): Promise<ErrorApi | null> {
    if (vista.tipo !== 'editando') return null
    const { solicitud } = vista
    setEdicion({ enviando: true, error: null })
    const resultado = await dispatch(actualizarSolicitud({ id: solicitud.id, datos }))
    dispatch(reiniciarGuardado())
    if (actualizarSolicitud.fulfilled.match(resultado)) {
      setEdicion({ enviando: false, error: null })
      setVista({ tipo: 'fichas' })
      if (resultado.payload.estado !== solicitud.estado) sellar(solicitud.id)
      setAnuncio(`Se guardaron los cambios de la solicitud de ${solicitud.nombreSolicitante}.`)
      return null
    }
    const errorGuardado = resultado.payload ?? null
    setEdicion({ enviando: false, error: errorGuardado })
    return errorGuardado
  }

  // Pestañas con flechas, Inicio y Fin (patrón de tabs de ARIA).
  function alApretarEnCuadernos(evento: KeyboardEvent<HTMLDivElement>) {
    const actual = CUADERNOS.findIndex((c) => c.valor === cuaderno)
    const destinos: Record<string, number> = {
      ArrowRight: (actual + 1) % CUADERNOS.length,
      ArrowLeft: (actual - 1 + CUADERNOS.length) % CUADERNOS.length,
      Home: 0,
      End: CUADERNOS.length - 1,
    }
    const destino = destinos[evento.key]
    if (destino === undefined) return
    evento.preventDefault()
    setCuaderno(CUADERNOS[destino].valor)
    document.getElementById(`cuaderno-${CUADERNOS[destino].clave}`)?.focus()
  }

  // Al cerrar, todo vuelve a como estaba al abrir por primera vez.
  function cerrar() {
    setCuaderno('PENDIENTE')
    setVista({ tipo: 'fichas' })
    setConfirmacion(null)
    setError(null)
    setAnuncio('')
    onCerrar()
  }

  // onClose cubre Escape y cualquier otro cierre del navegador; solo cuenta si se cerró este diálogo.
  function alCerrarse(evento: SyntheticEvent<HTMLDialogElement>) {
    if (evento.target === evento.currentTarget && abierto) cerrar()
  }

  const elegido = CUADERNOS.find((c) => c.valor === cuaderno) ?? CUADERNOS[0]
  const visibles = items.filter((s) => !cuaderno || s.estado === cuaderno || recienDecididas.has(s.id))
  // 'inactivo' también muestra esqueletos: es el instante antes del primer pedido.
  const cargando = listado.estado === 'cargando' || listado.estado === 'inactivo'

  let contenido
  if (vista.tipo === 'editando') {
    contenido = (
      <section aria-labelledby="titulo-edicion-expediente">
        <h3 id="titulo-edicion-expediente" className="mb-4 text-lg font-semibold">
          Editar la solicitud de {vista.solicitud.nombreSolicitante}
        </h3>
        <FormularioSolicitud
          key={vista.solicitud.id}
          modo="editar"
          valoresIniciales={aValores(vista.solicitud)}
          enviando={edicion.enviando}
          error={edicion.error}
          onEnviar={guardarEdicion}
          onCancelar={() => setVista({ tipo: 'fichas' })}
          prefijoIds="expediente-"
        />
      </section>
    )
  } else {
    let fichas
    if (listado.estado === 'error') {
      fichas = (
        <BannerError
          mensaje={listado.error?.mensaje ?? 'No pudimos cargar las solicitudes.'}
          onReintentar={recargar}
        />
      )
    } else if (cargando) {
      fichas = <ListaEsqueleto />
    } else if (visibles.length === 0) {
      fichas = <EstadoVacio filtro={cuaderno} ofrecerAlta={false} />
    } else {
      fichas = (
        <ul className="grid gap-4 sm:grid-cols-2">
          {visibles.map((solicitud) => (
            <li key={solicitud.id} className="flex">
              <FichaExpediente
                solicitud={solicitud}
                recienDecidida={recienDecididas.has(solicitud.id)}
                ocupada={ocupadas.has(solicitud.id)}
                onDecidir={(s, accion) => setConfirmacion({ solicitud: s, accion })}
                onEditar={editar}
                onBorrar={(s) => setConfirmacion({ solicitud: s, accion: 'borrar' })}
              />
            </li>
          ))}
        </ul>
      )
    }

    contenido = (
      <>
        <div role="tablist" aria-label="Cuadernos" className="cuadernos" onKeyDown={alApretarEnCuadernos}>
          {CUADERNOS.map((c) => {
            const activo = c.valor === cuaderno
            return (
              <button
                key={c.clave}
                id={`cuaderno-${c.clave}`}
                type="button"
                role="tab"
                aria-selected={activo}
                aria-controls="fichas-expediente"
                tabIndex={activo ? 0 : -1}
                onClick={() => setCuaderno(c.valor)}
                className={`cuaderno cuaderno-${c.clave}`}
              >
                {c.texto}
              </button>
            )
          })}
        </div>
        {error && (
          <div className="mb-4">
            <BannerError mensaje={error} onCerrar={() => setError(null)} />
          </div>
        )}
        <div id="fichas-expediente" role="tabpanel" aria-labelledby={`cuaderno-${elegido.clave}`}>
          {fichas}
        </div>
      </>
    )
  }

  const enConfirmacion = confirmacion?.solicitud.nombreSolicitante ?? ''
  const accion = confirmacion?.accion

  return (
    <>
      <dialog ref={dialogo} onClose={alCerrarse} aria-labelledby="titulo-expediente" className="hoja expediente">
        <header className="mb-5 flex items-start justify-between gap-4 border-b-2 border-dashed border-borde pb-3">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-texto-suave">Banco · Gerencia</p>
            <h2 id="titulo-expediente" className="text-2xl font-semibold">
              Solicitudes
            </h2>
          </div>
          <button
            type="button"
            onClick={cerrar}
            className="rounded-md border border-borde px-3 py-1.5 text-sm hover:border-acento"
          >
            Cerrar
          </button>
        </header>
        <p role="status" className="sr-only">
          {anuncio}
        </p>
        {contenido}
      </dialog>

      <DialogoConfirmacion
        abierto={confirmacion !== null}
        titulo={
          accion === 'borrar'
            ? '¿Borrar la solicitud?'
            : accion
              ? `¿${VERBO[accion][0].toUpperCase()}${VERBO[accion].slice(1)} la solicitud?`
              : ''
        }
        mensaje={
          accion === 'borrar'
            ? `Se va a borrar la solicitud de ${enConfirmacion}. No se puede deshacer.`
            : accion
              ? `La solicitud de ${enConfirmacion} va a quedar ${PARTICIPIO[accion]}. Después ya no se va a poder editar.`
              : ''
        }
        textoConfirmar={
          accion === 'borrar' ? 'Sí, borrar' : accion ? `Sí, ${VERBO[accion]}` : ''
        }
        peligroso={accion !== 'APROBADA'}
        onConfirmar={confirmar}
        onCancelar={() => setConfirmacion(null)}
      />
    </>
  )
}
