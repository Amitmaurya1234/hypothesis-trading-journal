import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { formatDate, asArray } from '@/lib/utils';
import { Link } from 'react-router-dom';

interface StrategyVersion {
  id: string;
  version_no: number;
  status: string;
  effective_at: string;
}

interface Strategy {
  id: string;
  name: string;
  status: string;
  created_at: string;
  strategy_versions: StrategyVersion | StrategyVersion[] | null;
}

async function fetchStrategies(): Promise<Strategy[]> {
  const { data, error } = await supabase
    .from('strategies')
    .select('id, name, status, created_at, strategy_versions(id, version_no, status, effective_at)')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as Strategy[];
}

export function Strategies() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['strategies'],
    queryFn: fetchStrategies,
  });

  if (isLoading) return <div className="flex items-center justify-center h-64">Loading...</div>;
  if (isError) return <div className="text-red-400">{(error as Error).message}</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Strategies</h1>
        <p className="text-slate-400">Versioned operational playbooks produced by evidence review</p>
      </div>

      <div className="space-y-4">
        {data?.map((strategy) => {
          const versions = [...asArray(strategy.strategy_versions)].sort(
            (a, b) => b.version_no - a.version_no
          );
          const current = versions[0];
          return (
            <Card key={strategy.id} className="hover:border-primary-500/50 transition-colors">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-medium">{strategy.name}</h3>
                      <span className="px-2 py-1 text-xs rounded-full bg-slate-800 text-slate-400">
                        {strategy.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-400 mt-1">
                      {current
                        ? `v${current.version_no} • effective ${formatDate(current.effective_at)}`
                        : 'No version yet'}
                      {` • created ${formatDate(strategy.created_at)}`}
                    </p>
                  </div>
                  <Button asChild variant="outline" size="sm">
                    <Link to={`/strategies/${strategy.id}`}>View</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {data?.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-slate-400 mb-4">No strategies yet</p>
            <p className="text-sm text-slate-500 mb-4">
              A strategy is created by promoting a hypothesis that passed evidence review.
            </p>
            <Button asChild>
              <Link to="/evidence">Review Evidence</Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}