import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ThemeProvider } from '../src/app/providers/ThemeProvider'
import { useTheme } from '../src/app/providers/useTheme'
import { NotFoundPage } from '../src/portals/shared/NotFoundPage'
import { PlaceholderPage } from '../src/portals/shared/PlaceholderPage'

function ThemeProbe() {
  const { theme, toggleTheme } = useTheme()

  return (
    <>
      <span data-testid="current-theme">{theme}</span>
      <button type="button" onClick={toggleTheme}>
        Toggle theme
      </button>
    </>
  )
}

describe('StockPilot foundation', () => {
  it('renders a route placeholder', () => {
    render(<PlaceholderPage title="Business login" />)
    expect(
      screen.getByRole('heading', { name: 'Business login' }),
    ).toBeInTheDocument()
  })

  it('renders the not-found page', () => {
    render(
      <MemoryRouter>
        <NotFoundPage />
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { name: /404/ })).toBeInTheDocument()
  })

  it('toggles the theme, updates the DOM, persists it, and restores it', () => {
    window.localStorage.clear()
    const firstRender = render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    )

    expect(screen.getByTestId('current-theme')).toHaveTextContent('light')
    expect(document.documentElement).toHaveAttribute('data-theme', 'light')

    fireEvent.click(screen.getByRole('button', { name: 'Toggle theme' }))

    expect(screen.getByTestId('current-theme')).toHaveTextContent('dark')
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    expect(window.localStorage.getItem('stockpilot-theme')).toBe('dark')

    firstRender.unmount()
    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    )

    expect(screen.getByTestId('current-theme')).toHaveTextContent('dark')
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
  })
})
