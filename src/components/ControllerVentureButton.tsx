import React, { useRef } from 'react';
import { Animated, Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { BrandConfig } from '@/data/brands';
import { clankTheme } from '@/theme/clankTheme';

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
  const pressAnim = useRef(new Animated.Value(0)).current;

  const handlePressIn = () => {
    if (enableHaptics && Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
    }
    Animated.spring(pressAnim, {
      toValue: 1,
      speed: 45,
      bounciness: 4,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressAnim, {
      toValue: 0,
      speed: 24,
      bounciness: 8,
      useNativeDriver: true,
    }).start();
  };

  const scale = pressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.91],
  });

  const translateY = pressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 5],
  });

  const innerSize = size - 14;
  const faceSize = innerSize - 10;

  return (
    <View style={styles.wrap}>
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => onPress(brand)}
        style={{ alignItems: 'center' }}
      >
        {/* Dark recessed PS-controller socket ring */}
        <View
          style={[
            styles.socket,
            {
              width: size + 10,
              height: size + 10,
              borderRadius: (size + 10) / 2,
            },
          ]}
        >
          {/* Elevated physical 3D button cap */}
          <Animated.View
            style={[
              styles.buttonElevation,
              {
                width: size,
                height: size,
                borderRadius: size / 2,
                transform: [{ translateY }, { scale }],
                shadowColor: brand.accent,
              },
            ]}
          >
            {/* Outer brushed metallic bevel rim */}
            <LinearGradient
              colors={brand.rimColors}
              start={{ x: 0.15, y: 0.05 }}
              end={{ x: 0.85, y: 0.95 }}
              style={[
                styles.bevelRim,
                { width: size, height: size, borderRadius: size / 2 },
              ]}
            >
              {/* Dark machined inner collar */}
              <LinearGradient
                colors={['#251D38', '#0D0916']}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={[
                  styles.collar,
                  { width: innerSize, height: innerSize, borderRadius: innerSize / 2 },
                ]}
              >
                {/* Logo integrated onto physical dome button face */}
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
                  {/* Glossy curved top specular highlight mimicking PS controller button */}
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
                </View>
              </LinearGradient>
            </LinearGradient>
          </Animated.View>
        </View>
      </Pressable>

      {showCaption && (
        <View style={styles.caption}>
          <Text style={styles.name} numberOfLines={1}>
            {brand.name}
          </Text>
          <View style={styles.aiPill}>
            <View style={[styles.aiDot, { backgroundColor: brand.accent }]} />
            <Text style={styles.aiText} numberOfLines={1}>
              {brand.agentConfirmed ? `AI: ${brand.agentName}` : 'AI Live'}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  socket: {
    backgroundColor: '#07050C',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(239, 230, 213, 0.14)',
    paddingBottom: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.65,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonElevation: {
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.45,
    shadowRadius: 10,
    elevation: 10,
  },
  bevelRim: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  collar: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  face: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(20, 14, 33, 0.35)',
  },
  specular: {
    position: 'absolute',
    top: 2,
  },
  caption: {
    alignItems: 'center',
    gap: 3,
  },
  name: {
    color: clankTheme.colors.champagne,
    fontSize: 11.5,
    fontWeight: '700',
    textAlign: 'center',
  },
  aiPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: clankTheme.colors.surfaceElevated,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: clankTheme.radius.pill,
    borderWidth: 1,
    borderColor: clankTheme.colors.borderSubtle,
  },
  aiDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  aiText: {
    color: clankTheme.colors.textSecondary,
    fontSize: 9.5,
    fontWeight: '600',
  },
});
