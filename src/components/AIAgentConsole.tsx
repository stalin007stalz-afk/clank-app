import React, { useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { BrandConfig } from '@/data/brands';
import { runLiveAgentQuery, WebSource } from '@/services/aiAgentService';
import { clankTheme } from '@/theme/clankTheme';

interface Message {
  id: string;
  role: 'agent' | 'user';
  text: string;
  sources?: WebSource[];
  modeLabel?: string;
}

export function AIAgentConsole({ brand }: { brand: BrandConfig }) {
  const router = useRouter();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      role: 'agent',
      text: brand.agentGreeting,
      modeLabel: 'Live Internet Ready',
    },
  ]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await runLiveAgentQuery(brand, trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'agent',
          text: response.text,
          sources: response.sources,
          modeLabel: response.modeLabel,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'agent',
          text: `Unable to reach the live web right now: ${
            err instanceof Error ? err.message : 'Network error'
          }`,
          modeLabel: 'Offline',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: brand.softTint, borderColor: brand.accent }]}>
          <Ionicons name="globe" size={18} color={brand.accent} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{brand.agentName}</Text>
          <Text style={styles.role}>{brand.agentTitle}</Text>
        </View>
        <Pressable onPress={() => router.push('/settings')} style={styles.liveBadge}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>Live</Text>
          <Ionicons name="settings-outline" size={11} color={clankTheme.colors.success} />
        </Pressable>
      </View>

      <View style={styles.messages}>
        {messages.map((m) => (
          <View
            key={m.id}
            style={[
              styles.bubble,
              m.role === 'user' ? styles.userBubble : styles.agentBubble,
            ]}
          >
            {m.role === 'agent' && m.modeLabel ? (
              <Text style={[styles.modeTag, { color: brand.accent }]}>{m.modeLabel}</Text>
            ) : null}
            <Text style={m.role === 'user' ? styles.userText : styles.agentText}>{m.text}</Text>
            {m.sources && m.sources.length > 0 && (
              <View style={styles.sourcesWrap}>
                <Text style={styles.sourcesLabel}>Live Web Sources</Text>
                <View style={styles.sourceChips}>
                  {m.sources.slice(0, 4).map((s, idx) => (
                    <Pressable
                      key={`${s.url}-${idx}`}
                      onPress={() => s.url && Linking.openURL(s.url).catch(() => {})}
                      style={styles.sourceChip}
                    >
                      <Ionicons name="link-outline" size={11} color={clankTheme.colors.goldMuted} />
                      <Text style={styles.sourceChipText} numberOfLines={1}>
                        {s.origin}: {s.title}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}
          </View>
        ))}
        {loading && (
          <View style={[styles.bubble, styles.agentBubble, styles.loadingRow]}>
            <ActivityIndicator size="small" color={brand.accent} />
            <Text style={styles.loadingText}>
              {brand.agentName} is searching live news, global affairs & web sources…
            </Text>
          </View>
        )}
      </View>

      <View style={styles.promptRow}>
        {brand.agentQuickPrompts.map((p) => (
          <Pressable
            key={p}
            onPress={() => sendMessage(p)}
            style={[styles.promptChip, { borderColor: brand.accent }]}
          >
            <Text style={[styles.promptText, { color: clankTheme.colors.champagne }]}>{p}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.inputRow}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder={`Ask ${brand.agentName} anything live from the web...`}
          placeholderTextColor={clankTheme.colors.textMuted}
          style={styles.input}
          onSubmitEditing={() => sendMessage(input)}
          editable={!loading}
        />
        <Pressable
          onPress={() => sendMessage(input)}
          disabled={loading}
          style={[styles.sendBtn, { backgroundColor: brand.accent, opacity: loading ? 0.5 : 1 }]}
        >
          <Ionicons name="arrow-up" size={18} color="#0D0A14" />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: clankTheme.colors.surface,
    borderRadius: clankTheme.radius.lg,
    borderWidth: 1,
    borderColor: clankTheme.colors.borderAccent,
    padding: 16,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  name: {
    color: clankTheme.colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  role: {
    color: clankTheme.colors.textSecondary,
    fontSize: 12,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(94, 214, 166, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: clankTheme.radius.pill,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: clankTheme.colors.success,
  },
  liveText: {
    color: clankTheme.colors.success,
    fontSize: 11,
    fontWeight: '700',
  },
  messages: {
    gap: 10,
  },
  bubble: {
    padding: 12,
    borderRadius: 14,
    maxWidth: '95%',
    gap: 6,
  },
  agentBubble: {
    alignSelf: 'flex-start',
    backgroundColor: clankTheme.colors.surfaceElevated,
    borderWidth: 1,
    borderColor: clankTheme.colors.borderSubtle,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: clankTheme.colors.primarySoft,
    borderWidth: 1,
    borderColor: clankTheme.colors.borderAccent,
  },
  modeTag: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  agentText: {
    color: clankTheme.colors.textPrimary,
    fontSize: 13.5,
    lineHeight: 20,
  },
  userText: {
    color: clankTheme.colors.champagne,
    fontSize: 13.5,
    lineHeight: 20,
  },
  sourcesWrap: {
    marginTop: 4,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: clankTheme.colors.borderSubtle,
    gap: 6,
  },
  sourcesLabel: {
    color: clankTheme.colors.goldMuted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  sourceChips: {
    gap: 5,
  },
  sourceChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(13, 10, 20, 0.55)',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: clankTheme.colors.borderSubtle,
  },
  sourceChipText: {
    flex: 1,
    color: clankTheme.colors.textSecondary,
    fontSize: 11,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  loadingText: {
    color: clankTheme.colors.textSecondary,
    fontSize: 12,
    flex: 1,
  },
  promptRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  promptChip: {
    borderWidth: 1,
    borderRadius: clankTheme.radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: clankTheme.colors.surfaceElevated,
  },
  promptText: {
    fontSize: 12,
    fontWeight: '500',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: clankTheme.colors.background,
    borderRadius: clankTheme.radius.pill,
    paddingLeft: 14,
    paddingRight: 6,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: clankTheme.colors.borderSubtle,
  },
  input: {
    flex: 1,
    color: clankTheme.colors.textPrimary,
    fontSize: 13.5,
    paddingVertical: 6,
  },
  sendBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
