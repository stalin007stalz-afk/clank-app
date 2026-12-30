import { BrandConfig } from '@/data/brands';
import { fetchDailyNews } from '@/services/liveDataService';
import { loadApiKey, loadSettings, loadWebSearchKey } from '@/services/settingsStore';

export interface WebSource {
  title: string;
  snippet: string;
  url: string;
  origin: 'News' | 'Web' | 'Wiki' | 'Search';
}

export interface AgentResponse {
  text: string;
  sources: WebSource[];
  modeLabel: string;
}

async function fetchJsonTimeout(url: string, init?: RequestInit, ms = 12000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function searchDuckDuckGo(query: string): Promise<WebSource[]> {
  try {
    const q = encodeURIComponent(query);
    const res = await fetchJsonTimeout(`https://api.duckduckgo.com/?q=${q}&format=json&no_html=1&skip_disambig=1`, undefined, 7000);
    if (!res.ok) return [];
    const data = await res.json();
    const out: WebSource[] = [];

    if (data?.AbstractText) {
      out.push({
        title: data.Heading || query,
        snippet: data.AbstractText,
        url: data.AbstractURL || '',
        origin: 'Web',
      });
    }

    const related = Array.isArray(data?.RelatedTopics) ? data.RelatedTopics : [];
    for (const item of related.slice(0, 3)) {
      if (item?.Text) {
        out.push({
          title: item.FirstURL ? item.FirstURL.split('/').pop()?.replace(/_/g, ' ') || 'Reference' : 'Reference',
          snippet: item.Text,
          url: item.FirstURL || '',
          origin: 'Web',
        });
      }
    }
    return out;
  } catch {
    return [];
  }
}

async function searchWikipedia(query: string): Promise<WebSource[]> {
  try {
    const q = encodeURIComponent(query);
    const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${q}&srlimit=2&format=json&origin=*`;
    const res = await fetchJsonTimeout(url, undefined, 7000);
    if (!res.ok) return [];
    const data = await res.json();
    const hits = data?.query?.search ?? [];
    return hits.map((h: { title: string; snippet: string }) => ({
      title: h.title,
      snippet: String(h.snippet ?? '').replace(/<[^>]+>/g, ''),
      url: `https://en.wikipedia.org/wiki/${encodeURIComponent(h.title.replace(/ /g, '_'))}`,
      origin: 'Wiki' as const,
    }));
  } catch {
    return [];
  }
}

async function searchSerper(query: string, apiKey: string): Promise<WebSource[]> {
  if (!apiKey) return [];
  try {
    const res = await fetchJsonTimeout(
      'https://google.serper.dev/search',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-KEY': apiKey,
        },
        body: JSON.stringify({ q: query, num: 5 }),
      },
      9000
    );
    if (!res.ok) return [];
    const data = await res.json();
    const organic = Array.isArray(data?.organic) ? data.organic : [];
    return organic.slice(0, 5).map((o: { title: string; snippet: string; link: string }) => ({
      title: o.title,
      snippet: o.snippet,
      url: o.link,
      origin: 'Search' as const,
    }));
  } catch {
    return [];
  }
}

export async function gatherLiveWebContext(query: string, serperKey: string): Promise<WebSource[]> {
  const [serper, news, ddg, wiki] = await Promise.all([
    searchSerper(query, serperKey),
    fetchDailyNews(query),
    searchDuckDuckGo(query),
    searchWikipedia(query),
  ]);

  const newsSources: WebSource[] = news.slice(0, 5).map((n) => ({
    title: n.title,
    snippet: `${n.source} · ${n.publishedAt}`,
    url: n.url,
    origin: 'News',
  }));

  const combined = [...serper, ...newsSources, ...ddg, ...wiki];
  const seen = new Set<string>();
  return combined.filter((s) => {
    const k = s.title.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  }).slice(0, 10);
}

function buildSystemPrompt(brand: BrandConfig, sources: WebSource[]): string {
  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const sourceBlock =
    sources.length > 0
      ? sources
          .map((s, i) => `[${i + 1}] (${s.origin}) ${s.title}: ${s.snippet}${s.url ? ` — ${s.url}` : ''}`)
          .join('\n')
      : 'No live search snippets returned for this exact query.';

  return [
    `You are ${brand.agentName}, the senior business development strategist and executive personal assistant for ${brand.name} ("${brand.tagline}" — ${brand.category}) inside the CLANK executive suite.`,
    `Today's date is ${today}.`,
    `You have live access to global news, current affairs, and web research below. Always think critically, synthesize actionable strategic advice, cite relevant facts or current issues naturally, and answer ANY global or business question directly without canned templates.`,
    `Live internet context:\n${sourceBlock}`,
  ].join('\n\n');
}

async function callGemini(apiKey: string, model: string, system: string, prompt: string, grounding: boolean): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model || 'gemini-2.5-flash')}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const body: Record<string, unknown> = {
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
  };
  if (grounding) {
    body.tools = [{ google_search: {} }];
  }
  const res = await fetchJsonTimeout(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }, 25000);
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini error (${res.status}): ${errText.slice(0, 160)}`);
  }
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts
    ?.map((p: { text?: string }) => p.text ?? '')
    .join('\n')
    .trim();
  if (!text) throw new Error('Gemini returned an empty response.');
  return text;
}

async function callOpenAICompatible(
  endpoint: string,
  apiKey: string,
  model: string,
  system: string,
  prompt: string
): Promise<string> {
  const url = endpoint.trim() || 'https://api.openai.com/v1/chat/completions';
  const res = await fetchJsonTimeout(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: model || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: prompt },
      ],
      temperature: 0.5,
    }),
  }, 25000);
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`AI API error (${res.status}): ${errText.slice(0, 160)}`);
  }
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error('AI API returned an empty response.');
  return text;
}

async function callAnthropic(apiKey: string, model: string, system: string, prompt: string): Promise<string> {
  const res = await fetchJsonTimeout('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: model || 'claude-sonnet-4-20250514',
      max_tokens: 900,
      system,
      messages: [{ role: 'user', content: prompt }],
    }),
  }, 25000);
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Anthropic error (${res.status}): ${errText.slice(0, 160)}`);
  }
  const data = await res.json();
  const text = data?.content
    ?.map((c: { text?: string }) => c.text ?? '')
    .join('\n')
    .trim();
  if (!text) throw new Error('Anthropic returned an empty response.');
  return text;
}

export async function runLiveAgentQuery(
  brand: BrandConfig,
  userPrompt: string
): Promise<AgentResponse> {
  const [settings, apiKey, serperKey] = await Promise.all([
    loadSettings(),
    loadApiKey(),
    loadWebSearchKey(),
  ]);

  const sources = await gatherLiveWebContext(userPrompt, serperKey);
  const system = buildSystemPrompt(brand, sources);

  // If user configured a real LLM provider + API key in Jet Settings, run live grounded synthesis!
  if (settings.aiProvider !== 'live-web' && apiKey) {
    try {
      if (settings.aiProvider === 'gemini') {
        const text = await callGemini(apiKey, settings.aiModel, system, userPrompt, settings.enableWebGrounding);
        return { text, sources, modeLabel: `Live ${settings.aiModel} + Web` };
      }
      if (settings.aiProvider === 'anthropic') {
        const text = await callAnthropic(apiKey, settings.aiModel, system, userPrompt);
        return { text, sources, modeLabel: `Live ${settings.aiModel} + Web` };
      }
      const text = await callOpenAICompatible(
        settings.aiProvider === 'custom' ? settings.customEndpoint : 'https://api.openai.com/v1/chat/completions',
        apiKey,
        settings.aiModel,
        system,
        userPrompt
      );
      return { text, sources, modeLabel: `Live ${settings.aiModel} + Web` };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach AI provider.';
      return {
        text: `Live web search succeeded, but the configured LLM returned an issue:\n${msg}\n\nCheck your API key or model inside the private-jet Settings menu.`,
        sources,
        modeLabel: 'Live Web Fallback',
      };
    }
  }

  // Zero-key live internet research mode — returns real live findings directly from the web!
  if (sources.length === 0) {
    return {
      text: `I searched the live web for "${userPrompt}" from ${brand.agentName}, but no public snippets returned right now. Check your internet connection or try broader keywords.\n\nTip: Tap the private jet icon (top-left on Hub) to add a Gemini, OpenAI, or Anthropic API key for full AI strategist reasoning.`,
      sources: [],
      modeLabel: 'Live Web Search',
    };
  }

  const newsLines = sources.filter((s) => s.origin === 'News').slice(0, 4);
  const knowledgeLines = sources.filter((s) => s.origin !== 'News').slice(0, 3);

  const sections: string[] = [
    `Live internet brief for "${userPrompt}" (${brand.name}):`,
  ];

  if (knowledgeLines.length > 0) {
    sections.push(
      'Background & Context:\n' +
        knowledgeLines.map((k) => `• ${k.title}: ${k.snippet}`).join('\n')
    );
  }

  if (newsLines.length > 0) {
    sections.push(
      'Latest Current Affairs & Headlines:\n' +
        newsLines.map((n) => `• ${n.title} (${n.snippet})`).join('\n')
    );
  }

  sections.push(
    'Tap the private jet icon (top-left on Hub) → AI Strategist Engine to plug in a Gemini, OpenAI, or Anthropic API key so I can synthesize deep, tailored strategy across these live sources.'
  );

  return {
    text: sections.join('\n\n'),
    sources,
    modeLabel: 'Live Web Research',
  };
}
