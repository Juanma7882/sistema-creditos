import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { EnlacesContacto } from './EnlacesContacto'

describe('EnlacesContacto', () => {
  it('muestra Portfolio, LinkedIn y GitHub, cada uno en otra pestaña', () => {
    render(<EnlacesContacto />)

    const esperados = [
      ['Portfolio', 'https://juan-fernandez-portfolio-beta.vercel.app/'],
      ['LinkedIn', 'https://www.linkedin.com/in/dev-juan-fernandez'],
      ['GitHub', 'https://github.com/Juanma7882'],
    ]
    for (const [nombre, url] of esperados) {
      const enlace = screen.getByRole('link', { name: `${nombre} (se abre en otra pestaña)` })
      expect(enlace).toHaveAttribute('href', url)
      expect(enlace).toHaveAttribute('target', '_blank')
      expect(enlace).toHaveAttribute('rel', 'noopener noreferrer')
    }
  })
})
