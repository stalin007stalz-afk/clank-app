import React, { useRef, useState } from 'react';
import {
  Dimensions,
  Linking,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { LiveDashboardSnapshot } from '@/services/liveDataService';
import { clankTheme } from '@/theme/clankTheme';

interface LiveDashboardSliderProps {
  snapshot: LiveDashboardSnapshot | null;
  loading: boolean;
  onRefresh: () => void;
}

const SLIDE_WIDTH = Dimensions.get('window').width - 32;

export function LiveDashboardSlider({ snapshot, loading, onRefresh }: LiveDashboardSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef<ScrollView>(null);

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / SLIDE_WIDTH);
    setActiveIndex(Math.max(0, Math.min(3, idx)));
  };

  const jumpTo = (idx: number) => {
    scrollRef.current?.scrollTo({ x: idx * SLIDE_WIDTH, animated: true });
    setActiveIndex(idx);
  };

  const updatedLabel = snapshot?.updatedAt
    ? `${snapshot.isCached ? 'Cached' : 'Live'} · ${snapshot.updatedAt}`
    : loading
      ? 'Syncing web…'
      : 'Tap to sync';

  return (
    <View style={styles.wrapper}>
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <Ionicons name="globe-outline" size={14} color={clankTheme.colors.goldMuted} />
          <Text style={styles.headerTitle}>LIVE INTELLIGENCE DECK</Text>
        </View>
        <Pressable onPress={onRefresh} style={styles.syncChip}>
          <Ionicons name="refresh" size={11} color={clankTheme.colors.champagne} />
          <Text style={styles.syncText}>{updatedLabel}</Text>
        </Pressable>
      </View>

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        decelerationRate="fast"
        snapToInterval={SLIDE_WIDTH}
        contentContainerStyle={styles.sliderContent}
      >
        {/* Slide 1: Global & India Markets */}
        <LinearGradient
          colors={['#221738', '#140E21']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.slide, { width: SLIDE_WIDTH }]}
        >
          <View style={styles.slideHead}>
            <Text style={styles.slideTag}>MARKETS · INDIA & GLOBAL</Text>
            <Ionicons name="trending-up" size={16} color="#5ED6A6" />
          </View>
          <View style={styles.marketGrid}>
            {(snapshot?.global ?? []).length > 0 ? (
              snapshot!.global.slice(0, 4).map((m) => {
                const up = m.change >= 0;
                return (
                  <View key={m.symbol} style={styles.marketCell}>
                    <Text style={styles.cellLabel}>{m.label}</Text>
                    <Text style={styles.cellValue}>
                      {m.price.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                    </Text>
                    <Text style={[styles.cellDelta, { color: up ? '#5ED6A6' : '#F27D7D' }]}>
                      {up ? '+' : ''}
                      {m.changePercent.toFixed(2)}%
                    </Text>
                  </View>
                );
              })
            ) : (
              <Text style={styles.emptyText}>
                Pulling live Nifty 50, S&P 500, USD/INR & Gold quotes…
              </Text>
            )}
          </View>
        </LinearGradient>

        {/* Slide 2: Live Current Affairs & Business Headlines */}
        <LinearGradient
          colors={['#1F1633', '#120C1D']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.slide, { width: SLIDE_WIDTH }]}
        >
          <View style={styles.slideHead}>
            <Text style={styles.slideTag}>DAILY BRIEF · LIVE NEWS</Text>
            <Ionicons name="newspaper-outline" size={16} color={clankTheme.colors.primary} />
          </View>
          <View style={styles.newsList}>
            {(snapshot?.news ?? []).length > 0 ? (
              snapshot!.news.slice(0, 3).map((n) => (
                <Pressable
                  key={n.id}
                  onPress={() => n.url && Linking.openURL(n.url).catch(() => {})}
                  style={styles.newsRow}
                >
                  <View style={styles.newsDot} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.newsTitle} numberOfLines={1}>
                      {n.title}
                    </Text>
                    <Text style={styles.newsMeta} numberOfLines={1}>
                      {n.source} · {n.publishedAt}
                    </Text>
                  </View>
                  <Ionicons name="open-outline" size={12} color={clankTheme.colors.textMuted} />
                </Pressable>
              ))
            ) : (
              <Text style={styles.emptyText}>
                Fetching live global business headlines…
              </Text>
            )}
          </View>
        </LinearGradient>

        {/* Slide 3: Executive Hub Weather */}
        <LinearGradient
          colors={['#1A1D2E', '#120E1D']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.slide, { width: SLIDE_WIDTH }]}
        >
          <View style={styles.slideHead}>
            <Text style={styles.slideTag}>HUB CONDITIONS · TRAVEL & LIVING</Text>
            <Ionicons name="partly-sunny-outline" size={16} color={clankTheme.colors.goldMuted} />
          </View>
          <View style={styles.hubRow}>
            {(snapshot?.weather ?? []).length > 0 ? (
              snapshot!.weather.map((w) => (
                <View key={w.city} style={styles.hubCell}>
                  <Text style={styles.hubCity}>{w.city}</Text>
                  <Text style={styles.hubTemp}>{w.tempC}°C</Text>
                  <Text style={styles.hubCond} numberOfLines={1}>
                    {w.condition}
                  </Text>
                  <Text style={styles.hubWind}>{w.windKph} km/h</Text>
                </View>
              ))
            ) : (
              <Text style={styles.emptyText}>
                Loading live weather for Bengaluru, Mumbai & Dubai…
              </Text>
            )}
          </View>
        </LinearGradient>

        {/* Slide 4: CLANK Portfolio Pulse */}
        <LinearGradient
          colors={['#251836', '#150F22']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.slide, { width: SLIDE_WIDTH }]}
        >
          <View style={styles.slideHead}>
            <Text style={styles.slideTag}>PORTFOLIO PULSE · ALL 3 HOUSES</Text>
            <Ionicons name="diamond-outline" size={16} color={clankTheme.colors.champagne} />
          </View>
          <View style={styles.pulseRow}>
            <View style={styles.pulseCell}>
              <Ionicons name="pulse-outline" size={18} color={clankTheme.colors.primary} />
              <Text style={styles.pulseVal}>9</Text>
              <Text style={styles.pulseLbl}>Active Goals</Text>
            </View>
            <View style={styles.pulseCell}>
              <Ionicons name="airplane-outline" size={18} color={clankTheme.colors.goldMuted} />
              <Text style={styles.pulseVal}>2</Text>
              <Text style={styles.pulseLbl}>Trips</Text>
            </View>
            <View style={styles.pulseCell}>
              <Ionicons name="videocam-outline" size={18} color={clankTheme.colors.success} />
              <Text style={styles.pulseVal}>3</Text>
              <Text style={styles.pulseLbl}>Posts Queued</Text>
            </View>
          </View>
        </LinearGradient>
      </ScrollView>

      <View style={styles.dots}>
        {[0, 1, 2, 3].map((idx) => (
          <Pressable
            key={idx}
            onPress={() => jumpTo(idx)}
            style={[
              styles.dot,
              activeIndex === idx ? styles.dotActive : styles.dotInactive,
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerTitle: {
    color: clankTheme.colors.goldMuted,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.3,
  },
  syncChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: clankTheme.radius.pill,
    backgroundColor: clankTheme.colors.surfaceElevated,
    borderWidth: 1,
    borderColor: clankTheme.colors.borderSubtle,
  },
  syncText: {
    color: clankTheme.colors.textSecondary,
    fontSize: 10,
    fontWeight: '600',
  },
  sliderContent: {
    alignItems: 'stretch',
  },
  slide: {
    borderRadius: clankTheme.radius.lg,
    borderWidth: 1,
    borderColor: clankTheme.colors.borderAccent,
    padding: 15,
    gap: 12,
    minHeight: 142,
    justifyContent: 'space-between',
  },
  slideHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  slideTag: {
    color: clankTheme.colors.champagne,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  marketGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  marketCell: {
    width: '48%',
    backgroundColor: 'rgba(13, 10, 20, 0.55)',
    borderRadius: 11,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(239, 230, 213, 0.08)',
  },
  cellLabel: {
    color: clankTheme.colors.textMuted,
    fontSize: 10,
    fontWeight: '700',
  },
  cellValue: {
    color: clankTheme.colors.champagne,
    fontSize: 15,
    fontWeight: '700',
    marginTop: 1,
  },
  cellDelta: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  newsList: {
    gap: 8,
  },
  newsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(13, 10, 20, 0.42)',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
  },
  newsDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: clankTheme.colors.primary,
  },
  newsTitle: {
    color: clankTheme.colors.textPrimary,
    fontSize: 12,
    fontWeight: '600',
  },
  newsMeta: {
    color: clankTheme.colors.textMuted,
    fontSize: 10,
    marginTop: 1,
  },
  hubRow: {
    flexDirection: 'row',
    gap: 8,
  },
  hubCell: {
    flex: 1,
    backgroundColor: 'rgba(13, 10, 20, 0.5)',
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(239, 230, 213, 0.08)',
    gap: 2,
  },
  hubCity: {
    color: clankTheme.colors.goldMuted,
    fontSize: 11,
    fontWeight: '700',
  },
  hubTemp: {
    color: clankTheme.colors.champagne,
    fontSize: 20,
    fontWeight: '700',
  },
  hubCond: {
    color: clankTheme.colors.textSecondary,
    fontSize: 10,
  },
  hubWind: {
    color: clankTheme.colors.textMuted,
    fontSize: 9.5,
  },
  pulseRow: {
    flexDirection: 'row',
    gap: 8,
  },
  pulseCell: {
    flex: 1,
    backgroundColor: 'rgba(13, 10, 20, 0.48)',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: 'rgba(239, 230, 213, 0.08)',
  },
  pulseVal: {
    color: clankTheme.colors.champagne,
    fontSize: 20,
    fontWeight: '700',
  },
  pulseLbl: {
    color: clankTheme.colors.textSecondary,
    fontSize: 10.5,
    fontWeight: '600',
  },
  emptyText: {
    color: clankTheme.colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginTop: 2,
  },
  dot: {
    height: 5,
    borderRadius: 3,
  },
  dotActive: {
    width: 22,
    backgroundColor: clankTheme.colors.goldMuted,
  },
  dotInactive: {
    width: 6,
    backgroundColor: 'rgba(239, 230, 213, 0.2)',
  },
});
