import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BRANDS } from '@/data/brands';
import { BrandMark } from '@/components/BrandMark';
import { clankTheme } from '@/theme/clankTheme';

export default function VenturesScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Three Houses</Text>
        <Text style={styles.subtitle}>
          Open a company space to manage priorities and speak with its dedicated AI strategist & PA.
        </Text>

        {BRANDS.map((brand) => (
          <Pressable
            key={brand.slug}
            onPress={() => router.push(`/brand/${brand.slug}`)}
            style={styles.card}
          >
            <View style={styles.topRow}>
              <BrandMark brand={brand} size={58} />
              <View style={{ flex: 1 }}>
                <Text style={styles.brandName}>{brand.name}</Text>
                <Text style={styles.tagline}>{brand.tagline}</Text>
                <Text style={styles.category}>{brand.category}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={clankTheme.colors.goldMuted} />
            </View>

            <View style={[styles.agentBar, { backgroundColor: brand.softTint }]}>
              <Ionicons name="sparkles" size={14} color={brand.accent} />
              <Text style={styles.agentText}>
                AI Agent: {brand.agentName} · {brand.agentTitle}
              </Text>
            </View>
          </Pressable>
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
  card: {
    backgroundColor: clankTheme.colors.surface,
    borderRadius: clankTheme.radius.lg,
    borderWidth: 1,
    borderColor: clankTheme.colors.borderAccent,
    padding: 16,
    gap: 14,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  brandName: { color: clankTheme.colors.textPrimary, fontSize: 18, fontWeight: '700' },
  tagline: { color: clankTheme.colors.goldMuted, fontSize: 13, fontStyle: 'italic', marginTop: 2 },
  category: { color: clankTheme.colors.textMuted, fontSize: 11.5, marginTop: 2 },
  agentBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: clankTheme.radius.sm,
  },
  agentText: { color: clankTheme.colors.textPrimary, fontSize: 12, fontWeight: '600', flex: 1 },
});
