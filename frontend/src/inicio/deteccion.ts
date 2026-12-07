export type Modo = 'simple' | '3d'

export interface Entorno {
  reducirMovimiento: boolean
  pantallaTactilChica: boolean
  nucleos: number | undefined
  tieneWebGL: boolean
  modoForzado: string | null // ?modo=simple o ?modo=3d en la URL
}

// Función pura: recibe el entorno ya leído y decide. Así se testea sin navegador.
export function elegirModo(entorno: Entorno): Modo {
  if (entorno.modoForzado === 'simple') return 'simple'
  if (!entorno.tieneWebGL) return 'simple' // sin WebGL, el 3D no puede funcionar aunque se fuerce
  if (entorno.modoForzado === '3d') return '3d'
  if (entorno.reducirMovimiento) return 'simple'
  if (entorno.pantallaTactilChica) return 'simple'
  if (entorno.nucleos !== undefined && entorno.nucleos <= 2) return 'simple'
  return '3d'
}

function hayWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'))
  } catch {
    return false
  }
}

export function leerEntorno(): Entorno {
  return {
    reducirMovimiento: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    pantallaTactilChica: window.matchMedia('(pointer: coarse) and (max-width: 900px)').matches,
    nucleos: navigator.hardwareConcurrency,
    tieneWebGL: hayWebGL(),
    modoForzado: new URLSearchParams(window.location.search).get('modo'),
  }
}
