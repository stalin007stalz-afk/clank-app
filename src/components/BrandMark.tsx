import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { BrandConfig } from '@/data/brands';
import { clankTheme } from '@/theme/clankTheme';

interface BrandMarkProps {
  brand: BrandConfig;
  size?: number;
}

export function BrandMark({ brand, size = 56 }: BrandMarkProps) {
  const width = brand.logoAspect === 'wide' ? Math.round(size * 1.95) : size;
  return (
    <View
      style={[
        styles.frame,
        {
          width,
          height: size,
          borderRadius: brand.logoAspect === 'wide' ? 12 : size / 2,
          backgroundColor: brand.logoBg,
          borderColor: clankTheme.colors.borderAccent,
        },
      ]}
    >
      <Image
        source={brand.logo}
        resizeMode="contain"
        style={{
          width: width - 8,
          height: size - 8,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    overflow: 'hidden',
  },
});
