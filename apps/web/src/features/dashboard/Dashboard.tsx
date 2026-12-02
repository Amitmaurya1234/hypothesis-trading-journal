import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { formatNumber } from '@/lib/utils';

interface DashboardStats {
  hypotheses_count: number;
  active_experiments: number;
  total_trades: number;
  strategies_count: number;
}

async function fetchDashboardStats(): Promise<DashboardStats> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const [hypotheses, experiments, trades, strategies] = await Promise.all([
    supabase.from('hypotheses').select('id', { count: 'exact', head: true }),
    supabase.from('experiments').select('id', { count: 'exact', head: true }).eq('status', 'in_progress'),
    supabase.from('trades').select('id', { count: 'exact', head: true }),
    supabase.from('strategies').select('id', { count: 'exact', head: true }),
  ]);

  return {
    hypotheses_count: hypotheses.count ?? 0,
    active_experiments: experiments.count ?? 0,
    total_trades: trades.count ?? 0,
    strategies_count: strategies.count ?? 0,
  };
}

export function Dashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: fetchDashboardStats,
  });

  const stats = [
    { name: 'Hypotheses', value: data?.hypotheses_count ?? 0, href: '/hypotheses', icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z' },
    { name: 'Active Experiments', value: data?.active_experiments ?? 0, href: '/experiments', icon: 'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4' },
    { name: 'Total Trades', value: data?.total_trades ?? 0, href: '/journal', icon: 'M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z' },
    { name: 'Strategies', value: data?.strategies_count ?? 0, href: '/strategies', icon: 'M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1' },
  ];

  if (isLoading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-slate-400">Overview of your trading research</p>
        </div>
        <Button asChild>
          <a href="/hypotheses/new">New Hypothesis</a>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.name}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-400">{stat.name}</CardTitle>
              <svg className="h-5 w-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={stat.icon} />
              </svg>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{formatNumber(stat.value, 0)}</div>
              <p className="text-xs text-slate-500 mt-1">Click to view details</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button asChild variant="outline" className="w-full justify-start">
              <a href="/hypotheses/new">Create New Hypothesis</a>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start">
              <a href="/experiments/new">Start New Experiment</a>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start">
              <a href="/journal/new">Log Trade</a>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start">
              <a href="/forms">Build Custom Form</a>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Getting Started</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-400">
            <p>1. Define a falsifiable hypothesis with measurable outcome</p>
            <p>2. Create an experiment and lock the test protocol</p>
            <p>3. Backtest on external charts; capture trades manually or import CSV</p>
            <p>4. Analyze the dataset, segments, costs, and robustness</p>
            <p>5. Review evidence; decide continue, revise, reject, or promote</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}