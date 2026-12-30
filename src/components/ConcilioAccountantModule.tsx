import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import {
  AccountingEntry,
  computeAccountingSummary,
  EXPENSE_CATEGORIES,
  exportLedgerToCsv,
  getIndianFY,
  GST_RATES,
  INCOME_CATEGORIES,
  LedgerType,
  loadLedger,
  parseAccountingCommand,
  parseLedgerFromCsv,
  saveLedger,
} from '@/services/accountantStore';
import { ExpensePieChart } from '@/components/ExpensePieChart';
import { useClankTheme } from '@/context/ThemeContext';

type AccTab = 'summary' | 'income' | 'expense';

export function ConcilioAccountantModule() {
  const { palette, accent, settings } = useClankTheme();
  const [tab, setTab] = useState<AccTab>('summary');
  const [entries, setEntries] = useState<AccountingEntry[]>([]);
  const [command, setCommand] = useState('');

  // Quick Add state
  const [showAdd, setShowAdd] = useState(false);
  const [entryType, setEntryType] = useState<LedgerType>('expense');
  const [category, setCategory] = useState('Marketing');
  const [party, setParty] = useState('');
  const [desc, setDesc] = useState('');
  const [amountText, setAmountText] = useState('');
  const [gstRate, setGstRate] = useState<number>(18);
  const [pendingAttachment, setPendingAttachment] = useState<{
    uri: string;
    name: string;
    type: AccountingEntry['attachmentType'];
  } | null>(null);

  useEffect(() => {
    loadLedger().then(setEntries).catch(() => {});
  }, []);

  const persist = async (next: AccountingEntry[]) => {
    setEntries(next);
    await saveLedger(next);
  };

  const summary = useMemo(() => computeAccountingSummary(entries), [entries]);
  const incomeEntries = useMemo(() => entries.filter((e) => e.type === 'income'), [entries]);
  const expenseEntries = useMemo(() => entries.filter((e) => e.type === 'expense'), [entries]);

  const handleCommand = async () => {
    if (!command.trim()) return;
    const parsed = parseAccountingCommand(command);
    if (!parsed.amountBase || parsed.amountBase <= 0) {
      Alert.alert(
        'Include an amount',
        'Try: "marketing expense 4500 for Meta ads gst 18" or "income 75000 consulting fee from ABC Architects"'
      );
      return;
    }
    const newEntry: AccountingEntry = {
      id: `cmd-${Date.now()}`,
      type: parsed.type ?? 'expense',
      category: parsed.category ?? 'Admin',
      party: parsed.party ?? 'Entry',
      description: parsed.description ?? command.trim(),
      amountBase: parsed.amountBase,
      gstRate: parsed.gstRate ?? 0,
      gstAmount: parsed.gstAmount ?? 0,
      totalAmount: parsed.totalAmount ?? parsed.amountBase,
      dateIso: parsed.dateIso ?? new Date().toISOString().slice(0, 10),
      fy: parsed.fy ?? getIndianFY(new Date().toISOString().slice(0, 10)),
      paymentMode: 'UPI',
      status: 'Paid',
      commandNote: command.trim(),
      attachmentUri: pendingAttachment?.uri,
      attachmentName: pendingAttachment?.name,
      attachmentType: pendingAttachment?.type,
    };
    await persist([newEntry, ...entries]);
    setCommand('');
    setPendingAttachment(null);
    Alert.alert(
      'Logged to Ledger',
      `${newEntry.type.toUpperCase()} · ${newEntry.category} · ₹${newEntry.totalAmount.toLocaleString('en-IN')} (incl. ${newEntry.gstRate}% GST)`
    );
  };

  const handleCaptureBill = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Camera permission needed', 'Enable camera access to photograph expense bills.');
      return;
    }
    const res = await ImagePicker.launchCameraAsync({
      quality: 0.75,
      allowsEditing: true,
    });
    if (!res.canceled && res.assets[0]) {
      const asset = res.assets[0];
      setPendingAttachment({
        uri: asset.uri,
        name: asset.fileName ?? `bill-${Date.now()}.jpg`,
        type: 'image',
      });
      setEntryType('expense');
      setShowAdd(true);
      Alert.alert(
        'Bill Photo Captured',
        'Now type or dictate the command (e.g. "marketing expense 3500") or fill the quick form to categorize it.'
      );
    }
  };

  const handlePickDocument = async () => {
    const res = await DocumentPicker.getDocumentAsync({
      type: [
        'application/pdf',
        'text/csv',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'image/*',
      ],
      copyToCacheDirectory: true,
    });
    if (res.canceled || !res.assets[0]) return;
    const file = res.assets[0];
    const name = file.name ?? 'upload';
    const lower = name.toLowerCase();

    if (lower.endsWith('.csv') && Platform.OS !== 'web') {
      try {
        const text = await FileSystem.readAsStringAsync(file.uri);
        const imported = parseLedgerFromCsv(text);
        if (imported.length > 0) {
          await persist([...imported, ...entries]);
          Alert.alert('CSV Imported', `Added ${imported.length} accounting records from ${name}.`);
          return;
        }
      } catch {
        // fallback to attachment mode
      }
    }

    const attType: AccountingEntry['attachmentType'] = lower.endsWith('.pdf')
      ? 'pdf'
      : lower.endsWith('.xls') || lower.endsWith('.xlsx') || lower.endsWith('.csv')
        ? 'spreadsheet'
        : file.mimeType?.startsWith('image/')
          ? 'image'
          : 'other';

    setPendingAttachment({ uri: file.uri, name, type: attType });
    setShowAdd(true);
    Alert.alert(
      'File Attached',
      `"${name}" is attached. Enter amount, category & GST (or use the command bar) to record it.`
    );
  };

  const handleSaveManual = async () => {
    const base = Number(amountText.replace(/[^0-9.]/g, ''));
    if (!base || base <= 0) {
      Alert.alert('Enter amount', 'Please enter a valid base amount in INR.');
      return;
    }
    const gstAmount = Math.round((base * gstRate) / 100);
    const today = new Date().toISOString().slice(0, 10);
    const entry: AccountingEntry = {
      id: `man-${Date.now()}`,
      type: entryType,
      category,
      party: party.trim() || (entryType === 'income' ? 'Client' : 'Vendor'),
      description: desc.trim() || category,
      amountBase: base,
      gstRate,
      gstAmount,
      totalAmount: base + gstAmount,
      tdsRate: entryType === 'income' ? 10 : undefined,
      dateIso: today,
      fy: getIndianFY(today),
      paymentMode: 'UPI',
      status: 'Paid',
      attachmentUri: pendingAttachment?.uri,
      attachmentName: pendingAttachment?.name,
      attachmentType: pendingAttachment?.type,
    };
    await persist([entry, ...entries]);
    setAmountText('');
    setParty('');
    setDesc('');
    setPendingAttachment(null);
    setShowAdd(false);
  };

  const handleExportTaxPack = async () => {
    try {
      const csv = exportLedgerToCsv(entries);
      if (settings.powerAutomateWebhookUrl.trim()) {
        fetch(settings.powerAutomateWebhookUrl.trim(), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            brand: 'Concilio',
            type: 'accounting_export',
            fy: getIndianFY(new Date().toISOString().slice(0, 10)),
            summary,
            entries,
          }),
        }).catch(() => {});
      }

      if (Platform.OS === 'web') {
        Alert.alert('Export Ready', 'CSV tax pack prepared. Open on mobile to share directly with your CA.');
        return;
      }

      const path = `${FileSystem.cacheDirectory}concilio-tax-pack-${Date.now()}.csv`;
      await FileSystem.writeAsStringAsync(path, csv, { encoding: FileSystem.EncodingType.UTF8 });
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(path, {
          mimeType: 'text/csv',
          dialogTitle: 'Share Concilio Tax Pack (CSV)',
        });
      } else {
        Alert.alert('Saved', `Tax pack saved to ${path}`);
      }
    } catch (err) {
      Alert.alert('Export Error', err instanceof Error ? err.message : 'Unable to export CSV.');
    }
  };

  const renderLedgerList = (items: AccountingEntry[]) => (
    <View style={{ gap: 10 }}>
      {items.length === 0 ? (
        <Text style={{ color: palette.textMuted, fontSize: 12.5 }}>No entries recorded yet.</Text>
      ) : (
        items.map((item) => (
          <View
            key={item.id}
            style={[
              styles.entryCard,
              { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
            ]}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.entryCat, { color: item.type === 'income' ? '#5ED6A6' : '#F27D7D' }]}>
                  {item.category} · {item.fy}
                </Text>
                <Text style={[styles.entryParty, { color: palette.textPrimary }]}>{item.party}</Text>
                <Text style={[styles.entryDesc, { color: palette.textSecondary }]} numberOfLines={2}>
                  {item.description}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={[styles.entryTotal, { color: palette.champagne }]}>
                  {item.type === 'income' ? '+' : '-'}₹{item.totalAmount.toLocaleString('en-IN')}
                </Text>
                <Text style={[styles.entryGst, { color: palette.textMuted }]}>
                  GST {item.gstRate}% (₹{item.gstAmount.toLocaleString('en-IN')})
                </Text>
                <Text style={[styles.entryDate, { color: palette.textMuted }]}>{item.dateIso}</Text>
              </View>
            </View>
            {item.attachmentUri && item.attachmentType === 'image' && (
              <Image source={{ uri: item.attachmentUri }} style={styles.receiptThumb} />
            )}
            {item.attachmentName && (
              <Text style={[styles.attBadge, { color: accent.primary }]}>
                📎 {item.attachmentName}
              </Text>
            )}
          </View>
        ))
      )}
    </View>
  );

  return (
    <View style={{ gap: 14 }}>
      {/* Sub-tabs: Summary / Income / Outgoing */}
      <View style={[styles.subTabs, { backgroundColor: palette.surface, borderColor: palette.borderSubtle }]}>
        {(['summary', 'income', 'expense'] as AccTab[]).map((t) => {
          const active = tab === t;
          return (
            <Pressable
              key={t}
              onPress={() => setTab(t)}
              style={[
                styles.subTab,
                active && { backgroundColor: accent.soft, borderColor: accent.primary, borderWidth: 1 },
              ]}
            >
              <Text style={{ color: active ? palette.champagne : palette.textSecondary, fontSize: 12, fontWeight: '700' }}>
                {t === 'summary' ? 'Summary' : t === 'income' ? 'Income' : 'Outgoing'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Voice / Command Bar for fast bill & expense entry */}
      <View style={[styles.commandBox, { backgroundColor: palette.surface, borderColor: palette.borderAccent }]}>
        <Text style={[styles.miniLabel, { color: accent.primary }]}>
          COMMAND / DICTATION BAR (Use keyboard mic to speak bill category)
        </Text>
        <View style={styles.cmdRow}>
          <TextInput
            value={command}
            onChangeText={setCommand}
            placeholder='e.g. "marketing expense 4500 Meta ads gst 18"'
            placeholderTextColor={palette.textMuted}
            style={[styles.cmdInput, { color: palette.textPrimary, backgroundColor: palette.background, borderColor: palette.borderSubtle }]}
            onSubmitEditing={handleCommand}
          />
          <Pressable onPress={handleCommand} style={[styles.cmdBtn, { backgroundColor: accent.primary }]}>
            <Ionicons name="checkmark" size={18} color={accent.onPrimary} />
          </Pressable>
        </View>

        <View style={styles.actionRow}>
          <Pressable
            onPress={handleCaptureBill}
            style={[styles.actionChip, { backgroundColor: palette.surfaceElevated, borderColor: palette.borderSubtle }]}
          >
            <Ionicons name="camera-outline" size={14} color={palette.champagne} />
            <Text style={[styles.actionText, { color: palette.champagne }]}>Snap Bill</Text>
          </Pressable>
          <Pressable
            onPress={handlePickDocument}
            style={[styles.actionChip, { backgroundColor: palette.surfaceElevated, borderColor: palette.borderSubtle }]}
          >
            <Ionicons name="document-attach-outline" size={14} color={palette.champagne} />
            <Text style={[styles.actionText, { color: palette.champagne }]}>PDF / Excel</Text>
          </Pressable>
          <Pressable
            onPress={() => setShowAdd((s) => !s)}
            style={[styles.actionChip, { backgroundColor: palette.surfaceElevated, borderColor: palette.borderSubtle }]}
          >
            <Ionicons name="add-circle-outline" size={14} color={accent.primary} />
            <Text style={[styles.actionText, { color: accent.primary }]}>Manual</Text>
          </Pressable>
          <Pressable
            onPress={handleExportTaxPack}
            style={[styles.actionChip, { backgroundColor: palette.surfaceElevated, borderColor: palette.borderSubtle }]}
          >
            <Ionicons name="share-outline" size={14} color="#5ED6A6" />
            <Text style={[styles.actionText, { color: '#5ED6A6' }]}>Tax CSV</Text>
          </Pressable>
        </View>

        {pendingAttachment && (
          <Text style={[styles.attBadge, { color: '#5ED6A6' }]}>
            Attached ready: {pendingAttachment.name}
          </Text>
        )}
      </View>

      {showAdd && (
        <View style={[styles.formCard, { backgroundColor: palette.surface, borderColor: palette.borderAccent }]}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {(['expense', 'income'] as LedgerType[]).map((t) => (
              <Pressable
                key={t}
                onPress={() => {
                  setEntryType(t);
                  setCategory(t === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]);
                }}
                style={[
                  styles.typeBtn,
                  {
                    backgroundColor: entryType === t ? accent.soft : palette.surfaceElevated,
                    borderColor: entryType === t ? accent.primary : palette.borderSubtle,
                  },
                ]}
              >
                <Text style={{ color: palette.champagne, fontWeight: '700', fontSize: 12 }}>
                  {t === 'income' ? 'Income' : 'Outgoing Expense'}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.catWrap}>
            {(entryType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((c) => (
              <Pressable
                key={c}
                onPress={() => setCategory(c)}
                style={[
                  styles.catChip,
                  {
                    backgroundColor: category === c ? accent.soft : palette.background,
                    borderColor: category === c ? accent.primary : palette.borderSubtle,
                  },
                ]}
              >
                <Text style={{ color: category === c ? palette.champagne : palette.textSecondary, fontSize: 11 }}>
                  {c}
                </Text>
              </Pressable>
            ))}
          </View>

          <TextInput
            value={amountText}
            onChangeText={setAmountText}
            placeholder="Base Amount before GST (₹)"
            placeholderTextColor={palette.textMuted}
            keyboardType="decimal-pad"
            style={[styles.input, { color: palette.textPrimary, backgroundColor: palette.background, borderColor: palette.borderSubtle }]}
          />
          <TextInput
            value={party}
            onChangeText={setParty}
            placeholder={entryType === 'income' ? 'Client Name' : 'Vendor Name'}
            placeholderTextColor={palette.textMuted}
            style={[styles.input, { color: palette.textPrimary, backgroundColor: palette.background, borderColor: palette.borderSubtle }]}
          />
          <TextInput
            value={desc}
            onChangeText={setDesc}
            placeholder="Description / Notes"
            placeholderTextColor={palette.textMuted}
            style={[styles.input, { color: palette.textPrimary, backgroundColor: palette.background, borderColor: palette.borderSubtle }]}
          />

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <Text style={{ color: palette.textSecondary, fontSize: 11.5, fontWeight: '700' }}>GST %:</Text>
            {GST_RATES.map((r) => (
              <Pressable
                key={r}
                onPress={() => setGstRate(r)}
                style={[
                  styles.gstChip,
                  {
                    backgroundColor: gstRate === r ? accent.primary : palette.background,
                    borderColor: palette.borderSubtle,
                  },
                ]}
              >
                <Text style={{ color: gstRate === r ? accent.onPrimary : palette.textSecondary, fontSize: 11, fontWeight: '700' }}>
                  {r}%
                </Text>
              </Pressable>
            ))}
          </View>

          <Pressable onPress={handleSaveManual} style={[styles.saveBtn, { backgroundColor: accent.primary }]}>
            <Text style={{ color: accent.onPrimary, fontWeight: '800', fontSize: 13.5 }}>Record Entry</Text>
          </Pressable>
        </View>
      )}

      {tab === 'summary' && (
        <View style={{ gap: 12 }}>
          <View style={styles.kpiGrid}>
            <View style={[styles.kpiCard, { backgroundColor: palette.surface, borderColor: palette.borderSubtle }]}>
              <Text style={[styles.kpiLbl, { color: palette.textMuted }]}>TOTAL INCOME</Text>
              <Text style={[styles.kpiVal, { color: '#5ED6A6' }]}>
                ₹{Math.round(summary.totalIncomeGross).toLocaleString('en-IN')}
              </Text>
              <Text style={[styles.kpiSub, { color: palette.textMuted }]}>
                Base ₹{Math.round(summary.totalIncomeBase).toLocaleString('en-IN')}
              </Text>
            </View>
            <View style={[styles.kpiCard, { backgroundColor: palette.surface, borderColor: palette.borderSubtle }]}>
              <Text style={[styles.kpiLbl, { color: palette.textMuted }]}>OUTGOING</Text>
              <Text style={[styles.kpiVal, { color: '#F27D7D' }]}>
                ₹{Math.round(summary.totalExpenseGross).toLocaleString('en-IN')}
              </Text>
              <Text style={[styles.kpiSub, { color: palette.textMuted }]}>
                ITC ₹{Math.round(summary.totalInputGstCredit).toLocaleString('en-IN')}
              </Text>
            </View>
          </View>

          <View style={[styles.taxCard, { backgroundColor: palette.surface, borderColor: palette.borderAccent }]}>
            <Text style={[styles.taxTitle, { color: palette.champagne }]}>
              India Tax & GST Snapshot ({getIndianFY(new Date().toISOString().slice(0, 10))})
            </Text>
            <View style={styles.taxRow}>
              <Text style={[styles.taxLbl, { color: palette.textSecondary }]}>Net Profit (Pre-Tax)</Text>
              <Text style={[styles.taxVal, { color: palette.champagne }]}>
                ₹{Math.round(summary.netProfitPreTax).toLocaleString('en-IN')}
              </Text>
            </View>
            <View style={styles.taxRow}>
              <Text style={[styles.taxLbl, { color: palette.textSecondary }]}>Output GST Collected</Text>
              <Text style={[styles.taxVal, { color: palette.textPrimary }]}>
                ₹{Math.round(summary.totalIncomeGst).toLocaleString('en-IN')}
              </Text>
            </View>
            <View style={styles.taxRow}>
              <Text style={[styles.taxLbl, { color: palette.textSecondary }]}>Input Tax Credit (ITC)</Text>
              <Text style={[styles.taxVal, { color: '#5ED6A6' }]}>
                -₹{Math.round(summary.totalInputGstCredit).toLocaleString('en-IN')}
              </Text>
            </View>
            <View style={styles.taxRow}>
              <Text style={[styles.taxLbl, { color: palette.textSecondary }]}>Net GST Payable</Text>
              <Text style={[styles.taxVal, { color: '#E9BA68' }]}>
                ₹{Math.round(summary.netGstPayable).toLocaleString('en-IN')}
              </Text>
            </View>
            <View style={styles.taxRow}>
              <Text style={[styles.taxLbl, { color: palette.textSecondary }]}>Est. TDS Receivable (194J)</Text>
              <Text style={[styles.taxVal, { color: palette.textPrimary }]}>
                ₹{Math.round(summary.totalTdsReceivable).toLocaleString('en-IN')}
              </Text>
            </View>
          </View>

          <ExpensePieChart data={summary.expenseByCategory} title="Expense Breakdown (Pie Chart)" />
        </View>
      )}

      {tab === 'income' && renderLedgerList(incomeEntries)}
      {tab === 'expense' && renderLedgerList(expenseEntries)}
    </View>
  );
}

const styles = StyleSheet.create({
  subTabs: {
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  subTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
  },
  commandBox: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 13,
    gap: 10,
  },
  miniLabel: { fontSize: 9.5, fontWeight: '800', letterSpacing: 0.7 },
  cmdRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  cmdInput: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 12.5,
  },
  cmdBtn: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  actionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  actionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  actionText: { fontSize: 11, fontWeight: '700' },
  formCard: { borderRadius: 16, borderWidth: 1, padding: 14, gap: 10 },
  typeBtn: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 10, borderWidth: 1 },
  catWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  catChip: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 999, borderWidth: 1 },
  input: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 9, fontSize: 13 },
  gstChip: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8, borderWidth: 1 },
  saveBtn: { alignItems: 'center', paddingVertical: 11, borderRadius: 999 },
  kpiGrid: { flexDirection: 'row', gap: 10 },
  kpiCard: { flex: 1, borderRadius: 16, borderWidth: 1, padding: 13, gap: 2 },
  kpiLbl: { fontSize: 10, fontWeight: '700', letterSpacing: 0.7 },
  kpiVal: { fontSize: 18, fontWeight: '800' },
  kpiSub: { fontSize: 10.5 },
  taxCard: { borderRadius: 16, borderWidth: 1, padding: 14, gap: 8 },
  taxTitle: { fontSize: 14, fontWeight: '700', marginBottom: 2 },
  taxRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  taxLbl: { fontSize: 12.5 },
  taxVal: { fontSize: 13, fontWeight: '700' },
  entryCard: { borderRadius: 14, borderWidth: 1, padding: 12, gap: 6 },
  entryCat: { fontSize: 10.5, fontWeight: '700', textTransform: 'uppercase' },
  entryParty: { fontSize: 14, fontWeight: '700' },
  entryDesc: { fontSize: 12 },
  entryTotal: { fontSize: 14.5, fontWeight: '800' },
  entryGst: { fontSize: 10 },
  entryDate: { fontSize: 10 },
  receiptThumb: { width: '100%', height: 120, borderRadius: 10, marginTop: 4 },
  attBadge: { fontSize: 11, fontWeight: '600' },
});
