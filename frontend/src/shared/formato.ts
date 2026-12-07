// Solo formatea lo que calculó el backend; acá no se hacen cuentas con dinero.
// Los formateadores se crean una vez: construir un Intl.NumberFormat en cada render es caro.

const pesos = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' })

const porcentaje = new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const fecha = new Intl.DateTimeFormat('es-AR', { dateStyle: 'short', timeStyle: 'short' })

export function formatearMoneda(valor: number): string {
  return pesos.format(valor)
}

export function formatearTasa(valor: number): string {
  return `${porcentaje.format(valor)} %`
}

export function formatearFecha(isoUtc: string): string {
  return fecha.format(new Date(isoUtc))
}
