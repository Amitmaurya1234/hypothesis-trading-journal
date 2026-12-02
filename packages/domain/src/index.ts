export interface Trade {
  entryPrice: number;
  exitPrice: number;
  stopLoss: number;
  quantity: number;
  costs: number;
  side: 'long' | 'short';
}

export function calculateRMultiple(trade: Trade): number {
  const risk = Math.abs(trade.entryPrice - trade.stopLoss) * trade.quantity;
  const pnl = (trade.side === 'long' ? (trade.exitPrice - trade.entryPrice) : (trade.entryPrice - trade.exitPrice)) * trade.quantity - trade.costs;
  return pnl / risk;
}

export function calculateExpectancy(rMultiples: number[]): number {
  if (rMultiples.length === 0) return 0;
  return rMultiples.reduce((a, b) => a + b, 0) / rMultiples.length;
}

export function calculateWinRate(rMultiples: number[]): number {
  if (rMultiples.length === 0) return 0;
  return rMultiples.filter(r => r > 0).length / rMultiples.length;
}
