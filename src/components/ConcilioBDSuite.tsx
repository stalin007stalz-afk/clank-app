import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import {
  buildGoogleCalendarUrl,
  ConcilioLead,
  ConcilioMeeting,
  LeadStage,
  LinkedInPostDraft,
  loadConcilioLeads,
  loadConcilioMeetings,
  loadLinkedInDrafts,
  parseLeadsFromCsv,
  saveConcilioLeads,
  saveConcilioMeetings,
  saveLinkedInDrafts,
  triggerLinkedInWebhook,
} from '@/services/concilioStore';
import { gatherLiveWebContext, WebSource } from '@/services/aiAgentService';
import { loadWebSearchKey } from '@/services/settingsStore';
import { useClankTheme } from '@/context/ThemeContext';

export function ConcilioBDLeadsModule() {
  const { palette, accent, settings } = useClankTheme();
  const [stage, setStage] = useState<LeadStage>('current');
  const [leads, setLeads] = useState<ConcilioLead[]>([]);
  const [meetings, setMeetings] = useState<ConcilioMeeting[]>([]);

  // Add lead form
  const [showAddLead, setShowAddLead] = useState(false);
  const [company, setCompany] = useState('');
  const [contact, setContact] = useState('');
  const [role, setRole] = useState('Consultant Architect');
  const [valueText, setValueText] = useState('');

  // Add meeting form
  const [showAddMeeting, setShowAddMeeting] = useState(false);
  const [mtTitle, setMtTitle] = useState('');
  const [mtWith, setMtWith] = useState('');
  const [mtDate, setMtDate] = useState(new Date().toISOString().slice(0, 10));
  const [mtTime, setMtTime] = useState('15:00');

  // Live internet lead finder
  const [leadQuery, setLeadQuery] = useState('consultant architects Bengaluru commercial projects');
  const [searching, setSearching] = useState(false);
  const [webHits, setWebHits] = useState<WebSource[]>([]);

  useEffect(() => {
    loadConcilioLeads().then(setLeads).catch(() => {});
    loadConcilioMeetings().then(setMeetings).catch(() => {});
  }, []);

  const filteredLeads = useMemo(() => leads.filter((l) => l.stage === stage), [leads, stage]);

  const handleAddLead = async () => {
    if (!company.trim()) return;
    const nextLead: ConcilioLead = {
      id: `ld-${Date.now()}`,
      company: company.trim(),
      contactName: contact.trim() || 'TBD',
      role: role.trim() || 'Consultant Architect',
      stage,
      valueInr: Number(valueText.replace(/[^0-9.]/g, '')) || 0,
      source: 'Manual Entry',
      nextAction: 'Schedule intro call',
      notes: '',
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    const next = [nextLead, ...leads];
    setLeads(next);
    await saveConcilioLeads(next);
    setCompany('');
    setContact('');
    setValueText('');
    setShowAddLead(false);
  };

  const moveLeadStage = async (id: string, nextStage: LeadStage) => {
    const next = leads.map((l) => (l.id === id ? { ...l, stage: nextStage } : l));
    setLeads(next);
    await saveConcilioLeads(next);
  };

  const handleImportCsv = async () => {
    const res = await DocumentPicker.getDocumentAsync({
      type: ['text/csv', 'application/vnd.ms-excel', 'text/plain'],
      copyToCacheDirectory: true,
    });
    if (res.canceled || !res.assets[0]) return;
    if (Platform.OS === 'web') {
      Alert.alert('Mobile Import', 'Open on Android/iOS to import your BD tracker CSV file.');
      return;
    }
    try {
      const content = await FileSystem.readAsStringAsync(res.assets[0].uri);
      const imported = parseLeadsFromCsv(content);
      if (imported.length === 0) {
        Alert.alert('No rows found', 'Ensure your CSV has columns like Company, Contact, Role, Stage, Value.');
        return;
      }
      const next = [...imported, ...leads];
      setLeads(next);
      await saveConcilioLeads(next);
      Alert.alert('Leads Imported', `Added ${imported.length} leads into Concilio BD database.`);
    } catch (err) {
      Alert.alert('Import Error', err instanceof Error ? err.message : 'Unable to read CSV file.');
    }
  };

  const handleFindLeadsOnline = async () => {
    if (!leadQuery.trim() || searching) return;
    setSearching(true);
    try {
      const serperKey = await loadWebSearchKey();
      const hits = await gatherLiveWebContext(leadQuery.trim(), serperKey);
      setWebHits(hits);
    } finally {
      setSearching(false);
    }
  };

  const saveHitAsFutureLead = async (hit: WebSource) => {
    const nextLead: ConcilioLead = {
      id: `web-${Date.now()}`,
      company: hit.title.slice(0, 60),
      contactName: 'Research Prospect',
      role: 'Consultant Architect / Client',
      stage: 'future',
      valueInr: 0,
      source: hit.origin,
      nextAction: 'Verify contact & send intro note',
      notes: hit.url || hit.snippet,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    const next = [nextLead, ...leads];
    setLeads(next);
    await saveConcilioLeads(next);
    Alert.alert('Added to Future Leads', `"${nextLead.company}" saved to your Future pipeline.`);
  };

  const handleAddMeeting = async () => {
    if (!mtTitle.trim()) return;
    const mt: ConcilioMeeting = {
      id: `mt-${Date.now()}`,
      title: mtTitle.trim(),
      withWho: mtWith.trim() || 'Client / Prospect',
      dateIso: mtDate.trim() || new Date().toISOString().slice(0, 10),
      time: mtTime.trim() || '15:00',
      location: 'Google Meet',
      notes: 'Scheduled via Concilio BD Strategist in CLANK',
    };
    const next = [mt, ...meetings];
    setMeetings(next);
    await saveConcilioMeetings(next);
    setMtTitle('');
    setMtWith('');
    setShowAddMeeting(false);

    const calUrl = buildGoogleCalendarUrl(mt);
    Alert.alert('Meeting Added', 'Open Google Calendar now to sync this invite?', [
      { text: 'Later', style: 'cancel' },
      { text: 'Open Calendar', onPress: () => Linking.openURL(calUrl).catch(() => {}) },
    ]);
  };

  return (
    <View style={{ gap: 14 }}>
      {/* Google Sheet link banner */}
      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.borderAccent }]}>
        <View style={styles.rowBetween}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: palette.champagne }]}>BD Strategy Tracker Database</Text>
            <Text style={[styles.sub, { color: palette.textSecondary }]}>
              Past, Current & Future leads synced locally — import CSV or open your Google Sheet.
            </Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          <Pressable
            onPress={handleImportCsv}
            style={[styles.chipBtn, { backgroundColor: accent.soft, borderColor: accent.primary }]}
          >
            <Ionicons name="cloud-upload-outline" size={14} color={palette.champagne} />
            <Text style={{ color: palette.champagne, fontSize: 11.5, fontWeight: '700' }}>Import Sheet CSV</Text>
          </Pressable>
          <Pressable
            onPress={() => setShowAddLead((s) => !s)}
            style={[styles.chipBtn, { backgroundColor: palette.surfaceElevated, borderColor: palette.borderSubtle }]}
          >
            <Ionicons name="add-outline" size={14} color={palette.champagne} />
            <Text style={{ color: palette.champagne, fontSize: 11.5, fontWeight: '700' }}>Add Lead</Text>
          </Pressable>
          {settings.concilioSheetUrl ? (
            <Pressable
              onPress={() => Linking.openURL(settings.concilioSheetUrl).catch(() => {})}
              style={[styles.chipBtn, { backgroundColor: palette.surfaceElevated, borderColor: '#5ED6A6' }]}
            >
              <Ionicons name="open-outline" size={14} color="#5ED6A6" />
              <Text style={{ color: '#5ED6A6', fontSize: 11.5, fontWeight: '700' }}>Open Google Sheet</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      {showAddLead && (
        <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.borderAccent }]}>
          <TextInput
            value={company}
            onChangeText={setCompany}
            placeholder="Company / Studio Name"
            placeholderTextColor={palette.textMuted}
            style={[styles.input, { color: palette.textPrimary, backgroundColor: palette.background, borderColor: palette.borderSubtle }]}
          />
          <TextInput
            value={contact}
            onChangeText={setContact}
            placeholder="Contact Person"
            placeholderTextColor={palette.textMuted}
            style={[styles.input, { color: palette.textPrimary, backgroundColor: palette.background, borderColor: palette.borderSubtle }]}
          />
          <TextInput
            value={role}
            onChangeText={setRole}
            placeholder="Role (e.g., Consultant Architect)"
            placeholderTextColor={palette.textMuted}
            style={[styles.input, { color: palette.textPrimary, backgroundColor: palette.background, borderColor: palette.borderSubtle }]}
          />
          <TextInput
            value={valueText}
            onChangeText={setValueText}
            placeholder="Estimated Deal Value (₹)"
            keyboardType="numeric"
            placeholderTextColor={palette.textMuted}
            style={[styles.input, { color: palette.textPrimary, backgroundColor: palette.background, borderColor: palette.borderSubtle }]}
          />
          <Pressable onPress={handleAddLead} style={[styles.primaryBtn, { backgroundColor: accent.primary }]}>
            <Text style={{ color: accent.onPrimary, fontWeight: '800' }}>Save to {stage.toUpperCase()} Leads</Text>
          </Pressable>
        </View>
      )}

      {/* Stage segmented tabs */}
      <View style={[styles.stageBar, { backgroundColor: palette.surface, borderColor: palette.borderSubtle }]}>
        {(['current', 'future', 'past'] as LeadStage[]).map((s) => {
          const active = stage === s;
          const count = leads.filter((l) => l.stage === s).length;
          return (
            <Pressable
              key={s}
              onPress={() => setStage(s)}
              style={[
                styles.stageTab,
                active && { backgroundColor: accent.soft, borderColor: accent.primary, borderWidth: 1 },
              ]}
            >
              <Text style={{ color: active ? palette.champagne : palette.textSecondary, fontSize: 12, fontWeight: '700' }}>
                {s.charAt(0).toUpperCase() + s.slice(1)} ({count})
              </Text>
            </Pressable>
          );
        })}
      </View>

      {filteredLeads.map((l) => (
        <View
          key={l.id}
          style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.borderSubtle }]}
        >
          <View style={styles.rowBetween}>
            <Text style={[styles.leadName, { color: palette.textPrimary }]}>{l.company}</Text>
            {l.valueInr > 0 && (
              <Text style={{ color: '#5ED6A6', fontSize: 12.5, fontWeight: '700' }}>
                ₹{l.valueInr.toLocaleString('en-IN')}
              </Text>
            )}
          </View>
          <Text style={{ color: palette.textSecondary, fontSize: 12 }}>
            {l.contactName} · {l.role}
          </Text>
          {l.nextAction ? (
            <Text style={{ color: accent.primary, fontSize: 11.5, fontWeight: '600' }}>
              Next: {l.nextAction}
            </Text>
          ) : null}
          <View style={{ flexDirection: 'row', gap: 6, marginTop: 4 }}>
            {(['current', 'future', 'past'] as LeadStage[])
              .filter((st) => st !== l.stage)
              .map((st) => (
                <Pressable
                  key={st}
                  onPress={() => moveLeadStage(l.id, st)}
                  style={[styles.moveBtn, { borderColor: palette.borderSubtle }]}
                >
                  <Text style={{ color: palette.textMuted, fontSize: 10, fontWeight: '700' }}>
                    Move → {st}
                  </Text>
                </Pressable>
              ))}
          </View>
        </View>
      ))}

      {/* Live Web Lead Finder */}
      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.borderAccent }]}>
        <Text style={[styles.title, { color: palette.champagne }]}>Live Lead Finder (Architects & Clients)</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextInput
            value={leadQuery}
            onChangeText={setLeadQuery}
            placeholder="Search architects, consultants, developers..."
            placeholderTextColor={palette.textMuted}
            style={[styles.input, { flex: 1, color: palette.textPrimary, backgroundColor: palette.background, borderColor: palette.borderSubtle }]}
          />
          <Pressable onPress={handleFindLeadsOnline} style={[styles.iconBtn, { backgroundColor: accent.primary }]}>
            {searching ? (
              <ActivityIndicator size="small" color={accent.onPrimary} />
            ) : (
              <Ionicons name="search" size={18} color={accent.onPrimary} />
            )}
          </Pressable>
        </View>
        {webHits.slice(0, 5).map((hit, idx) => (
          <View
            key={`${hit.url}-${idx}`}
            style={[styles.hitRow, { backgroundColor: palette.surfaceElevated, borderColor: palette.borderSubtle }]}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ color: palette.textPrimary, fontSize: 12.5, fontWeight: '700' }} numberOfLines={1}>
                {hit.title}
              </Text>
              <Text style={{ color: palette.textMuted, fontSize: 11 }} numberOfLines={2}>
                {hit.snippet}
              </Text>
            </View>
            <Pressable
              onPress={() => saveHitAsFutureLead(hit)}
              style={[styles.saveHitBtn, { backgroundColor: accent.soft, borderColor: accent.primary }]}
            >
              <Text style={{ color: palette.champagne, fontSize: 10.5, fontWeight: '700' }}>+ Lead</Text>
            </Pressable>
          </View>
        ))}
      </View>

      {/* Meetings + Google Calendar */}
      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.borderSubtle }]}>
        <View style={styles.rowBetween}>
          <Text style={[styles.title, { color: palette.champagne }]}>Meetings & Google Calendar</Text>
          <Pressable onPress={() => setShowAddMeeting((s) => !s)}>
            <Text style={{ color: accent.primary, fontSize: 12, fontWeight: '700' }}>+ Schedule</Text>
          </Pressable>
        </View>

        {showAddMeeting && (
          <View style={{ gap: 8 }}>
            <TextInput
              value={mtTitle}
              onChangeText={setMtTitle}
              placeholder="Meeting Title"
              placeholderTextColor={palette.textMuted}
              style={[styles.input, { color: palette.textPrimary, backgroundColor: palette.background, borderColor: palette.borderSubtle }]}
            />
            <TextInput
              value={mtWith}
              onChangeText={setMtWith}
              placeholder="With (Client / Architect)"
              placeholderTextColor={palette.textMuted}
              style={[styles.input, { color: palette.textPrimary, backgroundColor: palette.background, borderColor: palette.borderSubtle }]}
            />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextInput
                value={mtDate}
                onChangeText={setMtDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={palette.textMuted}
                style={[styles.input, { flex: 1, color: palette.textPrimary, backgroundColor: palette.background, borderColor: palette.borderSubtle }]}
              />
              <TextInput
                value={mtTime}
                onChangeText={setMtTime}
                placeholder="HH:MM"
                placeholderTextColor={palette.textMuted}
                style={[styles.input, { width: 90, color: palette.textPrimary, backgroundColor: palette.background, borderColor: palette.borderSubtle }]}
              />
            </View>
            <Pressable onPress={handleAddMeeting} style={[styles.primaryBtn, { backgroundColor: accent.primary }]}>
              <Text style={{ color: accent.onPrimary, fontWeight: '800' }}>Save & Sync Google Calendar</Text>
            </Pressable>
          </View>
        )}

        {meetings.map((m) => (
          <View
            key={m.id}
            style={[styles.hitRow, { backgroundColor: palette.surfaceElevated, borderColor: palette.borderSubtle }]}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ color: palette.textPrimary, fontSize: 13, fontWeight: '700' }}>{m.title}</Text>
              <Text style={{ color: palette.textSecondary, fontSize: 11.5 }}>
                {m.withWho} · {m.dateIso} at {m.time}
              </Text>
            </View>
            <Pressable
              onPress={() => Linking.openURL(buildGoogleCalendarUrl(m)).catch(() => {})}
              style={[styles.saveHitBtn, { backgroundColor: 'rgba(94,214,166,0.14)', borderColor: '#5ED6A6' }]}
            >
              <Text style={{ color: '#5ED6A6', fontSize: 10.5, fontWeight: '700' }}>GCal</Text>
            </Pressable>
          </View>
        ))}
      </View>
    </View>
  );
}

export function ConcilioLinkedInModule() {
  const { palette, accent, settings } = useClankTheme();
  const [drafts, setDrafts] = useState<LinkedInPostDraft[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    loadLinkedInDrafts().then(setDrafts).catch(() => {});
  }, []);

  const updateDraft = async (id: string, patch: Partial<LinkedInPostDraft>) => {
    const next = drafts.map((d) => (d.id === id ? { ...d, ...patch } : d));
    setDrafts(next);
    await saveLinkedInDrafts(next);
  };

  const approveAndSend = async (post: LinkedInPostDraft) => {
    setBusyId(post.id);
    try {
      await updateDraft(post.id, { status: 'approved' });
      const res = await triggerLinkedInWebhook(settings.linkedinWebhookUrl, {
        ...post,
        status: 'approved',
      });
      if (res.ok) {
        await updateDraft(post.id, { status: 'scheduled' });
      }
      Alert.alert(res.ok ? 'Sent to Automation' : 'Approved Locally', res.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <View style={{ gap: 14 }}>
      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.borderAccent }]}>
        <Text style={[styles.title, { color: palette.champagne }]}>
          Daily LinkedIn Automation (2 Posts / Day)
        </Text>
        <Text style={[styles.sub, { color: palette.textSecondary }]}>
          Review, edit, and approve your Morning & Evening Concilio posts early each day. Connect a Power Automate / Make / LinkedIn webhook in Flight Deck Settings to auto-publish.
        </Text>
      </View>

      {drafts.map((post) => (
        <View
          key={post.id}
          style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.borderSubtle }]}
        >
          <View style={styles.rowBetween}>
            <Text style={{ color: accent.primary, fontSize: 12, fontWeight: '800', letterSpacing: 0.6 }}>
              {post.slot === 'morning' ? '☀️ MORNING POST' : '🌙 EVENING POST'} · {post.dateIso}
            </Text>
            <View
              style={{
                paddingHorizontal: 9,
                paddingVertical: 3,
                borderRadius: 999,
                backgroundColor:
                  post.status === 'scheduled' || post.status === 'approved'
                    ? 'rgba(94,214,166,0.16)'
                    : 'rgba(233,186,104,0.16)',
              }}
            >
              <Text
                style={{
                  color:
                    post.status === 'scheduled' || post.status === 'approved'
                      ? '#5ED6A6'
                      : '#E9BA68',
                  fontSize: 10,
                  fontWeight: '800',
                  textTransform: 'uppercase',
                }}
              >
                {post.status}
              </Text>
            </View>
          </View>

          <TextInput
            value={post.body}
            onChangeText={(txt) => updateDraft(post.id, { body: txt })}
            multiline
            style={[
              styles.postEditor,
              {
                color: palette.textPrimary,
                backgroundColor: palette.background,
                borderColor: palette.borderSubtle,
              },
            ]}
          />
          <TextInput
            value={post.hashtags}
            onChangeText={(txt) => updateDraft(post.id, { hashtags: txt })}
            style={[
              styles.input,
              {
                color: accent.primary,
                backgroundColor: palette.background,
                borderColor: palette.borderSubtle,
                fontSize: 11.5,
              },
            ]}
          />
          <Pressable
            onPress={() => approveAndSend(post)}
            disabled={busyId === post.id}
            style={[styles.primaryBtn, { backgroundColor: accent.primary, opacity: busyId === post.id ? 0.6 : 1 }]}
          >
            <Text style={{ color: accent.onPrimary, fontWeight: '800', fontSize: 13 }}>
              {busyId === post.id ? 'Sending…' : 'Approve & Queue Auto-Post'}
            </Text>
          </Pressable>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, borderWidth: 1, padding: 14, gap: 10 },
  title: { fontSize: 15, fontWeight: '700' },
  sub: { fontSize: 12, lineHeight: 17 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  chipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  input: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 9, fontSize: 13 },
  primaryBtn: { alignItems: 'center', paddingVertical: 11, borderRadius: 999 },
  stageBar: { flexDirection: 'row', borderRadius: 14, borderWidth: 1, padding: 4, gap: 4 },
  stageTab: { flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center' },
  leadName: { fontSize: 14.5, fontWeight: '700', flex: 1 },
  moveBtn: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8, borderWidth: 1 },
  iconBtn: { width: 42, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  hitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  saveHitBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  postEditor: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    fontSize: 13,
    lineHeight: 19,
    minHeight: 110,
    textAlignVertical: 'top',
  },
});
