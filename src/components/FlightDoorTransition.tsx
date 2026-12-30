import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, Easing, Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BrandConfig } from '@/data/brands';
import { clankTheme } from '@/theme/clankTheme';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

interface FlightDoorTransitionProps {
  brand: BrandConfig | null;
  onComplete: () => void;
}

export function FlightDoorTransition({ brand, onComplete }: FlightDoorTransitionProps) {
  const doorAnim = useRef(new Animated.Value(0)).current;
  const jetAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!brand) return;
    doorAnim.setValue(0);
    jetAnim.setValue(0);
    fadeAnim.setValue(0);

    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 140,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(doorAnim, {
          toValue: 1,
          duration: 560,
          delay: 90,
          easing: Easing.bezier(0.76, 0, 0.24, 1),
          useNativeDriver: true,
        }),
        Animated.timing(jetAnim, {
          toValue: 1,
          duration: 640,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      onComplete();
    });
  }, [brand, doorAnim, jetAnim, fadeAnim, onComplete]);

  if (!brand) return null;

  const leftDoorX = doorAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -SCREEN_W * 0.56],
  });

  const rightDoorX = doorAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, SCREEN_W * 0.56],
  });

  const jetX = jetAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-SCREEN_W * 0.45, SCREEN_W * 0.65],
  });

  const jetY = jetAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [SCREEN_H * 0.28, -SCREEN_H * 0.34],
  });

  const jetScale = jetAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.65, 1.15, 0.85],
  });

  const trailOpacity = jetAnim.interpolate({
    inputRange: [0, 0.15, 0.8, 1],
    outputRange: [0, 1, 0.8, 0],
  });

  return (
    <Animated.View pointerEvents="none" style={[styles.overlay, { opacity: fadeAnim }]}>
      {/* Left executive hangar door */}
      <Animated.View style={[styles.door, styles.leftDoor, { transform: [{ translateX: leftDoorX }] }]}>
        <LinearGradient
          colors={['#19112A', '#0D0916', '#21163A']}
          style={StyleSheet.absoluteFill}
        />
        <View style={[styles.doorTrimRight, { borderColor: brand.accent }]} />
      </Animated.View>

      {/* Right executive hangar door */}
      <Animated.View style={[styles.door, styles.rightDoor, { transform: [{ translateX: rightDoorX }] }]}>
        <LinearGradient
          colors={['#21163A', '#0D0916', '#19112A']}
          style={StyleSheet.absoluteFill}
        />
        <View style={[styles.doorTrimLeft, { borderColor: brand.accent }]} />
      </Animated.View>

      {/* Center brand emblem shown while doors part */}
      <Animated.View style={[styles.centerBadge, { opacity: trailOpacity }]}>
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

      {/* CLANK Private Jet soaring diagonally across the opening */}
      <Animated.View
        style={[
          styles.jetWrap,
          {
            opacity: trailOpacity,
            transform: [{ translateX: jetX }, { translateY: jetY }, { scale: jetScale }],
          },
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
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  door: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: SCREEN_W * 0.52,
    overflow: 'hidden',
  },
  leftDoor: {
    left: 0,
  },
  rightDoor: {
    right: 0,
  },
  doorTrimRight: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    borderRightWidth: 2,
  },
  doorTrimLeft: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    borderLeftWidth: 2,
  },
  centerBadge: {
    alignItems: 'center',
    gap: 8,
    zIndex: 1001,
  },
  emblemRing: {
    width: 106,
    height: 106,
    borderRadius: 53,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  enteringLabel: {
    color: clankTheme.colors.goldMuted,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 2.2,
  },
  brandTitle: {
    color: clankTheme.colors.champagne,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 3,
  },
  jetWrap: {
    position: 'absolute',
    zIndex: 1002,
  },
  jetImg: {
    width: 138,
    height: 138,
  },
});
