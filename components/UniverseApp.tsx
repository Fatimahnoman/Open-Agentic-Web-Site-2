"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  KeyRound,
  Link2,
  Moon,
  Settings2,
  Sparkles,
  Sun,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  analyzePromptWithByok,
  API_URL,
  createIdempotencyKey,
  detectAnswerScope,
  detectIntent,
  displayModelName,
  fetchSite1Services,
  formatCatalogMessage,
  formatGreetingMessage,
  formatServiceAnswer,
  formatThanksMessage,
  formatTimestamp,
  isCatalogQuery,
  isGreeting,
  isThanks,
  loadByok,
  matchServiceLocally,
  postSite1Quote,
  PROVIDER_URL,
  resolveFollowUpService,
  type AnswerScope,
  type ByokSettings,
  type QuoteRequestPayload,
  type ServicesResponse,
  type SflyraService,
} from "@/lib/site1";
import type { ActivityEntry, ChainState, ChatMessage, StepId } from "@/lib/types";
import AISettingsModal from "./AISettingsModal";
import BeamOverlay from "./BeamOverlay";
import ChatPanel from "./ChatPanel";
import ConstellationPanel from "./ConstellationPanel";
import InfoPanel, { type TabId } from "./InfoPanels";
import ReasoningChain from "./ReasoningChain";

const TABS: { id: TabId; label: string }[] = [
  { id: "constellation", label: "Constellation Orbit" },
  { id: "logs", label: "Activity Logs" },
  { id: "trust", label: "Trust & Safety" },
];

const STEP_COLORS: Record<StepId, string> = {
  1: "#3B82F6",
  2: "#8B5CF6",
  3: "#10B981",
  4: "#6366F1",
  5: "#F59E0B",
};

const ALL_IDLE: Record<StepId, ChainState["statuses"][StepId]> = {
  1: "idle",
  2: "idle",
  3: "idle",
  4: "idle",
  5: "idle",
};

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

function makeInitialChain(model: string): ChainState {
  return {
    runId: 0,
    prompt: "",
    promptTime: "",
    activeStep: 1,
    statuses: { ...ALL_IDLE },
    resolvedModel: model,
    analysisNote: "",
    servicesLatencyMs: null,
    servicesCount: 0,
    serviceUrl: `${API_URL}/api/services`,
    matchedServiceId: null,
    matchReason: "",
    quoteId: null,
    quoteError: null,
    idempotencyKey: null,
    busy: false,
    intent: "READ",
  };
}

function makeMessage(role: ChatMessage["role"], text: string, time = formatTimestamp()): ChatMessage {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    role,
    time,
    text,
  };
}

function resolveContextService(
  prompt: string,
  services: SflyraService[],
  lastService: SflyraService | null,
  lastCatalog: SflyraService[]
): SflyraService | null {
  return (
    resolveFollowUpService(prompt, services, lastService, lastCatalog) ??
    matchServiceLocally(prompt, services)
  );
}

export default function UniverseApp() {
  const [tab, setTab] = useState<TabId>("constellation");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [byok, setByok] = useState<ByokSettings>({
    provider: "openrouter",
    apiKey: "",
    model: "openai/gpt-oss-120b",
    enabled: true,
  });
  const [services, setServices] = useState<SflyraService[]>([]);
  const [liveServices, setLiveServices] = useState<ServicesResponse | null>(null);
  const [servicesLatency, setServicesLatency] = useState<number | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("");
  const [logs, setLogs] = useState<ActivityEntry[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chain, setChain] = useState<ChainState>(() =>
    makeInitialChain("openai/gpt-oss-120b · BYOK optional")
  );
  const [beamActive, setBeamActive] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handRef = useRef<HTMLDivElement>(null);
  const hubRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLElement | null>(null);
  const chatRef = useRef<HTMLElement | null>(null);
  const rightRef = useRef<HTMLElement | null>(null);
  const nodeRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const stepRefs = useRef<Record<StepId, React.RefObject<HTMLDivElement | null>>>({
    1: { current: null },
    2: { current: null },
    3: { current: null },
    4: { current: null },
    5: { current: null },
  }).current;

  const runTokenRef = useRef(0);
  const lastPayloadRef = useRef<QuoteRequestPayload | null>(null);
  const idempotencyKeyRef = useRef<string | null>(null);
  const lastServiceRef = useRef<SflyraService | null>(null);
  const lastCatalogRef = useRef<SflyraService[]>([]);
  const targetNodeRef = useRef<HTMLDivElement | null>(null);
  targetNodeRef.current = chain.matchedServiceId
    ? nodeRefs.current[chain.matchedServiceId] ?? null
    : null;
  const byokRef = useRef(byok);
  byokRef.current = byok;

  useEffect(() => {
    const stored = window.localStorage.getItem("sflyra.site2.theme");
    const next = stored === "dark" ? "dark" : "light";
    setTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    setByok(loadByok());
  }, []);

  const prefetchServices = useCallback(async (signal?: AbortSignal) => {
    try {
      const result = await fetchSite1Services(signal);
      setServices(result.data.services);
      setLiveServices(result.data);
      setServicesLatency(result.latencyMs);
      setFetchError(null);
    } catch (error) {
      if (signal?.aborted) return;
      setFetchError(error instanceof Error ? error.message : String(error));
    }
  }, []);

  // Silent prefetch of live services for neutral constellation nodes (no beam, no messages, no chain animation).
  useEffect(() => {
    const controller = new AbortController();
    void prefetchServices(controller.signal);
    return () => controller.abort();
  }, [prefetchServices]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      window.localStorage.setItem("sflyra.site2.theme", next);
      document.documentElement.classList.toggle("dark", next === "dark");
      setTimeout(() => setRefreshKey((k) => k + 1), 60);
      return next;
    });
  }, []);



  const appendLog = useCallback(
    (
      kind: ActivityEntry["kind"],
      label: string,
      status: ActivityEntry["status"] = "info",
      latencyMs?: number
    ) => {
      setLogs((prev) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          time: formatTimestamp(),
          kind,
          label,
          status,
          latencyMs,
        },
        ...prev,
      ].slice(0, 80));
    },
    []
  );

  const updateChain = useCallback(
    (patch: Partial<ChainState>, statuses?: Partial<ChainState["statuses"]>) => {
      setChain((prev) => ({
        ...prev,
        ...patch,
        statuses: statuses ? { ...prev.statuses, ...statuses } : prev.statuses,
      }));
    },
    []
  );

  const cancelActiveRun = useCallback(() => {
    runTokenRef.current += 1;
  }, []);

  const runChain = useCallback(
    async (promptText: string) => {
      const token = ++runTokenRef.current;
      const stale = () => runTokenRef.current !== token;
      const currentByok = byokRef.current;
      const modelLabel = displayModelName(currentByok);
      const time = formatTimestamp();
      const runId = Date.now();
      const intent = detectIntent(promptText);

      // Conversational messages get a direct, context-aware reply without a
      // cross-site GET or beam animation.
      const greeting = isGreeting(promptText);
      const thanks = !greeting && isThanks(promptText);
      if (greeting || thanks) {
        appendLog("PROMPT", `User prompt received: "${promptText.slice(0, 90)}"`);
        updateChain(
          {
            runId,
            prompt: promptText,
            promptTime: time,
            activeStep: 1,
            resolvedModel: modelLabel,
            analysisNote: "",
            servicesLatencyMs: null,
            servicesCount: 0,
            serviceUrl: `${API_URL}/api/services`,
            matchedServiceId: null,
            matchReason: "",
            quoteId: null,
            quoteError: null,
            idempotencyKey: null,
            busy: false,
            intent: "READ",
          },
          { ...ALL_IDLE, 1: "completed" }
        );
        setMessages((prev) => [
          ...prev,
          makeMessage("user", promptText, time),
          makeMessage("agent", greeting ? formatGreetingMessage() : formatThanksMessage(), time),
        ]);
        appendLog(
          "AGENT",
          greeting
            ? "Greeting understood · friendly reply (no cross-site call)"
            : "Closing acknowledged · friendly reply (no cross-site call)"
        );
        return;
      }

      lastPayloadRef.current = null;
      idempotencyKeyRef.current = null;
      setFetchError(null);
      setServicesLatency(null);
      setLiveServices(null);
      setSelectedServiceId(null);
      setBeamActive(true);

      setMessages((prev) => [...prev, makeMessage("user", promptText, time)]);

      updateChain(
        {
          runId,
          prompt: promptText,
          promptTime: time,
          activeStep: 1,
          resolvedModel: modelLabel,
          analysisNote: "",
          servicesLatencyMs: null,
          servicesCount: 0,
          serviceUrl: `${API_URL}/api/services`,
          matchedServiceId: null,
          matchReason: "",
          quoteId: null,
          quoteError: null,
          idempotencyKey: null,
          busy: true,
          intent,
        },
        { ...ALL_IDLE, 1: "active" }
      );
      setRefreshKey((k) => k + 1);
      appendLog("PROMPT", `User prompt received: "${promptText.slice(0, 90)}"`);

      await sleep(700);
      if (stale()) return;

      // Step 2
      updateChain({ activeStep: 2 }, { 1: "completed", 2: "active" });
      setRefreshKey((k) => k + 1);
      appendLog("AGENT", `Resolved intent (${intent}) · ${modelLabel} · request cross-site data from Site 1`);

      await sleep(650);
      if (stale()) return;

      // Step 3 - cross-site GET
      updateChain({ activeStep: 3 }, { 2: "completed", 3: "active" });
      setRefreshKey((k) => k + 1);

      let fetched: ServicesResponse;
      let latencyMs: number;
      let url: string;
      try {
        const result = await fetchSite1Services();
        fetched = result.data;
        latencyMs = result.latencyMs;
        url = result.url;
      } catch (error) {
        if (stale()) return;
        const message = error instanceof Error ? error.message : String(error);
        setFetchError(message);
        updateChain({ activeStep: 3, busy: false }, { 3: "error" });
        setMessages((prev) => [
          ...prev,
          makeMessage("agent", `I couldn't reach Site 1 live right now: ${message}`),
        ]);
        appendLog("SITE 1", message, "error");
        return;
      }

      if (stale()) return;
      setServices(fetched.services);
      setLiveServices(fetched);
      setServicesLatency(latencyMs);

      // Route beam to best target node during step 3 (general catalog queries target Hub only)
      const preliminary = isCatalogQuery(promptText)
        ? null
        : resolveContextService(
            promptText,
            fetched.services,
            lastServiceRef.current,
            lastCatalogRef.current
          );
      lastCatalogRef.current = fetched.services;
      setSelectedServiceId(preliminary?.id ?? null);

      updateChain(
        {
          activeStep: 3,
          servicesLatencyMs: latencyMs,
          servicesCount: fetched.total,
          serviceUrl: url,
          matchedServiceId: preliminary?.id ?? null,
        },
        { 3: "active" }
      );
      setRefreshKey((k) => k + 1);
      appendLog(
        "SITE 1",
        `GET ${url} · ${fetched.total} Services Fetched${preliminary ? ` · targeting ${preliminary.name}` : " · targeting Site 1 Hub (catalog query)"}`,
        "ok",
        latencyMs
      );

      // Hold beam on Step 3 so user sees routing to target node + step 3
      await sleep(1100);
      if (stale()) return;

      // Step 4 - processing / summarizing
      updateChain({ activeStep: 4 }, { 3: "completed", 4: "active" });
      setRefreshKey((k) => k + 1);

      await sleep(500);
      if (stale()) return;

      const byokMatch =
        currentByok.apiKey && currentByok.enabled
          ? await analyzePromptWithByok(promptText, fetched.services, currentByok)
          : null;
      if (stale()) return;

      const fallbackMatch = resolveContextService(
        promptText,
        fetched.services,
        lastServiceRef.current,
        lastCatalogRef.current
      );
      const catalogQuestion = isCatalogQuery(promptText) && !fallbackMatch;
      const byokMatched = !catalogQuestion && !fallbackMatch && byokMatch
        ? fetched.services.find((s) => s.id === byokMatch.recommendedId) ?? null
        : null;
      const matched = catalogQuestion ? null : byokMatched ?? fallbackMatch;
      const scope: AnswerScope = detectAnswerScope(promptText);
      lastServiceRef.current = matched;
      lastCatalogRef.current = fetched.services;
      const reason = matched
        ? byokMatched && byokMatch?.reasoning
          ? `BYOK (${currentByok.model}): ${byokMatch.reasoning}`
          : "Extracted from live Site 1 catalog using intent keywords & service tags."
        : "General catalog query: routed to Site 1 Hub only (no single service node).";
      const note =
        currentByok.apiKey && currentByok.enabled
          ? byokMatch
            ? `Direct browser BYOK analysis via ${currentByok.provider}.`
            : "BYOK provider unavailable; resolved locally from live catalog."
          : "Add a key in AI Settings (BYOK) to use your own model for matching.";

      setSelectedServiceId(matched?.id ?? null);

      const agentReply = catalogQuestion
        ? formatCatalogMessage(fetched.services, scope)
        : matched
          ? formatServiceAnswer(matched, scope) +
            (intent === "WRITE"
              ? "\n\nI can prepare a quote request for this service. Please confirm in Step 5 before I send anything to Site 1."
              : "")
          : formatCatalogMessage(fetched.services, scope) +
            "\n\nTell me which service you want (or ask for a quote) and I’ll route the beam to that exact node.";

      // Step 4 locks while printing answer
      setMessages((prev) => [...prev, makeMessage("agent", agentReply)]);
      appendLog(
        "AGENT",
        matched
          ? `Matched ${matched.name} · ${scope.namesOnly ? "details-only reply" : "priced/timed reply"}`
          : `Catalog response from Site 1 · ${fetched.total} services (${scope.namesOnly ? "names only" : "with requested details"})`
      );

      if (intent === "WRITE") {
        // Beam locks onto Step 5 for confirmation (WRITE always targets a specific service)
        const writeTarget = matched ?? fetched.services[0];
        updateChain(
          {
            activeStep: 5,
            matchedServiceId: writeTarget.id,
            matchReason: matched ? reason : `Quote request: defaulted to ${writeTarget.name} for confirmation (user can change).`,
            analysisNote: note,
            busy: false,
            intent,
          },
          { 4: "completed", 5: "active" }
        );
        setSelectedServiceId(writeTarget.id);
        appendLog("GATE", `WRITE intent detected · quote target: ${writeTarget.name} · awaiting explicit human confirmation before POST /api/quotes`);
      } else {
        // READ query: keep Step 4 completed/locked, Step 5 stays neutral/not required
        updateChain(
          {
            activeStep: 4,
            matchedServiceId: matched?.id ?? null,
            matchReason: reason,
            analysisNote: note,
            busy: false,
            intent,
          },
          { 4: "completed", 5: "idle" }
        );
        appendLog("GATE", "READ-only query · Step 5 human confirmation not required");
      }
      setRefreshKey((k) => k + 1);
    },
    [appendLog, updateChain]
  );

  const submitQuote = useCallback(
    async (payload: QuoteRequestPayload) => {
      lastPayloadRef.current = payload;
      if (!idempotencyKeyRef.current) {
        idempotencyKeyRef.current = createIdempotencyKey();
      }
      const key = idempotencyKeyRef.current;
      updateChain({ activeStep: 5, idempotencyKey: key }, { 5: "active" });
      setRefreshKey((k) => k + 1);
      appendLog("GATE", `Human confirmed · POST ${API_URL}/api/quotes (${key})`);

      try {
        const result = await postSite1Quote(payload, key);
        updateChain(
          { activeStep: 5, quoteId: result.data.quote_id, quoteError: null, busy: false },
          { 5: "confirmed" }
        );
        setRefreshKey((k) => k + 1);
        appendLog("SITE 1", `CONFIRMED (${result.data.quote_id})`, "ok", result.latencyMs);
        setBeamActive(false);
        setMessages((prev) => [
          ...prev,
          makeMessage("agent", `Quote confirmed live on Site 1. Quote ID: ${result.data.quote_id} (idempotency: ${key}).`),
        ]);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        updateChain({ activeStep: 5, quoteError: message, busy: false }, { 5: "error" });
        setRefreshKey((k) => k + 1);
        appendLog("SITE 1", message, "error");
        throw error;
      }
    },
    [appendLog, updateChain]
  );

  const handleCancel = useCallback(() => {
    setBeamActive(false);
    updateChain({ activeStep: 5 }, { 5: "cancelled" });
    setRefreshKey((k) => k + 1);
    appendLog("GATE", "Human cancelled — no POST sent to Site 1");
    setMessages((prev) => [...prev, makeMessage("agent", "Cancelled — nothing was sent to Site 1. Ask me anything else!")]);
  }, [appendLog, updateChain]);

  const handleReset = useCallback(() => {
    cancelActiveRun();
    lastPayloadRef.current = null;
    idempotencyKeyRef.current = null;
    lastServiceRef.current = null;
    lastCatalogRef.current = [];
    setPrompt("");
    setSelectedServiceId(null);
    setMessages([]);
    setFetchError(null);
    setServicesLatency(null);
    setLiveServices(null);
    setBeamActive(false);
    updateChain(makeInitialChain(displayModelName(byokRef.current)), { ...ALL_IDLE });
    setRefreshKey((k) => k + 1);
  }, [cancelActiveRun, updateChain]);

  const activeColor = STEP_COLORS[chain.activeStep] || "#8B5CF6";

  return (
    <div className="relative flex h-screen flex-col overflow-hidden p-2 sm:p-3">
      <header className="glass-card relative z-40 flex h-14 shrink-0 items-center justify-between gap-3 overflow-hidden px-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 via-violet-600 to-emerald-500 text-white shadow-md">
            <Sparkles className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h1 className="brand-text truncate text-[14px] font-extrabold leading-tight tracking-tight sm:text-[15px]">
              SFlyra Agent Universe
            </h1>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-violet-700 dark:text-violet-300">
              Site 2 · Client Concierge
            </p>
          </div>
        </div>

        <nav className="hidden items-center gap-1 md:flex">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setRefreshKey((k) => k + 1);
              }}
              className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                tab === item.id
                  ? "bg-white text-violet-800 shadow-sm ring-1 ring-violet-200 dark:bg-violet-500/20 dark:text-violet-100 dark:ring-violet-400/40"
                  : "text-slate-700 hover:bg-white/60 hover:text-violet-700 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-violet-200"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <span className="hidden items-center gap-1.5 rounded-full bg-emerald-100/90 px-2.5 py-1 text-[11px] font-bold text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-1 dark:ring-emerald-400/30 sm:inline-flex">
            <CheckCircle2 className="h-3 w-3" />
            Agent Ready
          </span>
          <a
            href={PROVIDER_URL}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1.5 rounded-full bg-sky-100/90 px-2.5 py-1 text-[11px] font-bold text-sky-800 transition hover:bg-sky-200/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 dark:bg-cyan-500/15 dark:text-cyan-200 dark:ring-1 dark:ring-cyan-400/30 dark:hover:bg-cyan-500/25 lg:inline-flex"
          >
            <Link2 className="h-3 w-3" />
            Site 1 Connected
          </a>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="glass-pill inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold text-violet-700 transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 dark:text-violet-200"
          >
            <Settings2 className="h-3 w-3" />
            <span className="hidden sm:inline">AI Settings (BYOK)</span>
            <span className="sm:hidden">BYOK</span>
            {byok.apiKey && <KeyRound className="h-2.5 w-2.5 text-emerald-600 dark:text-emerald-300" />}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="glass-pill inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold text-slate-700 transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 dark:text-amber-200"
            aria-label="Toggle light and dark mode"
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{theme === "dark" ? "Light" : "Dark"}</span>
          </button>
        </div>
      </header>

      {/* Mobile tab bar */}
      <div className="mt-1.5 flex shrink-0 gap-1 md:hidden">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setTab(item.id);
              setRefreshKey((k) => k + 1);
            }}
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${tab === item.id ? "bg-white/90 text-violet-800 dark:bg-violet-500/20 dark:text-violet-100" : "text-slate-700 dark:text-slate-200"}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <main className="relative z-10 mt-2 min-h-0 flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {tab === "constellation" ? (
            <motion.div
              key="workspace"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="grid h-full min-h-0 grid-cols-1 gap-3 overflow-y-auto lg:grid-cols-[1.15fr_1.1fr_0.95fr] lg:overflow-hidden"
            >
              <ConstellationPanel
                services={services}
                loading={services.length === 0 && !fetchError}
                error={fetchError}
                onRetry={() => void prefetchServices()}
                selectedServiceId={selectedServiceId}
                onSelectService={setSelectedServiceId}
                matchedServiceId={chain.matchedServiceId}
                activeStep={chain.activeStep}
                handRef={handRef}
                hubRef={hubRef}
                nodeRefs={nodeRefs}
                activeColor={activeColor}
                beamActive={beamActive}
                containerRef={leftRef}
              />

              <ChatPanel
                messages={messages}
                prompt={prompt}
                onPromptChange={setPrompt}
                onSubmitPrompt={() => {
                  const text = prompt.trim();
                  if (text) {
                    setPrompt("");
                    runChain(text);
                  }
                }}
                onQuickPrompt={(text) => {
                  if (chain.busy) return;
                  setPrompt("");
                  runChain(text);
                }}
                onNewChat={handleReset}
                busy={chain.busy}
                containerRef={chatRef}
              />

              <ReasoningChain
                chain={chain}
                services={services}
                stepRefs={stepRefs}
                onConfirm={submitQuote}
                onCancel={handleCancel}
                onClear={handleReset}
                onRetry={() => {
                  if (lastPayloadRef.current) {
                    void submitQuote(lastPayloadRef.current).catch(() => undefined);
                  }
                }}
                containerRef={rightRef}
              />
            </motion.div>
          ) : (
            <div className="h-full overflow-auto">
              <InfoPanel
                key={tab}
                tab={tab as Exclude<TabId, "constellation">}
                logs={logs}
                onClearLogs={() => setLogs([])}
                liveServices={liveServices}
                latencyMs={servicesLatency}
                byokModel={displayModelName(byok)}
                hasKey={Boolean(byok.apiKey)}
              />
            </div>
          )}
        </AnimatePresence>
      </main>

      <BeamOverlay
        handRef={handRef}
        hubRef={hubRef}
        targetNodeRef={targetNodeRef}
        leftRef={leftRef}
        chatRef={chatRef}
        rightRef={rightRef}
        stepRefs={stepRefs}
        activeStep={chain.activeStep}
        visible={tab === "constellation" && beamActive}
        refreshKey={refreshKey}
      />

      <AISettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onSaved={(next) => {
          setByok(next);
          setChain((prev) => ({ ...prev, resolvedModel: displayModelName(next) }));
          appendLog("AGENT", `BYOK settings saved locally · ${displayModelName(next)}`);
        }}
      />
    </div>
  );
}
