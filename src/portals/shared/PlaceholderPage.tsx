import { Card } from '../../components/ui/Card'

interface PlaceholderPageProps {
  title: string
}

export function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <Card>
      <h1>{title}</h1>
      <p>This route is prepared for a future StockPilot module.</p>
    </Card>
  )
}
