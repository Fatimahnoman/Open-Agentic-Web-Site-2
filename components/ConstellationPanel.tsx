"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Loader2 } from "lucide-react";
import type { RefObject } from "react";
import type { SflyraService } from "@/lib/site1";
import type { StepId } from "@/lib/types";
import RobotMascot from "./RobotMascot";

type NodeSlot = {
  x: number;
  y: number;
  color: string;
  short: string;
  labelY: "above" | "below";
};

const NODE_SLOTS: NodeSlot[] = [
  { x: 118, y: 82, color: "#8B5CF6", short: "Premium Web", labelY: "above" },
  { x: 302, y: 82, color: "#A855F7", short: "Full-Stack Build", labelY: "above" },
  { x: 92, y: 172, color: "#38BDF8", short: "AI & Agents", labelY: "below" },
  { x: 328, y: 172, color: "#10B981", short: "Automation", labelY: "below" },
  { x: 118, y: 262, color: "#EC4899", short: "MVP Sprint", labelY: "below" },
  { x: 302, y: 262, color: "#F472B6", short: "UX Audit", labelY: "below" },
];

const HUB = { x: 210, y: 172 };
const VB = { w: 420, h: 340 };

const shortName = (name: string) => {
  const n = name.toLowerCase();
  if (n.includes("premium web")) return "Premium Web";
  if (n.includes("full-stack") || n.includes("full stack")) return "Full-Stack Build";
  if (n.includes("ai") || n.includes("agentic")) return "AI & Agents";
  if (n.includes("automation") || n.includes("integration")) return "Automation";
  if (n.includes("mvp")) return "MVP Sprint";
  if (n.includes("ux") || n.includes("audit")) return "UX Audit";
  return name.length > 16 ? `${name.slice(0, 15)}…` : name;
};

interface ConstellationPanelProps {
  services: SflyraService[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  selectedServiceId: string | null;
  onSelectService: (id: string | null) => void;
  matchedServiceId: string | null;
  activeStep: StepId;
  handRef: RefObject<HTMLDivElement | null>;
  hubRef: RefObject<HTMLDivElement | null>;
  nodeRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
  activeColor: string;
  beamActive: boolean;
  containerRef?: RefObject<HTMLElement | null>;
}

export default function ConstellationPanel({
  services,
  loading,
  error,
  onRetry,
  selectedServiceId,
  onSelectService,
  matchedServiceId,
  activeStep,
  handRef,
  hubRef,
  nodeRefs,
  activeColor,
  beamActive,
  containerRef,
}: ConstellationPanelProps) {
  const detail = services.find((s) => s.id === selectedServiceId) || null;
  const target = services.find((s) => s.id === matchedServiceId) || null;

  const displayNodes = services.length
    ? services.map((s, i) => ({
        id: s.id,
        name: s.name,
        short: shortName(s.name),
        isPlaceholder: false,
        slot: NODE_SLOTS[i % NODE_SLOTS.length],
      }))
    : NODE_SLOTS.map((slot, i) => ({
        id: `__idle_${i}`,
        name: "Awaiting live sync…",
        short: slot.short,
        isPlaceholder: true,
        slot,
      }));

  return (
    <section ref={containerRef} className="glass-card flex h-full min-h-0 flex-col overflow-hidden p-3">
      {/* Header */}
      <div className="mb-2 flex shrink-0 items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-violet-700 dark:text-violet-300">
            Interactive Agent Constellation
          </p>
          <h2 className="mt-0.5 truncate text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            SFlyra Service Orbit
          </h2>
        </div>
        <span
          className={`glass-pill inline-flex shrink-0 items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold ${
            error ? "text-rose-700 dark:text-rose-300" : "text-emerald-700 dark:text-emerald-300"
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${error ? "bg-rose-500" : "bg-emerald-500 animate-pulse"}`} />
          {loading ? "SYNCING" : error ? "SYNC ERROR" : `${services.length || 6} LIVE`}
        </span>
      </div>

      {/* Robot row (compact, no overlap with canvas) */}
      <div className="mb-2 flex shrink-0 items-center gap-3 px-1 py-1">
        <RobotMascot handRef={handRef} activeColor={activeColor} beamActive={beamActive} compact />
        <div className="min-w-0 flex-1">
          <div className="glass-card inline-flex max-w-full items-center gap-2 rounded-2xl px-3 py-2 shadow-sm">
            <span className={`h-2 w-2 shrink-0 rounded-full ${beamActive ? "bg-cyan-400 animate-pulse" : "bg-violet-400/70"}`} />
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-violet-700 dark:text-violet-300">
                Site 2 Agent
              </p>
              <p className="truncate text-[12px] font-semibold text-slate-800 dark:text-slate-100">
                {beamActive ? "Processing live request…" : "Ready · Awaiting prompt"}
              </p>
            </div>
          </div>
          <div
            className={`mt-1.5 inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium shadow-sm transition-colors ${
              beamActive
                ? "border-cyan-300/80 bg-cyan-50/90 text-cyan-900 dark:border-cyan-400/40 dark:bg-cyan-500/15 dark:text-cyan-100"
                : "border-white/80 bg-white/65 text-slate-700 dark:border-violet-400/20 dark:bg-white/10 dark:text-slate-200"
            }`}
            title={beamActive && target ? `Live Routing: Robot → Site 1 Hub → ${target.name}` : "Ready · Send a prompt to ignite live beam routing to Site 1"}
          >
            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${beamActive ? "bg-cyan-500 animate-pulse" : "bg-violet-500 dark:bg-cyan-400"}`} />
            <span className="truncate">
              {beamActive && target
                ? `Live Routing: Robot → Site 1 Hub → ${target.name}`
                : beamActive
                ? `Live Routing: Robot → Site 1 Hub → Step ${activeStep}`
                : "Ready · Send a prompt to ignite live beam routing to Site 1"}
            </span>
          </div>
        </div>
      </div>

      {/* Full-width constellation canvas */}
      <div className="relative min-h-0 w-full flex-1 overflow-hidden">
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox={`0 0 ${VB.w} ${VB.h}`}
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <radialGradient id="hub-glow" cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#DDD6FE" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#A78BFA" stopOpacity="0.55" />
            </radialGradient>
          </defs>
          <ellipse cx={HUB.x} cy={HUB.y} rx="136" ry="118" fill="none" stroke="#c4b5fd" strokeWidth="1" strokeDasharray="4 4" opacity="0.45" />
          <ellipse cx={HUB.x} cy={HUB.y} rx="96" ry="82" fill="none" stroke="#f9a8d4" strokeWidth="1" opacity="0.35" />
          <ellipse cx={HUB.x} cy={HUB.y} rx="52" ry="44" fill="none" stroke="#7dd3fc" strokeWidth="0.9" opacity="0.45" />
          {displayNodes.map((node) => (
            <line
              key={`line-${node.id}`}
              x1={HUB.x}
              y1={HUB.y}
              x2={node.slot.x}
              y2={node.slot.y}
              stroke={node.isPlaceholder ? "#cbd5e1" : node.slot.color}
              strokeWidth="1"
              opacity={beamActive && matchedServiceId === node.id ? 0.55 : 0.18}
            />
          ))}
        </svg>

        {/* Hub */}
        <motion.div
          ref={hubRef}
          animate={{ scale: [1, 1.03, 1] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          style={{ left: `${(HUB.x / VB.w) * 100}%`, top: `${(HUB.y / VB.h) * 100}%`, x: "-50%", y: "-50%" }}
          className="absolute z-20"
        >
          <div
            className={`relative flex h-[72px] w-[72px] items-center justify-center rounded-full border-2 bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.98),rgba(221,214,254,0.92)_45%,rgba(167,139,250,0.55))] backdrop-blur-xl dark:bg-[radial-gradient(circle_at_35%_30%,rgba(49,38,89,0.95),rgba(76,29,149,0.75)_50%,rgba(34,211,238,0.25))] ${
              beamActive && !matchedServiceId
                ? "border-cyan-300 shadow-[0_0_30px_rgba(34,211,238,0.65)]"
                : "border-white/90 shadow-[0_0_26px_rgba(139,92,246,0.4)] dark:border-violet-300/35"
            }`}
          >
            <span className={`absolute -inset-2 rounded-full border border-violet-300/60 opacity-40 dark:border-cyan-300/40 ${beamActive ? "animate-ping" : ""}`} />
            {beamActive && !matchedServiceId && (
              <motion.span
                className="absolute -inset-3 rounded-full border-2 border-cyan-400"
                animate={{ scale: [1, 1.35, 1], opacity: [0.85, 0, 0.85] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
              />
            )}
            <div className="flex flex-col items-center text-center leading-none">
              <span className={`text-[12px] font-extrabold tracking-wide ${beamActive && !matchedServiceId ? "text-cyan-800 dark:text-cyan-200" : "text-violet-800 dark:text-violet-100"}`}>Site 1</span>
              <span className={`mt-1 text-[11px] font-bold ${beamActive && !matchedServiceId ? "text-cyan-800 dark:text-cyan-200" : "text-violet-700 dark:text-violet-200"}`}>Hub</span>
            </div>
          </div>
          <div className="pointer-events-none absolute left-1/2 top-[78px] -translate-x-1/2 whitespace-nowrap rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 shadow-sm backdrop-blur dark:bg-white/10 dark:text-slate-200">
            Site 1 Provider Hub
          </div>
        </motion.div>

        {/* Service nodes */}
        {displayNodes.map((node) => {
          const isSelected = selectedServiceId === node.id;
          const isMatched = beamActive && matchedServiceId === node.id;
          const dimmed = beamActive && Boolean(matchedServiceId) && !isMatched;
          const isPlaceholder = node.isPlaceholder;
          const labelTop = node.slot.labelY === "above" ? "-top-10" : "top-[46px]";
          return (
            <motion.div
              key={node.id}
              ref={(el) => {
                nodeRefs.current[node.id] = el;
              }}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: dimmed ? 0.35 : 1, scale: isMatched ? 1.08 : 1 }}
              transition={{ type: "spring", stiffness: 220, damping: 20 }}
              style={{ left: `${(node.slot.x / VB.w) * 100}%`, top: `${(node.slot.y / VB.h) * 100}%`, x: "-50%", y: "-50%" }}
              className="node-float group absolute z-10"
            >
              <button
                type="button"
                onMouseEnter={() => !isPlaceholder && onSelectService(node.id)}
                onFocus={() => !isPlaceholder && onSelectService(node.id)}
                onClick={() => !isPlaceholder && onSelectService(isSelected ? null : node.id)}
                className="relative rounded-full outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2"
                aria-label={`Select ${node.name}`}
                title={node.name}
              >
                <span
                  className={`absolute -inset-2.5 rounded-full blur-md transition-opacity ${
                    isMatched ? "opacity-80" : isPlaceholder ? "opacity-0" : "opacity-20 group-hover:opacity-55"
                  }`}
                  style={{ backgroundColor: node.slot.color }}
                />
                {isMatched && (
                  <motion.span
                    className="absolute -inset-4 rounded-full border-2"
                    style={{ borderColor: node.slot.color }}
                    animate={{ scale: [1, 1.55, 1], opacity: [0.75, 0, 0.75] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
                  />
                )}
                <span
                  className={`relative flex h-10 w-10 items-center justify-center rounded-full border-2 border-white shadow-lg dark:border-slate-700 ${isSelected || isMatched ? "ring-2 ring-offset-1 ring-offset-transparent" : ""}`}
                  style={{
                    background: `radial-gradient(circle at 35% 30%, rgba(255,255,255,0.98), ${node.slot.color}${isPlaceholder ? "28" : "55"} 72%)`,
                    boxShadow: isPlaceholder ? "0 4px 10px rgba(15,23,42,0.08)" : `0 0 ${isMatched ? "24px" : "14px"} ${node.slot.color}${isMatched ? "aa" : "45"}`,
                    ["--tw-ring-color" as string]: node.slot.color,
                  }}
                >
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: node.slot.color }} />
                  {isMatched && <CheckCircle2 className="absolute -right-1.5 -top-1.5 h-4 w-4 rounded-full bg-white text-emerald-600" />}
                </span>
                <span
                  className={`pointer-events-none absolute left-1/2 ${labelTop} w-[112px] -translate-x-1/2 text-center text-[11px] font-semibold leading-tight ${
                    isMatched ? "text-violet-800 dark:text-violet-100" : "text-slate-700 dark:text-slate-200"
                  }`}
                >
                  <span className="glass-pill inline-block max-w-full truncate px-2 py-0.5 shadow-sm">
                    {node.short}
                  </span>
                </span>
              </button>
            </motion.div>
          );
        })}

        {loading && services.length === 0 && (
          <div className="absolute bottom-2 left-2 z-30">
            <div className="glass-pill inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium text-violet-700 dark:text-violet-200">
              <Loader2 className="h-3 w-3 animate-spin" />
              Loading live services…
            </div>
          </div>
        )}

        {error && (
          <div className="absolute inset-x-2 bottom-2 z-30 flex items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50/90 px-3 py-2 text-[11px] text-rose-800 backdrop-blur dark:border-rose-500/30 dark:bg-rose-950/60 dark:text-rose-200">
            <span className="truncate">{error}</span>
            <button type="button" onClick={onRetry} className="shrink-0 rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-1">
              Retry
            </button>
          </div>
        )}

      </div>

      {/* Bottom bar: selected service details replace the plain status line (never covers orbit) */}
      <div className="mt-1 flex min-h-[30px] shrink-0 items-center justify-between gap-2 px-1">
        {detail && !error ? (
          <div className="glass-card flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 shadow-sm">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-bold leading-tight text-slate-900 dark:text-slate-100" title={detail.name}>
                {detail.name}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-slate-600 dark:text-slate-300">
                From ${detail.starting_price.toLocaleString()} {detail.currency} · {detail.timeline}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectService(null)}
              className="shrink-0 rounded-md px-1.5 py-0.5 text-[12px] font-semibold text-slate-500 hover:bg-white/80 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-slate-200"
              aria-label="Close service details"
            >
              ×
            </button>
          </div>
        ) : (
          <span
            className="ml-auto hidden shrink-0 text-[11px] text-slate-600 dark:text-slate-300 xl:inline"
            title="Peer: open-agentic-web-frontend.vercel.app"
          >
            Peer: open-agentic-web-frontend.vercel.app
          </span>
        )}
      </div>
    </section>
  );
}
