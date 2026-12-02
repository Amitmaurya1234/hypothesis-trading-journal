import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/features/auth/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input, Label, Textarea, Select } from '@/components/ui/Input';
import { Card, CardContent } from '@/components/ui/Card';

const hypothesisSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  statement: z.string().min(10, 'Statement must be at least 10 characters'),
  market: z.string().min(1, 'Select a market'),
  instrument: z.string().min(1, 'Instrument is required'),
  session: z.string().min(1, 'Session is required'),
  timeframe: z.string().min(1, 'Timeframe is required'),
  condition: z.string().min(10, 'Condition must be at least 10 characters'),
  expected_outcome: z.string().min(10, 'Expected outcome must be at least 10 characters'),
  null_hypothesis: z.string().min(10, 'Null hypothesis must be at least 10 characters'),
  entry_rules: z.string().optional(),
  exit_rules: z.string().optional(),
  risk_rules: z.string().optional(),
  invalidation_rules: z.string().min(10, 'Invalidation rules must be at least 10 characters'),
  exclusions: z.string().optional(),
  success_metric: z.string().min(1, 'Select a success metric'),
  sample_plan: z.coerce.number().min(10, 'Minimum 10 trades').default(30),
  tags: z.string().optional(),
});

type HypothesisForm = z.infer<typeof hypothesisSchema>;

const markets = ['Forex', 'Futures', 'Equities', 'Crypto', 'Options'];
const sessions = ['Asian', 'London', 'New York', 'Overlap', '24h'];
const timeframes = ['1m', '5m', '15m', '30m', '1h', '4h', '1D', '1W'];
const successMetrics = ['Expectancy (R)', 'Win Rate', 'Profit Factor', 'Net R', 'Sharpe Ratio'];

export function HypothesisCreate() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<HypothesisForm>({
    resolver: zodResolver(hypothesisSchema),
    defaultValues: {
      sample_plan: 30,
      market: 'Forex',
      session: 'London',
      timeframe: '1h',
      success_metric: 'Expectancy (R)',
    },
  });

  const onSubmit = async (data: HypothesisForm) => {
    setError(null);
    setLoading(true);
    try {
      const { data: hypothesis, error: hypothesisError } = await supabase
        .from('hypotheses')
        .insert({
          title: data.title,
          status: 'draft',
          owner_id: user?.id,
        })
        .select()
        .single();

      if (hypothesisError) throw new Error(hypothesisError.message);

      const { error: versionError } = await supabase.from('hypothesis_versions').insert({
        hypothesis_id: hypothesis.id,
        version_no: 1,
        statement: data.statement,
        market: data.market,
        instrument: data.instrument,
        session: data.session,
        timeframe: data.timeframe,
        condition: data.condition,
        expected_outcome: data.expected_outcome,
        null_hypothesis: data.null_hypothesis,
        entry_rules: data.entry_rules,
        exit_rules: data.exit_rules,
        risk_rules: data.risk_rules,
        invalidation_rules: data.invalidation_rules,
        exclusions: data.exclusions,
        success_metric: data.success_metric,
        sample_plan: data.sample_plan,
        tags: data.tags?.split(',').map(t => t.trim()) || [],
        created_by: user?.id,
      });

      if (versionError) throw new Error(versionError.message);

      navigate(`/hypotheses/${hypothesis.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create hypothesis');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">New Hypothesis</h1>
        <p className="text-slate-400">Define a falsifiable trading hypothesis</p>
      </div>

      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {error && (
              <div className="rounded-md bg-red-500/10 p-3 text-sm text-red-400">{error}</div>
            )}

            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                placeholder="e.g., EURUSD Mean Reversion at London Open"
                {...register('title')}
                error={errors.title?.message}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="statement">Falsifiable Statement *</Label>
              <Textarea
                id="statement"
                placeholder="If [condition], then [outcome] with [probability/magnitude]..."
                rows={3}
                {...register('statement')}
                error={errors.statement?.message}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-4">
              <div className="space-y-2">
                <Label htmlFor="market">Market *</Label>
                <Select id="market" {...register('market')} error={errors.market?.message}>
                  {markets.map((m) => <option key={m} value={m}>{m}</option>)}
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="instrument">Instrument *</Label>
                <Input id="instrument" placeholder="e.g., EURUSD" {...register('instrument')} error={errors.instrument?.message} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="session">Session *</Label>
                <Select id="session" {...register('session')} error={errors.session?.message}>
                  {sessions.map((s) => <option key={s} value={s}>{s}</option>)}
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="timeframe">Timeframe *</Label>
                <Select id="timeframe" {...register('timeframe')} error={errors.timeframe?.message}>
                  {timeframes.map((t) => <option key={t} value={t}>{t}</option>)}
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="condition">Test Condition *</Label>
              <Textarea
                id="condition"
                placeholder="Precise entry condition including all filters..."
                rows={3}
                {...register('condition')}
                error={errors.condition?.message}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="expected_outcome">Expected Outcome *</Label>
              <Textarea
                id="expected_outcome"
                placeholder="Measurable outcome with specific metrics..."
                rows={3}
                {...register('expected_outcome')}
                error={errors.expected_outcome?.message}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="null_hypothesis">Null / Comparison Condition *</Label>
              <Textarea
                id="null_hypothesis"
                placeholder="What would invalidate this hypothesis? (e.g., random entries produce similar results)..."
                rows={3}
                {...register('null_hypothesis')}
                error={errors.null_hypothesis?.message}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="entry_rules">Entry Rules</Label>
                <Textarea id="entry_rules" rows={3} {...register('entry_rules')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="exit_rules">Exit Rules</Label>
                <Textarea id="exit_rules" rows={3} {...register('exit_rules')} />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="risk_rules">Risk Rules</Label>
                <Textarea id="risk_rules" rows={3} {...register('risk_rules')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="invalidation_rules">Invalidation Rules *</Label>
                <Textarea
                  id="invalidation_rules"
                  rows={3}
                  {...register('invalidation_rules')}
                  error={errors.invalidation_rules?.message}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="exclusions">Exclusions</Label>
              <Textarea
                id="exclusions"
                placeholder="News events, holidays, low liquidity periods..."
                rows={2}
                {...register('exclusions')}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="success_metric">Success Metric *</Label>
                <Select id="success_metric" {...register('success_metric')} error={errors.success_metric?.message}>
                  {successMetrics.map((m) => <option key={m} value={m}>{m}</option>)}
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="sample_plan">Target Sample Size *</Label>
                <Input
                  id="sample_plan"
                  type="number"
                  min="10"
                  {...register('sample_plan', { valueAsNumber: true })}
                  error={errors.sample_plan?.message}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tags">Tags (comma-separated)</Label>
                <Input id="tags" placeholder="mean-reversion, london-open, eur-usd" {...register('tags')} />
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t border-slate-800">
              <Button type="submit" loading={loading}>
                Create Hypothesis
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate(-1)}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}