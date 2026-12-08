import type { InputHTMLAttributes } from 'react'

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'name'> {
  nombre: string
  etiqueta: string
  error?: string
  ayuda?: string
  prefijo?: string // para que dos formularios montados a la vez no repitan ids
}

/**
 * Input con su label, ayuda y error asociados:
 * - htmlFor/id: tocar el label enfoca el input y el lector de pantalla lo lee junto.
 * - aria-describedby: al enfocar, también lee la ayuda y el error.
 * - aria-invalid: marca el campo como inválido para tecnologías asistivas.
 */
export function Campo({ nombre, etiqueta, error, ayuda, prefijo = '', ...resto }: Props) {
  const idAyuda = ayuda ? `${prefijo}ayuda-${nombre}` : undefined
  const idError = error ? `${prefijo}error-${nombre}` : undefined
  const describidoPor = [idAyuda, idError].filter(Boolean).join(' ') || undefined

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`${prefijo}campo-${nombre}`} className="text-sm font-medium">
        {etiqueta}
      </label>
      <input
        id={`${prefijo}campo-${nombre}`}
        name={nombre}
        aria-invalid={error ? true : undefined}
        aria-describedby={describidoPor}
        className={`rounded-lg border bg-fondo px-3 py-2 outline-none transition-colors placeholder:text-texto-suave/50 focus:border-acento focus:ring-2 focus:ring-acento/30 ${
          error ? 'border-peligro' : 'border-borde'
        }`}
        {...resto}
      />
      {ayuda && (
        <p id={idAyuda} className="text-xs text-texto-suave">
          {ayuda}
        </p>
      )}
      {error && (
        <p id={idError} className="text-sm text-peligro">
          {error}
        </p>
      )}
    </div>
  )
}
