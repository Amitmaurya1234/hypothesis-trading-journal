import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { formatDate } from '@/lib/utils';
import { Link, useSearchParams } from 'react-router-dom';

interface Experiment {
  id: string;
  name: string;
  test_type: string;
  status: string;
  hypothesis_id: string;
  hypothesis_version_id: string;
  created_at: string;
  hypotheses: { title: string } | null;
}

async function fetchExperiments(search: string): Promise<Experiment[]> {
  let query = supabase
    .from('experiments')
    .select('*, hypotheses(title)')
    .order('created_at', { ascending: false });

  if (search) {
    query = query.ilike('name', `%${search}%`);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data as Experiment[];
}

async function deleteExperiment(id: string) {
  const { error } = await supabase.from('experiments').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export function ExperimentsList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') || '';
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['experiments', search],
    queryFn: () => fetchExperiments(search),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteExperiment,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['experiments'] }),
  });

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const value = formData.get('search') as string;
    setSearchParams(value ? { search: value } : {});
  };

  if (isLoading) return <div className="flex items-center justify-center h-64">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Experiments</h1>
          <p className="text-slate-400">Manage your test protocols and backtests</p>
        </div>
        <Button asChild>
          <Link to="/experiments/new">New Experiment</Link>
        </Button>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2">
        <Input
          name="search"
          placeholder="Search experiments..."
          defaultValue={search}
          className="max-w-xs"
        />
      </form>

      <div className="space-y-4">
        {data?.map((experiment) => (
          <Card key={experiment.id} className="hover:border-primary-500/50 transition-colors">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h3 className="text-lg font-medium">{experiment.name}</h3>
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${
                        experiment.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                        experiment.status === 'in_progress' ? 'bg-blue-500/20 text-blue-400' :
                        experiment.status === 'cancelled' ? 'bg-red-500/20 text-red-400' :
                        'bg-slate-700 text-slate-400'
                      }`}
                    >
                      {experiment.status.replace('_', ' ')}
                    </span>
                    <span className="px-2 py-1 text-xs bg-slate-800 rounded text-slate-400">
                      {experiment.test_type.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-sm text-slate-400 mt-1">
                    Hypothesis: {experiment.hypotheses?.title || 'Unknown'} • {formatDate(experiment.created_at)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button asChild variant="outline" size="sm">
                    <Link to={`/experiments/${experiment.id}`}>View</Link>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteMutation.mutate(experiment.id)}
                    disabled={deleteMutation.isPending}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {data?.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-slate-400 mb-4">No experiments yet</p>
            <Button asChild>
              <Link to="/experiments/new">Create your first experiment</Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}