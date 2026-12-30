import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { SOCIAL_QUEUE } from '@/data/brands';
import { clankTheme } from '@/theme/clankTheme';

export default function SocialScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Social Automation</Text>
        <Text style={styles.subtitle}>
          Future-ready pipeline for auto video posting, social notifications, and ad campaigns.
        </Text>

        <View style={styles.banner}>
          <Ionicons name="radio-outline" size={18} color={clankTheme.colors.goldMuted} />
          <Text style={styles.bannerText}>
            Connect Meta, YouTube, and LinkedIn API credentials in v2 to enable live auto-publishing.
          </Text>
        </View>

        {SOCIAL_QUEUE.map((item) => (
          <View key={item.id} style={styles.card}>
            <View style={styles.topRow}>
              <Text style={styles.brand}>{item.brand}</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{item.type}</Text>
              </View>
            </View>
            <Text style={styles.itemTitle}>{item.title}</Text>
            <Text style={styles.meta}>
              {item.channel} · {item.schedule}
            </Text>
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
  subtitle: { color: clankTheme.colors.textSecondary, fontSize: 13.5, lineHeight: 20 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: clankTheme.colors.goldSoft,
    borderRadius: clankTheme.radius.md,
    borderWidth: 1,
    borderColor: 'rgba(201, 179, 140, 0.35)',
    padding: 14,
  },
  bannerText: { flex: 1, color: clankTheme.colors.champagne, fontSize: 12.5, lineHeight: 18 },
  card: {
    backgroundColor: clankTheme.colors.surface,
    borderRadius: clankTheme.radius.lg,
    borderWidth: 1,
    borderColor: clankTheme.colors.borderSubtle,
    padding: 16,
    gap: 8,
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  brand: { color: clankTheme.colors.goldMuted, fontSize: 12, fontWeight: '700', letterSpacing: 0.6 },
  badge: {
    backgroundColor: clankTheme.colors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: clankTheme.radius.pill,
  },
  badgeText: { color: clankTheme.colors.primary, fontSize: 11, fontWeight: '600' },
  itemTitle: { color: clankTheme.colors.textPrimary, fontSize: 15, fontWeight: '700' },
  meta: { color: clankTheme.colors.textSecondary, fontSize: 12 },
});
