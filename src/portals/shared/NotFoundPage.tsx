import { Link } from 'react-router-dom'
import { Card } from '../../components/ui/Card'

export function NotFoundPage() {
  return (
    <Card>
      <h1>404 — Page not found</h1>
      <p>The requested StockPilot route does not exist.</p>
      <Link to="/login">Go to login</Link>
    </Card>
  )
}
