"use client";

import { motion } from "framer-motion";
import {
  ArrowRightLeft,
  BrainCircuit,
  Check,
  CheckCircle2,
  Clock3,
  Cpu,
  Eraser,
  ExternalLink,
  MessageSquareText,
  ShieldCheck,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { API_URL, type QuoteRequestPayload, type SflyraService } from "@/lib/site1";
import type { ChainState, StepId, StepStatus } from "@/lib/types";

const STEP_META: Record<
  StepId,
  { title: string; color: string; soft: string; icon: typeof MessageSquareText }
> = {
  1: { title: "User Prompt", color: "#3B82F6", soft: "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-200", icon: MessageSquareText },
  2: { title: "Site 2 Agent Analyzing", color: "#8B5CF6", soft: "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-200", icon: BrainCircuit },
  3: { title: "Cross-Site Request to Site 1 (GET)", color: "#10B981", soft: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200", icon: ArrowRightLeft },
  4: { title: "Site 1 Agent Processing", color: "#6366F1", soft: "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200", icon: Cpu },
  5: { title: "Human Confirmation Gate", color: "#F59E0B", soft: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-200", icon: ShieldCheck },
};

interface ReasoningChainProps {
  chain: ChainState;
  services: SflyraService[];
  stepRefs: Record<StepId, RefObject<HTMLDivElement | null>>;
  onConfirm: (payload: QuoteRequestPayload) => Promise<void>;
  onCancel: () => void;
  onClear: () => void;
  onRetry: () => void;
  containerRef?: RefObject<HTMLElement | null>;
}

function StatusBadge({ status }: { status: StepStatus }) {
  const map: Record<StepStatus, { label: string; cls: string }> = {
    idle: { label: "IDLE", cls: "bg-slate-100 text-slate-500 dark:bg-slate-700/60 dark:text-slate-300" },
    pending: { label: "PENDING", cls: "bg-slate-100 text-slate-500 dark:bg-slate-700/60 dark:text-slate-300" },
    active: { label: "ACTIVE · LIVE", cls: "bg-violet-100 text-violet-800 animate-pulse dark:bg-violet-500/25 dark:text-violet-100" },
    completed: { label: "COMPLETED ✓", cls: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200" },
    confirmed: { label: "CONFIRMED ✓", cls: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200" },
    cancelled: { label: "CANCELLED", cls: "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-200" },
    error: { label: "ERROR", cls: "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-200" },
    skipped: { label: "NOT REQUIRED", cls: "bg-slate-100 text-slate-500 dark:bg-slate-700/60 dark:text-slate-300" },
  };
  const item = map[status];
  return <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold tracking-wide ${item.cls}`}>{item.label}</span>;
}

export default function ReasoningChain({
  chain,
  services,
  stepRefs,
  onConfirm,
  onCancel,
  onClear,
  onRetry,
  containerRef,
}: ReasoningChainProps) {
  const matched = services.find((s) => s.id === chain.matchedServiceId) || null;
  const [name, setName] = useState("SFlyra Concierge Client");
  const [email, setEmail] = useState("client@example.com");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const lastRunRef = useRef<number>(-1);

  useEffect(() => {
    if (lastRunRef.current !== chain.runId) {
      lastRunRef.current = chain.runId;
      setDescription(chain.prompt ? `Quote request from the SFlyra Agent Universe concierge: ${chain.prompt}`.slice(0, 400) : "");
      setFormError(null);
      setSubmitting(false);
    }
  }, [chain.runId, chain.prompt]);

  const handleConfirm = async () => {
    if (!matched) return;
    if (name.trim().length < 2 || !email.includes("@") || description.trim().length < 10) {
      setFormError("Provide name, valid email, and description (10+ chars).");
      return;
    }
    setFormError(null);
    setSubmitting(true);
    try {
      await onConfirm({
        customer_name: name.trim(),
        email: email.trim(),
        service_id: matched.id,
        project_description: description.trim(),
        budget: `From $${matched.starting_price.toLocaleString()} ${matched.currency}`,
        timeline: matched.timeline,
      });
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Confirmation failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section ref={containerRef} className="glass-card flex h-full min-h-0 flex-col overflow-hidden p-3">
      <div className="mb-2 flex shrink-0 items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-violet-700 dark:text-violet-300">Live Agent Reasoning Chain</p>
          <div className="mt-1 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100/90 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200">
              <span className={`h-1.5 w-1.5 rounded-full ${chain.busy ? "bg-emerald-500 animate-pulse" : "bg-slate-400 dark:bg-slate-500"}`} />
              {chain.busy ? "LIVE" : "READY"}
            </span>
            <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">5-step sync</span>
          </div>
        </div>
        <button type="button" onClick={onClear} className="glass-pill inline-flex shrink-0 items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 dark:text-slate-200 dark:hover:text-rose-300">
          <Eraser className="h-3 w-3" />
          Clear
        </button>
      </div>

      <div className="mb-2 flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-white/55 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:bg-white/5 dark:text-slate-200">
        <LegendDot label="READ" color="#38BDF8" />
        <LegendDot label="BRIDGE" color="#8B5CF6" />
        <LegendDot label="PENDING" color="#F59E0B" />
        <LegendDot label="CONFIRMED" color="#10B981" />
      </div>

      <div className="chat-scroll relative min-h-0 flex-1 overflow-y-auto pr-1">
        <div className="relative flex min-h-full flex-col gap-2 pb-1">
          <div className="pointer-events-none absolute bottom-3 left-[17px] top-3 w-[2px] rounded-full bg-gradient-to-b from-sky-300 via-violet-300 to-emerald-300 opacity-55 dark:from-cyan-400/50 dark:via-violet-400/50 dark:to-emerald-400/50" />
          {([1, 2, 3, 4, 5] as StepId[]).map((stepId) => {
          const meta = STEP_META[stepId];
          const Icon = meta.icon;
          const status = chain.statuses[stepId];
          const isActive = status === "active";
          const isDone = status === "completed" || status === "confirmed";

          return (
            <div key={stepId} className="relative shrink-0 pl-8">
              <span
                className="absolute left-[7px] top-[14px] z-10 flex h-[20px] w-[20px] items-center justify-center rounded-full border-2 border-white shadow-sm dark:border-[#130d2a]"
                style={{
                  backgroundColor: isDone || isActive ? meta.color : status === "skipped" || status === "cancelled" || status === "error" ? "#94a3b8" : "#e2e8f0",
                  boxShadow: isActive ? `0 0 14px ${meta.color}cc` : undefined,
                }}
              >
                {isDone ? (
                  <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />
                ) : status === "cancelled" || status === "error" ? (
                  <X className="h-2.5 w-2.5 text-white" strokeWidth={3} />
                ) : (
                  <span className={`h-1.5 w-1.5 rounded-full ${status === "idle" ? "bg-slate-400" : "bg-white"}`} />
                )}
              </span>

              <motion.div
                ref={stepRefs[stepId]}
                animate={
                  stepId === 4 && isActive
                    ? {
                        boxShadow: [
                          "0 0 0 1.5px #EC4899, 0 0 12px #EC489955",
                          "0 0 0 3px #EC4899, 0 0 28px #EC4899aa",
                          "0 0 0 1.5px #EC4899, 0 0 12px #EC489955",
                        ],
                      }
                    : isActive
                      ? { boxShadow: `0 0 0 1.5px ${meta.color}, 0 0 22px ${meta.color}45` }
                      : { boxShadow: "0 0 0 0px transparent" }
                }
                transition={stepId === 4 && isActive ? { duration: 1.4, repeat: Infinity, ease: "easeInOut" } : { duration: 0.35 }}
                className={`relative rounded-xl border px-2.5 py-2 backdrop-blur-xl transition-colors ${isActive ? "border-white bg-white/92 dark:border-violet-300/30 dark:bg-[#1a1238]/92" : "border-white/75 bg-white/60 dark:border-violet-400/10 dark:bg-white/[0.04]"}`}
                style={isActive ? { borderColor: stepId === 4 ? "#EC4899cc" : `${meta.color}99` } : undefined}
              >
                <div className="flex items-start gap-2">
                  <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${meta.soft}`}>
                    <Icon className="h-3 w-3" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <p className="text-[11px] font-bold leading-tight text-slate-900 dark:text-slate-100">
                        {stepId}. {meta.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-1">
                        {stepId === 4 && isActive && (
                          <span className="rounded-full bg-pink-500/15 px-2 py-0.5 text-[11px] font-bold tracking-wide text-pink-700 ring-1 ring-pink-400/50 animate-pulse dark:bg-pink-500/25 dark:text-pink-200">
                            CURRENTLY ACTIVE
                          </span>
                        )}
                        <StatusBadge status={status} />
                      </div>
                    </div>

                    {stepId === 1 && (
                      <div className="mt-1">
                        {chain.prompt ? (
                          <>
                            <p className="line-clamp-1 rounded-md bg-sky-50/80 px-2 py-1 text-[11px] leading-snug text-slate-700 dark:bg-sky-500/10 dark:text-slate-200" title={chain.prompt}>“{chain.prompt}”</p>
                            <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300"><Clock3 className="h-2.5 w-2.5" />{chain.promptTime}</p>
                          </>
                        ) : (
                          <p className="text-[11px] text-slate-600 dark:text-slate-300">Waiting for a user prompt…</p>
                        )}
                      </div>
                    )}

                    {stepId === 2 && (
                      <div className="mt-1 text-[11px] text-slate-700 dark:text-slate-200">
                        {status === "idle" ? (
                          <p className="text-slate-600 dark:text-slate-300">Idle. Will analyze intent when a prompt is submitted.</p>
                        ) : (
                          <>
                            <p>Model: <span className="rounded bg-violet-50 px-1 py-0.5 font-semibold text-violet-700 dark:bg-violet-500/20 dark:text-violet-200">{chain.resolvedModel}</span></p>
                            <p className="mt-0.5 font-medium text-slate-700 dark:text-slate-200">{chain.intent === "WRITE" ? "WRITE detected → will require human confirmation." : "READ detected → will fetch live data from Site 1."}</p>
                          </>
                        )}
                      </div>
                    )}

                    {stepId === 3 && (
                      <div className="mt-1 space-y-1">
                        {status === "idle" ? (
                          <p className="text-[11px] text-slate-600 dark:text-slate-300">Idle. No cross-site request yet.</p>
                        ) : (
                          <>
                            <p className="truncate font-mono text-[11px] text-slate-700 dark:text-slate-200" title={`GET ${API_URL}/api/services`}>GET {API_URL}/api/services</p>
                            {chain.servicesLatencyMs !== null ? (
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200">
                                  <CheckCircle2 className="h-2.5 w-2.5" />
                                  {chain.servicesLatencyMs}ms · {chain.servicesCount} Services Fetched
                                </span>
                                <a href={chain.serviceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 rounded text-[11px] font-semibold text-violet-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 dark:text-violet-300">live <ExternalLink className="h-2.5 w-2.5" /></a>
                              </div>
                            ) : (
                              <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">{status === "active" ? "Awaiting live Site 1 response…" : "Pending"}</p>
                            )}
                          </>
                        )}
                      </div>
                    )}

                    {stepId === 4 && (
                      <div className="mt-1 text-[11px] text-slate-700 dark:text-slate-200">
                        {status === "idle" ? (
                          <p className="text-slate-600 dark:text-slate-300">Idle. Waiting for Site 1 response.</p>
                        ) : matched ? (
                          <>
                            <p className="font-semibold text-indigo-800 dark:text-indigo-200">Matched: {matched.name}</p>
                            <p className="mt-0.5">From <strong className="text-slate-900 dark:text-slate-100">${matched.starting_price.toLocaleString()} {matched.currency}</strong> · <strong className="text-slate-900 dark:text-slate-100">{matched.timeline}</strong></p>
                          </>
                        ) : (
                          <p className="text-slate-600 dark:text-slate-300">Extracting matching service from live response…</p>
                        )}
                      </div>
                    )}

                    {stepId === 5 && (
                      <div className="mt-1.5">
                        {status === "idle" ? (
                          <p className="rounded-lg bg-slate-50/85 px-2.5 py-1.5 text-[11px] text-slate-600 dark:bg-slate-800/40 dark:text-slate-300">
                            {chain.runId === 0 ? "Idle. Confirmation appears only for WRITE/quote requests." : "Not required for read-only query."}
                          </p>
                        ) : status === "confirmed" && chain.quoteId ? (
                          <div className="rounded-lg border border-emerald-200 bg-emerald-50/90 px-3 py-2 text-[11px] font-semibold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
                            CONFIRMED ({chain.quoteId})
                            <p className="mt-1 font-normal">Idempotency: <span className="font-mono text-[11px]">{chain.idempotencyKey}</span></p>
                          </div>
                        ) : status === "cancelled" ? (
                          <div className="rounded-lg border border-rose-200 bg-rose-50/90 px-3 py-2 text-[11px] font-semibold text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">CANCELLED — no request sent to Site 1.</div>
                        ) : status === "error" ? (
                          <div className="space-y-1.5 rounded-lg border border-rose-200 bg-rose-50/90 px-3 py-2 text-[11px] text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
                            <p className="break-words">{chain.quoteError}</p>
                            <button type="button" onClick={onRetry} className="rounded-md bg-rose-600 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-1">Retry</button>
                          </div>
                        ) : status === "active" ? (
                          <div className="space-y-2 rounded-lg border border-amber-200/70 bg-amber-50/40 p-2.5 dark:border-amber-400/20 dark:bg-amber-500/5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-900 dark:bg-amber-500/25 dark:text-amber-200">PENDING CONFIRMATION</span>
                              <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300">Human gate · no POST yet</span>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="min-h-[34px] rounded-md border border-white/90 bg-white/85 px-2.5 text-[12px] text-slate-900 outline-none placeholder:text-slate-500 focus-visible:ring-2 focus-visible:ring-violet-400 dark:border-violet-400/25 dark:bg-white/10 dark:text-slate-100 dark:placeholder:text-slate-400" aria-label="Customer name" />
                              <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="min-h-[34px] rounded-md border border-white/90 bg-white/85 px-2.5 text-[12px] text-slate-900 outline-none placeholder:text-slate-500 focus-visible:ring-2 focus-visible:ring-violet-400 dark:border-violet-400/25 dark:bg-white/10 dark:text-slate-100 dark:placeholder:text-slate-400" aria-label="Email address" />
                            </div>
                            <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Project description…" className="min-h-[34px] w-full rounded-md border border-white/90 bg-white/85 px-2.5 text-[12px] text-slate-900 outline-none placeholder:text-slate-500 focus-visible:ring-2 focus-visible:ring-violet-400 dark:border-violet-400/25 dark:bg-white/10 dark:text-slate-100 dark:placeholder:text-slate-400" aria-label="Project description" />
                            {formError && <p className="text-[11px] font-medium text-rose-600 dark:text-rose-300">{formError}</p>}
                            <div className="flex items-center gap-2 pt-0.5">
                              <button type="button" onClick={onCancel} className="min-h-[34px] rounded-lg border border-rose-200 bg-rose-50 px-3 text-[11px] font-semibold text-rose-700 transition hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-1 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">Cancel</button>
                              <button type="button" onClick={handleConfirm} disabled={submitting || !matched} className="brand-gradient inline-flex min-h-[34px] flex-1 items-center justify-center whitespace-nowrap rounded-lg px-3 text-[12px] font-semibold text-white shadow-sm transition hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">{submitting ? "Executing…" : "Confirm & Execute"}</button>
                            </div>
                          </div>
                        ) : (
                          <p className="rounded-lg bg-slate-50/85 px-2.5 py-1.5 text-[11px] text-slate-600 dark:bg-slate-800/40 dark:text-slate-300">Not required for read-only query.</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            </div>
          );
          })}
        </div>
      </div>
    </section>
  );
}

function LegendDot({ label, color }: { label: string; color: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color, boxShadow: `0 0 6px ${color}` }} />
      {label}
    </span>
  );
}
