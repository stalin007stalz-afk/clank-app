import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { clankTheme } from '@/theme/clankTheme';

const GOALS = [
  { title: 'Cross-brand Q1 revenue target', progress: 0.62, scope: 'Shared' },
  { title: 'Automate weekly social video pipeline', progress: 0.4, scope: 'Marketing' },
  { title: 'Onboard 5 new Nexus Kronos retainers', progress: 0.72, scope: 'NK' },
];

const TRIPS = [
  { route: 'Bengaluru → Mumbai', date: 'Jan 18–20', purpose: 'Client & partner briefings' },
  { route: 'Bengaluru → Dubai', date: 'Feb 11–15', purpose: 'Expansion scouting & stay' },
];

export default function GoalsScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Goals & Travel</Text>
        <Text style={styles.subtitle}>Shared targets, milestones, and living itinerary across CLANK.</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Strategic Targets</Text>
          {GOALS.map((g) => (
            <View key={g.title} style={styles.goalItem}>
              <View style={styles.goalHeader}>
                <Text style={styles.goalTitle}>{g.title}</Text>
                <Text style={styles.goalScope}>{g.scope}</Text>
              </View>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${Math.round(g.progress * 100)}%` }]} />
              </View>
              <Text style={styles.pct}>{Math.round(g.progress * 100)}% achieved</Text>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <View style={styles.rowTitle}>
            <Ionicons name="airplane-outline" size={18} color={clankTheme.colors.goldMuted} />
            <Text style={styles.cardTitle}>Travel & Living</Text>
          </View>
          {TRIPS.map((t) => (
            <View key={t.route} style={styles.tripRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.tripRoute}>{t.route}</Text>
                <Text style={styles.tripPurpose}>{t.purpose}</Text>
              </View>
              <Text style={styles.tripDate}>{t.date}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: clankTheme.colors.background },
  content: { padding: 20, gap: 16, paddingBottom: 32 },
  title: { color: clankTheme.colors.champagne, fontSize: 28, fontWeight: '700' },
  subtitle: { color: clankTheme.colors.textSecondary, fontSize: 13.5 },
  card: {
    backgroundColor: clankTheme.colors.surface,
    borderRadius: clankTheme.radius.lg,
    borderWidth: 1,
    borderColor: clankTheme.colors.borderSubtle,
    padding: 16,
    gap: 14,
  },
  rowTitle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { color: clankTheme.colors.textPrimary, fontSize: 16, fontWeight: '700' },
  goalItem: { gap: 6 },
  goalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  goalTitle: { color: clankTheme.colors.textPrimary, fontSize: 13.5, fontWeight: '600', flex: 1 },
  goalScope: { color: clankTheme.colors.goldMuted, fontSize: 11, fontWeight: '700' },
  track: {
    height: 7,
    backgroundColor: clankTheme.colors.surfaceElevated,
    borderRadius: clankTheme.radius.pill,
    overflow: 'hidden',
  },
  fill: { height: '100%', backgroundColor: clankTheme.colors.primary, borderRadius: clankTheme.radius.pill },
  pct: { color: clankTheme.colors.textMuted, fontSize: 11 },
  tripRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: clankTheme.colors.surfaceElevated,
    padding: 12,
    borderRadius: clankTheme.radius.md,
  },
  tripRoute: { color: clankTheme.colors.champagne, fontSize: 14, fontWeight: '700' },
  tripPurpose: { color: clankTheme.colors.textSecondary, fontSize: 12, marginTop: 2 },
  tripDate: { color: clankTheme.colors.goldMuted, fontSize: 12, fontWeight: '600' },
});
