import { View, Text, StyleSheet, Pressable } from 'react-native';

export function SettingsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Settings</Text>
      <View style={styles.card}>
        <Text style={styles.rowLabel}>Profile</Text>
        <Text style={styles.rowValue}>Not signed in</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.rowLabel}>Workspace</Text>
        <Text style={styles.rowValue}>—</Text>
      </View>
      <Pressable style={styles.signOut}>
        <Text style={styles.signOutText}>Sign Out</Text>
      </Pressable>
    </View>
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
  rowLabel: { fontSize: 13, color: '#94a3b8' },
  rowValue: { fontSize: 16, color: '#f8fafc', marginTop: 2 },
  signOut: {
    backgroundColor: '#dc2626',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  signOutText: { color: '#fff', fontWeight: '600', fontSize: 15 },
});