import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MarketQuote } from '@/services/liveDataService';
import { clankTheme } from '@/theme/clankTheme';

interface BSETickerProps {
  quotes: MarketQuote[];
  isCached: boolean;
  onRefresh: () => void;
  refreshing?: boolean;
}

const ITEM_WIDTH = 166;

export function BSETicker({ quotes, isCached, onRefresh, refreshing }: BSETickerProps) {
  const translateX = useRef(new Animated.Value(0)).current;
  const [paused, setPaused] = useState(false);

  const items =
    quotes.length > 0
      ? quotes
      : [
          {
            symbol: '^BSESN',
            label: 'SENSEX',
            price: 0,
            change: 0,
            changePercent: 0,
            currency: 'INR',
            live: false,
          },
        ];

  const totalWidth = Math.max(items.length * ITEM_WIDTH, 320);

  useEffect(() => {
    if (paused || items.length === 0) return;
    translateX.setValue(0);
    const loop = Animated.loop(
      Animated.timing(translateX, {
        toValue: -totalWidth,
        duration: Math.max(18000, items.length * 4200),
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [items.length, paused, totalWidth, translateX]);

  const doubled = [...items, ...items];

  return (
    <Pressable
      onPress={onRefresh}
      onLongPress={() => setPaused((p) => !p)}
      style={styles.bar}
    >
      <View style={styles.badge}>
        <View
          style={[
            styles.dot,
            { backgroundColor: quotes.length > 0 && !isCached ? clankTheme.colors.success : clankTheme.colors.warning },
          ]}
        />
        <Text style={styles.badgeText}>BSE</Text>
      </View>

      <View style={styles.marqueeWindow}>
        <Animated.View style={[styles.track, { transform: [{ translateX }] }]}>
          {doubled.map((q, idx) => {
            const up = q.change >= 0;
            const color = q.price === 0 ? clankTheme.colors.textMuted : up ? '#5ED6A6' : '#F27D7D';
            return (
              <View key={`${q.symbol}-${idx}`} style={[styles.item, { width: ITEM_WIDTH }]}>
                <Text style={styles.symbol} numberOfLines={1}>
                  {q.label}
                </Text>
                {q.price > 0 ? (
                  <>
                    <Text style={styles.price}>
                      {q.price.toLocaleString('en-IN', { maximumFractionDigits: 1 })}
                    </Text>
                    <Text style={[styles.delta, { color }]}>
                      {up ? '▲' : '▼'} {Math.abs(q.changePercent).toFixed(2)}%
                    </Text>
                  </>
                ) : (
                  <Text style={styles.loadingText}>Fetching live…</Text>
                )}
              </View>
            );
          })}
        </Animated.View>
      </View>

      <View style={styles.refreshIcon}>
        <Ionicons
          name={refreshing ? 'sync' : 'refresh-outline'}
          size={13}
          color={clankTheme.colors.goldMuted}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#120D1E',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(201, 179, 140, 0.22)',
    height: 36,
    overflow: 'hidden',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    height: '100%',
    backgroundColor: '#1C1430',
    borderRightWidth: 1,
    borderRightColor: 'rgba(201, 179, 140, 0.2)',
    zIndex: 2,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    color: clankTheme.colors.champagne,
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  marqueeWindow: {
    flex: 1,
    overflow: 'hidden',
    height: '100%',
    justifyContent: 'center',
  },
  track: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
  },
  symbol: {
    color: clankTheme.colors.goldMuted,
    fontSize: 10.5,
    fontWeight: '700',
  },
  price: {
    color: clankTheme.colors.textPrimary,
    fontSize: 11,
    fontWeight: '600',
  },
  delta: {
    fontSize: 10,
    fontWeight: '700',
  },
  loadingText: {
    color: clankTheme.colors.textMuted,
    fontSize: 10.5,
  },
  refreshIcon: {
    paddingHorizontal: 8,
    height: '100%',
    justifyContent: 'center',
    backgroundColor: '#120D1E',
    borderLeftWidth: 1,
    borderLeftColor: 'rgba(239, 230, 213, 0.08)',
  },
});
