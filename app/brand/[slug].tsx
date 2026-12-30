import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getBrandBySlug } from '@/data/brands';
import { BrandMark } from '@/components/BrandMark';
import { AIAgentConsole } from '@/components/AIAgentConsole';
import { ConcilioBDLeadsModule, ConcilioLinkedInModule } from '@/components/ConcilioBDSuite';
import { ConcilioAccountantModule } from '@/components/ConcilioAccountantModule';
import { useClankTheme } from '@/context/ThemeContext';

type ConcilioTab = 'overview' | 'bd' | 'linkedin' | 'accountant';

const CONCILIO_TABS: { id: ConcilioTab; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'overview', label: 'AI & Hub', icon: 'sparkles-outline' },
  { id: 'bd', label: 'BD & Leads', icon: 'briefcase-outline' },
  { id: 'linkedin', label: 'LinkedIn', icon: 'share-social-outline' },
  { id: 'accountant', label: 'Accountant', icon: 'calculator-outline' },
];

export default function BrandDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const brand = getBrandBySlug(slug);
  const { palette, accent } = useClankTheme();
  const isConcilio = brand.slug === 'concilio';
  const [concilioTab, setConcilioTab] = useState<ConcilioTab>('overview');

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View
        style={[
          styles.headerCard,
          { backgroundColor: palette.surface, borderColor: palette.borderAccent },
        ]}
      >
        <BrandMark brand={brand} size={64} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.name, { color: palette.champagne }]}>{brand.name}</Text>
          <Text style={[styles.tagline, { color: accent.primary }]}>{brand.tagline}</Text>
          <Text style={[styles.category, { color: palette.textMuted }]}>{brand.category}</Text>
        </View>
      </View>

      {isConcilio && (
        <View
          style={[
            styles.suiteBar,
            { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
          ]}
        >
          {CONCILIO_TABS.map((t) => {
            const active = concilioTab === t.id;
            return (
              <Pressable
                key={t.id}
                onPress={() => setConcilioTab(t.id)}
                style={[
                  styles.suiteTab,
                  active && {
                    backgroundColor: accent.soft,
                    borderColor: accent.primary,
                    borderWidth: 1,
                  },
                ]}
              >
                <Ionicons
                  name={t.icon}
                  size={15}
                  color={active ? accent.primary : palette.textMuted}
                />
                <Text
                  style={[
                    styles.suiteLabel,
                    { color: active ? palette.champagne : palette.textSecondary },
                  ]}
                  numberOfLines={1}
                >
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}

      {(!isConcilio || concilioTab === 'overview') && (
        <>
          <View style={styles.kpiRow}>
            {brand.kpis.map((k) => (
              <View
                key={k.label}
                style={[
                  styles.kpiCard,
                  { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
                ]}
              >
                <Text style={[styles.kpiValue, { color: palette.textPrimary }]}>{k.value}</Text>
                <Text style={[styles.kpiLabel, { color: palette.textSecondary }]}>{k.label}</Text>
                <Text style={[styles.kpiDelta, { color: accent.primary }]}>{k.delta}</Text>
              </View>
            ))}
          </View>

          <View
            style={[
              styles.sectionCard,
              { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>
              Strategic Priorities
            </Text>
            {brand.priorities.map((p) => (
              <View
                key={p.id}
                style={[styles.priorityRow, { backgroundColor: palette.surfaceElevated }]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.priorityTitle, { color: palette.textPrimary }]}>
                    {p.title}
                  </Text>
                  <Text style={[styles.priorityDue, { color: palette.textMuted }]}>
                    Due {p.due}
                  </Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: accent.soft }]}>
                  <Text style={[styles.statusText, { color: accent.primary }]}>{p.status}</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.aiHeaderRow}>
            <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>
              Live Global AI Strategist & PA
            </Text>
            <Text style={[styles.aiSub, { color: accent.primary }]}>
              {brand.agentConfirmed ? `Agent: ${brand.agentName}` : 'Final name pending'}
            </Text>
          </View>
          <AIAgentConsole brand={brand} />
        </>
      )}

      {isConcilio && concilioTab === 'bd' && <ConcilioBDLeadsModule />}
      {isConcilio && concilioTab === 'linkedin' && <ConcilioLinkedInModule />}
      {isConcilio && concilioTab === 'accountant' && <ConcilioAccountantModule />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 18, gap: 15, paddingBottom: 42 },
  headerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 20,
    borderWidth: 1,
    padding: 15,
  },
  name: { fontSize: 21, fontWeight: '700' },
  tagline: { fontSize: 13, fontStyle: 'italic', marginTop: 2 },
  category: { fontSize: 11, marginTop: 2 },
  suiteBar: {
    flexDirection: 'row',
    borderRadius: 16,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  suiteTab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 2,
    borderRadius: 12,
    gap: 3,
  },
  suiteLabel: { fontSize: 10.5, fontWeight: '700' },
  kpiRow: { flexDirection: 'row', gap: 9 },
  kpiCard: { flex: 1, borderRadius: 15, borderWidth: 1, padding: 11, gap: 3 },
  kpiValue: { fontSize: 17, fontWeight: '700' },
  kpiLabel: { fontSize: 10.5 },
  kpiDelta: { fontSize: 10, fontWeight: '600', marginTop: 1 },
  sectionCard: { borderRadius: 18, borderWidth: 1, padding: 15, gap: 11 },
  sectionTitle: { fontSize: 15.5, fontWeight: '700' },
  aiHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  aiSub: { fontSize: 11, fontWeight: '700' },
  priorityRow: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 13, gap: 10 },
  priorityTitle: { fontSize: 13.5, fontWeight: '600' },
  priorityDue: { fontSize: 11.5, marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  statusText: { fontSize: 11, fontWeight: '700' },
});
