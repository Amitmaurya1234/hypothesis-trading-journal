import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/features/auth/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input, Label, Select, Textarea } from '@/components/ui/Input';
import { Card, CardContent } from '@/components/ui/Card';

const experimentSchema = z.object({
  hypothesis_id: z.string().min(1, 'Select a hypothesis'),
  hypothesis_version_id: z.string().min(1, 'Select a version'),
  name: z.string().min(3, 'Name must be at least 3 characters'),
  test_type: z.string().min(1, 'Select test type'),
  journal_form_version_id: z.string().min(1, 'Select a journal form'),
  start_date: z.string().min(1, 'Start date is required'),
  end_date: z.string().min(1, 'End date is required'),
  market: z.string().min(1, 'Market is required'),
  timeframe: z.string().min(1, 'Timeframe is required'),
  inclusion_rules: z.string().optional(),
  exclusion_rules: z.string().optional(),
  target_sample: z.coerce.number().min(10, 'Minimum 10 trades').default(30),
  stopping_rule: z.string().optional(),
});

type ExperimentForm = z.infer<typeof experimentSchema>;

const testTypes = [
  { value: 'historical_backtest', label: 'Historical Backtest' },
  { value: 'paper_forward', label: 'Paper/Forward Test' },
  { value: 'live_forward', label: 'Live Forward Test' },
];

export function ExperimentCreate() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const prefilledHypothesisId = searchParams.get('hypothesis');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hypotheses, setHypotheses] = useState<{id: string; title: string; versions: {id: string; version_no: number}[]}[]>([]);
  const [forms, setForms] = useState<{id: string; name: string; versions: {id: string; version_no: number}[]}[]>([]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ExperimentForm>({
    resolver: zodResolver(experimentSchema),
    defaultValues: {
      test_type: 'historical_backtest',
      target_sample: 30,
      start_date: new Date().toISOString().split('T')[0],
      end_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    },
  });

  useEffect(() => {
    loadHypotheses();
    loadForms();
  }, []);

  const loadHypotheses = async () => {
    const { data } = await supabase
      .from('hypotheses')
      .select('id, title, hypothesis_versions(id, version_no)')
      .order('updated_at', { ascending: false });
    if (data) setHypotheses(data as any);
  };

  const loadForms = async () => {
    const { data } = await supabase
      .from('journal_forms')
      .select('id, name, journal_form_versions(id, version_no, status)')
      .eq('journal_form_versions.status', 'published')
      .order('created_at', { ascending: false });
    if (data) setForms(data as any);
  };

  useEffect(() => {
    if (prefilledHypothesisId) {
      setValue('hypothesis_id', prefilledHypothesisId);
    }
  }, [prefilledHypothesisId, setValue]);

  useEffect(() => {
    const hypothesisId = watch('hypothesis_id');
    if (hypothesisId) {
      const hypothesis = hypotheses.find(h => h.id === hypothesisId);
      if (hypothesis?.versions?.length) {
        setValue('hypothesis_version_id', hypothesis.versions[0].id);
      }
    }
  }, [watch('hypothesis_id'), hypotheses, setValue]);

  const onSubmit = async (data: ExperimentForm) => {
    setError(null);
    setLoading(true);
    try {
      const { data: experiment, error: expError } = await supabase
        .from('experiments')
        .insert({
          hypothesis_id: data.hypothesis_id,
          hypothesis_version_id: data.hypothesis_version_id,
          name: data.name,
          test_type: data.test_type as any,
          status: 'planned',
          created_by: user?.id,
        })
        .select()
        .single();

      if (expError) throw new Error(expError.message);

      const { error: protocolError } = await supabase.from('experiment_protocol_versions').insert({
        experiment_id: experiment.id,
        version_no: 1,
        hypothesis_version_id: data.hypothesis_version_id,
        journal_form_version_id: data.journal_form_version_id,
        market: data.market,
        timeframe: data.timeframe,
        start_date: data.start_date,
        end_date: data.end_date,
        inclusion_rules: data.inclusion_rules,
        exclusion_rules: data.exclusion_rules,
        cost_model: {},
        target_sample: data.target_sample,
        stopping_rule: data.stopping_rule,
        status: 'locked',
      });

      if (protocolError) throw new Error(protocolError.message);

      navigate(`/experiments/${experiment.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create experiment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">New Experiment</h1>
        <p className="text-slate-400">Define and lock your test protocol</p>
      </div>

      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {error && (
              <div className="rounded-md bg-red-500/10 p-3 text-sm text-red-400">{error}</div>
            )}

            <div className="space-y-2">
              <Label htmlFor="hypothesis_id">Hypothesis *</Label>
              <Select
                id="hypothesis_id"
                {...register('hypothesis_id')}
                error={errors.hypothesis_id?.message}
              >
                <option value="">Select a hypothesis</option>
                {hypotheses.map((h) => (
                  <option key={h.id} value={h.id}>{h.title} (v{h.versions?.[0]?.version_no || 1})</option>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="hypothesis_version_id">Hypothesis Version *</Label>
              <Select
                id="hypothesis_version_id"
                {...register('hypothesis_version_id')}
                error={errors.hypothesis_version_id?.message}
                disabled={!watch('hypothesis_id')}
              >
                <option value="">Select a version</option>
                {hypotheses.find(h => h.id === watch('hypothesis_id'))?.versions?.map((v) => (
                  <option key={v.id} value={v.id}>Version {v.version_no}</option>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Experiment Name *</Label>
              <Input
                id="name"
                placeholder="e.g., EURUSD Mean Reversion Backtest Jan-Mar 2024"
                {...register('name')}
                error={errors.name?.message}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="test_type">Test Type *</Label>
              <Select id="test_type" {...register('test_type')} error={errors.test_type?.message}>
                {testTypes.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="journal_form_version_id">Journal Form *</Label>
              <Select
                id="journal_form_version_id"
                {...register('journal_form_version_id')}
                error={errors.journal_form_version_id?.message}
              >
                <option value="">Select a published form</option>
                {forms.map((f) => (
                  <option key={f.versions?.[0]?.id} value={f.versions?.[0]?.id}>
                    {f.name} (v{f.versions?.[0]?.version_no || 1})
                  </option>
                ))}
              </Select>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="market">Market *</Label>
                <Input id="market" placeholder="e.g., Forex" {...register('market')} error={errors.market?.message} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="timeframe">Timeframe *</Label>
                <Input id="timeframe" placeholder="e.g., 1h" {...register('timeframe')} error={errors.timeframe?.message} />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="start_date">Start Date *</Label>
                <Input
                  id="start_date"
                  type="date"
                  {...register('start_date')}
                  error={errors.start_date?.message}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end_date">End Date *</Label>
                <Input
                  id="end_date"
                  type="date"
                  {...register('end_date')}
                  error={errors.end_date?.message}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="inclusion_rules">Inclusion Rules</Label>
              <Textarea
                id="inclusion_rules"
                placeholder="Criteria for including trades (e.g., only trades during London session)..."
                rows={3}
                {...register('inclusion_rules')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="exclusion_rules">Exclusion Rules</Label>
              <Textarea
                id="exclusion_rules"
                placeholder="Criteria for excluding trades (e.g., news events, holidays)..."
                rows={3}
                {...register('exclusion_rules')}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="target_sample">Target Sample Size *</Label>
                <Input
                  id="target_sample"
                  type="number"
                  min="10"
                  {...register('target_sample', { valueAsNumber: true })}
                  error={errors.target_sample?.message}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stopping_rule">Stopping Rule</Label>
                <Input
                  id="stopping_rule"
                  placeholder="e.g., Stop if drawdown exceeds 10R or after 100 trades"
                  {...register('stopping_rule')}
                />
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t border-slate-800">
              <Button type="submit" loading={loading}>
                Create Experiment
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