import AsyncStorage from '@react-native-async-storage/async-storage';

export interface MarketQuote {
  symbol: string;
  label: string;
  price: number;
  change: number;
  changePercent: number;
  currency: string;
  live: boolean;
}

export interface NewsItem {
  id: string;
  title: string;
  source: string;
  publishedAt: string;
  url: string;
}

export interface HubWeather {
  city: string;
  tempC: number;
  windKph: number;
  condition: string;
  code: number;
}

export interface LiveDashboardSnapshot {
  bse: MarketQuote[];
  global: MarketQuote[];
  news: NewsItem[];
  weather: HubWeather[];
  updatedAt: string;
  isCached: boolean;
}

const CACHE_KEY = '@clank/live-snapshot/v2';

const BSE_SYMBOLS: { symbol: string; label: string }[] = [
  { symbol: '^BSESN', label: 'SENSEX' },
  { symbol: 'RELIANCE.BO', label: 'RELIANCE' },
  { symbol: 'TCS.BO', label: 'TCS' },
  { symbol: 'HDFCBANK.BO', label: 'HDFCBANK' },
  { symbol: 'INFY.BO', label: 'INFY' },
  { symbol: 'ICICIBANK.BO', label: 'ICICIBANK' },
  { symbol: 'BHARTIARTL.BO', label: 'AIRTEL' },
  { symbol: 'ITC.BO', label: 'ITC' },
  { symbol: 'SBIN.BO', label: 'SBI' },
  { symbol: 'LT.BO', label: 'L&T' },
];

const GLOBAL_SYMBOLS: { symbol: string; label: string }[] = [
  { symbol: '^NSEI', label: 'NIFTY 50' },
  { symbol: '^GSPC', label: 'S&P 500' },
  { symbol: 'INR=X', label: 'USD/INR' },
  { symbol: 'GC=F', label: 'GOLD' },
  { symbol: 'BZ=F', label: 'BRENT' },
];

const HUBS = [
  { city: 'Bengaluru', lat: 12.9716, lon: 77.5946 },
  { city: 'Mumbai', lat: 19.076, lon: 72.8777 },
  { city: 'Dubai', lat: 25.2048, lon: 55.2708 },
];

async function fetchWithTimeout(url: string, ms = 9000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json, text/xml, application/rss+xml, */*',
        'User-Agent': 'Mozilla/5.0 CLANK-App/2.0',
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchYahooQuote(symbol: string, label: string): Promise<MarketQuote | null> {
  try {
    const encoded = encodeURIComponent(symbol);
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encoded}?interval=1d&range=2d`;
    const res = await fetchWithTimeout(url, 8000);
    if (!res.ok) return null;
    const json = await res.json();
    const meta = json?.chart?.result?.[0]?.meta;
    if (!meta || typeof meta.regularMarketPrice !== 'number') return null;

    const price = meta.regularMarketPrice;
    const prev = meta.chartPreviousClose ?? meta.previousClose ?? price;
    const change = price - prev;
    const changePercent = prev ? (change / prev) * 100 : 0;

    return {
      symbol,
      label,
      price,
      change,
      changePercent,
      currency: meta.currency ?? (symbol.endsWith('.BO') || symbol === '^BSESN' ? 'INR' : 'USD'),
      live: true,
    };
  } catch {
    return null;
  }
}

export async function fetchBSETicker(): Promise<MarketQuote[]> {
  const results = await Promise.allSettled(
    BSE_SYMBOLS.map((s) => fetchYahooQuote(s.symbol, s.label))
  );
  return results
    .map((r) => (r.status === 'fulfilled' ? r.value : null))
    .filter((q): q is MarketQuote => q !== null);
}

export async function fetchGlobalMarkets(): Promise<MarketQuote[]> {
  const results = await Promise.allSettled(
    GLOBAL_SYMBOLS.map((s) => fetchYahooQuote(s.symbol, s.label))
  );
  return results
    .map((r) => (r.status === 'fulfilled' ? r.value : null))
    .filter((q): q is MarketQuote => q !== null);
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .trim();
}

function extractTag(xml: string, tag: string): string {
  const regex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const m = xml.match(regex);
  return m ? decodeHtmlEntities(m[1]) : '';
}

export async function fetchDailyNews(topic = 'India business economy markets global affairs'): Promise<NewsItem[]> {
  try {
    const q = encodeURIComponent(topic);
    const url = `https://news.google.com/rss/search?q=${q}&hl=en-IN&gl=IN&ceid=IN:en`;
    const res = await fetchWithTimeout(url, 9000);
    if (!res.ok) return [];
    const xml = await res.text();
    const matches = xml.match(/<item>[\s\S]*?<\/item>/gi) ?? [];

    return matches.slice(0, 8).map((block, idx) => {
      const rawTitle = extractTag(block, 'title');
      const parts = rawTitle.split(' - ');
      const source = extractTag(block, 'source') || (parts.length > 1 ? parts.pop() ?? 'News' : 'Global News');
      const title = parts.join(' - ').trim() || rawTitle;
      const pubRaw = extractTag(block, 'pubDate');
      const link = extractTag(block, 'link');
      let publishedAt = '';
      if (pubRaw) {
        const d = new Date(pubRaw);
        if (!Number.isNaN(d.getTime())) {
          publishedAt = d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
        }
      }
      return {
        id: `news-${idx}-${Date.now()}`,
        title,
        source,
        publishedAt: publishedAt || 'Today',
        url: link,
      };
    });
  } catch {
    return [];
  }
}

function weatherCodeLabel(code: number): string {
  if (code === 0) return 'Clear';
  if (code <= 3) return 'Partly Cloudy';
  if (code <= 48) return 'Misty';
  if (code <= 67) return 'Rain';
  if (code <= 77) return 'Snow';
  if (code <= 82) return 'Showers';
  return 'Storm';
}

export async function fetchHubWeather(): Promise<HubWeather[]> {
  const results = await Promise.allSettled(
    HUBS.map(async (hub) => {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${hub.lat}&longitude=${hub.lon}&current=temperature_2m,weather_code,wind_speed_10m`;
      const res = await fetchWithTimeout(url, 8000);
      if (!res.ok) return null;
      const json = await res.json();
      const cur = json?.current;
      if (!cur) return null;
      const code = Number(cur.weather_code ?? 0);
      return {
        city: hub.city,
        tempC: Math.round(Number(cur.temperature_2m ?? 0)),
        windKph: Math.round(Number(cur.wind_speed_10m ?? 0)),
        condition: weatherCodeLabel(code),
        code,
      } as HubWeather;
    })
  );

  return results
    .map((r) => (r.status === 'fulfilled' ? r.value : null))
    .filter((w): w is HubWeather => w !== null);
}

export async function loadCachedSnapshot(): Promise<LiveDashboardSnapshot | null> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LiveDashboardSnapshot;
    return { ...parsed, isCached: true };
  } catch {
    return null;
  }
}

export async function refreshLiveSnapshot(newsTopic?: string): Promise<LiveDashboardSnapshot> {
  const [bse, global, news, weather] = await Promise.all([
    fetchBSETicker(),
    fetchGlobalMarkets(),
    fetchDailyNews(newsTopic),
    fetchHubWeather(),
  ]);

  const cached = await loadCachedSnapshot();
  const snapshot: LiveDashboardSnapshot = {
    bse: bse.length > 0 ? bse : cached?.bse ?? [],
    global: global.length > 0 ? global : cached?.global ?? [],
    news: news.length > 0 ? news : cached?.news ?? [],
    weather: weather.length > 0 ? weather : cached?.weather ?? [],
    updatedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    isCached: bse.length === 0 && global.length === 0 && news.length === 0,
  };

  if (bse.length > 0 || global.length > 0 || news.length > 0 || weather.length > 0) {
    try {
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify({ ...snapshot, isCached: false }));
    } catch {
      // non-fatal cache error
    }
  }

  return snapshot;
}
