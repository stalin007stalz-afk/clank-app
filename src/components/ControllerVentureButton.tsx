import React, { useRef } from 'react';
import { Animated, Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { BrandConfig } from '@/data/brands';
import { useClankTheme } from '@/context/ThemeContext';

interface ControllerVentureButtonProps {
  brand: BrandConfig;
  size?: number;
  enableHaptics?: boolean;
  onPress: (brand: BrandConfig) => void;
  showCaption?: boolean;
}

export function ControllerVentureButton({
  brand,
  size = 94,
  enableHaptics = true,
  onPress,
  showCaption = true,
}: ControllerVentureButtonProps) {
  const { settings, accent, palette } = useClankTheme();
  const buttonStyle = settings.buttonStyle ?? 'ps-dome';
  const pressAnim = useRef(new Animated.Value(0)).current;

  const handlePressIn = () => {
    if (enableHaptics && Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
    }
    Animated.spring(pressAnim, {
      toValue: 1,
      speed: settings.smoothness === 'snappy' ? 65 : settings.smoothness === 'silky' ? 28 : 45,
      bounciness: 4,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressAnim, {
      toValue: 0,
      speed: settings.smoothness === 'snappy' ? 40 : 24,
      bounciness: 8,
      useNativeDriver: true,
    }).start();
  };

  const scale = pressAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 0.91] });
  const translateY = pressAnim.interpolate({ inputRange: [0, 1], outputRange: [0, buttonStyle === 'minimal-glass' ? 2 : 5] });

  const innerSize = size - (buttonStyle === 'minimal-glass' ? 6 : 14);
  const faceSize = innerSize - (buttonStyle === 'minimal-glass' ? 4 : 10);
  const rimColors = settings.buttonAccent !== 'amethyst' ? accent.rim : brand.rimColors;

  return (
    <View style={styles.wrap}>
      <Pressable onPressIn={handlePressIn} onPressOut={handlePressOut} onPress={() => onPress(brand)}>
        <View
          style={[
            styles.socket,
            {
              width: buttonStyle === 'minimal-glass' ? size + 4 : size + 10,
              height: buttonStyle === 'minimal-glass' ? size + 4 : size + 10,
              borderRadius: (buttonStyle === 'minimal-glass' ? size + 4 : size + 10) / 2,
              backgroundColor: buttonStyle === 'minimal-glass' ? 'transparent' : '#07050C',
              borderColor: buttonStyle === 'minimal-glass' ? accent.primary : palette.borderSubtle,
              paddingBottom: buttonStyle === 'ps-dome' ? 5 : 0,
            },
          ]}
        >
          <Animated.View
            style={[
              styles.elevation,
              {
                width: size,
                height: size,
                borderRadius: size / 2,
                transform: [{ translateY }, { scale }],
                shadowColor: accent.primary,
                shadowOpacity: buttonStyle === 'ps-dome' ? 0.45 : 0.2,
              },
            ]}
          >
            <LinearGradient
              colors={rimColors}
              start={{ x: 0.15, y: 0.05 }}
              end={{ x: 0.85, y: 0.95 }}
              style={[styles.bevelRim, { width: size, height: size, borderRadius: size / 2 }]}
            >
              <LinearGradient
                colors={buttonStyle === 'metallic-flat' ? ['#3B354D', '#191426'] : ['#251D38', '#0D0916']}
                style={[styles.collar, { width: innerSize, height: innerSize, borderRadius: innerSize / 2 }]}
              >
                <View
                  style={[
                    styles.face,
                    {
                      width: faceSize,
                      height: faceSize,
                      borderRadius: faceSize / 2,
                      backgroundColor: brand.logoBg,
                    },
                  ]}
                >
                  <Image
                    source={brand.logo}
                    resizeMode="contain"
                    style={
                      brand.logoAspect === 'wide'
                        ? { width: faceSize * 0.9, height: faceSize * 0.56 }
                        : { width: faceSize * 0.92, height: faceSize * 0.92 }
                    }
                  />
                  {buttonStyle === 'ps-dome' && (
                    <LinearGradient
                      colors={['rgba(255,255,255,0.42)', 'rgba(255,255,255,0.0)']}
                      start={{ x: 0.5, y: 0 }}
                      end={{ x: 0.5, y: 0.65 }}
                      pointerEvents="none"
                      style={[
                        styles.specular,
                        {
                          width: faceSize * 0.82,
                          height: faceSize * 0.42,
                          borderRadius: faceSize * 0.42,
                        },
                      ]}
                    />
                  )}
                </View>
              </LinearGradient>
            </LinearGradient>
          </Animated.View>
        </View>
      </Pressable>

      {showCaption && (
        <View style={styles.caption}>
          <Text style={[styles.name, { color: palette.champagne }]} numberOfLines={1}>
            {brand.name}
          </Text>
          <View style={[styles.aiPill, { backgroundColor: palette.surfaceElevated, borderColor: palette.borderSubtle }]}>
            <View style={[styles.aiDot, { backgroundColor: accent.primary }]} />
            <Text style={[styles.aiText, { color: palette.textSecondary }]} numberOfLines={1}>
              {brand.agentConfirmed ? `AI: ${brand.agentName}` : 'AI Live'}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 8, flex: 1 },
  socket: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 5,
  },
  elevation: {
    shadowOffset: { width: 0, height: 7 },
    shadowRadius: 10,
    elevation: 9,
  },
  bevelRim: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  collar: { alignItems: 'center', justifyContent: 'center' },
  face: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(20, 14, 33, 0.35)',
  },
  specular: { position: 'absolute', top: 2 },
  caption: { alignItems: 'center', gap: 3 },
  name: { fontSize: 11.5, fontWeight: '700', textAlign: 'center' },
  aiPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 1,
  },
  aiDot: { width: 5, height: 5, borderRadius: 3 },
  aiText: { fontSize: 9.5, fontWeight: '600' },
});
