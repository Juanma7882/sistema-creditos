import { useEffect, useState } from 'react'
import { api } from './api'
import { esquemaSimulacion } from './esquema'
import type { DatosSimulacion, Simulacion } from './tipos'

interface Respuesta {
  clave: string // qué datos se simularon (el pedido como texto)
  simulacion: Simulacion | null
  error: boolean
}

interface EstadoSimulacion {
  simulacion: Simulacion | null
  cargando: boolean
  error: boolean
}

const ESPERA_MS = 400

/**
 * Pide al backend la cuota mientras la persona escribe.
 * - Espera 400 ms sin cambios antes de llamar (debounce), para no mandar un pedido por tecla.
 * - Si los datos cambian antes de que llegue la respuesta, cancela el pedido viejo (AbortController).
 * - "cargando" no se guarda: se deduce comparando los datos actuales con los de la última respuesta.
 */
export function useSimulacion(monto: string, plazoMeses: string, tasaAnual: string): EstadoSimulacion {
  const validacion = esquemaSimulacion.safeParse({ monto, plazoMeses, tasaAnual })
  // Texto que identifica el pedido: el efecto se vuelve a correr solo si cambia de verdad.
  const clave = validacion.success ? JSON.stringify(validacion.data) : null
  const [respuesta, setRespuesta] = useState<Respuesta | null>(null)

  useEffect(() => {
    if (clave === null) return

    const datos = JSON.parse(clave) as DatosSimulacion
    const control = new AbortController()
    const temporizador = setTimeout(async () => {
      try {
        const simulacion = await api.simular(datos, control.signal)
        setRespuesta({ clave, simulacion, error: false })
      } catch {
        if (!control.signal.aborted) setRespuesta({ clave, simulacion: null, error: true })
      }
    }, ESPERA_MS)

    // Se ejecuta antes del siguiente efecto o al desmontar.
    return () => {
      clearTimeout(temporizador)
      control.abort()
    }
  }, [clave])

  if (clave === null) {
    return { simulacion: null, cargando: false, error: false }
  }
  const alDia = respuesta?.clave === clave
  return {
    // Mientras llega la nueva, se sigue mostrando la anterior: evita parpadeos.
    simulacion: respuesta?.simulacion ?? null,
    cargando: !alDia,
    error: alDia && respuesta.error,
  }
}
