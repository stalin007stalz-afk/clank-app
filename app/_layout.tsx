import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider, useClankTheme } from '@/context/ThemeContext';

function RootNavigator() {
  const { palette } = useClankTheme();
  return (
    <>
      <StatusBar style={palette.isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: palette.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="brand/[slug]"
          options={{
            headerShown: true,
            headerStyle: { backgroundColor: palette.background },
            headerTintColor: palette.champagne,
            headerShadowVisible: false,
            title: '',
          }}
        />
        <Stack.Screen
          name="settings"
          options={{
            headerShown: true,
            headerStyle: { backgroundColor: palette.background },
            headerTintColor: palette.champagne,
            headerShadowVisible: false,
            title: 'Flight Deck Settings',
          }}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <RootNavigator />
    </ThemeProvider>
  );
}
