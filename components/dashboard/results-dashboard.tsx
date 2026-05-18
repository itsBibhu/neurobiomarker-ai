import { Button } from '@/components/UI/button'
import { Card } from '@/components/UI/card'

interface ResultsDashboardProps {
  result: {
    success: boolean
    analysis?: unknown
    error?: string
  }
  onReset: () => void
}

export function ResultsDashboard({ result, onReset }: ResultsDashboardProps) {
  return (
    <Card className="glass-card p-8">
      <h2 className="text-2xl font-bold text-foreground mb-4">Analysis Results</h2>
      {result.success ? (
        <div className="space-y-4">
          <p className="text-muted-foreground">Analysis completed successfully</p>
          <pre className="bg-secondary/50 p-4 rounded text-sm overflow-x-auto">
            {JSON.stringify(result.analysis, null, 2)}
          </pre>
        </div>
      ) : (
        <p className="text-destructive">{result.error || 'Analysis failed'}</p>
      )}
      <Button onClick={onReset} className="mt-6">New Analysis</Button>
    </Card>
  )
}
