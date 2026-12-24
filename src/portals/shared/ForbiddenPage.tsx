import { Link } from 'react-router-dom'
import { Card } from '../../components/ui/Card'

export function ForbiddenPage() {
  return (
    <Card>
      <h1>403 — Access denied</h1>
      <p>Route authorization is not configured in this foundation milestone.</p>
      <Link to="/login">Go to login</Link>
    </Card>
  )
}
