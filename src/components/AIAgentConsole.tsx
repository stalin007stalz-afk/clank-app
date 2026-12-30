import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BrandConfig } from '@/data/brands';
import { clankTheme } from '@/theme/clankTheme';

interface Message {
  id: string;
  role: 'agent' | 'user';
  text: string;
}

export function AIAgentConsole({ brand }: { brand: BrandConfig }) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      role: 'agent',
      text: brand.agentGreeting,
    },
  ]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const replyText =
      brand.agentSampleReplies[trimmed] ??
      `[${brand.agentName} · Strategist] Noted for ${brand.name}. I have queued "${trimmed}" into your executive action plan and will connect this to live LLM + calendar APIs in the next release.`;

    const agentMsg: Message = {
      id: `a-${Date.now() + 1}`,
      role: 'agent',
      text: replyText,
    };

    setMessages((prev) => [...prev, userMsg, agentMsg]);
    setInput('');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: brand.softTint, borderColor: brand.accent }]}>
          <Ionicons name="sparkles" size={18} color={brand.accent} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{brand.agentName}</Text>
          <Text style={styles.role}>{brand.agentTitle}</Text>
        </View>
        <View style={styles.liveBadge}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>Ready</Text>
        </View>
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
            <Text style={m.role === 'user' ? styles.userText : styles.agentText}>{m.text}</Text>
          </View>
        ))}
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
          placeholder={`Ask ${brand.agentName} for strategy or tasks...`}
          placeholderTextColor={clankTheme.colors.textMuted}
          style={styles.input}
          onSubmitEditing={() => sendMessage(input)}
        />
        <Pressable
          onPress={() => sendMessage(input)}
          style={[styles.sendBtn, { backgroundColor: brand.accent }]}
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
    gap: 6,
    backgroundColor: 'rgba(94, 214, 166, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 4,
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
    fontWeight: '600',
  },
  messages: {
    gap: 10,
  },
  bubble: {
    padding: 12,
    borderRadius: 14,
    maxWidth: '94%',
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
