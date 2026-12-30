import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { getBrandBySlug } from '@/data/brands';
import { BrandMark } from '@/components/BrandMark';
import { AIAgentConsole } from '@/components/AIAgentConsole';
import { clankTheme } from '@/theme/clankTheme';

export default function BrandDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const brand = getBrandBySlug(slug);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerCard}>
        <BrandMark brand={brand} size={68} />
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{brand.name}</Text>
          <Text style={styles.tagline}>{brand.tagline}</Text>
          <Text style={styles.category}>{brand.category}</Text>
        </View>
      </View>

      <View style={styles.kpiRow}>
        {brand.kpis.map((k) => (
          <View key={k.label} style={styles.kpiCard}>
            <Text style={styles.kpiValue}>{k.value}</Text>
            <Text style={styles.kpiLabel}>{k.label}</Text>
            <Text style={[styles.kpiDelta, { color: brand.accent }]}>{k.delta}</Text>
          </View>
        ))}
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Strategic Priorities</Text>
        {brand.priorities.map((p) => (
          <View key={p.id} style={styles.priorityRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.priorityTitle}>{p.title}</Text>
              <Text style={styles.priorityDue}>Due {p.due}</Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: brand.softTint }]}>
              <Text style={[styles.statusText, { color: brand.accent }]}>{p.status}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.aiHeaderRow}>
        <Text style={styles.sectionTitle}>Live Global AI Strategist & PA</Text>
        <Text style={styles.aiSub}>
          {brand.agentConfirmed ? `Agent: ${brand.agentName}` : 'Final name pending'}
        </Text>
      </View>
      <AIAgentConsole brand={brand} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: clankTheme.colors.background },
  content: { padding: 20, gap: 16, paddingBottom: 40 },
  headerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: clankTheme.colors.surface,
    borderRadius: clankTheme.radius.lg,
    borderWidth: 1,
    borderColor: clankTheme.colors.borderAccent,
    padding: 16,
  },
  name: { color: clankTheme.colors.champagne, fontSize: 22, fontWeight: '700' },
  tagline: { color: clankTheme.colors.goldMuted, fontSize: 13.5, fontStyle: 'italic', marginTop: 2 },
  category: { color: clankTheme.colors.textMuted, fontSize: 11.5, marginTop: 2 },
  kpiRow: { flexDirection: 'row', gap: 10 },
  kpiCard: {
    flex: 1,
    backgroundColor: clankTheme.colors.surface,
    borderRadius: clankTheme.radius.md,
    borderWidth: 1,
    borderColor: clankTheme.colors.borderSubtle,
    padding: 12,
    gap: 3,
  },
  kpiValue: { color: clankTheme.colors.textPrimary, fontSize: 18, fontWeight: '700' },
  kpiLabel: { color: clankTheme.colors.textSecondary, fontSize: 11 },
  kpiDelta: { fontSize: 10.5, fontWeight: '600', marginTop: 2 },
  sectionCard: {
    backgroundColor: clankTheme.colors.surface,
    borderRadius: clankTheme.radius.lg,
    borderWidth: 1,
    borderColor: clankTheme.colors.borderSubtle,
    padding: 16,
    gap: 12,
  },
  sectionTitle: { color: clankTheme.colors.textPrimary, fontSize: 16, fontWeight: '700' },
  aiHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  aiSub: { color: clankTheme.colors.goldMuted, fontSize: 11, fontWeight: '600' },
  priorityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: clankTheme.colors.surfaceElevated,
    padding: 12,
    borderRadius: clankTheme.radius.md,
    gap: 10,
  },
  priorityTitle: { color: clankTheme.colors.textPrimary, fontSize: 13.5, fontWeight: '600' },
  priorityDue: { color: clankTheme.colors.textMuted, fontSize: 11.5, marginTop: 2 },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: clankTheme.radius.pill,
  },
  statusText: { fontSize: 11, fontWeight: '700' },
});
