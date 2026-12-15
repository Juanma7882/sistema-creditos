export const NOMBRE = 'Juan Fernández'

/** La palabra de la intro. */
export const PALABRA = 'BIENVENIDOS'

export type Tipografia = { familia: string; peso: number; estilo?: 'italic' }

// Google Fonts (link en index.html). La palabra arranca en la primera y después recorre
// el resto en este orden, en vueltas de 1,5 s.
export const TIPOGRAFIA_INICIAL: Tipografia = { familia: 'Poppins', peso: 900 }
export const TIPOGRAFIAS: Tipografia[] = [
  { familia: 'Anton', peso: 400 },
  { familia: 'Jost', peso: 600, estilo: 'italic' },
  { familia: 'Alkatra', peso: 400 },
  { familia: 'Nova Oval', peso: 400 },
  { familia: 'Oswald', peso: 500 },
  { familia: 'PT Serif', peso: 700 },
  { familia: 'Lexend', peso: 700 },
  { familia: 'Poppins', peso: 900 },
  { familia: 'Titillium Web', peso: 400 },
]

/** El "font" de canvas/CSS para una tipografía a cierto tamaño en px. */
export function fuenteCss({ familia, peso, estilo }: Tipografia, px: number) {
  return `${estilo ?? 'normal'} ${peso} ${px}px "${familia}", system-ui, sans-serif`
}

/** Enlaces del autor: final del recorrido 3D, versión simple (y el README los repite). */
export const ENLACES = [
  { nombre: 'Portfolio', url: 'https://juan-fernandez-portfolio-beta.vercel.app/' },
  { nombre: 'LinkedIn', url: 'https://www.linkedin.com/in/dev-juan-fernandez' },
  { nombre: 'GitHub', url: 'https://github.com/Juanma7882' },
] as const
