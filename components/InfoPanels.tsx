"use client";

import { motion } from "framer-motion";
import {
  Activity,
  CheckCircle2,
  ExternalLink,
  FileJson2,
  KeyRound,
  Link2,
  Lock,
  ShieldCheck,
  Trash2,
  Wifi,
} from "lucide-react";
import { API_URL, PROVIDER_URL, type ServicesResponse } from "@/lib/site1";
import type { ActivityEntry } from "@/lib/types";

export type TabId = "constellation" | "bridging" | "logs" | "trust";

interface InfoPanelProps {
  tab: Exclude<TabId, "constellation">;
  logs: ActivityEntry[];
  onClearLogs: () => void;
  liveServices: ServicesResponse | null;
  latencyMs: number | null;
  byokModel: string;
  hasKey: boolean;
}

export default function InfoPanel({
  tab,
  logs,
  onClearLogs,
  liveServices,
  latencyMs,
  byokModel,
  hasKey,
}: InfoPanelProps) {
  return (
    <motion.div
      key={tab}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      className="glass-card h-full min-h-0 overflow-y-auto p-4 sm:p-5"
    >
      {tab === "bridging" && <BridgingPanel liveServices={liveServices} latencyMs={latencyMs} />}
      {tab === "logs" && <LogsPanel logs={logs} onClearLogs={onClearLogs} />}
      {tab === "trust" && <TrustPanel byokModel={byokModel} hasKey={hasKey} />}
    </motion.div>
  );
}

function PanelHeading({ eyebrow, title, icon: Icon }: { eyebrow: string; title: string; icon: typeof Link2 }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/90 to-sky-500/90 text-white shadow-sm dark:from-violet-500 dark:to-cyan-500">
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-violet-600 dark:text-violet-300">{eyebrow}</p>
        <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">{title}</h2>
      </div>
    </div>
  );
}

function BridgingPanel({ liveServices, latencyMs }: { liveServices: ServicesResponse | null; latencyMs: number | null }) {
  return (
    <div>
      <PanelHeading eyebrow="Cross-Site Agent Protocol" title="Agent-to-Agent Bridging" icon={Link2} />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/80 bg-white/70 p-4 dark:border-violet-400/15 dark:bg-white/[0.04]">
          <h3 className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-slate-100">
            <FileJson2 className="h-4 w-4 text-violet-600 dark:text-violet-300" />
            Manifest &amp; Allowed Peers
          </h3>
          <p className="mt-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
            Site 2 declares its identity, tools, and trust boundary via{" "}
            <a href="/agent-manifest.json" target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 font-semibold text-violet-700 underline dark:text-violet-300">
              /agent-manifest.json <ExternalLink className="h-3 w-3" />
            </a>{" "}
            and <a href="/.well-known/agent.json" target="_blank" rel="noreferrer" className="font-semibold text-violet-700 underline dark:text-violet-300">/.well-known/agent.json</a>. Both are served with <code>Access-Control-Allow-Origin: *</code>.
          </p>
          <div className="mt-3 space-y-1.5 font-mono text-[11px]">
            <PeerRow label="Site 1 Provider Hub (allowed peer)" url={PROVIDER_URL} />
            <PeerRow label="Site 1 Live API" url={API_URL} />
          </div>
        </div>

        <div className="rounded-2xl border border-white/80 bg-white/70 p-4 dark:border-violet-400/15 dark:bg-white/[0.04]">
          <h3 className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-slate-100">
            <Wifi className="h-4 w-4 text-emerald-600 dark:text-emerald-300" />
            Live Handshake Status
          </h3>
          <div className="mt-3 space-y-2 text-[11px]">
            <StatusLine label={`GET ${API_URL}/api/services`} value={liveServices ? `200 OK · ${liveServices.total} services · ${latencyMs}ms` : "Waiting for live call"} ok={Boolean(liveServices)} />
            <StatusLine label={`POST ${API_URL}/api/quotes`} value="Gated by human confirmation + Idempotency-Key" ok />
            <StatusLine label="Site 2 browser proxy" value="Same-origin bridge preserves live Site 1 request & headers" ok />
          </div>
        </div>

        <div className="rounded-2xl border border-white/80 bg-white/70 p-4 lg:col-span-2 dark:border-violet-400/15 dark:bg-white/[0.04]">
          <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">Exposed Site 2 Tools &amp; Capabilities</h3>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["list_services", "GET /api/services"],
              ["get_service", "GET /api/services/{id}"],
              ["create_quote", "POST /api/quotes"],
              ["service-recommendation", "Live catalog + BYOK intent"],
              ["human-confirmation-gate", "Explicit user approval (WRITE only)"],
              ["byok-browser-llm", "localStorage only"],
            ].map(([tool, desc]) => (
              <div key={tool} className="rounded-xl border border-white/80 bg-white/60 p-2.5 dark:border-violet-400/10 dark:bg-white/[0.03]">
                <p className="font-mono text-[11px] font-bold text-violet-700 dark:text-violet-300">{tool}</p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function LogsPanel({ logs, onClearLogs }: { logs: ActivityEntry[]; onClearLogs: () => void }) {
  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <PanelHeading eyebrow="Verifiable Runtime Trace" title="Activity Logs" icon={Activity} />
        <button type="button" onClick={onClearLogs} className="glass-pill mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 dark:text-slate-200 dark:hover:text-rose-300">
          <Trash2 className="h-3.5 w-3.5" />
          Clear logs
        </button>
      </div>
      <div className="rounded-2xl border border-white/80 bg-white/70 p-3 dark:border-violet-400/15 dark:bg-white/[0.04]">
        {logs.length === 0 ? (
          <p className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">No activity yet. Send a prompt to start a live cross-site run.</p>
        ) : (
          <div className="space-y-1.5">
            {logs.map((entry) => (
              <div key={entry.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-white/70 bg-white/60 px-3 py-2 text-[11px] dark:border-violet-400/10 dark:bg-white/[0.03]">
                <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">{entry.time}</span>
                <span className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${entry.status === "error" ? "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-200" : entry.status === "ok" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200" : "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-200"}`}>
                  {entry.kind}
                </span>
                <span className="min-w-0 flex-1 text-slate-700 dark:text-slate-200">{entry.label}</span>
                {entry.latencyMs !== undefined && <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">{entry.latencyMs}ms</span>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function TrustPanel({ byokModel, hasKey }: { byokModel: string; hasKey: boolean }) {
  const items = [
    { icon: ShieldCheck, title: "Explicit Human Confirmation Gate", text: "No quote is ever submitted automatically. Step 5 pauses until you click Confirm & Execute, or you can Cancel to send nothing. READ queries skip Step 5." },
    { icon: KeyRound, title: `Browser-Only BYOK (${byokModel})`, text: hasKey ? "Your API key is saved in this browser's localStorage only. It never reaches Site 1 or any Site 2 server." : "No API key stored yet. Add one in AI Settings (BYOK) — keys stay strictly in localStorage." },
    { icon: Lock, title: "Idempotent Quote Execution", text: "Every POST /api/quotes carries a generated Idempotency-Key header so retries cannot create duplicate quotes." },
    { icon: CheckCircle2, title: "Verified Peer Allowlist", text: `${PROVIDER_URL} is declared as an allowed peer in agent-manifest.json.` },
    { icon: Wifi, title: "Live Data, No Mock Fallbacks", text: "Service names, prices, timelines, and quote IDs all come directly from Site 1's live API. Errors are surfaced, never faked." },
  ];

  return (
    <div>
      <PanelHeading eyebrow="Open Agentic Web Safety" title="Trust & Safety" icon={ShieldCheck} />
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="rounded-2xl border border-white/80 bg-white/70 p-4 dark:border-violet-400/15 dark:bg-white/[0.04]">
              <Icon className="h-5 w-5 text-violet-600 dark:text-violet-300" />
              <h3 className="mt-2 text-xs font-bold text-slate-900 dark:text-slate-100">{item.title}</h3>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">{item.text}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PeerRow({ label, url }: { label: string; url: string }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-lg bg-white/70 px-2 py-1.5 dark:bg-white/[0.04]">
      <span className="font-sans text-[11px] font-semibold text-slate-600 dark:text-slate-300">{label}</span>
      <a href={url} target="_blank" rel="noreferrer" className="truncate text-violet-700 hover:underline dark:text-violet-300">
        {url.replace("https://", "")}
      </a>
    </div>
  );
}

function StatusLine({ label, value, ok }: { label: string; value: string; ok: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white/70 px-2.5 py-2 dark:bg-white/[0.04]">
      <span className="break-all font-mono text-[11px] text-slate-600 dark:text-slate-300">{label}</span>
      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${ok ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200" : "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-200"}`}>
        <CheckCircle2 className="h-2.5 w-2.5" />
        {value}
      </span>
    </div>
  );
}
