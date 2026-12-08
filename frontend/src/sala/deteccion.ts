export type ModoSolicitud = 'sala' | 'clasico'

export interface EntornoSolicitud {
  reducirMovimiento: boolean
  pantallaTactilChica: boolean
  enIframe: boolean // por ejemplo, dentro del monitor del recorrido 3D (ahí también se juega)
  tieneCanvas2D: boolean
  modoForzado: string | null // ?modo=clasico o ?modo=sala en la URL, o la última elección de la sesión
}

// Función pura, como elegirModo() del inicio: recibe el entorno ya leído y decide.
export function elegirModoSolicitud(entorno: EntornoSolicitud): ModoSolicitud {
  if (!entorno.tieneCanvas2D) return 'clasico' // sin canvas no hay sala, aunque se fuerce
  if (entorno.modoForzado === 'clasico') return 'clasico'
  if (entorno.modoForzado === 'sala') return 'sala'
  if (entorno.reducirMovimiento) return 'clasico'
  if (entorno.pantallaTactilChica) return 'clasico'
  return 'sala'
}

// "Probar la sala" solo donde la sala tiene sentido: con canvas, fuera del monitor 3D y no en celulares.
export function puedeOfrecerSala(entorno: EntornoSolicitud): boolean {
  return entorno.tieneCanvas2D && !entorno.pantallaTactilChica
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

const CLAVE_MODO = 'banco.modoSolicitud'

// La elección hecha a mano (?modo=) se recuerda durante la sesión: quien pasó al clásico no
// vuelve a caer en la sala al terminar una solicitud o al tocar el título de la app.
function modoElegido(busqueda: string): string | null {
  const enUrl = new URLSearchParams(busqueda).get('modo')
  try {
    if (enUrl === 'clasico' || enUrl === 'sala') sessionStorage.setItem(CLAVE_MODO, enUrl)
    return enUrl ?? sessionStorage.getItem(CLAVE_MODO)
  } catch {
    return enUrl // sin sessionStorage (modo privado estricto, por ejemplo) vale solo la URL
  }
}

export function leerEntornoSolicitud(busqueda: string): EntornoSolicitud {
  return {
    reducirMovimiento: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    pantallaTactilChica: window.matchMedia('(pointer: coarse) and (max-width: 900px)').matches,
    enIframe: estaEnIframe(),
    tieneCanvas2D: hayCanvas2D(),
    modoForzado: modoElegido(busqueda),
  }
}
