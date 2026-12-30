import React from 'react';
import { Platform } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useClankTheme } from '@/context/ThemeContext';

export default function TabsLayout() {
  const { palette, accent } = useClankTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: accent.primary,
        tabBarInactiveTintColor: palette.textMuted,
        tabBarStyle: {
          backgroundColor: palette.surface,
          borderTopColor: palette.borderSubtle,
          height: Platform.OS === 'ios' ? 84 : 64,
          paddingBottom: Platform.OS === 'ios' ? 24 : 10,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Hub',
          tabBarIcon: ({ color, size }) => <Ionicons name="diamond-outline" size={size - 2} color={color} />,
        }}
      />
      <Tabs.Screen
        name="ventures"
        options={{
          title: 'Ventures',
          tabBarIcon: ({ color, size }) => <Ionicons name="layers-outline" size={size - 2} color={color} />,
        }}
      />
      <Tabs.Screen
        name="goals"
        options={{
          title: 'Goals',
          tabBarIcon: ({ color, size }) => <Ionicons name="compass-outline" size={size - 2} color={color} />,
        }}
      />
      <Tabs.Screen
        name="wellbeing"
        options={{
          title: 'Well-being',
          tabBarIcon: ({ color, size }) => <Ionicons name="heart-outline" size={size - 2} color={color} />,
        }}
      />
      <Tabs.Screen
        name="social"
        options={{
          title: 'Social',
          tabBarIcon: ({ color, size }) => <Ionicons name="sparkles-outline" size={size - 2} color={color} />,
        }}
      />
    </Tabs>
  );
}
