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
  ButtonAccentId,
  ClankSettings,
  loadApiKey,
  loadWebSearchKey,
  PROVIDER_DEFAULT_MODELS,
  saveApiKey,
  saveWebSearchKey,
  ThemePresetId,
} from '@/services/settingsStore';
import {
  BUTTON_ACCENTS,
  BUTTON_STYLE_OPTIONS,
  SMOOTHNESS_OPTIONS,
  THEME_PRESETS,
  TRANSITION_OPTIONS,
  useClankTheme,
} from '@/context/ThemeContext';
import { BRANDS } from '@/data/brands';

const PROVIDERS: { id: AIProvider; label: string; hint: string }[] = [
  { id: 'live-web', label: 'Live Web', hint: 'No key · RSS + DDG + Wiki' },
  { id: 'gemini', label: 'Gemini', hint: 'Google AI + Search Grounding' },
  { id: 'openai', label: 'OpenAI', hint: 'GPT models + Live Web' },
  { id: 'anthropic', label: 'Claude', hint: 'Anthropic + Live Web' },
  { id: 'custom', label: 'Custom', hint: 'Any OpenAI-compatible URL' },
];

function RadioRow({
  selected,
  label,
  desc,
  swatch,
  onPress,
}: {
  selected: boolean;
  label: string;
  desc?: string;
  swatch?: string;
  onPress: () => void;
}) {
  const { palette, accent } = useClankTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.radioRow,
        {
          backgroundColor: selected ? accent.soft : palette.surfaceElevated,
          borderColor: selected ? accent.primary : palette.borderSubtle,
        },
      ]}
    >
      <View
        style={[
          styles.radioOuter,
          { borderColor: selected ? accent.primary : palette.textMuted },
        ]}
      >
        {selected && <View style={[styles.radioInner, { backgroundColor: accent.primary }]} />}
      </View>
      {swatch ? <View style={[styles.swatchDot, { backgroundColor: swatch }]} /> : null}
      <View style={{ flex: 1 }}>
        <Text style={[styles.radioLabel, { color: palette.textPrimary }]}>{label}</Text>
        {desc ? <Text style={[styles.radioDesc, { color: palette.textMuted }]}>{desc}</Text> : null}
      </View>
    </Pressable>
  );
}

export default function SettingsScreen() {
  const { settings, palette, accent, updateSettings } = useClankTheme();
  const [draft, setDraft] = useState<ClankSettings>(settings);
  const [apiKey, setApiKey] = useState('');
  const [searchKey, setSearchKey] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  useEffect(() => {
    (async () => {
      const [key, skey] = await Promise.all([loadApiKey(), loadWebSearchKey()]);
      setApiKey(key);
      setSearchKey(skey);
    })();
  }, []);

  const applyInstant = (patch: Partial<ClankSettings>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    updateSettings(patch).catch(() => {});
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await Promise.all([
        updateSettings(draft),
        saveApiKey(apiKey),
        saveWebSearchKey(searchKey),
      ]);
      Alert.alert('Saved', 'CLANK v3 theme, animations, Concilio webhooks & secure keys updated.');
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.banner, { backgroundColor: palette.surface, borderColor: palette.borderAccent }]}>
        <Image
          source={require('../assets/brands/clank-jet-icon.png')}
          resizeMode="contain"
          style={styles.jetIcon}
        />
        <View style={{ flex: 1 }}>
          <Text style={[styles.bannerTitle, { color: palette.champagne }]}>CLANK v3.0 · Good Lock Studio</Text>
          <Text style={[styles.bannerSub, { color: palette.textSecondary }]}>
            Customize themes, button styles, transitions, Concilio automation & live AI
          </Text>
        </View>
      </View>

      {/* Theme Presets (Radio buttons — live instant apply!) */}
      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.borderSubtle }]}>
        <View style={styles.cardHead}>
          <Ionicons name="color-palette-outline" size={18} color={accent.primary} />
          <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>App Theme</Text>
        </View>
        {(Object.keys(THEME_PRESETS) as ThemePresetId[]).map((id) => {
          const t = THEME_PRESETS[id];
          return (
            <RadioRow
              key={id}
              selected={settings.themePreset === id}
              label={t.name}
              desc={t.description}
              swatch={t.background}
              onPress={() => applyInstant({ themePreset: id })}
            />
          );
        })}
      </View>

      {/* Button Colors */}
      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.borderSubtle }]}>
        <View style={styles.cardHead}>
          <Ionicons name="radio-button-on-outline" size={18} color={accent.primary} />
          <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>Button Color Accent</Text>
        </View>
        <View style={styles.swatchGrid}>
          {(Object.keys(BUTTON_ACCENTS) as ButtonAccentId[]).map((id) => {
            const b = BUTTON_ACCENTS[id];
            const selected = settings.buttonAccent === id;
            return (
              <Pressable
                key={id}
                onPress={() => applyInstant({ buttonAccent: id })}
                style={[
                  styles.swatchCard,
                  {
                    backgroundColor: selected ? b.soft : palette.surfaceElevated,
                    borderColor: selected ? b.primary : palette.borderSubtle,
                  },
                ]}
              >
                <View style={[styles.swatchCircle, { backgroundColor: b.primary }]} />
                <Text style={{ color: palette.textPrimary, fontSize: 12, fontWeight: '700' }}>
                  {b.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Button Style */}
      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.borderSubtle }]}>
        <View style={styles.cardHead}>
          <Ionicons name="game-controller-outline" size={18} color={accent.primary} />
          <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>Venture Button Style</Text>
        </View>
        {BUTTON_STYLE_OPTIONS.map((opt) => (
          <RadioRow
            key={opt.id}
            selected={settings.buttonStyle === opt.id}
            label={opt.label}
            desc={opt.desc}
            onPress={() => applyInstant({ buttonStyle: opt.id })}
          />
        ))}
      </View>

      {/* Transition Effects */}
      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.borderSubtle }]}>
        <View style={styles.cardHead}>
          <Ionicons name="airplane-outline" size={18} color={accent.primary} />
          <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>Transition Effect</Text>
        </View>
        {TRANSITION_OPTIONS.map((opt) => (
          <RadioRow
            key={opt.id}
            selected={settings.transitionEffect === opt.id}
            label={opt.label}
            desc={opt.desc}
            onPress={() => applyInstant({ transitionEffect: opt.id, enableDoorTransition: opt.id !== 'instant' })}
          />
        ))}
      </View>

      {/* Smoothness / Animation Speed */}
      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.borderSubtle }]}>
        <View style={styles.cardHead}>
          <Ionicons name="speedometer-outline" size={18} color={accent.primary} />
          <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>Animation Smoothness & Speed</Text>
        </View>
        {SMOOTHNESS_OPTIONS.map((opt) => (
          <RadioRow
            key={opt.id}
            selected={settings.smoothness === opt.id}
            label={opt.label}
            desc={opt.desc}
            onPress={() => applyInstant({ smoothness: opt.id })}
          />
        ))}
        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.switchLabel, { color: palette.textPrimary }]}>Button Haptics</Text>
            <Text style={[styles.switchSub, { color: palette.textMuted }]}>Tactile vibration on controller press</Text>
          </View>
          <Switch
            value={settings.enableHaptics}
            onValueChange={(v) => applyInstant({ enableHaptics: v })}
            trackColor={{ true: accent.primary, false: '#2F2642' }}
            thumbColor={palette.champagne}
          />
        </View>
      </View>

      {/* Concilio Automation Endpoints */}
      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.borderSubtle }]}>
        <View style={styles.cardHead}>
          <Ionicons name="link-outline" size={18} color={accent.primary} />
          <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>Concilio Automation Links</Text>
        </View>
        <Text style={[styles.label, { color: accent.primary }]}>BD Tracker Google Sheet URL</Text>
        <TextInput
          value={draft.concilioSheetUrl}
          onChangeText={(t) => setDraft((s) => ({ ...s, concilioSheetUrl: t }))}
          placeholder="https://docs.google.com/spreadsheets/d/..."
          placeholderTextColor={palette.textMuted}
          autoCapitalize="none"
          style={[styles.input, { color: palette.textPrimary, backgroundColor: palette.background, borderColor: palette.borderSubtle }]}
        />
        <Text style={[styles.label, { color: accent.primary }]}>LinkedIn Auto-Post Webhook (Power Automate / Make)</Text>
        <TextInput
          value={draft.linkedinWebhookUrl}
          onChangeText={(t) => setDraft((s) => ({ ...s, linkedinWebhookUrl: t }))}
          placeholder="https://prod-xx.logic.azure.com/..."
          placeholderTextColor={palette.textMuted}
          autoCapitalize="none"
          style={[styles.input, { color: palette.textPrimary, backgroundColor: palette.background, borderColor: palette.borderSubtle }]}
        />
        <Text style={[styles.label, { color: accent.primary }]}>Accountant Power Automate Export Webhook</Text>
        <TextInput
          value={draft.powerAutomateWebhookUrl}
          onChangeText={(t) => setDraft((s) => ({ ...s, powerAutomateWebhookUrl: t }))}
          placeholder="https://prod-xx.logic.azure.com/..."
          placeholderTextColor={palette.textMuted}
          autoCapitalize="none"
          style={[styles.input, { color: palette.textPrimary, backgroundColor: palette.background, borderColor: palette.borderSubtle }]}
        />
      </View>

      {/* Live AI Strategist Engine */}
      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.borderSubtle }]}>
        <View style={styles.cardHead}>
          <Ionicons name="globe-outline" size={18} color={accent.primary} />
          <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>Live AI Strategist Engine</Text>
        </View>
        <View style={styles.providerGrid}>
          {PROVIDERS.map((p) => {
            const active = draft.aiProvider === p.id;
            return (
              <Pressable
                key={p.id}
                onPress={() =>
                  setDraft((prev) => ({
                    ...prev,
                    aiProvider: p.id,
                    aiModel: PROVIDER_DEFAULT_MODELS[p.id],
                  }))
                }
                style={[
                  styles.providerChip,
                  {
                    backgroundColor: active ? accent.soft : palette.surfaceElevated,
                    borderColor: active ? accent.primary : palette.borderSubtle,
                  },
                ]}
              >
                <Text style={{ color: palette.textPrimary, fontSize: 12.5, fontWeight: '700' }}>
                  {p.label}
                </Text>
                <Text style={{ color: palette.textMuted, fontSize: 10 }} numberOfLines={1}>
                  {p.hint}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {draft.aiProvider !== 'live-web' && (
          <>
            <Text style={[styles.label, { color: accent.primary }]}>API Key (Encrypted on device)</Text>
            <TextInput
              value={apiKey}
              onChangeText={setApiKey}
              placeholder="Paste your provider API key"
              placeholderTextColor={palette.textMuted}
              secureTextEntry
              autoCapitalize="none"
              style={[styles.input, { color: palette.textPrimary, backgroundColor: palette.background, borderColor: palette.borderSubtle }]}
            />
            <Text style={[styles.label, { color: accent.primary }]}>Model</Text>
            <TextInput
              value={draft.aiModel}
              onChangeText={(t) => setDraft((s) => ({ ...s, aiModel: t }))}
              placeholder={PROVIDER_DEFAULT_MODELS[draft.aiProvider]}
              placeholderTextColor={palette.textMuted}
              autoCapitalize="none"
              style={[styles.input, { color: palette.textPrimary, backgroundColor: palette.background, borderColor: palette.borderSubtle }]}
            />
          </>
        )}

        <Text style={[styles.label, { color: accent.primary }]}>Optional Serper.dev Web Search Key</Text>
        <TextInput
          value={searchKey}
          onChangeText={setSearchKey}
          placeholder="Optional — enhances live global search snippets"
          placeholderTextColor={palette.textMuted}
          secureTextEntry
          autoCapitalize="none"
          style={[styles.input, { color: palette.textPrimary, backgroundColor: palette.background, borderColor: palette.borderSubtle }]}
        />
      </View>

      {/* Live Feeds */}
      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.borderSubtle }]}>
        <View style={styles.cardHead}>
          <Ionicons name="newspaper-outline" size={18} color={accent.primary} />
          <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>Daily Internet Data Feeds</Text>
        </View>
        <Text style={[styles.label, { color: accent.primary }]}>Live News Slider Query</Text>
        <TextInput
          value={draft.newsTopic}
          onChangeText={(t) => setDraft((s) => ({ ...s, newsTopic: t }))}
          placeholder="India business economy markets global affairs"
          placeholderTextColor={palette.textMuted}
          style={[styles.input, { color: palette.textPrimary, backgroundColor: palette.background, borderColor: palette.borderSubtle }]}
        />
        <Text style={[styles.label, { color: accent.primary }]}>BSE Ticker Auto-Refresh (seconds)</Text>
        <TextInput
          value={String(draft.bseAutoRefreshSec)}
          onChangeText={(t) => {
            const num = Math.max(15, parseInt(t.replace(/[^0-9]/g, ''), 10) || 60);
            setDraft((s) => ({ ...s, bseAutoRefreshSec: num }));
          }}
          keyboardType="number-pad"
          style={[styles.input, { color: palette.textPrimary, backgroundColor: palette.background, borderColor: palette.borderSubtle }]}
        />
      </View>

      {/* Agent Roster */}
      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.borderSubtle }]}>
        <View style={styles.cardHead}>
          <Ionicons name="sparkles-outline" size={18} color={accent.primary} />
          <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>Venture AI Agents</Text>
        </View>
        {BRANDS.map((b) => (
          <View key={b.slug} style={[styles.agentRow, { backgroundColor: palette.surfaceElevated }]}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: palette.textPrimary, fontSize: 13.5, fontWeight: '700' }}>{b.name}</Text>
              <Text style={{ color: palette.textSecondary, fontSize: 11.5 }}>
                {b.agentName} · {b.agentConfirmed ? 'Confirmed' : 'Pending final name'}
              </Text>
            </View>
          </View>
        ))}
      </View>

      <Pressable onPress={handleSave} disabled={saving} style={[styles.saveBtn, { backgroundColor: accent.primary }]}>
        <Ionicons name="shield-checkmark-outline" size={18} color={accent.onPrimary} />
        <Text style={{ color: accent.onPrimary, fontSize: 15, fontWeight: '800' }}>
          {saving ? 'Saving…' : 'Save Keys & Automation Settings'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 18, gap: 15, paddingBottom: 42 },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 20, borderWidth: 1, padding: 15 },
  jetIcon: { width: 52, height: 52 },
  bannerTitle: { fontSize: 16.5, fontWeight: '800' },
  bannerSub: { fontSize: 12, marginTop: 2, lineHeight: 17 },
  card: { borderRadius: 18, borderWidth: 1, padding: 15, gap: 10 },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 },
  cardTitle: { fontSize: 15, fontWeight: '700' },
  radioRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 11, borderRadius: 13, borderWidth: 1 },
  radioOuter: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioInner: { width: 9, height: 9, borderRadius: 4.5 },
  swatchDot: { width: 18, height: 18, borderRadius: 6, borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)' },
  radioLabel: { fontSize: 13, fontWeight: '700' },
  radioDesc: { fontSize: 11, marginTop: 1 },
  swatchGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  swatchCard: { width: '48%', flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: 12, borderWidth: 1 },
  swatchCircle: { width: 18, height: 18, borderRadius: 9 },
  providerGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  providerChip: { width: '48%', borderRadius: 12, borderWidth: 1, padding: 10, gap: 2 },
  label: { fontSize: 11.5, fontWeight: '700', marginTop: 2 },
  input: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10, fontSize: 12.5 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 6 },
  switchLabel: { fontSize: 13, fontWeight: '600' },
  switchSub: { fontSize: 11 },
  agentRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12 },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 999, paddingVertical: 14 },
});
