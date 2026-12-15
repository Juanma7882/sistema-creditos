import { ENLACES } from '../inicio/marca'

/**
 * Portfolio, LinkedIn y GitHub. Se abren en otra pestaña para no perder el punto del recorrido;
 * el aria-label lo avisa, porque el cambio de pestaña no se ve.
 */
export function EnlacesContacto({ className = '' }: { className?: string }) {
  return (
    <nav aria-label="Enlaces del autor" className={className}>
      <ul className="flex flex-wrap justify-center gap-3">
        {ENLACES.map(({ nombre, url }) => (
          <li key={nombre} className="pointer-events-auto">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${nombre} (se abre en otra pestaña)`}
              className="block rounded-full border border-borde bg-fondo/70 px-4 py-2 text-sm backdrop-blur hover:border-acento hover:text-acento-fuerte focus-visible:outline-2 focus-visible:outline-acento"
            >
              {nombre}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
