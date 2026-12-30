import AsyncStorage from '@react-native-async-storage/async-storage';

export type LedgerType = 'income' | 'expense';

export type ExpenseCategory =
  | 'Marketing'
  | 'Admin'
  | 'Travel'
  | 'Software & SaaS'
  | 'Professional Fees'
  | 'Office & Rent'
  | 'Utilities'
  | 'Client Hospitality'
  | 'Salaries & Contractors'
  | 'Other';

export type IncomeCategory =
  | 'Advisory Retainer'
  | 'Consulting Fee'
  | 'Project Milestone'
  | 'Commission'
  | 'Other Income';

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Marketing',
  'Admin',
  'Travel',
  'Software & SaaS',
  'Professional Fees',
  'Office & Rent',
  'Utilities',
  'Client Hospitality',
  'Salaries & Contractors',
  'Other',
];

export const INCOME_CATEGORIES: IncomeCategory[] = [
  'Advisory Retainer',
  'Consulting Fee',
  'Project Milestone',
  'Commission',
  'Other Income',
];

export const GST_RATES = [0, 5, 12, 18, 28] as const;

export interface AccountingEntry {
  id: string;
  type: LedgerType;
  category: string;
  party: string; // Client or Vendor
  description: string;
  invoiceNo?: string;
  amountBase: number; // Pre-GST taxable value (INR)
  gstRate: number; // 0, 5, 12, 18, 28
  gstAmount: number;
  totalAmount: number;
  tdsRate?: number; // Indian TDS % (e.g., 10% u/s 194J)
  dateIso: string; // YYYY-MM-DD
  fy: string; // e.g., FY 2026-27
  paymentMode: 'UPI' | 'Bank Transfer' | 'Card' | 'Cash';
  status: 'Paid' | 'Pending';
  attachmentUri?: string;
  attachmentName?: string;
  attachmentType?: 'image' | 'pdf' | 'spreadsheet' | 'other';
  commandNote?: string;
}

const LEDGER_KEY = '@clank/concilio/accountant/v1';

export function getIndianFY(dateIso: string): string {
  const d = new Date(dateIso);
  if (Number.isNaN(d.getTime())) return 'FY 2026-27';
  const y = d.getFullYear();
  const m = d.getMonth() + 1; // 1-12
  const startYear = m >= 4 ? y : y - 1;
  return `FY ${startYear}-${String(startYear + 1).slice(-2)}`;
}

const today = new Date().toISOString().slice(0, 10);

const SEED_ENTRIES: AccountingEntry[] = [
  {
    id: 'acc-1',
    type: 'income',
    category: 'Advisory Retainer',
    party: 'Sample Client (Replace / Import)',
    description: 'Monthly strategic advisory retainer',
    invoiceNo: 'CON/26-27/001',
    amountBase: 100000,
    gstRate: 18,
    gstAmount: 18000,
    totalAmount: 118000,
    tdsRate: 10,
    dateIso: today,
    fy: getIndianFY(today),
    paymentMode: 'Bank Transfer',
    status: 'Paid',
  },
  {
    id: 'acc-2',
    type: 'expense',
    category: 'Marketing',
    party: 'LinkedIn & Meta Ads',
    description: 'Digital outreach campaign',
    amountBase: 15000,
    gstRate: 18,
    gstAmount: 2700,
    totalAmount: 17700,
    dateIso: today,
    fy: getIndianFY(today),
    paymentMode: 'Card',
    status: 'Paid',
  },
  {
    id: 'acc-3',
    type: 'expense',
    category: 'Admin',
    party: 'Office Stationery & Print',
    description: 'Client pitch printouts & supplies',
    amountBase: 3200,
    gstRate: 12,
    gstAmount: 384,
    totalAmount: 3584,
    dateIso: today,
    fy: getIndianFY(today),
    paymentMode: 'UPI',
    status: 'Paid',
  },
  {
    id: 'acc-4',
    type: 'expense',
    category: 'Travel',
    party: 'Airlines & Cab',
    description: 'Client site meeting travel',
    amountBase: 8500,
    gstRate: 5,
    gstAmount: 425,
    totalAmount: 8925,
    dateIso: today,
    fy: getIndianFY(today),
    paymentMode: 'Card',
    status: 'Paid',
  },
];

export async function loadLedger(): Promise<AccountingEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(LEDGER_KEY);
    if (!raw) return SEED_ENTRIES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : SEED_ENTRIES;
  } catch {
    return SEED_ENTRIES;
  }
}

export async function saveLedger(entries: AccountingEntry[]): Promise<void> {
  await AsyncStorage.setItem(LEDGER_KEY, JSON.stringify(entries));
}

export function computeAccountingSummary(entries: AccountingEntry[]) {
  let totalIncomeBase = 0;
  let totalIncomeGst = 0;
  let totalIncomeGross = 0;
  let totalTdsReceivable = 0;
  let totalExpenseBase = 0;
  let totalInputGstCredit = 0;
  let totalExpenseGross = 0;
  let pendingReceivables = 0;
  let pendingPayables = 0;

  const expenseByCategory: Record<string, number> = {};
  const incomeByCategory: Record<string, number> = {};

  for (const e of entries) {
    if (e.type === 'income') {
      totalIncomeBase += e.amountBase;
      totalIncomeGst += e.gstAmount;
      totalIncomeGross += e.totalAmount;
      totalTdsReceivable += e.tdsRate ? (e.amountBase * e.tdsRate) / 100 : 0;
      if (e.status === 'Pending') pendingReceivables += e.totalAmount;
      incomeByCategory[e.category] = (incomeByCategory[e.category] ?? 0) + e.totalAmount;
    } else {
      totalExpenseBase += e.amountBase;
      totalInputGstCredit += e.gstAmount;
      totalExpenseGross += e.totalAmount;
      if (e.status === 'Pending') pendingPayables += e.totalAmount;
      expenseByCategory[e.category] = (expenseByCategory[e.category] ?? 0) + e.totalAmount;
    }
  }

  const netProfitPreTax = totalIncomeBase - totalExpenseBase;
  const netGstPayable = Math.max(0, totalIncomeGst - totalInputGstCredit);
  const netGstCreditCarryForward = Math.max(0, totalInputGstCredit - totalIncomeGst);

  return {
    totalIncomeBase,
    totalIncomeGst,
    totalIncomeGross,
    totalTdsReceivable,
    totalExpenseBase,
    totalInputGstCredit,
    totalExpenseGross,
    pendingReceivables,
    pendingPayables,
    netProfitPreTax,
    netGstPayable,
    netGstCreditCarryForward,
    expenseByCategory,
    incomeByCategory,
  };
}

/**
 * Parses spoken/typed commands like:
 * - "marketing expense 4500 for Meta ads"
 * - "admin bill 1200 stationery gst 18"
 * - "income 75000 consulting fee from ABC Architects"
 */
export function parseAccountingCommand(command: string): Partial<AccountingEntry> {
  const text = command.trim();
  const lower = text.toLowerCase();

  const isIncome =
    lower.includes('income') ||
    lower.includes('received') ||
    lower.includes('invoice') ||
    lower.includes('revenue') ||
    lower.includes('retainer');
  const type: LedgerType = isIncome ? 'income' : 'expense';

  // Extract first amount (supports commas, ₹, rs, inr)
  const amountMatch = text.replace(/,/g, '').match(/(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d{1,2})?)/i);
  const amountBase = amountMatch ? Number(amountMatch[1]) : 0;

  // Extract GST if mentioned (e.g. "gst 18" or "18% gst")
  const gstMatch =
    lower.match(/gst\s*(\d{1,2})/) ?? lower.match(/(\d{1,2})\s*%?\s*gst/);
  const rawGst = gstMatch ? Number(gstMatch[1]) : type === 'income' ? 18 : 0;
  const gstRate = (GST_RATES as readonly number[]).includes(rawGst) ? rawGst : 0;
  const gstAmount = Math.round((amountBase * gstRate) / 100);

  let category = type === 'income' ? 'Consulting Fee' : 'Admin';
  if (lower.includes('market') || lower.includes('ad') || lower.includes('promo') || lower.includes('linkedin')) {
    category = 'Marketing';
  } else if (lower.includes('travel') || lower.includes('flight') || lower.includes('cab') || lower.includes('hotel')) {
    category = 'Travel';
  } else if (lower.includes('software') || lower.includes('saas') || lower.includes('subscription') || lower.includes('cloud')) {
    category = 'Software & SaaS';
  } else if (lower.includes('rent') || lower.includes('office') || lower.includes('lease')) {
    category = 'Office & Rent';
  } else if (lower.includes('electric') || lower.includes('internet') || lower.includes('phone') || lower.includes('wifi')) {
    category = 'Utilities';
  } else if (lower.includes('ca ') || lower.includes('legal') || lower.includes('audit') || lower.includes('lawyer')) {
    category = 'Professional Fees';
  } else if (lower.includes('dinner') || lower.includes('lunch') || lower.includes('coffee') || lower.includes('hospitality')) {
    category = 'Client Hospitality';
  } else if (lower.includes('salary') || lower.includes('contractor') || lower.includes('freelance')) {
    category = 'Salaries & Contractors';
  } else if (lower.includes('retainer')) {
    category = 'Advisory Retainer';
  } else if (lower.includes('milestone')) {
    category = 'Project Milestone';
  }

  return {
    type,
    category,
    amountBase,
    gstRate,
    gstAmount,
    totalAmount: amountBase + gstAmount,
    description: text,
    party: isIncome ? 'Client (Edit)' : 'Vendor (Edit)',
    commandNote: text,
    dateIso: new Date().toISOString().slice(0, 10),
    fy: getIndianFY(new Date().toISOString().slice(0, 10)),
    paymentMode: 'UPI',
    status: 'Paid',
  };
}

export function exportLedgerToCsv(entries: AccountingEntry[]): string {
  const header = [
    'Date',
    'FY',
    'Type',
    'Category',
    'Party',
    'InvoiceNo',
    'Description',
    'BaseAmount_INR',
    'GSTRate_%',
    'GSTAmount_INR',
    'TotalAmount_INR',
    'TDS_%',
    'PaymentMode',
    'Status',
    'Attachment',
  ].join(',');

  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;

  const rows = entries.map((e) =>
    [
      e.dateIso,
      e.fy,
      e.type,
      e.category,
      e.party,
      e.invoiceNo ?? '',
      e.description,
      e.amountBase,
      e.gstRate,
      e.gstAmount,
      e.totalAmount,
      e.tdsRate ?? 0,
      e.paymentMode,
      e.status,
      e.attachmentName ?? '',
    ]
      .map(esc)
      .join(',')
  );

  return [header, ...rows].join('\n');
}

export function parseLedgerFromCsv(csvText: string): AccountingEntry[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const header = lines[0].split(',').map((h) => h.replace(/"/g, '').trim().toLowerCase());
  const idx = (keys: string[]) => header.findIndex((h) => keys.some((k) => h.includes(k)));

  const iDate = idx(['date']);
  const iType = idx(['type']);
  const iCat = idx(['category']);
  const iParty = idx(['party', 'client', 'vendor']);
  const iDesc = idx(['desc', 'note', 'particular']);
  const iAmt = idx(['base', 'amount', 'total', 'debit', 'credit']);
  const iGst = idx(['gst rate', 'gstrate']);

  const out: AccountingEntry[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map((c) => c.replace(/^"|"$/g, '').trim());
    const amt = Number(String(cols[iAmt] ?? '0').replace(/[^0-9.]/g, '')) || 0;
    if (amt <= 0) continue;
    const rawType = (cols[iType] ?? '').toLowerCase();
    const type: LedgerType = rawType.includes('inc') || rawType.includes('cr') ? 'income' : 'expense';
    const gstRate = Number(cols[iGst] ?? 0) || 0;
    const gstAmount = Math.round((amt * gstRate) / 100);
    const dateIso = cols[iDate] || new Date().toISOString().slice(0, 10);
    out.push({
      id: `csv-acc-${Date.now()}-${i}`,
      type,
      category: cols[iCat] || (type === 'income' ? 'Consulting Fee' : 'Admin'),
      party: cols[iParty] || 'Imported Entry',
      description: cols[iDesc] || 'Imported from CSV/Sheet',
      amountBase: amt,
      gstRate,
      gstAmount,
      totalAmount: amt + gstAmount,
      dateIso,
      fy: getIndianFY(dateIso),
      paymentMode: 'Bank Transfer',
      status: 'Paid',
      attachmentType: 'spreadsheet',
    });
  }
  return out;
}
