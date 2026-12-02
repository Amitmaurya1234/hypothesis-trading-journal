import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { formatDate, asArray } from '@/lib/utils';
import { Link, useSearchParams } from 'react-router-dom';

interface HypothesisVersionLite {
  version_no: number;
  statement: string;
}

interface Hypothesis {
  id: string;
  title: string;
  status: string;
  updated_at: string;
  hypothesis_versions: HypothesisVersionLite | HypothesisVersionLite[] | null;
}

async function fetchHypotheses(search: string): Promise<Hypothesis[]> {
  let query = supabase
    .from('hypotheses')
    .select('id, title, status, updated_at, hypothesis_versions(version_no, statement)')
    .order('updated_at', { ascending: false });

  if (search) {
    query = query.ilike('title', `%${search}%`);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as Hypothesis[];
}

async function deleteHypothesis(id: string) {
  const { error } = await supabase.from('hypotheses').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export function HypothesesList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') || '';
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['hypotheses', search],
    queryFn: () => fetchHypotheses(search),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteHypothesis,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['hypotheses'] }),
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
          <h1 className="text-3xl font-bold">Hypotheses</h1>
          <p className="text-slate-400">Manage your trading hypotheses</p>
        </div>
        <Button asChild>
          <Link to="/hypotheses/new">New Hypothesis</Link>
        </Button>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2">
        <Input
          name="search"
          placeholder="Search hypotheses..."
          defaultValue={search}
          className="max-w-xs"
        />
      </form>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {data?.map((hypothesis) => (
          <Card key={hypothesis.id} className="hover:border-primary-500/50 transition-colors">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">{hypothesis.title}</CardTitle>
                  <p className="text-sm text-slate-400 mt-1">
                    v{asArray(hypothesis.hypothesis_versions)[0]?.version_no || 1} • {formatDate(hypothesis.updated_at)}
                  </p>
                </div>
                <span
                  className={`px-2 py-1 text-xs rounded-full ${
                    hypothesis.status === 'supported' ? 'bg-green-500/20 text-green-400' :
                    hypothesis.status === 'rejected' ? 'bg-red-500/20 text-red-400' :
                    hypothesis.status === 'testing' ? 'bg-blue-500/20 text-blue-400' :
                    hypothesis.status === 'evidence_review' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-slate-700 text-slate-400'
                  }`}
                >
                  {hypothesis.status.replace('_', ' ')}
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-400 line-clamp-2 mb-3">
                {asArray(hypothesis.hypothesis_versions)[0]?.statement || 'No statement'}
              </p>
              <div className="flex gap-2">
                <Button asChild variant="outline" size="sm">
                  <Link to={`/hypotheses/${hypothesis.id}`}>View</Link>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => deleteMutation.mutate(hypothesis.id)}
                  disabled={deleteMutation.isPending}
                >
                  Archive
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {data?.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-slate-400 mb-4">No hypotheses yet</p>
            <Button asChild>
              <Link to="/hypotheses/new">Create your first hypothesis</Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}