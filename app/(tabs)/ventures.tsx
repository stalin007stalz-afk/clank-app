import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BRANDS, BrandConfig } from '@/data/brands';
import { ControllerVentureButton } from '@/components/ControllerVentureButton';
import { FlightDoorTransition } from '@/components/FlightDoorTransition';
import { loadSettings, DEFAULT_SETTINGS, ClankSettings } from '@/services/settingsStore';
import { clankTheme } from '@/theme/clankTheme';

export default function VenturesScreen() {
  const router = useRouter();
  const [settings, setSettings] = useState<ClankSettings>(DEFAULT_SETTINGS);
  const [transitionBrand, setTransitionBrand] = useState<BrandConfig | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadSettings().then(setSettings).catch(() => {});
    }, [])
  );

  const handlePress = (brand: BrandConfig) => {
    if (!settings.enableDoorTransition) {
      router.push(`/brand/${brand.slug}`);
      return;
    }
    setTransitionBrand(brand);
  };

  const handleComplete = useCallback(() => {
    if (!transitionBrand) return;
    const slug = transitionBrand.slug;
    setTransitionBrand(null);
    router.push(`/brand/${slug}`);
  }, [transitionBrand, router]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Three Houses</Text>
        <Text style={styles.subtitle}>
          Press any physical emblem button to launch into its command room and live internet AI strategist.
        </Text>

        {BRANDS.map((brand) => (
          <View key={brand.slug} style={styles.card}>
            <View style={styles.topRow}>
              <View style={styles.buttonSlot}>
                <ControllerVentureButton
                  brand={brand}
                  size={74}
                  enableHaptics={settings.enableHaptics}
                  showCaption={false}
                  onPress={handlePress}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.brandName}>{brand.name}</Text>
                <Text style={styles.tagline}>{brand.tagline}</Text>
                <Text style={styles.category}>{brand.category}</Text>
              </View>
            </View>

            <View style={[styles.agentBar, { backgroundColor: brand.softTint }]}>
              <Ionicons name="globe-outline" size={14} color={brand.accent} />
              <Text style={styles.agentText}>
                {brand.agentConfirmed
                  ? `AI Agent: ${brand.agentName} · Live Web Strategist`
                  : `Live AI Strategist (Name TBD)`}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>

      <FlightDoorTransition brand={transitionBrand} onComplete={handleComplete} />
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
  buttonSlot: { width: 88, alignItems: 'center' },
  brandName: { color: clankTheme.colors.textPrimary, fontSize: 19, fontWeight: '700' },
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
