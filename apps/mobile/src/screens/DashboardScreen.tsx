import { View, Text, StyleSheet, ScrollView } from 'react-native';

export function DashboardScreen() {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Dashboard</Text>
      <View style={styles.card}>
        <Text style={styles.cardLabel}>Active Experiments</Text>
        <Text style={styles.cardValue}>—</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardLabel}>Total Trades</Text>
        <Text style={styles.cardValue}>—</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardLabel}>Expectancy</Text>
        <Text style={styles.cardValue}>—</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', padding: 16 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#f8fafc', marginBottom: 16 },
  card: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  cardLabel: { fontSize: 13, color: '#94a3b8', marginBottom: 4 },
  cardValue: { fontSize: 28, fontWeight: '700', color: '#f8fafc' },
});