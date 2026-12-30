import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  ButtonAccentId,
  ButtonStyleId,
  ClankSettings,
  DEFAULT_SETTINGS,
  loadSettings,
  saveSettings,
  SmoothnessId,
  ThemePresetId,
  TransitionEffectId,
} from '@/services/settingsStore';

export interface ThemePalette {
  id: ThemePresetId;
  name: string;
  description: string;
  isDark: boolean;
  background: string;
  surface: string;
  surfaceElevated: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  champagne: string;
  borderSubtle: string;
  borderAccent: string;
  headerGrad: [string, string];
  cardGrad: [string, string];
  deckBg: string;
}

export const THEME_PRESETS: Record<ThemePresetId, ThemePalette> = {
  'obsidian-plum': {
    id: 'obsidian-plum',
    name: 'Obsidian Plum',
    description: 'Signature lush Concilio · LA · NK blend',
    isDark: true,
    background: '#0D0A14',
    surface: '#161122',
    surfaceElevated: '#211933',
    textPrimary: '#F7F3EC',
    textSecondary: '#B8AFC9',
    textMuted: '#7F7594',
    champagne: '#EFE6D5',
    borderSubtle: 'rgba(239, 230, 213, 0.10)',
    borderAccent: 'rgba(157, 107, 255, 0.30)',
    headerGrad: ['#171024', '#0F0B18'],
    cardGrad: ['#241A3A', '#171126'],
    deckBg: '#130D20',
  },
  'royal-midnight': {
    id: 'royal-midnight',
    name: 'Royal Midnight',
    description: 'Deep sapphire executive navy & silver',
    isDark: true,
    background: '#080D1A',
    surface: '#10182C',
    surfaceElevated: '#182442',
    textPrimary: '#F1F5FF',
    textSecondary: '#A8B8D8',
    textMuted: '#6F82A8',
    champagne: '#E6ECFA',
    borderSubtle: 'rgba(230, 236, 250, 0.11)',
    borderAccent: 'rgba(110, 168, 255, 0.32)',
    headerGrad: ['#111C38', '#0A1021'],
    cardGrad: ['#162444', '#0E172E'],
    deckBg: '#0C1426',
  },
  'emerald-sovereign': {
    id: 'emerald-sovereign',
    name: 'Emerald Sovereign',
    description: 'Dark botanical forest & brushed gold',
    isDark: true,
    background: '#08120F',
    surface: '#10201B',
    surfaceElevated: '#183028',
    textPrimary: '#F3F2EA',
    textSecondary: '#A7C2B6',
    textMuted: '#6D8C7F',
    champagne: '#ECE4CA',
    borderSubtle: 'rgba(236, 228, 202, 0.11)',
    borderAccent: 'rgba(94, 214, 166, 0.30)',
    headerGrad: ['#12261F', '#091612'],
    cardGrad: ['#17332A', '#0E1E19'],
    deckBg: '#0B1A15',
  },
  'rose-velvet': {
    id: 'rose-velvet',
    name: 'Rose Velvet',
    description: 'Rich burgundy plum & warm rose gold',
    isDark: true,
    background: '#140910',
    surface: '#21101B',
    surfaceElevated: '#301727',
    textPrimary: '#FAF1F3',
    textSecondary: '#CCB0B8',
    textMuted: '#94737D',
    champagne: '#F2DCE0',
    borderSubtle: 'rgba(242, 220, 224, 0.11)',
    borderAccent: 'rgba(235, 138, 165, 0.32)',
    headerGrad: ['#291321', '#170B13'],
    cardGrad: ['#361A2C', '#200F1A'],
    deckBg: '#1C0D17',
  },
  'ivory-editorial': {
    id: 'ivory-editorial',
    name: 'Ivory Editorial',
    description: 'Warm luxury champagne light mode',
    isDark: false,
    background: '#F6F2EA',
    surface: '#FFFFFF',
    surfaceElevated: '#EFE9DC',
    textPrimary: '#1E1629',
    textSecondary: '#544A64',
    textMuted: '#7E748C',
    champagne: '#2A1D3D',
    borderSubtle: 'rgba(30, 22, 41, 0.10)',
    borderAccent: 'rgba(123, 66, 158, 0.28)',
    headerGrad: ['#FAF7F2', '#EFE8DC'],
    cardGrad: ['#FFFFFF', '#F2ECDF'],
    deckBg: '#EAE2D2',
  },
};

export interface ButtonAccentPreset {
  id: ButtonAccentId;
  name: string;
  primary: string;
  soft: string;
  rim: [string, string, string];
  onPrimary: string;
}

export const BUTTON_ACCENTS: Record<ButtonAccentId, ButtonAccentPreset> = {
  amethyst: {
    id: 'amethyst',
    name: 'Amethyst',
    primary: '#9D6BFF',
    soft: 'rgba(157, 107, 255, 0.18)',
    rim: ['#DEC8FF', '#8D58F5', '#341B69'],
    onPrimary: '#0D0A14',
  },
  champagne: {
    id: 'champagne',
    name: 'Champagne',
    primary: '#D4BC8E',
    soft: 'rgba(212, 188, 142, 0.18)',
    rim: ['#F7EBD0', '#C1A36C', '#4D3C1E'],
    onPrimary: '#0D0A14',
  },
  sapphire: {
    id: 'sapphire',
    name: 'Sapphire',
    primary: '#63A4FF',
    soft: 'rgba(99, 164, 255, 0.18)',
    rim: ['#CBE2FF', '#448AE8', '#153463'],
    onPrimary: '#08101E',
  },
  emerald: {
    id: 'emerald',
    name: 'Emerald',
    primary: '#4FD1A5',
    soft: 'rgba(79, 209, 165, 0.18)',
    rim: ['#C4F5E3', '#35A882', '#114232'],
    onPrimary: '#07140F',
  },
  rose: {
    id: 'rose',
    name: 'Rose Gold',
    primary: '#E88AA8',
    soft: 'rgba(232, 138, 168, 0.18)',
    rim: ['#FAD4DF', '#C96888', '#4F1E2E'],
    onPrimary: '#1A080F',
  },
  silver: {
    id: 'silver',
    name: 'Steel Silver',
    primary: '#C7CFD9',
    soft: 'rgba(199, 207, 217, 0.18)',
    rim: ['#F2F5F8', '#98A3B0', '#38404A'],
    onPrimary: '#0E1117',
  },
};

export const TRANSITION_OPTIONS: { id: TransitionEffectId; label: string; desc: string }[] = [
  { id: 'hangar-door', label: 'Hangar Doors + Jet', desc: 'Split steel doors part as the private jet climbs' },
  { id: 'cinematic-fade', label: 'Cinematic Fade', desc: 'Smooth cross-dissolve luxury curtain' },
  { id: 'slide-lift', label: 'Slide Lift', desc: 'Elevated vertical glide into the venture room' },
  { id: 'zoom-portal', label: 'Zoom Portal', desc: 'Depth-zoom portal expand from the emblem' },
  { id: 'instant', label: 'Instant (No Animation)', desc: 'Zero-delay direct switch' },
];

export const SMOOTHNESS_OPTIONS: { id: SmoothnessId; label: string; durationMs: number; desc: string }[] = [
  { id: 'silky', label: 'Silky (Lush)', durationMs: 780, desc: 'Unhurried, cinematic spring & glide' },
  { id: 'balanced', label: 'Balanced (Default)', durationMs: 520, desc: 'Smooth executive cadence' },
  { id: 'snappy', label: 'Snappy (Fast)', durationMs: 280, desc: 'Quick, responsive navigation' },
];

export const BUTTON_STYLE_OPTIONS: { id: ButtonStyleId; label: string; desc: string }[] = [
  { id: 'ps-dome', label: 'PS Controller Dome', desc: 'Deep recessed socket, glossy 3D dome cap' },
  { id: 'metallic-flat', label: 'Brushed Metallic', desc: 'Crisp bevel ring with flat executive disc' },
  { id: 'minimal-glass', label: 'Minimal Glass', desc: 'Ultra-clean frosted rim, subtle glow' },
];

interface ThemeContextValue {
  settings: ClankSettings;
  palette: ThemePalette;
  accent: ButtonAccentPreset;
  transitionDurationMs: number;
  updateSettings: (patch: Partial<ClankSettings>) => Promise<void>;
  refreshSettings: () => Promise<void>;
}

const ThemeContext = createContext<ThemeContextValue>({
  settings: DEFAULT_SETTINGS,
  palette: THEME_PRESETS['obsidian-plum'],
  accent: BUTTON_ACCENTS.amethyst,
  transitionDurationMs: 520,
  updateSettings: async () => {},
  refreshSettings: async () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<ClankSettings>(DEFAULT_SETTINGS);

  const refreshSettings = useCallback(async () => {
    const loaded = await loadSettings();
    setSettings(loaded);
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  const updateSettings = useCallback(async (patch: Partial<ClankSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next).catch(() => {});
      return next;
    });
  }, []);

  const palette = THEME_PRESETS[settings.themePreset] ?? THEME_PRESETS['obsidian-plum'];
  const accent = BUTTON_ACCENTS[settings.buttonAccent] ?? BUTTON_ACCENTS.amethyst;
  const smooth =
    SMOOTHNESS_OPTIONS.find((s) => s.id === settings.smoothness) ?? SMOOTHNESS_OPTIONS[1];

  return (
    <ThemeContext.Provider
      value={{
        settings,
        palette,
        accent,
        transitionDurationMs: smooth.durationMs,
        updateSettings,
        refreshSettings,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useClankTheme() {
  return useContext(ThemeContext);
}
