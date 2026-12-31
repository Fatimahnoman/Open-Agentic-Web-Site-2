export const PROVIDER_URL =
  process.env.NEXT_PUBLIC_SFLYRA_PROVIDER_URL ||
  "https://open-agentic-web-frontend.vercel.app";

export const API_URL =
  process.env.NEXT_PUBLIC_SFLYRA_API_URL ||
  "https://open-agentic-web-ivory.vercel.app";

export interface SflyraService {
  id: string;
  name: string;
  description: string;
  starting_price: number;
  currency: string;
  timeline: string;
  tags: string[];
}

export interface ServicesResponse {
  services: SflyraService[];
  total: number;
}

export interface QuoteRequestPayload {
  customer_name: string;
  email: string;
  service_id: string;
  project_description: string;
  budget?: string;
  timeline?: string;
}

export interface QuoteResponse {
  quote_id: string;
  status: string;
  message: string;
  created_at: string;
}

export interface Site1Result<T> {
  data: T;
  latencyMs: number;
  url: string;
}

/**
 * All Site 1 data is fetched LIVE. Site 1's API restricts browser CORS to its
 * own origin, so requests go through Site 2's same-origin proxy which forwards
 * verbatim to `${NEXT_PUBLIC_SFLYRA_API_URL}` (no caching, no mock data).
 */
export async function fetchSite1Services(
  signal?: AbortSignal
): Promise<Site1Result<ServicesResponse>> {
  const start = performance.now();
  const url = `${API_URL}/api/services`;
  const response = await fetch("/api/site1/services", {
    method: "GET",
    cache: "no-store",
    signal,
  });
  const latencyMs = Math.round(performance.now() - start);

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(
      `Site 1 GET ${url} failed (${response.status}): ${body.slice(0, 200)}`
    );
  }

  const data = (await response.json()) as ServicesResponse;
  if (!Array.isArray(data.services) || data.services.length === 0) {
    throw new Error(`Site 1 returned no services from ${url}`);
  }
  return { data, latencyMs, url };
}

export async function postSite1Quote(
  payload: QuoteRequestPayload,
  idempotencyKey: string
): Promise<Site1Result<QuoteResponse>> {
  const start = performance.now();
  const url = `${API_URL}/api/quotes`;
  const response = await fetch("/api/site1/quotes", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify(payload),
  });
  const latencyMs = Math.round(performance.now() - start);

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(
      `Site 1 POST ${url} failed (${response.status}): ${body.slice(0, 300)}`
    );
  }

  const data = (await response.json()) as QuoteResponse;
  return { data, latencyMs, url };
}

export interface ByokSettings {
  provider: "openrouter" | "otari";
  apiKey: string;
  model: string;
  enabled: boolean;
}

export const DEFAULT_BYOK: ByokSettings = {
  provider: "openrouter",
  apiKey: "",
  model: "openai/gpt-oss-120b",
  enabled: true,
};

const BYOK_STORAGE_KEY = "sflyra.site2.byok";

export function loadByok(): ByokSettings {
  if (typeof window === "undefined") return DEFAULT_BYOK;
  try {
    const raw = window.localStorage.getItem(BYOK_STORAGE_KEY);
    if (!raw) return DEFAULT_BYOK;
    const parsed = JSON.parse(raw) as Partial<ByokSettings>;
    return { ...DEFAULT_BYOK, ...parsed };
  } catch {
    return DEFAULT_BYOK;
  }
}

export function saveByok(settings: ByokSettings): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(BYOK_STORAGE_KEY, JSON.stringify(settings));
}

export function clearByok(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(BYOK_STORAGE_KEY);
}

export function displayModelName(settings: ByokSettings): string {
  if (settings.apiKey && settings.enabled) return settings.model;
  return `${settings.model} · BYOK optional`;
}

/**
 * Optional browser-only BYOK intent analysis. The key is sent ONLY directly
 * from the browser to the user's chosen LLM provider — never to Site 2 or Site 1.
 */
export async function analyzePromptWithByok(
  prompt: string,
  services: SflyraService[],
  settings: ByokSettings
): Promise<{ recommendedId: string; reasoning: string } | null> {
  if (!settings.apiKey || !settings.enabled) return null;

  const endpoint =
    settings.provider === "openrouter"
      ? "https://openrouter.ai/api/v1/chat/completions"
      : "https://api.otari.ai/api/v1/chat/completions";

  const catalog = services
    .map(
      (s) =>
        `${s.id} | ${s.name} | $${s.starting_price} | ${s.timeline} | ${s.description}`
    )
    .join("\n");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${settings.apiKey}`,
      },
      body: JSON.stringify({
        model: settings.model,
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content:
              "You are the Site 2 Client Concierge. Select the single best matching service id from the catalog for the user's request. Respond with strict JSON: {\"recommendedId\": string, \"reasoning\": string}.",
          },
          {
            role: "user",
            content: `Catalog:\n${catalog}\n\nUser request:\n${prompt}`,
          },
        ],
      }),
      signal: controller.signal,
    });
    if (!response.ok) return null;
    const json = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = json.choices?.[0]?.message?.content ?? "";
    const match = content.match(/\{[\s\S]*\}/);
    if (!match) return null;
    const parsed = JSON.parse(match[0]) as {
      recommendedId?: string;
      reasoning?: string;
    };
    if (!parsed.recommendedId) return null;
    return {
      recommendedId: parsed.recommendedId,
      reasoning: parsed.reasoning || "BYOK model resolved the best service match.",
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

const KEYWORDS: Record<string, string[]> = {
  "ai-agentic-systems": ["ai", "agent", "agentic", "rag", "llm", "byok", "chatbot", "automation agent"],
  "full-stack-product-build": ["full-stack", "full stack", "fullstack", "dashboard", "auth", "database", "saas", "platform", "product build", "backend"],
  "automation-integrations": ["automate", "automation", "integration", "integrations", "webhook", "crm", "api", "workflow"],
  "premium-web-experience": ["web", "website", "frontend", "front-end", "landing", "marketing", "3d", "brand", "portfolio"],
  "mvp-sprint": ["mvp", "sprint", "startup", "idea", "launch", "prototype"],
  "ux-audit-revamp": ["ux", "audit", "revamp", "redesign", "ui", "friction", "usability"],
};

const GREETING_RE =
  /^\s*(?:assalam[\s-]*(?:o|u)?[\s-]*(?:alaikum|alaykum)|salam|hello|hi+|hey+|namaste|good\s+(?:morning|afternoon|evening)|yo)[\s,.!?]*(?:(?:ji|bhai|there|friend|kaise\s+ho|kese\s+ho|how\s+are\s+you|what'?s\s+up)[\s,.!?]*)?\s*$/i;

const THANKS_RE = /^\s*(?:thanks?|thank\s+you|shukriya|shukriyya|dhanyavaad|thank\s+u)[\s,.!?]*$/i;

export function isGreeting(prompt: string): boolean {
  return GREETING_RE.test(prompt);
}

export function isThanks(prompt: string): boolean {
  return THANKS_RE.test(prompt);
}

export function formatGreetingMessage(): string {
  return "Assalam-o-Alaikum! 👋 I'm the SFlyra Client Concierge. I can tell you which services we offer, their starting prices, estimated timelines, or prepare a quote request.\n\nTry: “What services do you offer?” or “Kn kn si services hain?”";
}

export function formatThanksMessage(): string {
  return "You're welcome! 😊 Ask me for the service list, a specific price, timeline, or a quote whenever you're ready.";
}

export interface AnswerScope {
  includePrices: boolean;
  includeTimeline: boolean;
  namesOnly: boolean;
}

/** Detects whether the user actually asked for prices and/or timelines. */
export function detectAnswerScope(prompt: string): AnswerScope {
  const lower = prompt.toLowerCase();
  const includePrices =
    /\b(price|prices|pricing|cost|costs|rate|rates|budget|fee|fees|charge|charges|how\s+much|starting\s+price|starting\s+at|kitne\s+ka|kitni\s+ke|kya\s+rate|qeemat|keemat|daam|paisa|paisay)\b/.test(
      lower
    );
  const includeTimeline =
    /\b(timeline|time|duration|how\s+long|days?|weeks?|months?|delivery|turnaround|timeframe|kitne\s+din|kitna\s+time|kitna\s+waqt|kab\s+tak|sabse\s+jaldi)\b/.test(
      lower
    );
  return {
    includePrices,
    includeTimeline,
    namesOnly: !includePrices && !includeTimeline,
  };
}

export function isCatalogQuery(prompt: string): boolean {
  const lower = prompt.toLowerCase();
  return /what services|which services|services do you offer|what do you offer|what do you do|what can you do|list services|list all services|show services|show all services|all services|your services|service catalog|catalog|price list|show prices|all prices|prices of (?:all|your|the)|how much do you charge|what are your services|kn kn si|kaun kaun si|koun si|konsi services|kya services|services offer|sab services|saari services|sari services|sab ka price|kitne ka sab/.test(
    lower
  );
}

/**
 * Resolves contextual follow-ups against the last live catalog / last matched
 * service, e.g. "uska price kya hai", "its timeline?", "second one", "cheapest".
 */
export function resolveFollowUpService(
  prompt: string,
  services: SflyraService[],
  lastService: SflyraService | null,
  lastCatalog: SflyraService[]
): SflyraService | null {
  if (services.length === 0) return null;
  const lower = prompt.toLowerCase();
  const pool = lastCatalog.length ? lastCatalog : services;

  const positional = lower.match(/\b(?:first|1st|second|2nd|third|3rd|fourth|4th|fifth|5th|sixth|6th|last)\b/);
  if (positional) {
    const word = positional[0];
    if (word === "last") return pool[pool.length - 1] ?? null;
    const map: Record<string, number> = {
      first: 0, "1st": 0,
      second: 1, "2nd": 1,
      third: 2, "3rd": 2,
      fourth: 3, "4th": 3,
      fifth: 4, "5th": 4,
      sixth: 5, "6th": 5,
    };
    const picked = pool[map[word]];
    if (picked) return services.find((s) => s.id === picked.id) ?? null;
  }

  if (/cheapest|most affordable|lowest|sasta|sabse\s+sasta|best\s+price/.test(lower)) {
    return services.reduce((min, s) => (s.starting_price < min.starting_price ? s : min), services[0]);
  }
  if (/most expensive|costliest|highest|premium\s+tier/.test(lower)) {
    return services.reduce((max, s) => (s.starting_price > max.starting_price ? s : max), services[0]);
  }

  if (/\b(uska|uski|uske|iski|iska|is\s+service|its|that\s+one|same\s+one|yehi|yeh\s+service|isliye)\b/.test(lower) && lastService) {
    return services.find((s) => s.id === lastService.id) ?? null;
  }

  return null;
}

/**
 * Deterministic intent resolver using ONLY the live catalog coming from Site 1.
 * Returns null for general catalog/price queries (or when nothing matches) so the
 * beam targets the Site 1 Hub only instead of a random service node.
 */
export function matchServiceLocally(
  prompt: string,
  services: SflyraService[]
): SflyraService | null {
  if (services.length === 0) return null;
  if (isCatalogQuery(prompt)) return null;

  const lower = prompt.toLowerCase();
  let best: SflyraService | null = null;
  let bestScore = 0;

  for (const service of services) {
    let score = 0;
    const keys = KEYWORDS[service.id] || [];
    for (const key of keys) {
      if (lower.includes(key)) score += 2;
    }
    for (const tag of service.tags) {
      if (lower.includes(tag.toLowerCase())) score += 1;
    }
    for (const word of service.name.toLowerCase().split(/[^a-z0-9]+/)) {
      if (word.length > 2 && lower.includes(word)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = service;
    }
  }

  return bestScore > 0 ? best : null;
}

export function detectIntent(prompt: string): "READ" | "WRITE" {
  const lower = prompt.toLowerCase();
  const writeSignals = [
    "quote",
    "book",
    "booking",
    "buy",
    "purchase",
    "hire",
    "start project",
    "get started",
    "request a quote",
    "request quote",
    "contact",
    "schedule",
    "sign up",
    "proceed",
  ];
  return writeSignals.some((s) => lower.includes(s)) ? "WRITE" : "READ";
}

/**
 * By default only service NAMES are listed. Prices and timelines are included
 * only when the user explicitly asks for them.
 */
export function formatCatalogMessage(
  services: SflyraService[],
  scope: Partial<AnswerScope> = {}
): string {
  const includePrices = scope.includePrices ?? false;
  const includeTimeline = scope.includeTimeline ?? false;
  const lines = services.map((s) => {
    const meta: string[] = [];
    if (includePrices) meta.push(`From $${s.starting_price.toLocaleString()} ${s.currency}`);
    if (includeTimeline) meta.push(s.timeline);
    return `• ${s.name}${meta.length ? ` — ${meta.join(" · ")}` : ""}`;
  });
  const suffix = includePrices
    ? includeTimeline
      ? " with starting prices and estimated timelines"
      : " with starting prices"
    : includeTimeline
      ? " with estimated timelines"
      : "";
  const hint =
    includePrices || includeTimeline
      ? ""
      : "\n\nWant starting prices, timelines, or a quote? Just ask.";
  return `Site 1 (SFlyra Provider) responds: We offer ${services.length} live digital engineering services${suffix}:\n${lines.join("\n")}${hint}`;
}

export function formatServiceAnswer(
  service: SflyraService,
  scope: Partial<AnswerScope> = {}
): string {
  const includePrices = scope.includePrices ?? false;
  const includeTimeline = scope.includeTimeline ?? false;
  let lead = service.name;
  if (includePrices) {
    lead += ` starts at $${service.starting_price.toLocaleString()} ${service.currency}`;
  }
  if (includeTimeline) {
    lead += `${includePrices ? " with an" : " has an"} estimated timeline of ${service.timeline}`;
  }
  const hint =
    includePrices || includeTimeline
      ? ""
      : " Ask for its starting price, timeline, or a quote whenever you like.";
  return `Site 1 (SFlyra Provider) responds: ${lead}. ${service.description}${hint}`;
}

export function createIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `site2-quote-${crypto.randomUUID()}`;
  }
  return `site2-quote-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export function formatTimestamp(date = new Date()): string {
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

