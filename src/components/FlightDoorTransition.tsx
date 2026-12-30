import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, Easing, Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BrandConfig } from '@/data/brands';
import { useClankTheme } from '@/context/ThemeContext';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

interface FlightDoorTransitionProps {
  brand: BrandConfig | null;
  onComplete: () => void;
}

export function FlightDoorTransition({ brand, onComplete }: FlightDoorTransitionProps) {
  const { settings, transitionDurationMs, palette } = useClankTheme();
  const effect = settings.transitionEffect ?? 'hangar-door';

  const progress = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!brand) return;
    if (effect === 'instant') {
      onComplete();
      return;
    }

    progress.setValue(0);
    fade.setValue(0);

    Animated.sequence([
      Animated.timing(fade, {
        toValue: 1,
        duration: Math.max(90, Math.round(transitionDurationMs * 0.22)),
        useNativeDriver: true,
      }),
      Animated.timing(progress, {
        toValue: 1,
        duration: transitionDurationMs,
        easing: Easing.bezier(0.76, 0, 0.24, 1),
        useNativeDriver: true,
      }),
    ]).start(() => {
      onComplete();
    });
  }, [brand, effect, transitionDurationMs, progress, fade, onComplete]);

  if (!brand || effect === 'instant') return null;

  const leftDoorX = progress.interpolate({ inputRange: [0, 1], outputRange: [0, -SCREEN_W * 0.56] });
  const rightDoorX = progress.interpolate({ inputRange: [0, 1], outputRange: [0, SCREEN_W * 0.56] });
  const jetX = progress.interpolate({ inputRange: [0, 1], outputRange: [-SCREEN_W * 0.45, SCREEN_W * 0.65] });
  const jetY = progress.interpolate({ inputRange: [0, 1], outputRange: [SCREEN_H * 0.28, -SCREEN_H * 0.34] });
  const liftY = progress.interpolate({ inputRange: [0, 1], outputRange: [SCREEN_H * 0.12, -SCREEN_H] });
  const portalScale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.65, 2.2] });
  const portalOpacity = progress.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 0.9, 0] });

  if (effect === 'cinematic-fade') {
    return (
      <Animated.View pointerEvents="none" style={[styles.overlay, { opacity: portalOpacity }]}>
        <LinearGradient colors={[palette.background, '#1C1330']} style={StyleSheet.absoluteFill} />
        <View style={styles.centerBadge}>
          <View style={[styles.emblemRing, { borderColor: brand.accent, backgroundColor: brand.logoBg }]}>
            <Image
              source={brand.logo}
              resizeMode="contain"
              style={brand.logoAspect === 'wide' ? { width: 92, height: 52 } : { width: 72, height: 72 }}
            />
          </View>
          <Text style={styles.brandTitle}>{brand.name.toUpperCase()}</Text>
        </View>
      </Animated.View>
    );
  }

  if (effect === 'slide-lift') {
    return (
      <Animated.View pointerEvents="none" style={[styles.overlay, { transform: [{ translateY: liftY }], opacity: fade }]}>
        <LinearGradient colors={[palette.surfaceElevated, palette.background]} style={StyleSheet.absoluteFill} />
        <View style={styles.centerBadge}>
          <View style={[styles.emblemRing, { borderColor: brand.accent, backgroundColor: brand.logoBg }]}>
            <Image
              source={brand.logo}
              resizeMode="contain"
              style={brand.logoAspect === 'wide' ? { width: 92, height: 52 } : { width: 72, height: 72 }}
            />
          </View>
          <Text style={styles.enteringLabel}>ASCENDING</Text>
          <Text style={styles.brandTitle}>{brand.name.toUpperCase()}</Text>
        </View>
      </Animated.View>
    );
  }

  if (effect === 'zoom-portal') {
    return (
      <Animated.View pointerEvents="none" style={[styles.overlay, { opacity: portalOpacity }]}>
        <LinearGradient colors={['#09060F', palette.surfaceElevated]} style={StyleSheet.absoluteFill} />
        <Animated.View style={[styles.centerBadge, { transform: [{ scale: portalScale }] }]}>
          <View style={[styles.emblemRing, { borderColor: brand.accent, backgroundColor: brand.logoBg }]}>
            <Image
              source={brand.logo}
              resizeMode="contain"
              style={brand.logoAspect === 'wide' ? { width: 92, height: 52 } : { width: 72, height: 72 }}
            />
          </View>
          <Text style={styles.brandTitle}>{brand.name.toUpperCase()}</Text>
        </Animated.View>
      </Animated.View>
    );
  }

  // Default: Hangar Doors + Private Jet Takeoff
  return (
    <Animated.View pointerEvents="none" style={[styles.overlay, { opacity: fade }]}>
      <Animated.View style={[styles.door, styles.leftDoor, { transform: [{ translateX: leftDoorX }] }]}>
        <LinearGradient colors={['#19112A', '#0D0916', '#21163A']} style={StyleSheet.absoluteFill} />
        <View style={[styles.doorTrimRight, { borderColor: brand.accent }]} />
      </Animated.View>

      <Animated.View style={[styles.door, styles.rightDoor, { transform: [{ translateX: rightDoorX }] }]}>
        <LinearGradient colors={['#21163A', '#0D0916', '#19112A']} style={StyleSheet.absoluteFill} />
        <View style={[styles.doorTrimLeft, { borderColor: brand.accent }]} />
      </Animated.View>

      <Animated.View style={[styles.centerBadge, { opacity: portalOpacity }]}>
        <View style={[styles.emblemRing, { borderColor: brand.accent, backgroundColor: brand.logoBg }]}>
          <Image
            source={brand.logo}
            resizeMode="contain"
            style={brand.logoAspect === 'wide' ? { width: 92, height: 52 } : { width: 72, height: 72 }}
          />
        </View>
        <Text style={styles.enteringLabel}>CLEARED FOR TAKEOFF</Text>
        <Text style={styles.brandTitle}>{brand.name.toUpperCase()}</Text>
      </Animated.View>

      <Animated.View
        style={[
          styles.jetWrap,
          { opacity: portalOpacity, transform: [{ translateX: jetX }, { translateY: jetY }] },
        ]}
      >
        <Image
          source={require('../../assets/brands/clank-jet-icon.png')}
          resizeMode="contain"
          style={styles.jetImg}
        />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject, zIndex: 999, alignItems: 'center', justifyContent: 'center' },
  door: { position: 'absolute', top: 0, bottom: 0, width: SCREEN_W * 0.52, overflow: 'hidden' },
  leftDoor: { left: 0 },
  rightDoor: { right: 0 },
  doorTrimRight: { position: 'absolute', top: 0, bottom: 0, right: 0, borderRightWidth: 2 },
  doorTrimLeft: { position: 'absolute', top: 0, bottom: 0, left: 0, borderLeftWidth: 2 },
  centerBadge: { alignItems: 'center', gap: 8, zIndex: 1001 },
  emblemRing: { width: 106, height: 106, borderRadius: 53, borderWidth: 2, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  enteringLabel: { color: '#C9B38C', fontSize: 10.5, fontWeight: '700', letterSpacing: 2.2 },
  brandTitle: { color: '#EFE6D5', fontSize: 18, fontWeight: '800', letterSpacing: 3 },
  jetWrap: { position: 'absolute', zIndex: 1002 },
  jetImg: { width: 138, height: 138 },
});
