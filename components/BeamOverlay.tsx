"use client";

import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { MutableRefObject, RefObject } from "react";
import type { StepId } from "@/lib/types";

interface BeamOverlayProps {
  handRef: RefObject<HTMLDivElement | null>;
  hubRef: RefObject<HTMLDivElement | null>;
  targetNodeRef: RefObject<HTMLDivElement | null>;
  leftRef: RefObject<HTMLElement | null>;
  chatRef: RefObject<HTMLElement | null>;
  rightRef: RefObject<HTMLElement | null>;
  stepRefs: Record<StepId, RefObject<HTMLDivElement | null>>;
  activeStep: StepId;
  visible: boolean;
  refreshKey: number;
}

interface Pt {
  x: number;
  y: number;
}

interface Anchors {
  p0: Pt;
  p1: Pt;
  p2: Pt;
  gapLeftX: number;
  gapRightX: number;
  topY: number;
  p5: Pt;
}

const DUST = [
  { offset: 0.02, wobble: 8, r: 1.5, color: "#E0F2FE", phase: 0.3 },
  { offset: 0.07, wobble: -12, r: 2.1, color: "#FBCFE8", phase: 1.1 },
  { offset: 0.13, wobble: 6, r: 1.2, color: "#E0F2FE", phase: 2.4 },
  { offset: 0.19, wobble: -10, r: 2.4, color: "#E0F2FE", phase: 0.8 },
  { offset: 0.25, wobble: 14, r: 1.6, color: "#FBCFE8", phase: 3.1 },
  { offset: 0.31, wobble: -9, r: 2.0, color: "#E0F2FE", phase: 1.7 },
  { offset: 0.38, wobble: 11, r: 1.3, color: "#FBCFE8", phase: 2.8 },
  { offset: 0.45, wobble: -14, r: 2.3, color: "#E0F2FE", phase: 0.5 },
  { offset: 0.52, wobble: 7, r: 1.4, color: "#FBCFE8", phase: 1.9 },
  { offset: 0.60, wobble: -11, r: 1.9, color: "#E0F2FE", phase: 2.2 },
  { offset: 0.68, wobble: 13, r: 1.2, color: "#FBCFE8", phase: 0.9 },
  { offset: 0.76, wobble: -8, r: 2.2, color: "#E0F2FE", phase: 2.6 },
  { offset: 0.85, wobble: 10, r: 1.7, color: "#FBCFE8", phase: 1.4 },
  { offset: 0.94, wobble: -12, r: 1.3, color: "#E0F2FE", phase: 3.0 },
];

const f = (v: number) => Math.round(v * 10) / 10;

function center(el: HTMLElement | null, edge: "center" | "left" = "center"): Pt | null {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  // "left" targets the timeline step dot (dot center is ~15px left and 24px below the step card origin).
  return {
    x: edge === "left" ? r.left - 15 : r.left + r.width / 2,
    y: edge === "left" ? r.top + 24 : r.top + r.height / 2,
  };
}

function buildRibbonPath(a: Anchors): string {
  const { p0, p1, gapLeftX, gapRightX, topY, p5 } = a;
  const p2 = a.p2;
  const width = gapRightX - gapLeftX;

  return [
    // Robot → Site 1 Hub (graceful curving arc down-right)
    `M ${f(p0.x)} ${f(p0.y)} C ${f(p0.x + 55)} ${f(p0.y + 10)}, ${f(p1.x - 50)} ${f(p1.y - 45)}, ${f(p1.x)} ${f(p1.y)}`,
    // Site 1 Hub → Target Service Node (soft looping curve under the hub)
    `C ${f(p1.x + 28)} ${f(p1.y + 52)}, ${f(p2.x - 42)} ${f(p2.y + 42)}, ${f(p2.x)} ${f(p2.y)}`,
    // Target Node → Curve smoothly into Left-Center Gutter & climb straight up
    `C ${f(p2.x + 48)} ${f(p2.y - 5)}, ${f(gapLeftX - 2)} ${f(p2.y - 55)}, ${f(gapLeftX)} ${f(p2.y - 120)}`,
    `L ${f(gapLeftX)} ${f(topY + 34)}`,
    `C ${f(gapLeftX)} ${f(topY - 6)}, ${f(gapLeftX + 16)} ${f(topY - 12)}, ${f(gapLeftX + 46)} ${f(topY - 10)}`,
    // Organic flowing S-Wave across Top Edge of Chatbox
    `C ${f(gapLeftX + width * 0.30)} ${f(topY - 26)}, ${f(gapLeftX + width * 0.68)} ${f(topY + 4)}, ${f(gapRightX - 44)} ${f(topY - 12)}`,
    `C ${f(gapRightX - 14)} ${f(topY - 18)}, ${f(gapRightX)} ${f(topY - 8)}, ${f(gapRightX)} ${f(topY + 30)}`,
    // Drop cleanly down Center-Right Gutter & curve into Active Step Dot
    `L ${f(gapRightX)} ${f(p5.y - 22)}`,
    `C ${f(gapRightX)} ${f(p5.y)}, ${f(gapRightX + 10)} ${f(p5.y)}, ${f(p5.x)} ${f(p5.y)}`,
  ].join(" ");
}

function samplePath(pathRef: RefObject<SVGPathElement | null>, lengthRef: MutableRefObject<number>, t: number): Pt {
  const path = pathRef.current;
  const length = lengthRef.current;
  if (!path || !length) return { x: 0, y: 0 };
  const p = path.getPointAtLength(Math.min(1, Math.max(0, t)) * length);
  return { x: p.x, y: p.y };
}

interface StardustParticleProps {
  config: (typeof DUST)[number];
  phase: ReturnType<typeof useMotionValue<number>>;
  pathRef: RefObject<SVGPathElement | null>;
  lengthRef: MutableRefObject<number>;
}

function StardustParticle({ config, phase, pathRef, lengthRef }: StardustParticleProps) {
  const cx = useTransform(phase, (v) => {
    const p = samplePath(pathRef, lengthRef, (v + config.offset) % 1);
    return p.x + Math.cos(v * Math.PI * 4 + config.phase) * config.wobble;
  });
  const cy = useTransform(phase, (v) => {
    const p = samplePath(pathRef, lengthRef, (v + config.offset) % 1);
    return p.y + Math.sin(v * Math.PI * 4 + config.phase) * config.wobble * 0.7;
  });
  const opacity = useTransform(phase, (v) => 0.25 + 0.7 * Math.abs(Math.sin(v * Math.PI * 3 + config.phase)));

  return (
    <motion.circle
      cx={cx}
      cy={cy}
      r={config.r}
      fill={config.color}
      opacity={opacity}
      filter="url(#ribbon-star-glow)"
    />
  );
}

export default function BeamOverlay({
  handRef,
  hubRef,
  targetNodeRef,
  leftRef,
  chatRef,
  rightRef,
  stepRefs,
  activeStep,
  visible,
  refreshKey,
}: BeamOverlayProps) {
  const [anchors, setAnchors] = useState<Anchors | null>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const lengthRef = useRef(0);
  const dustPhase = useMotionValue(0);

  useEffect(() => {
    if (!visible) {
      setAnchors(null);
      return;
    }

    const measure = () => {
      const p0 = center(handRef.current);
      const p1 = center(hubRef.current);
      const p2 = center(targetNodeRef.current);
      const p5 = center(stepRefs[activeStep].current, "left");
      const left = leftRef.current?.getBoundingClientRect();
      const chat = chatRef.current?.getBoundingClientRect();
      const right = rightRef.current?.getBoundingClientRect();

      if (p0 && p1 && p5 && left && chat && right) {
        setAnchors({
          p0,
          p1,
          p2: p2 ?? p1,
          gapLeftX: (left.right + chat.left) / 2,
          gapRightX: (chat.right + right.left) / 2,
          topY: chat.top,
          p5,
        });
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (typeof document !== "undefined") ro.observe(document.body);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [activeStep, visible, refreshKey, handRef, hubRef, targetNodeRef, leftRef, chatRef, rightRef, stepRefs]);

  const d = anchors ? buildRibbonPath(anchors) : "";

  useEffect(() => {
    const path = pathRef.current;
    if (!path || !visible || !d) {
      lengthRef.current = 0;
      return;
    }
    const length = path.getTotalLength();
    lengthRef.current = Number.isFinite(length) ? length : 0;
    if (!lengthRef.current) return;

    const dust = animate(0, 1, {
      duration: 8,
      ease: "linear",
      repeat: Infinity,
      onUpdate: (t) => dustPhase.set(t),
    });
    return () => dust.stop();
  }, [d, visible, dustPhase]);

  return (
    <AnimatePresence>
      {visible && anchors && d && (
        <motion.svg
          key="neon-ribbon-flow"
          className="pointer-events-none fixed inset-0 z-40 h-full w-full overflow-visible"
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        >
          <defs>
            <linearGradient
              id="sflyra-ribbon-grad"
              gradientUnits="userSpaceOnUse"
              x1={anchors.p0.x}
              y1={anchors.p0.y}
              x2={anchors.p5.x}
              y2={anchors.p5.y}
            >
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="32%" stopColor="#A855F7" />
              <stop offset="58%" stopColor="#22D3EE" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
            <filter id="ribbon-star-glow" x="-200%" y="-200%" width="500%" height="500%">
              <feGaussianBlur stdDeviation="1.8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Layer 1 — Wide Ambient Bloom */}
          <motion.path
            d={d}
            fill="none"
            stroke="url(#sflyra-ribbon-grad)"
            strokeWidth={16}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.26}
            style={{ filter: "blur(12px)" }}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            exit={{ pathLength: 0, opacity: 0 }}
            transition={{ pathLength: { duration: 1.05, ease: "easeOut" }, opacity: { duration: 0.35 } }}
          />
          {/* Layer 2 — Mid Neon Halo */}
          <motion.path
            d={d}
            fill="none"
            stroke="url(#sflyra-ribbon-grad)"
            strokeWidth={6.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.58}
            style={{ filter: "blur(3.5px)" }}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            exit={{ pathLength: 0, opacity: 0 }}
            transition={{ pathLength: { duration: 1.05, ease: "easeOut" }, opacity: { duration: 0.35 } }}
          />
          {/* Layer 3 — Crisp Core Tube */}
          <motion.path
            d={d}
            fill="none"
            stroke="url(#sflyra-ribbon-grad)"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={1}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            exit={{ pathLength: 0, opacity: 0 }}
            transition={{ pathLength: { duration: 1.05, ease: "easeOut" }, opacity: { duration: 0.35 } }}
          />
          {/* Layer 4 — Traveling White-Hot Pulse */}
          <path
            d={d}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={1.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.9}
            strokeDasharray="70 240"
            className="ribbon-filament"
          />
          {/* Invisible measurement path for stardust sampling */}
          <path ref={pathRef} d={d} fill="none" stroke="none" />

          {/* Floating stardust sparkles scattered within ±14px of the curve */}
          {DUST.map((config, i) => (
            <StardustParticle key={i} config={config} phase={dustPhase} pathRef={pathRef} lengthRef={lengthRef} />
          ))}
        </motion.svg>
      )}
    </AnimatePresence>
  );
}
