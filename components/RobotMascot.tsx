"use client";

import { motion } from "framer-motion";
import type { RefObject } from "react";

interface RobotMascotProps {
  handRef: RefObject<HTMLDivElement | null>;
  activeColor: string;
  beamActive: boolean;
  compact?: boolean;
}

export default function RobotMascot({
  handRef,
  activeColor,
  beamActive,
  compact = false,
}: RobotMascotProps) {
  const sizeClass = compact
    ? "w-[78px] max-w-[78px] h-[90px] max-h-[90px]"
    : "w-[115px] max-w-[115px] h-[135px] max-h-[135px]";
  const wrapClass = compact
    ? "relative flex w-[78px] shrink-0 flex-col items-center select-none"
    : "relative mt-4 flex w-[115px] shrink-0 flex-col items-center select-none sm:mt-6";

  return (
    <div className={wrapClass}>
      <div className={`flex ${sizeClass} shrink-0 items-center justify-center overflow-visible`}>
        <motion.div
          animate={{ y: [-4, 4, -4] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
          className={`relative h-full ${compact ? "max-h-[90px]" : "max-h-[135px]"} aspect-[260/270] overflow-visible`}
        >
        {/* Ambient ceramic / LED aura */}
        <div
          className="pointer-events-none absolute left-1/2 top-[56%] h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl"
          style={{ background: `radial-gradient(circle, ${activeColor}${beamActive ? "66" : "33"} 0%, rgba(139,92,246,${beamActive ? "0.28" : "0.14"}) 35%, rgba(236,72,153,0.10) 60%, transparent 75%)` }}
        />
        <div className={`pointer-events-none absolute bottom-2 left-1/2 h-8 w-28 -translate-x-1/2 rounded-full blur-xl ${beamActive ? "bg-cyan-400/30 dark:bg-cyan-300/30" : "bg-fuchsia-400/15 dark:bg-fuchsia-400/20"}`} />

        <svg
          viewBox="0 0 260 270"
          className="relative z-[1] h-full w-full overflow-visible drop-shadow-[0_18px_28px_rgba(15,23,42,0.28)]"
          aria-label="SFlyra Site 2 Chubby 3D Futuristic AI Mascot"
          role="img"
        >
          <defs>
            {/* Glossy white ceramic sphere helmet */}
            <radialGradient id="helmet-gloss" cx="30%" cy="22%" r="80%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="20%" stopColor="#FFFFFF" />
              <stop offset="44%" stopColor="#F8F4FE" />
              <stop offset="66%" stopColor="#E6DDF4" />
              <stop offset="86%" stopColor="#C6BAE2" />
              <stop offset="100%" stopColor="#9B8EC0" />
            </radialGradient>
            {/* Deep dark glass visor */}
            <linearGradient id="visor-dark" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="35%" stopColor="#0B1228" />
              <stop offset="70%" stopColor="#0A0F24" />
              <stop offset="100%" stopColor="#1E1B4B" />
            </linearGradient>
            <radialGradient id="led-cyan-glow" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#ECFEFF" />
              <stop offset="35%" stopColor="#67E8F9" />
              <stop offset="70%" stopColor="#06B6D4" />
              <stop offset="100%" stopColor="#0891B2" />
            </radialGradient>
            {/* Plump spherical pear/belly ceramic */}
            <radialGradient id="body-ceramic-3d" cx="32%" cy="20%" r="82%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="18%" stopColor="#FFFFFF" />
              <stop offset="40%" stopColor="#F7F3FD" />
              <stop offset="62%" stopColor="#E8DFF5" />
              <stop offset="82%" stopColor="#CBBFE6" />
              <stop offset="100%" stopColor="#A295C5" />
            </radialGradient>
            {/* Rounded thruster housing */}
            <linearGradient id="hover-base" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="35%" stopColor="#E8E0F6" />
              <stop offset="70%" stopColor="#B9ACD8" />
              <stop offset="100%" stopColor="#8B7EB2" />
            </linearGradient>
            <radialGradient id="thruster-glow" cx="50%" cy="25%" r="80%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="22%" stopColor="#A5F3FC" />
              <stop offset="48%" stopColor="#22D3EE" />
              <stop offset="72%" stopColor="#EC4899" />
              <stop offset="100%" stopColor="#EC4899" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="pink-accent-glow" cx="35%" cy="35%" r="70%">
              <stop offset="0%" stopColor="#FFF1F2" />
              <stop offset="35%" stopColor="#FDA4AF" />
              <stop offset="70%" stopColor="#EC4899" />
              <stop offset="100%" stopColor="#BE185D" />
            </radialGradient>
            <radialGradient id="shoulder-ceramic" cx="30%" cy="24%" r="78%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="35%" stopColor="#F5F0FD" />
              <stop offset="70%" stopColor="#DCD2F0" />
              <stop offset="100%" stopColor="#A99CCB" />
            </radialGradient>
            <linearGradient id="chrome-metal" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="25%" stopColor="#C7D2FE" />
              <stop offset="50%" stopColor="#E9D5FF" />
              <stop offset="75%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#A78BFA" />
            </linearGradient>
            <linearGradient id="chrome-dark" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#94A3B8" />
              <stop offset="50%" stopColor="#64748B" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
            <linearGradient id="arm-ceramic" x1="0%" y1="0%" x2="40%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="35%" stopColor="#F2ECFB" />
              <stop offset="70%" stopColor="#D9CEEC" />
              <stop offset="100%" stopColor="#A99CCB" />
            </linearGradient>
            <radialGradient id="core-reactor" cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="20%" stopColor="#A5F3FC" />
              <stop offset="45%" stopColor="#22D3EE" />
              <stop offset="72%" stopColor="#A855F7" />
              <stop offset="100%" stopColor="#EC4899" />
            </radialGradient>
            <linearGradient id="visor-glass-sheen" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.02" />
              <stop offset="100%" stopColor="#67E8F9" stopOpacity="0.14" />
            </linearGradient>
            <radialGradient id="eye-glow-blue" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="30%" stopColor="#93C5FD" />
              <stop offset="70%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </radialGradient>
            <linearGradient id="pink-blue-ring" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F472B6" />
              <stop offset="50%" stopColor="#A78BFA" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
            <radialGradient id="emitter-tip" cx="30%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="25%" stopColor="#CFFAFE" />
              <stop offset="60%" stopColor="#22D3EE" />
              <stop offset="100%" stopColor="#06B6D4" />
            </radialGradient>
            <radialGradient id="pink-bounce" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F9A8D4" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#F9A8D4" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="thruster-flame" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#67E8F9" stopOpacity="0.85" />
              <stop offset="45%" stopColor="#38BDF8" stopOpacity="0.55" />
              <stop offset="75%" stopColor="#A855F7" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#EC4899" stopOpacity="0" />
            </linearGradient>
            <filter id="neon-glow" x="-60%" y="-60%" width="220%" height="220%" colorInterpolationFilters="sRGB">
              <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="blur1" />
              <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur2" />
              <feColorMatrix in="blur2" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1.4 0" result="boost" />
              <feMerge>
                <feMergeNode in="boost" />
                <feMergeNode in="blur1" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="soft-drop" x="-20%" y="-15%" width="150%" height="155%" colorInterpolationFilters="sRGB">
              <feDropShadow dx="0" dy="7" stdDeviation="5" floodColor="#0F172A" floodOpacity="0.26" />
            </filter>
            <filter id="inner-glow-core" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="soft-blur" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" />
            </filter>
          </defs>

          {/* Voluminous rounded thruster housing & ambient thrust particles */}
          <g id="hover-base-group">
            <ellipse cx="120" cy="258" rx="58" ry="9" fill="#0F172A" opacity="0.16" filter="url(#soft-blur)" />
            <path d="M94 237 C90 248 100 258 108 266 C112 270 128 270 132 266 C140 258 150 248 146 237 Z" fill="url(#thruster-flame)" filter="url(#soft-blur)" opacity={beamActive ? 0.9 : 0.65}>
              <animate attributeName="opacity" values={beamActive ? "0.7;1;0.7" : "0.45;0.75;0.45"} dur="1.4s" repeatCount="indefinite" />
            </path>
            <ellipse cx="120" cy="250" rx="56" ry="12" fill="url(#thruster-glow)" opacity={beamActive ? 0.95 : 0.7}>
              <animate attributeName="rx" values="50;60;50" dur="1.8s" repeatCount="indefinite" />
              <animate attributeName="opacity" values={beamActive ? "0.75;1;0.75" : "0.5;0.78;0.5"} dur="1.8s" repeatCount="indefinite" />
            </ellipse>
            <g fill="#67E8F9">
              <circle cx="90" cy="246" r="2.4" opacity="0.9"><animate attributeName="cy" values="242;262;242" dur="0.95s" repeatCount="indefinite" /><animate attributeName="opacity" values="0.9;0.08;0.9" dur="0.95s" repeatCount="indefinite" /></circle>
              <circle cx="106" cy="250" r="2.8" fill="#F0ABFC" opacity="0.9"><animate attributeName="cy" values="245;264;245" dur="1.15s" repeatCount="indefinite" /><animate attributeName="opacity" values="0.95;0.08;0.95" dur="1.15s" repeatCount="indefinite" /></circle>
              <circle cx="122" cy="252" r="3.2" fill="#A5F3FC" opacity="0.95"><animate attributeName="cy" values="247;266;247" dur="1.05s" repeatCount="indefinite" /><animate attributeName="opacity" values="1;0.08;1" dur="1.05s" repeatCount="indefinite" /></circle>
              <circle cx="138" cy="249" r="2.6" fill="#F9A8D4" opacity="0.9"><animate attributeName="cy" values="244;263;244" dur="1.2s" repeatCount="indefinite" /><animate attributeName="opacity" values="0.9;0.08;0.9" dur="1.2s" repeatCount="indefinite" /></circle>
              <circle cx="152" cy="246" r="2.2" opacity="0.8"><animate attributeName="cy" values="242;260;242" dur="1s" repeatCount="indefinite" /><animate attributeName="opacity" values="0.8;0.05;0.8" dur="1s" repeatCount="indefinite" /></circle>
            </g>
            <ellipse cx="120" cy="235" rx="52" ry="15" fill="url(#hover-base)" stroke="#E2D9F3" strokeWidth="1.2" />
            <ellipse cx="120" cy="231" rx="46" ry="12" fill="url(#body-ceramic-3d)" />
            <path d="M80 229 C90 222 106 220 120 220" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
            <ellipse cx="120" cy="237" rx="34" ry="8" fill="#14122E" opacity="0.9" />
            <ellipse cx="120" cy="237" rx="27" ry="5.8" fill="#22D3EE" filter="url(#neon-glow)" opacity={beamActive ? 0.95 : 0.72}>
              <animate attributeName="opacity" values={beamActive ? "0.8;1;0.8" : "0.5;0.82;0.5"} dur="1.2s" repeatCount="indefinite" />
            </ellipse>
            <ellipse cx="120" cy="238" rx="16" ry="3.6" fill="#EC4899" filter="url(#neon-glow)" opacity="0.85" />
          </g>

          {/* Left chunky short arm (behind torso) */}
          <g id="left-arm">
            <circle cx="62" cy="146" r="17" fill="url(#shoulder-ceramic)" stroke="#E2D9F3" strokeWidth="1.2" />
            <circle cx="62" cy="146" r="11" fill="none" stroke="url(#pink-blue-ring)" strokeWidth="1.5" />
            <circle cx="62" cy="146" r="4" fill="#06B6D4" filter="url(#neon-glow)" opacity="0.9" />
            <path d="M62 150 L46 182" stroke="url(#arm-ceramic)" strokeWidth="23" strokeLinecap="round" />
            <path d="M58 151 L44 179" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.55" />
            <circle cx="45" cy="184" r="11.5" fill="url(#shoulder-ceramic)" stroke="#E2D9F3" strokeWidth="1" />
            <circle cx="45" cy="184" r="6.5" fill="none" stroke="url(#pink-blue-ring)" strokeWidth="1.4" />
            <circle cx="45" cy="184" r="3" fill="#EC4899" filter="url(#neon-glow)" opacity="0.9" />
            <path d="M44 188 L39 212" stroke="url(#arm-ceramic)" strokeWidth="20" strokeLinecap="round" />
            <path d="M40 190 L36 209" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" opacity="0.5" />
            <ellipse cx="38" cy="217" rx="13" ry="12" fill="url(#body-ceramic-3d)" stroke="#E2D9F3" strokeWidth="1" />
            <rect x="27" y="222" width="7" height="12" rx="3.5" fill="url(#arm-ceramic)" stroke="#D6CCE9" strokeWidth="0.7" />
            <rect x="35" y="224" width="7" height="12" rx="3.5" fill="url(#arm-ceramic)" stroke="#D6CCE9" strokeWidth="0.7" />
            <rect x="43" y="222" width="7" height="12" rx="3.5" fill="url(#arm-ceramic)" stroke="#D6CCE9" strokeWidth="0.7" />
            <ellipse cx="49" cy="215" rx="5" ry="6" fill="url(#arm-ceramic)" stroke="#D6CCE9" strokeWidth="0.7" />
            <circle cx="38" cy="216" r="2.5" fill="#06B6D4" opacity="0.75" />
          </g>

          {/* Plump spherical torso / chubby belly */}
          <g id="torso" filter="url(#soft-drop)">
            <path
              d="M120 116 C152 116 174 132 182 158 C191 186 180 222 148 234 C130 241 110 241 92 234 C60 222 49 186 58 158 C66 132 88 116 120 116 Z"
              fill="url(#body-ceramic-3d)"
              stroke="#F4EFFC"
              strokeWidth="1.6"
            />
            {/* Volumetric ceramic shading & soft pink/lavender bounce */}
            <ellipse cx="94" cy="158" rx="30" ry="24" fill="#FFFFFF" opacity="0.55" transform="rotate(-22 94 158)" filter="url(#soft-blur)" />
            <path d="M74 166 C78 144 92 131 110 128" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.72" />
            <ellipse cx="162" cy="198" rx="26" ry="34" fill="url(#pink-bounce)" filter="url(#soft-blur)" />
            <path d="M70 204 C82 224 100 232 120 233 C140 232 158 224 170 204" fill="none" stroke="#9F92C4" strokeWidth="1.2" opacity="0.3" />
            <path d="M120 124 C100 124 82 134 74 150" fill="none" stroke="#C4B5FD" strokeWidth="1" opacity="0.4" />
            {/* Collar trim ring */}
            <ellipse cx="120" cy="123" rx="42" ry="10" fill="url(#chrome-metal)" stroke="#E9D5FF" strokeWidth="1" />
            <ellipse cx="120" cy="122" rx="34" ry="7" fill="none" stroke="url(#pink-blue-ring)" strokeWidth="1.6" opacity="0.9" />
          </g>

          {/* Multi-layered circular core reactor */}
          <g id="chest-core">
            <circle cx="120" cy="181" r="26" fill="url(#chrome-metal)" stroke="#F1EAFC" strokeWidth="1.2" />
            <circle cx="120" cy="181" r="22" fill="#11132C" stroke="#7C6FA6" strokeWidth="1" />
            <circle cx="120" cy="181" r="19" fill="none" stroke="url(#pink-blue-ring)" strokeWidth="1.6" opacity="0.95" filter="url(#neon-glow)" />
            <circle cx="120" cy="181" r="15.5" fill="none" stroke="#22D3EE" strokeWidth="1.4" filter="url(#neon-glow)" opacity="0.8" />
            <circle cx="120" cy="181" r="13.5" fill="url(#core-reactor)" filter="url(#inner-glow-core)">
              <animate attributeName="opacity" values={beamActive ? "0.85;1;0.85" : "0.7;0.9;0.7"} dur="2.2s" repeatCount="indefinite" />
            </circle>
            <circle cx="120" cy="181" r="8.5" fill="#ECFEFF" opacity="0.85" />
            <circle cx="116" cy="177" r="3" fill="#FFFFFF" opacity="0.95" />
            <circle cx="120" cy="181" r="21" fill="none" stroke="#67E8F9" strokeWidth="1" opacity="0.7">
              <animate attributeName="r" values="19;26;19" dur="2.2s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.7;0.08;0.7" dur="2.2s" repeatCount="indefinite" />
            </circle>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => {
              const rad = (angle * Math.PI) / 180;
              return <line key={angle} x1={120 + Math.cos(rad) * 23} y1={181 + Math.sin(rad) * 23} x2={120 + Math.cos(rad) * 25.5} y2={181 + Math.sin(rad) * 25.5} stroke="#67E8F9" strokeWidth="1.3" strokeLinecap="round" opacity="0.85" />;
            })}
            <text x="120" y="222" textAnchor="middle" fontSize="5" fill="#7C6FA6" fontFamily="ui-sans-serif, system-ui, sans-serif" fontWeight="700" letterSpacing="1.5" opacity="0.75">SFLYRA-AI</text>
          </g>

          {/* Right raised chunky arm pointing forward toward the constellation */}
          <g id="right-arm">
            <circle cx="178" cy="146" r="17" fill="url(#shoulder-ceramic)" stroke="#E2D9F3" strokeWidth="1.2" />
            <circle cx="178" cy="146" r="11" fill="none" stroke="url(#pink-blue-ring)" strokeWidth="1.5" />
            <circle cx="178" cy="146" r="4" fill="#06B6D4" filter="url(#neon-glow)" opacity="0.9"><animate attributeName="opacity" values="0.6;1;0.6" dur="1.8s" repeatCount="indefinite" /></circle>
            <path d="M180 150 L204 135" stroke="url(#arm-ceramic)" strokeWidth="23" strokeLinecap="round" />
            <path d="M182 146 L202 132" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.6" />
            <circle cx="205" cy="135" r="12" fill="url(#shoulder-ceramic)" stroke="#E2D9F3" strokeWidth="1" />
            <circle cx="205" cy="135" r="7" fill="none" stroke="url(#pink-blue-ring)" strokeWidth="1.5" />
            <circle cx="205" cy="135" r="3.2" fill="#EC4899" filter="url(#neon-glow)" opacity="0.95" />
            <path d="M209 131 L224 115" stroke="url(#arm-ceramic)" strokeWidth="20" strokeLinecap="round" />
            <path d="M208 128 L222 113" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" opacity="0.6" />
            {/* Plump hand with cute thick curled fingers */}
            <ellipse cx="227" cy="113" rx="13" ry="12" fill="url(#body-ceramic-3d)" stroke="#E2D9F3" strokeWidth="1" />
            <rect x="221" y="119" width="7" height="9" rx="3.5" fill="url(#arm-ceramic)" stroke="#D6CCE9" strokeWidth="0.7" transform="rotate(-14 224 123)" />
            <rect x="228" y="119" width="7" height="9" rx="3.5" fill="url(#arm-ceramic)" stroke="#D6CCE9" strokeWidth="0.7" transform="rotate(-8 231 123)" />
            <ellipse cx="218" cy="107" rx="5" ry="6" fill="url(#arm-ceramic)" stroke="#D6CCE9" strokeWidth="0.7" transform="rotate(-35 218 107)" />
            {/* Extended glowing pointer finger = exact beam emitter tip (246, 101) */}
            <path d="M232 108 L243 102" stroke="url(#arm-ceramic)" strokeWidth="10" strokeLinecap="round" />
            <path d="M233 105 L242 100" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" opacity="0.7" />
            <circle cx="246" cy="101" r="5" fill="url(#emitter-tip)" filter="url(#neon-glow)">
              <animate attributeName="r" values={beamActive ? "4.5;6.2;4.5" : "4;5;4"} dur="1s" repeatCount="indefinite" />
            </circle>
            <circle cx="246" cy="101" r="2.3" fill="#FFFFFF">
              <animate attributeName="opacity" values="0.8;1;0.8" dur="0.8s" repeatCount="indefinite" />
            </circle>
            <circle cx="246" cy="101" r="10" fill={activeColor} opacity={beamActive ? 0.28 : 0.1}>
              <animate attributeName="r" values="8;13;8" dur="1.2s" repeatCount="indefinite" />
              <animate attributeName="opacity" values={beamActive ? "0.18;0.35;0.18" : "0.06;0.14;0.06"} dur="1.2s" repeatCount="indefinite" />
            </circle>
            <circle cx="246" cy="101" r="16" fill={activeColor} opacity={beamActive ? 0.14 : 0.05}>
              <animate attributeName="r" values="12;18;12" dur="1.2s" repeatCount="indefinite" />
            </circle>
          </g>

          {/* Large wide spherical head with glowing spherical ear/headphones */}
          <g id="head" filter="url(#soft-drop)">
            <g id="left-ear">
              <circle cx="54" cy="70" r="20" fill="url(#shoulder-ceramic)" stroke="#F1EAFC" strokeWidth="1.4" />
              <circle cx="54" cy="70" r="15" fill="none" stroke="url(#led-cyan-glow)" strokeWidth="2.8" filter="url(#neon-glow)">
                <animate attributeName="opacity" values="0.75;1;0.75" dur="1.8s" repeatCount="indefinite" />
              </circle>
              <circle cx="54" cy="70" r="11" fill="#141630" />
              <circle cx="54" cy="70" r="8" fill="none" stroke="url(#pink-accent-glow)" strokeWidth="1.6" filter="url(#neon-glow)" />
              <circle cx="54" cy="70" r="4.5" fill="#06B6D4" filter="url(#neon-glow)" />
              <circle cx="51" cy="67" r="1.8" fill="#FFFFFF" opacity="0.95" />
            </g>
            <g id="right-ear">
              <circle cx="186" cy="70" r="20" fill="url(#shoulder-ceramic)" stroke="#F1EAFC" strokeWidth="1.4" />
              <circle cx="186" cy="70" r="15" fill="none" stroke="url(#pink-accent-glow)" strokeWidth="2.8" filter="url(#neon-glow)">
                <animate attributeName="opacity" values="0.75;1;0.75" dur="1.8s" repeatCount="indefinite" />
              </circle>
              <circle cx="186" cy="70" r="11" fill="#141630" />
              <circle cx="186" cy="70" r="8" fill="none" stroke="url(#led-cyan-glow)" strokeWidth="1.6" filter="url(#neon-glow)" />
              <circle cx="186" cy="70" r="4.5" fill="#EC4899" filter="url(#neon-glow)" />
              <circle cx="183" cy="67" r="1.8" fill="#FFFFFF" opacity="0.95" />
            </g>

            {/* Rounded sphere helmet */}
            <circle cx="120" cy="70" r="56" fill="url(#helmet-gloss)" stroke="#F8F4FE" strokeWidth="1.8" />
            <ellipse cx="98" cy="38" rx="26" ry="13" fill="#FFFFFF" opacity="0.72" transform="rotate(-18 98 38)" filter="url(#soft-blur)" />
            <path d="M74 60 C76 38 90 24 110 20" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
            <ellipse cx="156" cy="94" rx="22" ry="24" fill="url(#pink-bounce)" filter="url(#soft-blur)" />
            <path d="M166 62 C172 84 160 106 142 116" fill="none" stroke="#FBCFE8" strokeWidth="4" strokeLinecap="round" opacity="0.4" filter="url(#soft-blur)" />
            {/* Cute top status stud */}
            <ellipse cx="120" cy="16" rx="8" ry="4" fill="url(#chrome-metal)" stroke="#E9D5FF" strokeWidth="0.8" />
            <circle cx="120" cy="14" r="2.6" fill="#06B6D4" filter="url(#neon-glow)">
              <animate attributeName="opacity" values="0.7;1;0.7" dur="1.6s" repeatCount="indefinite" />
            </circle>

            {/* Wide dark digital glass face screen */}
            <rect x="72" y="46" width="96" height="50" rx="24" fill="url(#visor-dark)" stroke="#3B4A6B" strokeWidth="1.3" />
            <rect x="74" y="48" width="92" height="46" rx="22" fill="none" stroke="#67E8F9" strokeWidth="0.9" opacity="0.38" />
            <path d="M78 60 C82 49 96 44 112 44 C98 48 86 54 82 68 C79 76 79 84 82 90 C76 82 75 70 78 60 Z" fill="url(#visor-glass-sheen)" />

            {/* Bright glowing blue smiling digital eyes (curved happy arcs) */}
            <g id="eyes" filter="url(#neon-glow)">
              <animate attributeName="opacity" values="1;1;0.08;1;1" keyTimes="0;0.46;0.49;0.52;1" dur="4.6s" repeatCount="indefinite" />
              <path d="M86 74 Q97 59 108 74" fill="none" stroke="url(#eye-glow-blue)" strokeWidth="6.5" strokeLinecap="round" />
              <path d="M132 74 Q143 59 154 74" fill="none" stroke="url(#eye-glow-blue)" strokeWidth="6.5" strokeLinecap="round" />
              <path d="M87 73 Q97 61 107 73" fill="none" stroke="#ECFEFF" strokeWidth="2" strokeLinecap="round" opacity="0.9" />
              <path d="M133 73 Q143 61 153 73" fill="none" stroke="#ECFEFF" strokeWidth="2" strokeLinecap="round" opacity="0.9" />
            </g>

            {/* Cute animated cyan blush/status lights + tiny happy smile */}
            <g filter="url(#neon-glow)">
              <ellipse cx="82" cy="84" rx="6.5" ry="3.2" fill="#22D3EE" opacity="0.8">
                <animate attributeName="opacity" values="0.45;0.9;0.45" dur="2.4s" repeatCount="indefinite" />
              </ellipse>
              <ellipse cx="158" cy="84" rx="6.5" ry="3.2" fill="#22D3EE" opacity="0.8">
                <animate attributeName="opacity" values="0.45;0.9;0.45" dur="2.4s" repeatCount="indefinite" />
              </ellipse>
              <path d="M113 85 Q120 91 127 85" fill="none" stroke="#67E8F9" strokeWidth="2.2" strokeLinecap="round" opacity="0.95" />
            </g>
          </g>

          {/* Tiny shoulder/belly LED status accents */}
          <g id="led-accents" filter="url(#neon-glow)">
            <circle cx="84" cy="219" r="1.8" fill="#22D3EE" opacity="0.8"><animate attributeName="opacity" values="0.4;0.9;0.4" dur="2s" repeatCount="indefinite" /></circle>
            <circle cx="156" cy="219" r="1.8" fill="#EC4899" opacity="0.8"><animate attributeName="opacity" values="0.4;0.9;0.4" dur="2.3s" repeatCount="indefinite" /></circle>
          </g>
        </svg>

        {/* Exact emitter-tip anchor for live beam routing: viewBox (246, 101) in 260x270 */}
        <div
          ref={handRef}
          className="pointer-events-none absolute z-20 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ left: "94.6%", top: "37.4%" }}
          aria-hidden="true"
        />
        </motion.div>
      </div>
    </div>
  );
}
