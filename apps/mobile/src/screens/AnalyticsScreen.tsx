import { View, Text, StyleSheet } from 'react-native';

export function AnalyticsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Analytics</Text>
      <View style={styles.placeholder}>
        <Text style={styles.placeholderText}>
          Metrics will appear here once trades are captured:{'\n\n'}
          • Win rate{'\n'}• Expectancy{'\n'}• Profit factor{'\n'}• Max drawdown{'\n'}• R distribution
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', padding: 16 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#f8fafc', marginBottom: 16 },
  placeholder: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#334155',
  },
  placeholderText: { color: '#94a3b8', fontSize: 15, lineHeight: 24 },
});