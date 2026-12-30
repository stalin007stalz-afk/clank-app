import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { useClankTheme } from '@/context/ThemeContext';

const SLICE_COLORS = [
  '#9D6BFF',
  '#D4BC8E',
  '#5ED6A6',
  '#63A4FF',
  '#E88AA8',
  '#F29F67',
  '#8C9EFF',
  '#C7CFD9',
];

interface ExpensePieChartProps {
  data: Record<string, number>;
  title: string;
}

export function ExpensePieChart({ data, title }: ExpensePieChartProps) {
  const { palette } = useClankTheme();
  const entries = Object.entries(data)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1]);

  const total = entries.reduce((sum, [, v]) => sum + v, 0);
  const size = 148;
  const strokeWidth = 24;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
      ]}
    >
      <Text style={[styles.title, { color: palette.textPrimary }]}>{title}</Text>

      {total <= 0 ? (
        <Text style={[styles.empty, { color: palette.textMuted }]}>
          Add expense entries to render the live breakdown chart.
        </Text>
      ) : (
        <View style={styles.row}>
          <View style={styles.chartWrap}>
            <Svg width={size} height={size}>
              <G rotation="-90" origin={`${size / 2}, ${size / 2}`}>
                {entries.map(([label, val], idx) => {
                  const pct = val / total;
                  const dash = pct * circumference;
                  const offset = -cumulativeOffset;
                  cumulativeOffset += dash;
                  return (
                    <Circle
                      key={label}
                      cx={size / 2}
                      cy={size / 2}
                      r={radius}
                      stroke={SLICE_COLORS[idx % SLICE_COLORS.length]}
                      strokeWidth={strokeWidth}
                      strokeDasharray={`${dash} ${circumference}`}
                      strokeDashoffset={offset}
                      fill="transparent"
                    />
                  );
                })}
              </G>
            </Svg>
            <View style={styles.centerLabel}>
              <Text style={[styles.centerSmall, { color: palette.textMuted }]}>TOTAL</Text>
              <Text style={[styles.centerVal, { color: palette.champagne }]}>
                ₹{Math.round(total).toLocaleString('en-IN')}
              </Text>
            </View>
          </View>

          <View style={styles.legend}>
            {entries.slice(0, 6).map(([label, val], idx) => {
              const pct = Math.round((val / total) * 100);
              return (
                <View key={label} style={styles.legendRow}>
                  <View
                    style={[
                      styles.swatch,
                      { backgroundColor: SLICE_COLORS[idx % SLICE_COLORS.length] },
                    ]}
                  />
                  <Text style={[styles.legendLabel, { color: palette.textPrimary }]} numberOfLines={1}>
                    {label}
                  </Text>
                  <Text style={[styles.legendPct, { color: palette.textSecondary }]}>
                    {pct}%
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 15,
    gap: 12,
  },
  title: { fontSize: 14.5, fontWeight: '700' },
  empty: { fontSize: 12.5 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  chartWrap: { alignItems: 'center', justifyContent: 'center' },
  centerLabel: {
    position: 'absolute',
    alignItems: 'center',
  },
  centerSmall: { fontSize: 9, fontWeight: '700', letterSpacing: 1 },
  centerVal: { fontSize: 12.5, fontWeight: '800' },
  legend: { flex: 1, gap: 7 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 9, height: 9, borderRadius: 3 },
  legendLabel: { flex: 1, fontSize: 11.5, fontWeight: '600' },
  legendPct: { fontSize: 11, fontWeight: '700' },
});
