import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  AIProvider,
  ClankSettings,
  DEFAULT_SETTINGS,
  loadApiKey,
  loadSettings,
  loadWebSearchKey,
  PROVIDER_DEFAULT_MODELS,
  saveApiKey,
  saveSettings,
  saveWebSearchKey,
} from '@/services/settingsStore';
import { BRANDS } from '@/data/brands';
import { clankTheme } from '@/theme/clankTheme';

const PROVIDERS: { id: AIProvider; label: string; hint: string }[] = [
  { id: 'live-web', label: 'Live Web', hint: 'No key · RSS + DDG + Wiki' },
  { id: 'gemini', label: 'Gemini', hint: 'Google AI + Search Grounding' },
  { id: 'openai', label: 'OpenAI', hint: 'GPT models + Live Web' },
  { id: 'anthropic', label: 'Claude', hint: 'Anthropic + Live Web' },
  { id: 'custom', label: 'Custom', hint: 'Any OpenAI-compatible URL' },
];

export default function SettingsScreen() {
  const [settings, setSettings] = useState<ClankSettings>(DEFAULT_SETTINGS);
  const [apiKey, setApiKey] = useState('');
  const [searchKey, setSearchKey] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const [s, key, skey] = await Promise.all([
        loadSettings(),
        loadApiKey(),
        loadWebSearchKey(),
      ]);
      setSettings(s);
      setApiKey(key);
      setSearchKey(skey);
    })();
  }, []);

  const selectProvider = (provider: AIProvider) => {
    setSettings((prev) => ({
      ...prev,
      aiProvider: provider,
      aiModel: PROVIDER_DEFAULT_MODELS[provider],
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await Promise.all([
        saveSettings(settings),
        saveApiKey(apiKey),
        saveWebSearchKey(searchKey),
      ]);
      Alert.alert('Saved', 'CLANK settings and secure keys updated on this device.');
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.banner}>
        <Image
          source={require('../assets/brands/clank-jet-icon.png')}
          resizeMode="contain"
          style={styles.jetIcon}
        />
        <View style={{ flex: 1 }}>
          <Text style={styles.bannerTitle}>CLANK v2.0</Text>
          <Text style={styles.bannerSub}>
            Live market feeds, web-grounded AI strategists & hangar transitions
          </Text>
        </View>
      </View>

      {/* AI Strategist Engine */}
      <View style={styles.card}>
        <View style={styles.cardHead}>
          <Ionicons name="globe-outline" size={18} color={clankTheme.colors.primary} />
          <Text style={styles.cardTitle}>Live AI Strategist Engine</Text>
        </View>
        <Text style={styles.helper}>
          All three venture agents search the live internet for news, issues, and current affairs. Add an API key below for full LLM synthesis stored securely on this device.
        </Text>

        <View style={styles.providerGrid}>
          {PROVIDERS.map((p) => {
            const active = settings.aiProvider === p.id;
            return (
              <Pressable
                key={p.id}
                onPress={() => selectProvider(p.id)}
                style={[styles.providerChip, active && styles.providerChipActive]}
              >
                <Text style={[styles.providerLabel, active && styles.providerLabelActive]}>
                  {p.label}
                </Text>
                <Text style={styles.providerHint} numberOfLines={1}>
                  {p.hint}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {settings.aiProvider !== 'live-web' && (
          <>
            <Text style={styles.label}>API Key (Encrypted on device)</Text>
            <TextInput
              value={apiKey}
              onChangeText={setApiKey}
              placeholder="Paste your provider API key"
              placeholderTextColor={clankTheme.colors.textMuted}
              secureTextEntry
              autoCapitalize="none"
              style={styles.input}
            />

            <Text style={styles.label}>Model</Text>
            <TextInput
              value={settings.aiModel}
              onChangeText={(t) => setSettings((s) => ({ ...s, aiModel: t }))}
              placeholder={PROVIDER_DEFAULT_MODELS[settings.aiProvider]}
              placeholderTextColor={clankTheme.colors.textMuted}
              autoCapitalize="none"
              style={styles.input}
            />

            {settings.aiProvider === 'custom' && (
              <>
                <Text style={styles.label}>Custom OpenAI-Compatible Endpoint URL</Text>
                <TextInput
                  value={settings.customEndpoint}
                  onChangeText={(t) => setSettings((s) => ({ ...s, customEndpoint: t }))}
                  placeholder="https://api.example.com/v1/chat/completions"
                  placeholderTextColor={clankTheme.colors.textMuted}
                  autoCapitalize="none"
                  style={styles.input}
                />
              </>
            )}

            {settings.aiProvider === 'gemini' && (
              <View style={styles.switchRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.switchLabel}>Google Search Grounding</Text>
                  <Text style={styles.switchSub}>Enable Gemini native real-time web lookup</Text>
                </View>
                <Switch
                  value={settings.enableWebGrounding}
                  onValueChange={(v) => setSettings((s) => ({ ...s, enableWebGrounding: v }))}
                  trackColor={{ true: clankTheme.colors.primary, false: '#2F2642' }}
                  thumbColor={clankTheme.colors.champagne}
                />
              </View>
            )}
          </>
        )}

        <Text style={styles.label}>Optional Serper.dev Web Search Key</Text>
        <TextInput
          value={searchKey}
          onChangeText={setSearchKey}
          placeholder="Optional — enhances live global search snippets"
          placeholderTextColor={clankTheme.colors.textMuted}
          secureTextEntry
          autoCapitalize="none"
          style={styles.input}
        />
      </View>

      {/* Live Feeds */}
      <View style={styles.card}>
        <View style={styles.cardHead}>
          <Ionicons name="newspaper-outline" size={18} color={clankTheme.colors.goldMuted} />
          <Text style={styles.cardTitle}>Daily Internet Data Feeds</Text>
        </View>
        <Text style={styles.label}>Live News Slider Topic Query</Text>
        <TextInput
          value={settings.newsTopic}
          onChangeText={(t) => setSettings((s) => ({ ...s, newsTopic: t }))}
          placeholder="India business economy markets global affairs"
          placeholderTextColor={clankTheme.colors.textMuted}
          style={styles.input}
        />

        <Text style={styles.label}>BSE Ticker Auto-Refresh (seconds)</Text>
        <TextInput
          value={String(settings.bseAutoRefreshSec)}
          onChangeText={(t) => {
            const num = Math.max(15, parseInt(t.replace(/[^0-9]/g, ''), 10) || 60);
            setSettings((s) => ({ ...s, bseAutoRefreshSec: num }));
          }}
          keyboardType="number-pad"
          style={styles.input}
        />
      </View>

      {/* Experience */}
      <View style={styles.card}>
        <View style={styles.cardHead}>
          <Ionicons name="airplane-outline" size={18} color={clankTheme.colors.success} />
          <Text style={styles.cardTitle}>Controls & Transitions</Text>
        </View>

        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.switchLabel}>Door & Jet Takeoff Transition</Text>
            <Text style={styles.switchSub}>Play split-door flight effect on venture buttons</Text>
          </View>
          <Switch
            value={settings.enableDoorTransition}
            onValueChange={(v) => setSettings((s) => ({ ...s, enableDoorTransition: v }))}
            trackColor={{ true: clankTheme.colors.primary, false: '#2F2642' }}
            thumbColor={clankTheme.colors.champagne}
          />
        </View>

        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.switchLabel}>Physical Button Haptics</Text>
            <Text style={styles.switchSub}>Tactile controller press vibration</Text>
          </View>
          <Switch
            value={settings.enableHaptics}
            onValueChange={(v) => setSettings((s) => ({ ...s, enableHaptics: v }))}
            trackColor={{ true: clankTheme.colors.primary, false: '#2F2642' }}
            thumbColor={clankTheme.colors.champagne}
          />
        </View>
      </View>

      {/* Agent Roster */}
      <View style={styles.card}>
        <View style={styles.cardHead}>
          <Ionicons name="sparkles-outline" size={18} color={clankTheme.colors.primary} />
          <Text style={styles.cardTitle}>Venture AI Agents</Text>
        </View>
        {BRANDS.map((b) => (
          <View key={b.slug} style={styles.agentRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.agentBrand}>{b.name}</Text>
              <Text style={styles.agentName}>
                {b.agentName} · {b.agentConfirmed ? 'Confirmed' : 'Pending final name'}
              </Text>
            </View>
            <View
              style={[
                styles.statusPill,
                {
                  backgroundColor: b.agentConfirmed
                    ? 'rgba(94, 214, 166, 0.14)'
                    : 'rgba(233, 186, 104, 0.14)',
                },
              ]}
            >
              <Text
                style={{
                  color: b.agentConfirmed ? clankTheme.colors.success : clankTheme.colors.warning,
                  fontSize: 10.5,
                  fontWeight: '700',
                }}
              >
                {b.agentConfirmed ? 'Active' : 'TBD'}
              </Text>
            </View>
          </View>
        ))}
      </View>

      <Pressable onPress={handleSave} disabled={saving} style={styles.saveBtn}>
        <Ionicons name="shield-checkmark-outline" size={18} color="#0D0A14" />
        <Text style={styles.saveText}>{saving ? 'Saving…' : 'Save Settings'}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: clankTheme.colors.background },
  content: { padding: 18, gap: 16, paddingBottom: 42 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: clankTheme.colors.surface,
    borderRadius: clankTheme.radius.lg,
    borderWidth: 1,
    borderColor: clankTheme.colors.borderAccent,
    padding: 16,
  },
  jetIcon: { width: 52, height: 52 },
  bannerTitle: { color: clankTheme.colors.champagne, fontSize: 18, fontWeight: '700', letterSpacing: 1 },
  bannerSub: { color: clankTheme.colors.textSecondary, fontSize: 12, marginTop: 2, lineHeight: 17 },
  card: {
    backgroundColor: clankTheme.colors.surface,
    borderRadius: clankTheme.radius.lg,
    borderWidth: 1,
    borderColor: clankTheme.colors.borderSubtle,
    padding: 16,
    gap: 12,
  },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { color: clankTheme.colors.textPrimary, fontSize: 15.5, fontWeight: '700' },
  helper: { color: clankTheme.colors.textSecondary, fontSize: 12, lineHeight: 18 },
  providerGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  providerChip: {
    width: '48%',
    backgroundColor: clankTheme.colors.surfaceElevated,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: clankTheme.colors.borderSubtle,
    padding: 10,
    gap: 2,
  },
  providerChipActive: {
    borderColor: clankTheme.colors.primary,
    backgroundColor: clankTheme.colors.primarySoft,
  },
  providerLabel: { color: clankTheme.colors.textPrimary, fontSize: 13, fontWeight: '700' },
  providerLabelActive: { color: clankTheme.colors.champagne },
  providerHint: { color: clankTheme.colors.textMuted, fontSize: 10 },
  label: { color: clankTheme.colors.goldMuted, fontSize: 11.5, fontWeight: '700', marginTop: 2 },
  input: {
    backgroundColor: clankTheme.colors.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: clankTheme.colors.borderSubtle,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: clankTheme.colors.textPrimary,
    fontSize: 13,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 4,
  },
  switchLabel: { color: clankTheme.colors.textPrimary, fontSize: 13.5, fontWeight: '600' },
  switchSub: { color: clankTheme.colors.textMuted, fontSize: 11.5, marginTop: 1 },
  agentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: clankTheme.colors.surfaceElevated,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
  },
  agentBrand: { color: clankTheme.colors.textPrimary, fontSize: 13.5, fontWeight: '700' },
  agentName: { color: clankTheme.colors.textSecondary, fontSize: 11.5, marginTop: 1 },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: clankTheme.radius.pill },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: clankTheme.colors.champagne,
    borderRadius: clankTheme.radius.pill,
    paddingVertical: 14,
  },
  saveText: { color: '#0D0A14', fontSize: 15, fontWeight: '800', letterSpacing: 0.5 },
});
