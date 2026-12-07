import { Component, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hayError: boolean
}

/**
 * Con lazy loading, el código de una página se descarga recién al visitarla. Si esa descarga
 * falla (ej. se cortó internet), React lanza un error y, sin esto, la pantalla queda en blanco.
 * Los "error boundaries" siguen requiriendo un componente de clase en React: es el único caso de la app.
 */
export class LimiteDeError extends Component<Props, State> {
  state: State = { hayError: false }

  static getDerivedStateFromError(): State {
    return { hayError: true }
  }

  render() {
    if (this.state.hayError) {
      return (
        <div role="alert" className="mx-auto max-w-md rounded-xl border border-borde bg-superficie p-6 text-center">
          <p className="mb-4">No pudimos cargar esta sección. Revisá tu conexión.</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-lg bg-acento px-4 py-2 font-medium text-white hover:bg-acento-fuerte"
          >
            Reintentar
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
