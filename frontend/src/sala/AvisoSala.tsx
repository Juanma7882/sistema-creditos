import type { ReactNode } from 'react'
import type { Interactuable } from './interaccion'
import type { IdHabitacion, Persona } from './mapa'

interface Props {
  cercano: Interactuable | null
  persona: Persona | undefined // la persona cercana, si la hay
  hablando: boolean
  habitacion: IdHabitacion
  ultimoAviso: string | null // por ejemplo, "Solicitud creada…": manda hasta que el personaje se acerca a otra cosa
  onUsarMesa: () => void
  onUsarEscritorio: () => void
}

function Tecla() {
  return <kbd className="rounded border border-white/60 px-1.5">E</kbd>
}

function ConBoton({ texto, boton, onClick }: { texto: ReactNode; boton: string; onClick: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p>{texto}</p>
      <button
        type="button"
        onClick={onClick}
        className="rounded-md bg-amber-300 px-3 py-1 font-semibold text-black hover:bg-amber-200"
      >
        {boton}
      </button>
    </div>
  )
}

/** El cartel de abajo de la sala: qué se puede hacer donde está el personaje. */
export function AvisoSala({
  cercano,
  persona,
  hablando,
  habitacion,
  ultimoAviso,
  onUsarMesa,
  onUsarEscritorio,
}: Props): ReactNode {
  if (hablando && persona) {
    return (
      <p>
        <span className="font-semibold text-amber-300">{persona.nombre}:</span> {persona.frase}
      </p>
    )
  }
  // El último aviso (ej. "Solicitud creada…") ocupa el lugar del texto, pero el botón del mueble sigue.
  const texto = (accion: string) =>
    ultimoAviso ? (
      <span className="font-semibold text-emerald-300">{ultimoAviso}</span>
    ) : (
      <>
        <Tecla />: {accion}
      </>
    )
  if (cercano === 'mesa') return <ConBoton texto={texto('completar solicitud')} boton="Usar la mesa" onClick={onUsarMesa} />
  if (cercano === 'escritorio') {
    return <ConBoton texto={texto('gestionar solicitudes')} boton="Usar el escritorio" onClick={onUsarEscritorio} />
  }
  if (ultimoAviso) return <p className="font-semibold text-emerald-300">{ultimoAviso}</p>
  if (persona) {
    return (
      <p>
        <Tecla />: hablar con {persona.conQuien}
      </p>
    )
  }
  if (habitacion === 'oficina') {
    return <p>Acercate al escritorio con el signo ! para ver y decidir las solicitudes.</p>
  }
  return <p>Buscá la mesa con el signo ! para completar la solicitud, o pasá por la puerta “Gerencia” a la oficina.</p>
}
