import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';

export function Analytics() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Analytics</h1>
        <p className="text-slate-400">Trade analysis, metrics, and segmentation</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Overview Metrics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-slate-400">
            <p>Coming soon: Win rate, expectancy, profit factor, max drawdown, equity curve, R distribution</p>
            <p className="text-xs">Every metric shows period, sample size, and inclusion basis</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Segmentation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-slate-400">
            <p>Coming soon: Compare by session, weekday, instrument, direction, volatility regime, custom fields</p>
            <p className="text-xs">Save segments and drill into source trades</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Robustness</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-slate-400">
            <p>Coming soon: Uncertainty intervals, resampling, holdout/out-of-sample, cost sensitivity</p>
            <p className="text-xs">Record method, assumptions, and dataset version</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}