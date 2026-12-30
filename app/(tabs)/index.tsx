import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BRANDS, MOTIVATION_QUOTES } from '@/data/brands';
import { BrandMark } from '@/components/BrandMark';
import { clankTheme } from '@/theme/clankTheme';

export default function HubScreen() {
  const router = useRouter();
  const dailyQuote = MOTIVATION_QUOTES[0];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Text style={styles.kicker}>CONCILIO · LAVENDER ATELIER · NEXUS KRONOS</Text>
          <Text style={styles.wordmark}>C L A N K</Text>
          <Text style={styles.subtitle}>Executive command suite across all three houses</Text>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your Ventures</Text>
          <Pressable onPress={() => router.push('/ventures')}>
            <Text style={styles.link}>View all</Text>
          </Pressable>
        </View>

        <View style={styles.brandRow}>
          {BRANDS.map((brand) => (
            <Pressable
              key={brand.slug}
              onPress={() => router.push(`/brand/${brand.slug}`)}
              style={styles.brandTile}
            >
              <BrandMark brand={brand} size={46} />
              <Text style={styles.brandName} numberOfLines={1}>
                {brand.name}
              </Text>
              <Text style={styles.brandAgent} numberOfLines={1}>
                AI: {brand.agentName}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Ionicons name="pulse-outline" size={20} color={clankTheme.colors.primary} />
            <Text style={styles.statValue}>9</Text>
            <Text style={styles.statLabel}>Active Goals</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="airplane-outline" size={20} color={clankTheme.colors.goldMuted} />
            <Text style={styles.statValue}>2</Text>
            <Text style={styles.statLabel}>Upcoming Trips</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="videocam-outline" size={20} color={clankTheme.colors.success} />
            <Text style={styles.statValue}>3</Text>
            <Text style={styles.statLabel}>Queued Posts</Text>
          </View>
        </View>

        <View style={styles.quoteCard}>
          <View style={styles.quoteHeader}>
            <Ionicons name="sparkles" size={16} color={clankTheme.colors.goldMuted} />
            <Text style={styles.quoteLabel}>DAILY MOTIVATION</Text>
          </View>
          <Text style={styles.quoteText}>“{dailyQuote.quote}”</Text>
          <Text style={styles.quoteAuthor}>— {dailyQuote.author}</Text>
        </View>

        <View style={styles.activityCard}>
          <Text style={styles.cardTitle}>Today’s Shared Activity</Text>
          {[
            { time: '09:30', text: 'Nexus Kronos compliance reminders reviewed', dot: clankTheme.colors.goldMuted },
            { time: '14:00', text: 'Lavender Atelier packaging shoot sign-off', dot: clankTheme.colors.primary },
            { time: '17:30', text: 'Concilio strategic partnership deck sync', dot: clankTheme.colors.info },
          ].map((item) => (
            <View key={item.time} style={styles.activityRow}>
              <View style={[styles.activityDot, { backgroundColor: item.dot }]} />
              <Text style={styles.activityTime}>{item.time}</Text>
              <Text style={styles.activityText}>{item.text}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: clankTheme.colors.background },
  content: { padding: 20, gap: 20, paddingBottom: 36 },
  hero: {
    backgroundColor: clankTheme.colors.surface,
    borderRadius: clankTheme.radius.lg,
    borderWidth: 1,
    borderColor: clankTheme.colors.borderAccent,
    padding: 22,
    gap: 6,
  },
  kicker: {
    color: clankTheme.colors.goldMuted,
    fontSize: 10,
    letterSpacing: 1.5,
    fontWeight: '600',
  },
  wordmark: {
    color: clankTheme.colors.champagne,
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: 6,
  },
  subtitle: {
    color: clankTheme.colors.textSecondary,
    fontSize: 13.5,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    color: clankTheme.colors.textPrimary,
    fontSize: 17,
    fontWeight: '700',
  },
  link: {
    color: clankTheme.colors.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  brandRow: {
    flexDirection: 'row',
    gap: 10,
  },
  brandTile: {
    flex: 1,
    backgroundColor: clankTheme.colors.surface,
    borderRadius: clankTheme.radius.md,
    borderWidth: 1,
    borderColor: clankTheme.colors.borderSubtle,
    padding: 12,
    alignItems: 'center',
    gap: 8,
  },
  brandName: {
    color: clankTheme.colors.textPrimary,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  brandAgent: {
    color: clankTheme.colors.textMuted,
    fontSize: 10.5,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: clankTheme.colors.surface,
    borderRadius: clankTheme.radius.md,
    borderWidth: 1,
    borderColor: clankTheme.colors.borderSubtle,
    padding: 14,
    gap: 6,
  },
  statValue: {
    color: clankTheme.colors.champagne,
    fontSize: 22,
    fontWeight: '700',
  },
  statLabel: {
    color: clankTheme.colors.textSecondary,
    fontSize: 11.5,
  },
  quoteCard: {
    backgroundColor: clankTheme.colors.surfaceElevated,
    borderRadius: clankTheme.radius.lg,
    borderWidth: 1,
    borderColor: clankTheme.colors.goldSoft,
    padding: 18,
    gap: 8,
  },
  quoteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  quoteLabel: {
    color: clankTheme.colors.goldMuted,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  quoteText: {
    color: clankTheme.colors.champagne,
    fontSize: 15,
    lineHeight: 22,
    fontStyle: 'italic',
  },
  quoteAuthor: {
    color: clankTheme.colors.textMuted,
    fontSize: 12,
  },
  activityCard: {
    backgroundColor: clankTheme.colors.surface,
    borderRadius: clankTheme.radius.lg,
    borderWidth: 1,
    borderColor: clankTheme.colors.borderSubtle,
    padding: 16,
    gap: 12,
  },
  cardTitle: {
    color: clankTheme.colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  activityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  activityTime: {
    color: clankTheme.colors.goldMuted,
    fontSize: 12,
    fontWeight: '600',
    width: 42,
  },
  activityText: {
    flex: 1,
    color: clankTheme.colors.textSecondary,
    fontSize: 13,
  },
});
