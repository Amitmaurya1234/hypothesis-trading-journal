import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';

export function EvidenceReview() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Evidence Review</h1>
        <p className="text-slate-400">Structured decision gates for hypothesis validation</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Checklist</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-slate-400">
            <p>Coming soon: Protocol compliance, data quality, sample adequacy, net expectancy, costs, robustness, out-of-sample, forward evidence</p>
            <p className="text-xs">Supporting/contradicting evidence; decision and rationale</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Decision Gate</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-slate-400">
            <p>Coming soon: Continue testing, revise, reject, inconclusive, promote candidate</p>
            <p className="text-xs">Promotion requires user approval and configured gates; decision snapshot is immutable/auditable</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}