export type ModoSolicitud = 'sala' | 'clasico'

export interface EntornoSolicitud {
  reducirMovimiento: boolean
  pantallaTactilChica: boolean
  enIframe: boolean // por ejemplo, dentro del monitor del recorrido 3D
  tieneCanvas2D: boolean
  modoForzado: string | null // ?modo=clasico o ?modo=sala en la URL
}

// Función pura, como elegirModo() del inicio: recibe el entorno ya leído y decide.
export function elegirModoSolicitud(entorno: EntornoSolicitud): ModoSolicitud {
  if (!entorno.tieneCanvas2D) return 'clasico' // sin canvas no hay sala, aunque se fuerce
  if (entorno.modoForzado === 'clasico') return 'clasico'
  if (entorno.modoForzado === 'sala') return 'sala'
  if (entorno.reducirMovimiento) return 'clasico'
  if (entorno.pantallaTactilChica) return 'clasico'
  if (entorno.enIframe) return 'clasico'
  return 'sala'
}

function hayCanvas2D(): boolean {
  try {
    return Boolean(document.createElement('canvas').getContext('2d'))
  } catch {
    return false // jsdom, por ejemplo, no implementa canvas
  }
}

function estaEnIframe(): boolean {
  try {
    return window.self !== window.top
  } catch {
    return true // si el navegador no deja leer window.top, es porque hay un iframe de otro origen
  }
}

export function leerEntornoSolicitud(busqueda: string): EntornoSolicitud {
  return {
    reducirMovimiento: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    pantallaTactilChica: window.matchMedia('(pointer: coarse) and (max-width: 900px)').matches,
    enIframe: estaEnIframe(),
    tieneCanvas2D: hayCanvas2D(),
    modoForzado: new URLSearchParams(busqueda).get('modo'),
  }
}
