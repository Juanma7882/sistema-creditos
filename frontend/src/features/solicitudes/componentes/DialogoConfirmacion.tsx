import { useEffect, useRef } from 'react'

interface Props {
  abierto: boolean
  titulo: string
  mensaje: string
  textoConfirmar: string
  onConfirmar: () => void
  onCancelar: () => void
  // Rojo para lo que no se puede deshacer y es destructivo (borrar); el color de acento para el resto.
  peligroso?: boolean
}

/**
 * <dialog> nativo abierto con showModal(): el navegador ya resuelve el foco atrapado adentro,
 * el cierre con Escape y el fondo inerte. No hace falta ninguna librería de modales.
 * React decide si está abierto (prop "abierto"); el efecto sincroniza eso con el elemento del DOM.
 */
export function DialogoConfirmacion({
  abierto,
  titulo,
  mensaje,
  textoConfirmar,
  onConfirmar,
  onCancelar,
  peligroso = true,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialogo = ref.current
    if (!dialogo) return
    if (abierto && !dialogo.open) dialogo.showModal()
    if (!abierto && dialogo.open) dialogo.close()
  }, [abierto])

  return (
    <dialog
      ref={ref}
      aria-labelledby="dialogo-titulo"
      aria-describedby="dialogo-mensaje"
      // Escape dispara "cancel": lo frenamos y avisamos, así el estado de React sigue mandando.
      onCancel={(e) => {
        e.preventDefault()
        onCancelar()
      }}
      className="m-auto w-[min(92vw,26rem)] rounded-2xl border border-borde bg-superficie p-6 text-texto"
    >
      <h2 id="dialogo-titulo" className="mb-2 text-lg font-semibold">
        {titulo}
      </h2>
      <p id="dialogo-mensaje" className="mb-6 text-sm text-texto-suave">
        {mensaje}
      </p>
      <div className="flex justify-end gap-2">
        {/* Cancelar va primero: es lo que recibe el foco al abrir, para no borrar por accidente. */}
        <button
          type="button"
          onClick={onCancelar}
          className="rounded-lg border border-borde px-4 py-2 text-sm hover:border-acento"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={onConfirmar}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${
            peligroso ? 'bg-peligro/90 text-fondo hover:bg-peligro' : 'bg-acento text-white hover:bg-acento-fuerte'
          }`}
        >
          {textoConfirmar}
        </button>
      </div>
    </dialog>
  )
}
