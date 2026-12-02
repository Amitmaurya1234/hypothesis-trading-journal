import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { formatDate, formatNumber } from '@/lib/utils';
import { Link, useSearchParams } from 'react-router-dom';
import { useState } from 'react';

interface Trade {
  id: string;
  symbol: string;
  timeframe: string;
  side: string;
  occurred_at: string;
  entry_price: number;
  exit_price: number;
  stop_loss: number;
  quantity: number;
  costs: number;
  outcome: string;
  r_multiple: number | null;
  net_pnl: number | null;
  status: string;
  experiment_id: string | null;
  strategy_version_id: string | null;
  mode: string;
}

async function fetchTrades(params: {
  search?: string;
  symbol?: string;
  side?: string;
  outcome?: string;
  mode?: string;
  page?: number;
}): Promise<{ trades: Trade[]; count: number }> {
  let query = supabase
    .from('trades')
    .select('*', { count: 'exact' })
    .order('occurred_at', { ascending: false })
    .range((params.page || 0) * 25, (params.page || 0) * 25 + 24);

  if (params.search) {
    query = query.ilike('symbol', `%${params.search}%`);
  }
  if (params.symbol) {
    query = query.eq('symbol', params.symbol);
  }
  if (params.side) {
    query = query.eq('side', params.side);
  }
  if (params.outcome) {
    query = query.eq('outcome', params.outcome);
  }
  if (params.mode) {
    query = query.eq('mode', params.mode as 'backtest' | 'paper' | 'live');
  }

  const { data, error, count } = await query;
  if (error) throw new Error(error.message);
  return { trades: data as Trade[], count: count || 0 };
}

async function deleteTrade(id: string) {
  const { error } = await supabase.from('trades').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export function Journal() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);

  const filters = {
    search: searchParams.get('search') || '',
    symbol: searchParams.get('symbol') || '',
    side: searchParams.get('side') || '',
    outcome: searchParams.get('outcome') || '',
    mode: searchParams.get('mode') || '',
  };

  const { data, isLoading } = useQuery({
    queryKey: ['trades', filters, page],
    queryFn: () => fetchTrades({ ...filters, page }),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTrade,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['trades'] }),
  });

  const handleFilterChange = (key: string, value: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) newParams.set(key, value);
    else newParams.delete(key);
    newParams.delete('page');
    setSearchParams(newParams);
    setPage(0);
  };

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const value = formData.get('search') as string;
    handleFilterChange('search', value);
  };

  const trades = data?.trades || [];
  const totalCount = data?.count || 0;
  const totalPages = Math.ceil(totalCount / 25);

  if (isLoading) return <div className="flex items-center justify-center h-64">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Trade Journal</h1>
          <p className="text-slate-400">{totalCount} trades recorded</p>
        </div>
        <Button asChild>
          <Link to="/journal/new">Log Trade</Link>
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <form onSubmit={handleSearch} className="flex flex-wrap gap-4">
            <Input
              name="search"
              placeholder="Search symbol..."
              defaultValue={filters.search}
              className="max-w-xs"
            />
            <Select
              defaultValue={filters.symbol}
              onChange={(e) => handleFilterChange('symbol', e.target.value)}
              className="w-40"
            >
              <option value="">All Symbols</option>
              {['EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD', 'USDCAD', 'BTCUSD', 'ETHUSD'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </Select>
            <Select
              defaultValue={filters.side}
              onChange={(e) => handleFilterChange('side', e.target.value)}
              className="w-32"
            >
              <option value="">All Sides</option>
              <option value="long">Long</option>
              <option value="short">Short</option>
            </Select>
            <Select
              defaultValue={filters.outcome}
              onChange={(e) => handleFilterChange('outcome', e.target.value)}
              className="w-32"
            >
              <option value="">All Outcomes</option>
              <option value="win">Win</option>
              <option value="loss">Loss</option>
              <option value="breakeven">Breakeven</option>
            </Select>
            <Select
              defaultValue={filters.mode}
              onChange={(e) => handleFilterChange('mode', e.target.value)}
              className="w-36"
            >
              <option value="">All Modes</option>
              <option value="backtest">Backtest</option>
              <option value="paper">Paper</option>
              <option value="live">Live</option>
            </Select>
          </form>
        </CardContent>
      </Card>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-400 border-b border-slate-800">
              <th className="pb-3 font-medium">Date</th>
              <th className="pb-3 font-medium">Symbol</th>
              <th className="pb-3 font-medium">Side</th>
              <th className="pb-3 font-medium">Entry</th>
              <th className="pb-3 font-medium">Exit</th>
              <th className="pb-3 font-medium">R</th>
              <th className="pb-3 font-medium">P&L</th>
              <th className="pb-3 font-medium">Outcome</th>
              <th className="pb-3 font-medium">Mode</th>
              <th className="pb-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {trades.map((trade) => (
              <tr key={trade.id} className="hover:bg-slate-800/50">
                <td className="py-3 text-slate-300">{formatDate(trade.occurred_at)}</td>
                <td className="py-3 font-mono">{trade.symbol}</td>
                <td className="py-3">
                  <span className={trade.side === 'long' ? 'text-green-400' : 'text-red-400'}>
                    {trade.side.toUpperCase()}
                  </span>
                </td>
                <td className="py-3 font-mono">{formatNumber(trade.entry_price, 5)}</td>
                <td className="py-3 font-mono">{formatNumber(trade.exit_price, 5)}</td>
                <td className="py-3 font-mono font-medium">
                  {trade.r_multiple !== null ? formatNumber(trade.r_multiple, 2) : '-'}
                </td>
                <td className="py-3 font-mono">
                  {trade.net_pnl !== null ? formatNumber(trade.net_pnl, 2) : '-'}
                </td>
                <td className="py-3">
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${
                      trade.outcome === 'win' ? 'bg-green-500/20 text-green-400' :
                      trade.outcome === 'loss' ? 'bg-red-500/20 text-red-400' :
                      'bg-yellow-500/20 text-yellow-400'
                    }`}
                  >
                    {trade.outcome}
                  </span>
                </td>
                <td className="py-3">
                  <span className={`px-2 py-1 text-xs rounded-full bg-slate-800 ${
                    trade.mode === 'backtest' ? 'text-blue-400' :
                    trade.mode === 'paper' ? 'text-yellow-400' : 'text-green-400'
                  }`}>
                    {trade.mode}
                  </span>
                </td>
                <td className="py-3">
                  <div className="flex items-center gap-2">
                    <Button asChild variant="ghost" size="sm">
                      <Link to={`/journal/${trade.id}`}>View</Link>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteMutation.mutate(trade.id)}
                      disabled={deleteMutation.isPending}
                    >
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {trades.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-slate-400 mb-4">No trades found</p>
            <Button asChild>
              <Link to="/journal/new">Log your first trade</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(p => Math.max(0, p - 1))}
            disabled={page === 0}
          >
            Previous
          </Button>
          <span className="text-sm text-slate-400">
            Page {page + 1} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}