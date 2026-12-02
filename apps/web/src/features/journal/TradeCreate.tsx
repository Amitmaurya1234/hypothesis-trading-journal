import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/features/auth/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input, Label, Select, Textarea } from '@/components/ui/Input';
import { Card, CardContent } from '@/components/ui/Card';
import { calculateRMultiple } from '@hypothesis/domain';

const tradeSchema = z.object({
  mode: z.enum(['backtest', 'paper', 'live']),
  form_version_id: z.string().min(1, 'Select a journal form'),
  experiment_id: z.string().nullish(),
  strategy_version_id: z.string().nullish(),
  symbol: z.string().min(1, 'Symbol is required'),
  timeframe: z.string().min(1, 'Timeframe is required'),
  side: z.enum(['long', 'short']),
  occurred_at: z.string().min(1, 'Entry date/time is required'),
  exit_occurred_at: z.string().nullish(),
  entry_price: z.coerce.number().positive('Entry price must be positive'),
  exit_price: z.coerce.number().positive('Exit price must be positive'),
  stop_loss: z.coerce.number().positive('Stop loss must be positive'),
  take_profit: z.coerce.number().positive().nullish(),
  quantity: z.coerce.number().positive('Quantity must be positive'),
  costs: z.coerce.number().min(0).default(0),
  notes: z.string().nullish(),
  post_trade_review: z.string().nullish(),
});

type TradeForm = z.infer<typeof tradeSchema>;

interface Option {
  id: string;
  name: string;
  version_id: string;
  version_no: number;
}

const timeframes = ['1m', '5m', '15m', '30m', '1h', '4h', '1D', '1W'];

function nowLocal(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function TradeCreate() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [forms, setForms] = useState<Option[]>([]);
  const [experiments, setExperiments] = useState<Option[]>([]);
  const [strategies, setStrategies] = useState<Option[]>([]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<TradeForm>({
    resolver: zodResolver(tradeSchema),
    defaultValues: {
      mode: 'backtest',
      side: 'long',
      costs: 0,
      occurred_at: nowLocal(),
      exit_occurred_at: nowLocal(),
    },
  });

  const [mode, entryPrice, exitPrice, stopLoss, quantity, costs, side] = watch([
    'mode',
    'entry_price',
    'exit_price',
    'stop_loss',
    'quantity',
    'costs',
    'side',
  ]);

  const preview = useMemo(() => {
    if (!entryPrice || !exitPrice || !stopLoss || !quantity) return null;
    return calculateRMultiple({
      entryPrice,
      exitPrice,
      stopLoss,
      quantity,
      costs: costs || 0,
      side: side || 'long',
    });
  }, [entryPrice, exitPrice, stopLoss, quantity, costs, side]);

  useEffect(() => {
    (async () => {
      const [formRes, expRes, stratRes] = await Promise.all([
        supabase
          .from('journal_form_versions')
          .select('id, version_no, journal_forms(id, name)')
          .eq('status', 'published'),
        supabase.from('experiments').select('id, name').eq('status', 'in_progress'),
        supabase
          .from('strategy_versions')
          .select('id, version_no, strategies(id, name)')
          .eq('status', 'active'),
      ]);

      const formOptions: Option[] = (formRes.data ?? [])
        .filter((fv) => fv.journal_forms)
        .map((fv) => ({
          id: fv.journal_forms!.id,
          name: fv.journal_forms!.name,
          version_id: fv.id,
          version_no: fv.version_no,
        }));

      const strategyOptions: Option[] = (stratRes.data ?? [])
        .filter((sv) => sv.strategies)
        .map((sv) => ({
          id: sv.strategies!.id,
          name: sv.strategies!.name,
          version_id: sv.id,
          version_no: sv.version_no,
        }));

      setForms(formOptions);
      setExperiments((expRes.data ?? []).map((e) => ({ ...e, version_id: e.id, version_no: 1 })));
      setStrategies(strategyOptions);

      if (formOptions.length > 0) setValue('form_version_id', formOptions[0].version_id);
    })();
  }, [setValue]);

  const onSubmit = async (data: TradeForm) => {
    setError(null);
    setLoading(true);
    try {
      const { data: workspaceId, error: wsError } = await supabase.rpc('current_workspace_id');
      if (wsError) throw new Error(wsError.message);

      const { error: insertError } = await supabase.from('trades').insert({
        workspace_id: workspaceId,
        mode: data.mode,
        experiment_id: data.mode === 'backtest' ? data.experiment_id ?? null : null,
        strategy_version_id: data.mode !== 'backtest' ? data.strategy_version_id ?? null : null,
        form_version_id: data.form_version_id,
        symbol: data.symbol.toUpperCase(),
        timeframe: data.timeframe,
        side: data.side,
        occurred_at: new Date(data.occurred_at).toISOString(),
        exit_occurred_at: data.exit_occurred_at ? new Date(data.exit_occurred_at).toISOString() : null,
        entry_price: data.entry_price,
        exit_price: data.exit_price,
        stop_loss: data.stop_loss,
        take_profit: data.take_profit ?? null,
        quantity: data.quantity,
        costs: data.costs ?? 0,
        outcome: 'breakeven',
        notes: data.notes ?? null,
        post_trade_review: data.post_trade_review ?? null,
        created_by: user?.id ?? null,
      });

      if (insertError) throw new Error(insertError.message);
      navigate('/journal');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create trade');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">New Trade</h1>
        <p className="text-slate-400">Record a trade with full context</p>
      </div>

      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {error && (
              <div className="rounded-md bg-red-500/10 p-3 text-sm text-red-400">{error}</div>
            )}

            {preview !== null && (
              <div className="rounded-lg bg-primary-500/10 p-4 border border-primary-500/20">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-primary-400">Calculated R-Multiple</span>
                  <span className="text-2xl font-bold font-mono text-primary-300">
                    {preview.toFixed(2)}R
                  </span>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="mode">Capture Mode *</Label>
              <Select id="mode" {...register('mode')} error={errors.mode?.message}>
                <option value="backtest">Backtest (linked to experiment)</option>
                <option value="paper">Paper Trading (linked to strategy)</option>
                <option value="live">Live Trading (linked to strategy)</option>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="form_version_id">Journal Form *</Label>
              <Select
                id="form_version_id"
                {...register('form_version_id')}
                error={errors.form_version_id?.message}
              >
                <option value="">Select a published form</option>
                {forms.map((f) => (
                  <option key={f.version_id} value={f.version_id}>
                    {f.name} (v{f.version_no})
                  </option>
                ))}
              </Select>
              {forms.length === 0 && (
                <p className="text-xs text-amber-400">
                  No published form yet — finishing onboarding creates one automatically.
                </p>
              )}
            </div>

            {mode === 'backtest' && experiments.length > 0 && (
              <div className="space-y-2">
                <Label htmlFor="experiment_id">Experiment</Label>
                <Select id="experiment_id" {...register('experiment_id')}>
                  <option value="">Not linked</option>
                  {experiments.map((e) => (
                    <option key={e.id} value={e.id}>{e.name}</option>
                  ))}
                </Select>
              </div>
            )}

            {mode !== 'backtest' && strategies.length > 0 && (
              <div className="space-y-2">
                <Label htmlFor="strategy_version_id">Strategy Version</Label>
                <Select id="strategy_version_id" {...register('strategy_version_id')}>
                  <option value="">Not linked</option>
                  {strategies.map((s) => (
                    <option key={s.version_id} value={s.version_id}>
                      {s.name} (v{s.version_no})
                    </option>
                  ))}
                </Select>
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="symbol">Symbol *</Label>
                <Input id="symbol" placeholder="EURUSD" {...register('symbol')} error={errors.symbol?.message} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="timeframe">Timeframe *</Label>
                <Select id="timeframe" {...register('timeframe')} error={errors.timeframe?.message}>
                  <option value="">Select</option>
                  {timeframes.map((t) => <option key={t} value={t}>{t}</option>)}
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="side">Side *</Label>
                <Select id="side" {...register('side')} error={errors.side?.message}>
                  <option value="long">Long</option>
                  <option value="short">Short</option>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="occurred_at">Entry Date/Time *</Label>
                <Input id="occurred_at" type="datetime-local" {...register('occurred_at')} error={errors.occurred_at?.message} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="exit_occurred_at">Exit Date/Time</Label>
                <Input id="exit_occurred_at" type="datetime-local" {...register('exit_occurred_at')} />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-4">
              <div className="space-y-2">
                <Label htmlFor="entry_price">Entry *</Label>
                <Input id="entry_price" type="number" step="any" placeholder="1.08500" {...register('entry_price')} error={errors.entry_price?.message} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="exit_price">Exit *</Label>
                <Input id="exit_price" type="number" step="any" placeholder="1.09200" {...register('exit_price')} error={errors.exit_price?.message} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stop_loss">Stop *</Label>
                <Input id="stop_loss" type="number" step="any" placeholder="1.08200" {...register('stop_loss')} error={errors.stop_loss?.message} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="take_profit">Target</Label>
                <Input id="take_profit" type="number" step="any" placeholder="1.09500" {...register('take_profit')} />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity / Size *</Label>
                <Input id="quantity" type="number" step="any" placeholder="1" {...register('quantity')} error={errors.quantity?.message} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="costs">Costs (spread + commission)</Label>
                <Input id="costs" type="number" step="any" placeholder="0" {...register('costs')} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Pre-trade Thesis</Label>
              <Textarea id="notes" rows={3} placeholder="Why this setup, market context, expectations..." {...register('notes')} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="post_trade_review">Post-trade Review</Label>
              <Textarea id="post_trade_review" rows={3} placeholder="Execution quality, deviations from plan, lessons..." {...register('post_trade_review')} />
            </div>

            <p className="text-xs text-slate-500">
              R-multiple, net P&amp;L and outcome are recomputed server-side on save.
            </p>

            <div className="flex gap-3 pt-4 border-t border-slate-800">
              <Button type="submit" loading={loading}>Save Trade</Button>
              <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}