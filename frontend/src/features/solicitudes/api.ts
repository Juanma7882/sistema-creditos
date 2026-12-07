import type {
  DatosActualizacion,
  DatosSimulacion,
  DatosSolicitud,
  ErrorCampo,
  EstadoSolicitud,
  Simulacion,
  Solicitud,
} from './tipos'

const BASE = '/api/solicitudes'

export type TipoError = 'red' | 'validacion' | 'no-encontrada' | 'conflicto' | 'servidor'

// Objeto plano (no una clase) para poder guardarlo en Redux, que solo acepta datos serializables.
export interface ErrorApi {
  tipo: TipoError
  mensaje: string
  errores: ErrorCampo[]
}

export function esErrorApi(valor: unknown): valor is ErrorApi {
  return typeof valor === 'object' && valor !== null && 'tipo' in valor && 'mensaje' in valor
}

const MENSAJE_RED = 'No pudimos conectar con el servidor.'

function tipoSegunEstado(estado: number): TipoError {
  if (estado === 400) return 'validacion'
  // 502/503/504 los responde el proxy (Vite o nginx) cuando el backend está caído: para la persona es "sin conexión".
  if (estado === 502 || estado === 503 || estado === 504) return 'red'
  if (estado === 404) return 'no-encontrada'
  if (estado === 409) return 'conflicto'
  return 'servidor'
}

// Hace el fetch y traduce cualquier falla a ErrorApi. Así cada pantalla decide qué mostrar según el tipo.
async function pedir<T>(url: string, opciones: RequestInit = {}): Promise<T> {
  let respuesta: Response
  try {
    respuesta = await fetch(url, {
      ...opciones,
      headers: { 'Content-Type': 'application/json', ...opciones.headers },
    })
  } catch (e) {
    // Una cancelación con AbortController no es un error de red: se deja pasar tal cual.
    if (e instanceof DOMException && e.name === 'AbortError') throw e
    const error: ErrorApi = { tipo: 'red', mensaje: MENSAJE_RED, errores: [] }
    throw error
  }

  if (respuesta.status === 204) {
    return undefined as T
  }

  if (!respuesta.ok) {
    // El backend siempre responde { estado, error, mensaje, errores }; si no (ej. proxy caído), mensaje genérico.
    const cuerpo = await respuesta.json().catch(() => null)
    const tipo = tipoSegunEstado(respuesta.status)
    const error: ErrorApi = {
      tipo,
      mensaje: cuerpo?.mensaje ?? (tipo === 'red' ? MENSAJE_RED : 'Ocurrió un error inesperado.'),
      errores: cuerpo?.errores ?? [],
    }
    throw error
  }

  return respuesta.json() as Promise<T>
}

export const api = {
  listar(estado?: EstadoSolicitud) {
    const consulta = estado ? `?estado=${estado}` : ''
    return pedir<Solicitud[]>(`${BASE}${consulta}`)
  },

  obtener(id: number) {
    return pedir<Solicitud>(`${BASE}/${id}`)
  },

  crear(datos: DatosSolicitud) {
    return pedir<Solicitud>(BASE, { method: 'POST', body: JSON.stringify(datos) })
  },

  actualizar(id: number, datos: DatosActualizacion) {
    return pedir<Solicitud>(`${BASE}/${id}`, { method: 'PUT', body: JSON.stringify(datos) })
  },

  borrar(id: number) {
    return pedir<void>(`${BASE}/${id}`, { method: 'DELETE' })
  },

  simular(datos: DatosSimulacion, senal?: AbortSignal) {
    return pedir<Simulacion>(`${BASE}/simulacion`, {
      method: 'POST',
      body: JSON.stringify(datos),
      signal: senal,
    })
  },
}
