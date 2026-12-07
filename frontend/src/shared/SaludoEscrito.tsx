import { useId } from 'react'

/**
 * "¡Felices fiestas!" que se escribe solo, inspirado en el pen "Escritura animada" de Carmen Ansio.
 * El pen anima un único trazo dibujado a mano; acá se anima el contorno de un texto con fuente
 * cursiva (de las que trae el sistema), así no hace falta dibujar el trazo letra por letra.
 * Para volver a escribirlo, el padre lo vuelve a montar (por ejemplo, cambiando su key).
 */
export function SaludoEscrito({ className = '' }: { className?: string }) {
  const idMascara = useId() // id único: el clipPath de SVG se busca por id en toda la página

  return (
    <svg viewBox="0 0 900 190" role="img" aria-label="¡Felices fiestas!" className={className}>
      <defs>
        <clipPath id={idMascara}>
          <rect className="saludo-mascara" width="900" height="190" />
        </clipPath>
      </defs>
      <text
        x="450"
        y="128"
        textAnchor="middle"
        fontSize="112"
        fontFamily='"Segoe Script", "Snell Roundhand", "Brush Script MT", "Lucida Handwriting", cursive'
        className="saludo-trazo"
        clipPath={`url(#${idMascara})`}
      >
        ¡Felices fiestas!
      </text>
    </svg>
  )
}
