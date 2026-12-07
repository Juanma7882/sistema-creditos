import { useEffect, useRef } from 'react'
import { SaludoEscrito } from '../../shared/SaludoEscrito'
import { crearArbol } from './dibujoArbol'

/**
 * Lo que hay "adentro" del monitor: cuando la cámara ya se metió en la pantalla, esta capa
 * ocupa toda la ventana con el árbol que se arma solo y el saludo que se escribe.
 * Es HTML/canvas 2D encima del canvas 3D: el árbol del pen es 2D y así se ve nítido a cualquier tamaño.
 * Solo dibuja mientras está activa; al volver a entrar, el árbol se arma de nuevo.
 */
export function PantallaNavidad({ activa }: { activa: boolean }) {
  const lienzo = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!activa || !lienzo.current) return
    const arbol = crearArbol(lienzo.current)
    arbol.iniciar()
    return () => arbol.detener()
  }, [activa])

  return (
    <div
      className={`fixed inset-0 z-20 bg-[radial-gradient(ellipse_at_50%_72%,#2b1640_0%,#160d2c_45%,#07060f_100%)] transition-opacity duration-700 ${
        activa ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
      aria-hidden={!activa}
    >
      {/* touch-pan-y: en pantallas táctiles se puede seguir scrolleando y arrastrar de costado gira el árbol. */}
      <canvas
        ref={lienzo}
        role="img"
        aria-label="Árbol de Navidad que se arma con luces"
        className="size-full cursor-grab touch-pan-y active:cursor-grabbing"
      />
      {activa && <SaludoEscrito className="pointer-events-none absolute inset-x-0 top-[4%] mx-auto w-[min(90vw,46rem)]" />}
      <p className="pointer-events-none absolute inset-x-0 bottom-6 text-center text-xs tracking-[0.2em] text-amber-100/40 uppercase">
        Arrastrá para girarlo · clic para volver a armarlo
      </p>
    </div>
  )
}
