import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

export type AIProvider = 'live-web' | 'gemini' | 'openai' | 'anthropic' | 'custom';
export type ThemePresetId =
  | 'obsidian-plum'
  | 'royal-midnight'
  | 'emerald-sovereign'
  | 'rose-velvet'
  | 'ivory-editorial';
export type ButtonAccentId =
  | 'amethyst'
  | 'champagne'
  | 'sapphire'
  | 'emerald'
  | 'rose'
  | 'silver';
export type TransitionEffectId =
  | 'hangar-door'
  | 'cinematic-fade'
  | 'slide-lift'
  | 'zoom-portal'
  | 'instant';
export type SmoothnessId = 'silky' | 'balanced' | 'snappy';
export type ButtonStyleId = 'ps-dome' | 'metallic-flat' | 'minimal-glass';

export interface ClankSettings {
  aiProvider: AIProvider;
  aiModel: string;
  customEndpoint: string;
  newsTopic: string;
  enableDoorTransition: boolean;
  enableHaptics: boolean;
  bseAutoRefreshSec: number;
  enableWebGrounding: boolean;

  // Good Lock-style customization
  themePreset: ThemePresetId;
  buttonAccent: ButtonAccentId;
  transitionEffect: TransitionEffectId;
  smoothness: SmoothnessId;
  buttonStyle: ButtonStyleId;

  // Concilio automation endpoints
  concilioSheetUrl: string;
  linkedinWebhookUrl: string;
  powerAutomateWebhookUrl: string;
  googleCalendarEmail: string;
}

export const DEFAULT_SETTINGS: ClankSettings = {
  aiProvider: 'live-web',
  aiModel: 'gemini-2.5-flash',
  customEndpoint: '',
  newsTopic: 'India business economy markets global affairs',
  enableDoorTransition: true,
  enableHaptics: true,
  bseAutoRefreshSec: 60,
  enableWebGrounding: true,

  themePreset: 'obsidian-plum',
  buttonAccent: 'amethyst',
  transitionEffect: 'hangar-door',
  smoothness: 'balanced',
  buttonStyle: 'ps-dome',

  concilioSheetUrl: '',
  linkedinWebhookUrl: '',
  powerAutomateWebhookUrl: '',
  googleCalendarEmail: '',
};

export const PROVIDER_DEFAULT_MODELS: Record<AIProvider, string> = {
  'live-web': 'Live Web Research',
  gemini: 'gemini-2.5-flash',
  openai: 'gpt-4o-mini',
  anthropic: 'claude-sonnet-4-20250514',
  custom: 'gpt-4o-mini',
};

const SETTINGS_KEY = '@clank/settings/v2';
const API_KEY_SECURE = 'clank_ai_api_key_v2';
const SEARCH_KEY_SECURE = 'clank_web_search_key_v2';

export async function loadSettings(): Promise<ClankSettings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export async function saveSettings(next: ClankSettings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
}

async function getSecret(key: string): Promise<string> {
  try {
    if (Platform.OS === 'web') {
      return (await AsyncStorage.getItem(`@clank_sec/${key}`)) ?? '';
    }
    return (await SecureStore.getItemAsync(key)) ?? '';
  } catch {
    return '';
  }
}

async function setSecret(key: string, value: string): Promise<void> {
  const clean = value.trim();
  if (Platform.OS === 'web') {
    if (clean) await AsyncStorage.setItem(`@clank_sec/${key}`, clean);
    else await AsyncStorage.removeItem(`@clank_sec/${key}`);
    return;
  }
  if (clean) await SecureStore.setItemAsync(key, clean);
  else await SecureStore.deleteItemAsync(key);
}

export async function loadApiKey(): Promise<string> {
  return getSecret(API_KEY_SECURE);
}

export async function saveApiKey(value: string): Promise<void> {
  return setSecret(API_KEY_SECURE, value);
}

export async function loadWebSearchKey(): Promise<string> {
  return getSecret(SEARCH_KEY_SECURE);
}

export async function saveWebSearchKey(value: string): Promise<void> {
  return setSecret(SEARCH_KEY_SECURE, value);
}
