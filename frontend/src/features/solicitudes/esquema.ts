import { z } from 'zod'
import { ESTADOS, type ErrorCampo } from './tipos'

// Las mismas reglas que Bean Validation en el backend, para avisar antes de enviar.
// El backend valida igual: esto es comodidad para la persona, no la seguridad del sistema.

// Número con hasta 2 decimales, con coma o punto, sin separador de miles: "150000", "150000,50".
const DECIMAL = /^\d+([.,]\d{1,2})?$/

// "150000,50" -> "150000.50". Solo cambia el texto; no hace cuentas.
const normalizarDecimal = (valor: string) => valor.replace(',', '.')

const monto = z
  .string()
  .trim()
  .min(1, 'El monto es obligatorio')
  .regex(DECIMAL, 'Ingresá un número con hasta 2 decimales, sin puntos de miles')
  .transform(normalizarDecimal)
  // Comparar contra el límite no es calcular dinero: el monto viaja igual como texto.
  .refine((v) => Number(v) >= 1000, 'El monto mínimo es $ 1.000')
  .refine((v) => Number(v) <= 100_000_000, 'El monto máximo es $ 100.000.000')

const plazoMeses = z
  .string()
  .trim()
  .min(1, 'El plazo es obligatorio')
  .regex(/^\d+$/, 'El plazo es un número entero de meses')
  .transform(Number)
  .refine((n) => n >= 3, 'El plazo mínimo es 3 meses')
  .refine((n) => n <= 60, 'El plazo máximo es 60 meses')

const tasaAnual = z
  .string()
  .trim()
  .min(1, 'La tasa es obligatoria')
  .regex(DECIMAL, 'Ingresá un número con hasta 2 decimales')
  .transform(normalizarDecimal)
  .refine((v) => Number(v) <= 500, 'La tasa máxima es 500 %')

export const esquemaSolicitud = z.object({
  nombreSolicitante: z
    .string()
    .trim()
    .min(1, 'El nombre es obligatorio')
    .max(100, 'El nombre no puede superar los 100 caracteres'),
  dni: z.string().trim().regex(/^\d{7,8}$/, 'El DNI debe tener 7 u 8 dígitos, sin puntos'),
  monto,
  plazoMeses,
  tasaAnual,
  estado: z.enum(ESTADOS),
})

export const esquemaSimulacion = z.object({ monto, plazoMeses, tasaAnual })

// Lo que tiene el formulario mientras se escribe: todo texto, tal como sale de los inputs.
export type ValoresFormulario = z.input<typeof esquemaSolicitud>
export type CampoFormulario = keyof ValoresFormulario

// Orden visual de los campos: sirve para enfocar el primero que tenga error.
export const CAMPOS: CampoFormulario[] = ['nombreSolicitante', 'dni', 'monto', 'plazoMeses', 'tasaAnual', 'estado']

export type ErroresFormulario = Partial<Record<CampoFormulario, string>>

// Un mensaje por campo (el primero), venga de Zod o del backend.
export function erroresDeZod(error: z.ZodError): ErroresFormulario {
  const errores: ErroresFormulario = {}
  for (const problema of error.issues) {
    const campo = problema.path[0] as CampoFormulario
    errores[campo] ??= problema.message
  }
  return errores
}

export function erroresDelServidor(errores: ErrorCampo[]): ErroresFormulario {
  const resultado: ErroresFormulario = {}
  for (const { campo, motivo } of errores) {
    if (CAMPOS.includes(campo as CampoFormulario)) {
      resultado[campo as CampoFormulario] ??= motivo
    }
  }
  return resultado
}
