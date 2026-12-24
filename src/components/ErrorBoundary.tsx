import { Component, type ErrorInfo, type ReactNode } from 'react'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('StockPilot application error', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <main role="alert">
          <h1>StockPilot could not load</h1>
          <p>Refresh the page or try again later.</p>
        </main>
      )
    }

    return this.props.children
  }
}
