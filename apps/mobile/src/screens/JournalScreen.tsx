import { View, Text, StyleSheet, FlatList } from 'react-native';

interface TradeRow {
  id: string;
  symbol: string;
  side: 'long' | 'short';
  outcome: string;
  r_multiple: number | null;
}

export function JournalScreen() {
  // TODO: replace with useQuery from supabase once backend is live
  const trades: TradeRow[] = [];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Trade Journal</Text>
      {trades.length === 0 ? (
        <Text style={styles.empty}>No trades captured yet</Text>
      ) : (
        <FlatList
          data={trades}
          keyExtractor={(t) => t.id}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <Text style={styles.rowSymbol}>{item.symbol}</Text>
              <Text style={styles.rowDetail}>
                {item.side.toUpperCase()} • {item.outcome} •{' '}
                {item.r_multiple != null ? `${item.r_multiple.toFixed(2)}R` : '—'}
              </Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', padding: 16 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#f8fafc', marginBottom: 16 },
  empty: { color: '#94a3b8', textAlign: 'center', marginTop: 48 },
  row: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#334155',
  },
  rowSymbol: { fontSize: 16, fontWeight: '600', color: '#f8fafc' },
  rowDetail: { fontSize: 13, color: '#94a3b8', marginTop: 2 },
});