import { useEffect, useRef } from 'react'
import { FormularioSolicitud } from '../features/solicitudes/componentes/FormularioSolicitud'
import { FORMULARIO_VACIO, useCrearSolicitud } from '../features/solicitudes/useCrearSolicitud'

interface Props {
  abierta: boolean
  onCerrar: () => void
}

/**
 * La hoja que está sobre la mesa: el mismo formulario de alta, con aspecto de papel.
 * - <dialog> con showModal(): trampa de foco, Escape y fondo inerte sin código propio.
 * - El formulario queda montado aunque la hoja esté cerrada, así lo escrito no se pierde.
 * - El papel se logra redefiniendo los colores del tema en .hoja (ver index.css): el formulario
 *   no cambia ni una clase.
 */
export function HojaSolicitud({ abierta, onCerrar }: Props) {
  const dialogo = useRef<HTMLDialogElement>(null)
  const { crear, enviando, error } = useCrearSolicitud()

  useEffect(() => {
    const elemento = dialogo.current
    if (!elemento) return
    if (abierta && !elemento.open) {
      // jsdom (tests) no implementa showModal: ahí alcanza con el atributo open.
      if (typeof elemento.showModal === 'function') elemento.showModal()
      else elemento.setAttribute('open', '')
      document.getElementById('campo-nombreSolicitante')?.focus()
    } else if (!abierta && elemento.open) {
      if (typeof elemento.close === 'function') elemento.close()
      else elemento.removeAttribute('open')
    }
  }, [abierta])

  return (
    // onClose cubre Escape y cualquier otro cierre del navegador: el estado de React se entera.
    <dialog ref={dialogo} onClose={onCerrar} aria-labelledby="titulo-hoja" className="hoja">
      <header className="mb-5 border-b-2 border-dashed border-borde pb-3">
        <p className="text-xs uppercase tracking-[0.2em] text-texto-suave">Banco · Formulario 01</p>
        <h2 id="titulo-hoja" className="text-2xl font-semibold">
          Solicitud de crédito
        </h2>
      </header>
      <FormularioSolicitud
        modo="crear"
        valoresIniciales={FORMULARIO_VACIO}
        enviando={enviando}
        error={error}
        onEnviar={crear}
        onCancelar={onCerrar}
      />
    </dialog>
  )
}
