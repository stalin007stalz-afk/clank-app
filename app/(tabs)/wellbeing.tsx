import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  DAILY_MOTIVATIONS,
  getDayOfYear,
  getMotivationForToday,
  getRandomMotivation,
  MotivationEntry,
} from '@/data/motivations';
import { clankTheme } from '@/theme/clankTheme';

const MOODS = ['Focused', 'Energized', 'Calm', 'Recharging'];

export default function WellbeingScreen() {
  const [selectedMood, setSelectedMood] = useState('Focused');
  const [featured, setFeatured] = useState<MotivationEntry>(() => getMotivationForToday());
  const [extras, setExtras] = useState<MotivationEntry[]>(() => {
    const start = getDayOfYear() % DAILY_MOTIVATIONS.length;
    return [
      DAILY_MOTIVATIONS[(start + 1) % DAILY_MOTIVATIONS.length],
      DAILY_MOTIVATIONS[(start + 2) % DAILY_MOTIVATIONS.length],
      DAILY_MOTIVATIONS[(start + 3) % DAILY_MOTIVATIONS.length],
    ];
  });

  const shuffleAll = () => {
    const next = getRandomMotivation(featured.id);
    setFeatured(next);
    setExtras([
      getRandomMotivation(next.id),
      getRandomMotivation(featured.id),
      getRandomMotivation(),
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Well-being</Text>
        <Text style={styles.subtitle}>Personal balance, energy check-ins, and 368 daily motivations.</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Today’s State</Text>
          <View style={styles.moodRow}>
            {MOODS.map((m) => {
              const active = selectedMood === m;
              return (
                <Pressable
                  key={m}
                  onPress={() => setSelectedMood(m)}
                  style={[styles.moodChip, active && styles.moodChipActive]}
                >
                  <Text style={[styles.moodText, active && styles.moodTextActive]}>{m}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.metricsRow}>
          {[
            { icon: 'moon-outline' as const, label: 'Sleep', value: '7.4h' },
            { icon: 'water-outline' as const, label: 'Hydration', value: '2.1L' },
            { icon: 'walk-outline' as const, label: 'Steps', value: '8,420' },
          ].map((item) => (
            <View key={item.label} style={styles.metricCard}>
              <Ionicons name={item.icon} size={18} color={clankTheme.colors.primary} />
              <Text style={styles.metricValue}>{item.value}</Text>
              <Text style={styles.metricLabel}>{item.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>Motivations ({DAILY_MOTIVATIONS.length})</Text>
          <Pressable onPress={shuffleAll} style={styles.shuffleBtn}>
            <Ionicons name="shuffle-outline" size={14} color={clankTheme.colors.champagne} />
            <Text style={styles.shuffleText}>Shuffle</Text>
          </Pressable>
        </View>

        <View style={styles.featuredCard}>
          <Text style={styles.featuredTag}>TODAY · #{featured.id} · {featured.category.toUpperCase()}</Text>
          <Text style={styles.featuredText}>“{featured.quote}”</Text>
          <Text style={styles.quoteAuthor}>— {featured.author}</Text>
        </View>

        {extras.map((q) => (
          <View key={`${q.id}-${q.quote}`} style={styles.quoteCard}>
            <Text style={styles.quoteMeta}>#{q.id} · {q.category}</Text>
            <Text style={styles.quoteText}>“{q.quote}”</Text>
            <Text style={styles.quoteAuthor}>— {q.author}</Text>
          </View>
        ))}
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
    gap: 12,
  },
  cardTitle: { color: clankTheme.colors.textPrimary, fontSize: 16, fontWeight: '700' },
  moodRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  moodChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: clankTheme.radius.pill,
    borderWidth: 1,
    borderColor: clankTheme.colors.borderSubtle,
    backgroundColor: clankTheme.colors.surfaceElevated,
  },
  moodChipActive: {
    borderColor: clankTheme.colors.primary,
    backgroundColor: clankTheme.colors.primarySoft,
  },
  moodText: { color: clankTheme.colors.textSecondary, fontSize: 13, fontWeight: '600' },
  moodTextActive: { color: clankTheme.colors.champagne },
  metricsRow: { flexDirection: 'row', gap: 10 },
  metricCard: {
    flex: 1,
    backgroundColor: clankTheme.colors.surface,
    borderRadius: clankTheme.radius.md,
    borderWidth: 1,
    borderColor: clankTheme.colors.borderSubtle,
    padding: 14,
    gap: 6,
  },
  metricValue: { color: clankTheme.colors.champagne, fontSize: 18, fontWeight: '700' },
  metricLabel: { color: clankTheme.colors.textSecondary, fontSize: 11.5 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  sectionTitle: { color: clankTheme.colors.textPrimary, fontSize: 17, fontWeight: '700' },
  shuffleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: clankTheme.colors.surfaceElevated,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: clankTheme.radius.pill,
    borderWidth: 1,
    borderColor: clankTheme.colors.borderAccent,
  },
  shuffleText: { color: clankTheme.colors.champagne, fontSize: 11.5, fontWeight: '600' },
  featuredCard: {
    backgroundColor: '#241A3A',
    borderRadius: clankTheme.radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(201, 179, 140, 0.35)',
    padding: 18,
    gap: 8,
  },
  featuredTag: { color: clankTheme.colors.goldMuted, fontSize: 10, fontWeight: '700', letterSpacing: 1.2 },
  featuredText: { color: clankTheme.colors.champagne, fontSize: 15.5, lineHeight: 22, fontStyle: 'italic' },
  quoteCard: {
    backgroundColor: clankTheme.colors.surfaceElevated,
    borderRadius: clankTheme.radius.md,
    borderWidth: 1,
    borderColor: clankTheme.colors.goldSoft,
    padding: 15,
    gap: 5,
  },
  quoteMeta: { color: clankTheme.colors.primary, fontSize: 10, fontWeight: '700', letterSpacing: 0.6 },
  quoteText: { color: clankTheme.colors.champagne, fontSize: 13.5, lineHeight: 20, fontStyle: 'italic' },
  quoteAuthor: { color: clankTheme.colors.textMuted, fontSize: 11.5 },
});
