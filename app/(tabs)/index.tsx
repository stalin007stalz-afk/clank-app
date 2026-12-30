import React, { useCallback, useEffect, useState } from 'react';
import { Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { BRANDS, BrandConfig } from '@/data/brands';
import {
  getDayOfYear,
  getMotivationForToday,
  getRandomMotivation,
  DAILY_MOTIVATIONS,
  MotivationEntry,
} from '@/data/motivations';
import {
  LiveDashboardSnapshot,
  loadCachedSnapshot,
  refreshLiveSnapshot,
} from '@/services/liveDataService';
import { BSETicker } from '@/components/BSETicker';
import { LiveDashboardSlider } from '@/components/LiveDashboardSlider';
import { ControllerVentureButton } from '@/components/ControllerVentureButton';
import { FlightDoorTransition } from '@/components/FlightDoorTransition';
import { useClankTheme } from '@/context/ThemeContext';
import { clankTheme } from '@/theme/clankTheme';

export default function HubScreen() {
  const router = useRouter();
  const { settings, palette, accent } = useClankTheme();
  const [snapshot, setSnapshot] = useState<LiveDashboardSnapshot | null>(null);
  const [loadingLive, setLoadingLive] = useState(false);
  const [motivation, setMotivation] = useState<MotivationEntry>(() => getMotivationForToday());
  const [transitionBrand, setTransitionBrand] = useState<BrandConfig | null>(null);

  const syncLive = useCallback(async (topic?: string) => {
    setLoadingLive(true);
    try {
      const fresh = await refreshLiveSnapshot(topic);
      setSnapshot(fresh);
    } finally {
      setLoadingLive(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const cached = await loadCachedSnapshot();
        if (cached) setSnapshot(cached);
        syncLive(settings.newsTopic);
      })();
    }, [syncLive, settings.newsTopic])
  );

  useEffect(() => {
    const intervalMs = Math.max(15, settings.bseAutoRefreshSec || 60) * 1000;
    const id = setInterval(() => {
      syncLive(settings.newsTopic);
    }, intervalMs);
    return () => clearInterval(id);
  }, [settings.bseAutoRefreshSec, settings.newsTopic, syncLive]);

  const openSettings = () => {
    if (settings.enableHaptics && Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    router.push('/settings');
  };

  const handleVenturePress = (brand: BrandConfig) => {
    if (settings.transitionEffect === 'instant' || !settings.enableDoorTransition) {
      router.push(`/brand/${brand.slug}`);
      return;
    }
    setTransitionBrand(brand);
  };

  const handleTransitionDone = useCallback(() => {
    if (!transitionBrand) return;
    const slug = transitionBrand.slug;
    setTransitionBrand(null);
    router.push(`/brand/${slug}`);
  }, [transitionBrand, router]);

  const shuffleMotivation = () => {
    if (settings.enableHaptics && Platform.OS !== 'web') {
      Haptics.selectionAsync().catch(() => {});
    }
    setMotivation((cur) => getRandomMotivation(cur.id));
  };

  const doy = getDayOfYear();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.background }]} edges={['top']}>
      {/* Compact Header: Private Jet (left -> Settings) | Steel CLANK logo & 3 houses (right) */}
      <LinearGradient
        colors={palette.headerGrad}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <Pressable onPress={openSettings} style={styles.jetButton} accessibilityLabel="Open settings">
          <LinearGradient
            colors={[accent.soft, 'rgba(201,179,140,0.14)']}
            style={[styles.jetRing, { borderColor: accent.primary }]}
          >
            <Image
              source={require('../../assets/brands/clank-jet-icon.png')}
              resizeMode="contain"
              style={styles.jetImg}
            />
          </LinearGradient>
          <Text style={styles.jetCaption}>SETTINGS</Text>
        </Pressable>

        <View style={styles.headerRight}>
          <View style={styles.steelBackdrop}>
            <Image
              source={require('../../assets/brands/clank-steel-logo.png')}
              resizeMode="contain"
              style={styles.steelLogo}
            />
          </View>
          <Text style={styles.kicker} numberOfLines={1}>
            CONCILIO · LAVENDER ATELIER · NEXUS KRONOS
          </Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            Executive command suite across all three houses
          </Text>
        </View>
      </LinearGradient>

      {/* Live Bombay Stock Exchange (BSE) scrolling ticker directly below header */}
      <BSETicker
        quotes={snapshot?.bse ?? []}
        isCached={snapshot?.isCached ?? true}
        refreshing={loadingLive}
        onRefresh={() => syncLive(settings.newsTopic)}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Interactive swipeable live intelligence dashboard slider */}
        <LiveDashboardSlider
          snapshot={snapshot}
          loading={loadingLive}
          onRefresh={() => syncLive(settings.newsTopic)}
        />

        {/* Three Ventures as tactile PS-controller physical buttons */}
        <View style={styles.venturesSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Launch Venture Console</Text>
            <Pressable onPress={() => router.push('/ventures')}>
              <Text style={styles.link}>All houses</Text>
            </Pressable>
          </View>
          <View style={styles.controllerDeck}>
            {BRANDS.map((brand) => (
              <ControllerVentureButton
                key={brand.slug}
                brand={brand}
                size={86}
                enableHaptics={settings.enableHaptics}
                onPress={handleVenturePress}
              />
            ))}
          </View>
        </View>

        {/* Daily Motivation (368 unique quotes — daily + random shuffle) */}
        <LinearGradient
          colors={['#241A3A', '#171126']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.quoteCard}
        >
          <View style={styles.quoteHeader}>
            <View style={styles.quoteTagRow}>
              <Ionicons name="sparkles" size={14} color={clankTheme.colors.goldMuted} />
              <Text style={styles.quoteLabel}>
                DAILY MOTIVATION · #{motivation.id}/{DAILY_MOTIVATIONS.length}
              </Text>
            </View>
            <Pressable onPress={shuffleMotivation} style={styles.shuffleBtn}>
              <Ionicons name="shuffle-outline" size={13} color={clankTheme.colors.champagne} />
              <Text style={styles.shuffleText}>Random</Text>
            </Pressable>
          </View>
          <Text style={styles.quoteText}>“{motivation.quote}”</Text>
          <View style={styles.quoteFooter}>
            <Text style={styles.quoteAuthor}>— {motivation.author}</Text>
            <View style={styles.categoryChip}>
              <Text style={styles.categoryText}>{motivation.category}</Text>
            </View>
          </View>
          <Text style={styles.doyHint}>Day {doy} of year · {DAILY_MOTIVATIONS.length} unique entries</Text>
        </LinearGradient>

        {/* Compact Shared Activity */}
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

      {/* Split-door + private jet takeoff transition overlay */}
      <FlightDoorTransition brand={transitionBrand} onComplete={handleTransitionDone} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: clankTheme.colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 10,
    gap: 10,
  },
  jetButton: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  jetRing: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(201, 179, 140, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  jetImg: {
    width: 38,
    height: 38,
  },
  jetCaption: {
    color: clankTheme.colors.goldMuted,
    fontSize: 7.5,
    fontWeight: '700',
    letterSpacing: 1,
  },
  headerRight: {
    flex: 1,
    alignItems: 'flex-end',
    gap: 2,
  },
  steelBackdrop: {
    backgroundColor: 'rgba(247, 243, 236, 0.90)',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: 'rgba(201, 179, 140, 0.5)',
  },
  steelLogo: {
    width: 146,
    height: 44,
  },
  kicker: {
    color: clankTheme.colors.goldMuted,
    fontSize: 8.5,
    letterSpacing: 0.9,
    fontWeight: '700',
    marginTop: 2,
  },
  subtitle: {
    color: clankTheme.colors.textSecondary,
    fontSize: 9.5,
  },
  content: { padding: 16, gap: 18, paddingBottom: 34 },
  venturesSection: { gap: 10 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    color: clankTheme.colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  link: {
    color: clankTheme.colors.primary,
    fontSize: 12.5,
    fontWeight: '600',
  },
  controllerDeck: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    backgroundColor: '#130D20',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(239, 230, 213, 0.12)',
    paddingVertical: 16,
    paddingHorizontal: 8,
    gap: 4,
  },
  quoteCard: {
    borderRadius: clankTheme.radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(201, 179, 140, 0.25)',
    padding: 16,
    gap: 9,
  },
  quoteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  quoteTagRow: { flexDirection: 'row', alignItems: 'center', gap: 5, flex: 1 },
  quoteLabel: {
    color: clankTheme.colors.goldMuted,
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 1,
  },
  shuffleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: clankTheme.radius.pill,
    backgroundColor: 'rgba(13, 10, 20, 0.5)',
    borderWidth: 1,
    borderColor: 'rgba(239, 230, 213, 0.16)',
  },
  shuffleText: { color: clankTheme.colors.champagne, fontSize: 10, fontWeight: '600' },
  quoteText: {
    color: clankTheme.colors.champagne,
    fontSize: 14.5,
    lineHeight: 21,
    fontStyle: 'italic',
  },
  quoteFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quoteAuthor: {
    color: clankTheme.colors.textSecondary,
    fontSize: 11.5,
  },
  categoryChip: {
    backgroundColor: clankTheme.colors.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: clankTheme.radius.pill,
  },
  categoryText: { color: clankTheme.colors.primary, fontSize: 10, fontWeight: '700' },
  doyHint: { color: clankTheme.colors.textMuted, fontSize: 9.5 },
  activityCard: {
    backgroundColor: clankTheme.colors.surface,
    borderRadius: clankTheme.radius.lg,
    borderWidth: 1,
    borderColor: clankTheme.colors.borderSubtle,
    padding: 15,
    gap: 11,
  },
  cardTitle: {
    color: clankTheme.colors.textPrimary,
    fontSize: 14.5,
    fontWeight: '700',
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  activityDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  activityTime: {
    color: clankTheme.colors.goldMuted,
    fontSize: 11.5,
    fontWeight: '600',
    width: 40,
  },
  activityText: {
    flex: 1,
    color: clankTheme.colors.textSecondary,
    fontSize: 12.5,
  },
});
