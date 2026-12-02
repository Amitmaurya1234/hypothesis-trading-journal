import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { formatDate } from '@/lib/utils';
import { Link } from 'react-router-dom';

interface HypothesisVersion {
  id: string;
  version_no: number;
  statement: string;
  market: string;
  instrument: string;
  session: string;
  timeframe: string;
  condition: string;
  expected_outcome: string;
  null_hypothesis: string;
  entry_rules: string | null;
  exit_rules: string | null;
  risk_rules: string | null;
  invalidation_rules: string;
  exclusions: string | null;
  success_metric: string;
  sample_plan: number;
  tags: string[];
  created_at: string;
}

interface Experiment {
  id: string;
  name: string;
  test_type: string;
  status: string;
  created_at: string;
}

async function fetchHypothesisDetail(id: string) {
  const { data: hypothesis, error: hError } = await supabase
    .from('hypotheses')
    .select('*')
    .eq('id', id)
    .single();

  if (hError) throw new Error(hError.message);

  const { data: versions, error: vError } = await supabase
    .from('hypothesis_versions')
    .select('*')
    .eq('hypothesis_id', id)
    .order('version_no', { ascending: false });

  if (vError) throw new Error(vError.message);

  const { data: experiments, error: eError } = await supabase
    .from('experiments')
    .select('*')
    .eq('hypothesis_id', id)
    .order('created_at', { ascending: false });

  if (eError) throw new Error(eError.message);

  return { hypothesis, versions: versions as HypothesisVersion[], experiments: experiments as Experiment[] };
}

export function HypothesisDetail() {
  const { id } = useParams<{ id: string }>();

  const { data, isLoading } = useQuery({
    queryKey: ['hypothesis', id],
    queryFn: () => fetchHypothesisDetail(id!),
    enabled: !!id,
  });

  if (isLoading) return <div className="flex items-center justify-center h-64">Loading...</div>;
  if (!data) return <div className="text-center py-12">Hypothesis not found</div>;

  const { hypothesis, versions, experiments } = data;
  const currentVersion = versions[0];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{hypothesis.title}</h1>
          <p className="text-slate-400">
            Status: <span className="text-white capitalize">{hypothesis.status.replace('_', ' ')}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link to={`/experiments/new?hypothesis=${hypothesis.id}`}>New Experiment</Link>
          </Button>
          <Button asChild>
            <Link to={`/hypotheses/${hypothesis.id}/edit`}>Edit</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Current Definition (v{currentVersion?.version_no || 1})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-slate-400 mb-1">Statement</h4>
                <p className="text-slate-100">{currentVersion?.statement}</p>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <h4 className="text-sm font-medium text-slate-400 mb-1">Market / Instrument</h4>
                  <p className="text-slate-100">{currentVersion?.market} / {currentVersion?.instrument}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-slate-400 mb-1">Session / Timeframe</h4>
                  <p className="text-slate-100">{currentVersion?.session} / {currentVersion?.timeframe}</p>
                </div>
              </div>
              <div>
                <h4 className="text-sm font-medium text-slate-400 mb-1">Test Condition</h4>
                <p className="text-slate-100">{currentVersion?.condition}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-slate-400 mb-1">Expected Outcome</h4>
                <p className="text-slate-100">{currentVersion?.expected_outcome}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-slate-400 mb-1">Null Hypothesis / Invalidation</h4>
                <p className="text-slate-100">{currentVersion?.null_hypothesis}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-slate-400 mb-1">Invalidation Rules</h4>
                <p className="text-slate-100">{currentVersion?.invalidation_rules}</p>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <h4 className="text-sm font-medium text-slate-400 mb-1">Success Metric</h4>
                  <p className="text-slate-100">{currentVersion?.success_metric}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-slate-400 mb-1">Target Sample</h4>
                  <p className="text-slate-100">{currentVersion?.sample_plan} trades</p>
                </div>
              </div>
              {currentVersion?.tags?.length && (
                <div>
                  <h4 className="text-sm font-medium text-slate-400 mb-1">Tags</h4>
                  <div className="flex flex-wrap gap-2">
                    {currentVersion.tags.map((tag) => (
                      <span key={tag} className="px-2 py-1 text-xs bg-slate-800 rounded">{tag}</span>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Version History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {versions.map((v) => (
                  <div key={v.id} className="flex items-center justify-between p-3 bg-slate-800/50 rounded">
                    <div>
                      <p className="font-medium">v{v.version_no}</p>
                      <p className="text-sm text-slate-400">{formatDate(v.created_at)}</p>
                    </div>
                    <span className="text-sm text-slate-500">{v.statement.slice(0, 60)}...</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Linked Experiments</CardTitle>
            </CardHeader>
            <CardContent>
              {experiments.length === 0 ? (
                <p className="text-slate-400 text-center py-4">No experiments yet</p>
              ) : (
                <div className="space-y-3">
                  {experiments.map((exp) => (
                    <Button
                      key={exp.id}
                      asChild
                      variant="outline"
                      className="w-full justify-start"
                    >
                      <Link to={`/experiments/${exp.id}`}>
                        <div className="text-left">
                          <p className="font-medium">{exp.name}</p>
                          <p className="text-xs text-slate-400">
                            {exp.test_type.replace('_', ' ')} • {exp.status} • {formatDate(exp.created_at)}
                          </p>
                        </div>
                      </Link>
                    </Button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button asChild variant="outline" className="w-full justify-start">
                <Link to={`/experiments/new?hypothesis=${hypothesis.id}`}>Create Experiment</Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start">
                <Link to={`/hypotheses/${hypothesis.id}/edit`}>Edit Hypothesis</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}