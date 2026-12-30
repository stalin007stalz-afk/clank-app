import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { clankTheme } from '@/theme/clankTheme';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: clankTheme.colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="brand/[slug]"
          options={{
            headerShown: true,
            headerStyle: { backgroundColor: clankTheme.colors.background },
            headerTintColor: clankTheme.colors.champagne,
            headerShadowVisible: false,
            title: '',
          }}
        />
        <Stack.Screen
          name="settings"
          options={{
            headerShown: true,
            headerStyle: { backgroundColor: clankTheme.colors.background },
            headerTintColor: clankTheme.colors.champagne,
            headerShadowVisible: false,
            title: 'Flight Deck Settings',
          }}
        />
      </Stack>
    </>
  );
}
