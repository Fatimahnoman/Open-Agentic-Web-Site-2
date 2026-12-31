"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Eye, EyeOff, KeyRound, Lock, ShieldCheck, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import {
  clearByok,
  DEFAULT_BYOK,
  loadByok,
  saveByok,
  type ByokSettings,
} from "@/lib/site1";

const MODELS = [
  "openai/gpt-oss-120b",
  "openrouter/auto",
  "anthropic/claude-3.5-sonnet",
  "google/gemini-2.5-flash",
];

interface AISettingsModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: (settings: ByokSettings) => void;
}

export default function AISettingsModal({
  open,
  onClose,
  onSaved,
}: AISettingsModalProps) {
  const [settings, setSettings] = useState<ByokSettings>(DEFAULT_BYOK);
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    if (open) setSettings(loadByok());
  }, [open]);

  const handleSave = () => {
    saveByok(settings);
    onSaved(settings);
    onClose();
  };

  const handleClear = () => {
    clearByok();
    const fresh = { ...DEFAULT_BYOK };
    setSettings(fresh);
    onSaved(fresh);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/25 p-4 backdrop-blur-sm dark:bg-black/50"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-card w-full max-w-md rounded-2xl p-5 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-pink-500 text-white shadow-sm">
                  <KeyRound className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    AI Settings (BYOK)
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Browser-only · Bring Your Own Key
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1 text-slate-500 hover:bg-white/80 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-slate-200"
                aria-label="Close settings"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Provider
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(["openrouter", "otari"] as const).map((provider) => (
                    <button
                      key={provider}
                      type="button"
                      onClick={() => setSettings((s) => ({ ...s, provider }))}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold capitalize transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                        settings.provider === provider
                          ? "border-violet-300 bg-violet-100/80 text-violet-800 dark:border-violet-400/40 dark:bg-violet-500/20 dark:text-violet-100"
                          : "border-white/80 bg-white/60 text-slate-600 hover:bg-white/90 dark:border-violet-400/15 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
                      }`}
                    >
                      {provider === "openrouter" ? "OpenRouter" : "Otari AI"}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  API Key
                </label>
                <div className="flex items-center gap-1.5 rounded-xl border border-white/90 bg-white/80 px-3 py-1.5 focus-within:border-violet-300 dark:border-violet-400/20 dark:bg-white/5 dark:focus-within:border-cyan-400/40">
                  <input
                    type={showKey ? "text" : "password"}
                    value={settings.apiKey}
                    onChange={(e) => setSettings((s) => ({ ...s, apiKey: e.target.value }))}
                    placeholder={settings.provider === "openrouter" ? "sk-or-v1-..." : "otari-..."}
                    className="w-full rounded bg-transparent text-xs text-slate-800 outline-none focus-visible:ring-2 focus-visible:ring-violet-400 dark:text-slate-100"
                    autoComplete="off"
                    spellCheck={false}
                  />
                  <button type="button" onClick={() => setShowKey((v) => !v)} className="rounded text-slate-500 hover:text-violet-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 dark:text-slate-300 dark:hover:text-cyan-300" aria-label={showKey ? "Hide key" : "Show key"}>
                    {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Model
                </label>
                <select
                  value={MODELS.includes(settings.model) ? settings.model : "__custom"}
                  onChange={(e) => setSettings((s) => ({ ...s, model: e.target.value === "__custom" ? "" : e.target.value }))}
                  className="w-full rounded-xl border border-white/90 bg-white/80 px-3 py-2 text-xs text-slate-800 outline-none focus-visible:ring-2 focus-visible:ring-violet-400 dark:border-violet-400/20 dark:bg-[#1a1238] dark:text-slate-100"
                >
                  {MODELS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                  <option value="__custom">Custom model ID…</option>
                </select>
                {!MODELS.includes(settings.model) && (
                  <input
                    value={settings.model}
                    onChange={(e) => setSettings((s) => ({ ...s, model: e.target.value }))}
                    placeholder="provider/model-name"
                    className="mt-1.5 w-full rounded-xl border border-white/90 bg-white/80 px-3 py-2 text-xs text-slate-900 outline-none focus-visible:ring-2 focus-visible:ring-violet-400 dark:border-violet-400/20 dark:bg-white/5 dark:text-slate-100"
                  />
                )}
              </div>

              <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-white/60 px-3 py-2 text-[11px] font-medium text-slate-700 dark:bg-white/5 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={settings.enabled}
                  onChange={(e) => setSettings((s) => ({ ...s, enabled: e.target.checked }))}
                  className="h-3.5 w-3.5 accent-violet-600 focus-visible:ring-2 focus-visible:ring-violet-400"
                />
                Use my key directly from the browser for Step 2 intent analysis
              </label>

              <div className="flex items-start gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-2.5 text-[11px] leading-snug text-emerald-800 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-200">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  Your key is stored only in this browser&apos;s <code className="font-semibold">localStorage</code>. It is never sent to Site 1 or any Site 2 backend. Optional analysis goes directly from your browser to your chosen model provider.
                </span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2">
              <button type="button" onClick={handleClear} className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 dark:text-rose-300 dark:hover:bg-rose-500/10">
                <Trash2 className="h-3.5 w-3.5" />
                Remove key
              </button>
              <div className="flex items-center gap-2">
                <button type="button" onClick={onClose} className="rounded-lg px-3 py-2 text-[11px] font-semibold text-slate-700 hover:bg-white/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 dark:text-slate-200 dark:hover:bg-white/10">
                  Cancel
                </button>
                <button type="button" onClick={handleSave} className="brand-gradient inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-[11px] font-bold text-white shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2">
                  <Lock className="h-3.5 w-3.5" />
                  Save locally
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
