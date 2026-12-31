"use client";

import { Bot, Loader2, MessageCircle, Plus, Send, User } from "lucide-react";
import type { FormEvent, RefObject } from "react";
import { useEffect, useRef } from "react";
import type { ChatMessage } from "@/lib/types";

interface ChatPanelProps {
  messages: ChatMessage[];
  prompt: string;
  onPromptChange: (value: string) => void;
  onSubmitPrompt: () => void;
  onQuickPrompt: (text: string) => void;
  onNewChat: () => void;
  busy: boolean;
  containerRef?: RefObject<HTMLElement | null>;
}

const STARTER_PROMPTS = [
  "What services do you offer?",
  "Price for Automation & Integrations",
  "Request a quote for MVP Sprint",
];

export default function ChatPanel({
  messages,
  prompt,
  onPromptChange,
  onSubmitPrompt,
  onQuickPrompt,
  onNewChat,
  busy,
  containerRef,
}: ChatPanelProps) {
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = chatEndRef.current?.parentElement;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || busy) return;
    onSubmitPrompt();
  };

  return (
    <section ref={containerRef} className="glass-card flex h-full min-h-0 flex-col overflow-hidden">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/70 px-4 py-3 dark:border-violet-400/15">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-violet-700 dark:text-violet-300">
            Live Concierge Chatbot
          </p>
          <div className="mt-1 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Active Session
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onNewChat}
          className="glass-pill inline-flex shrink-0 items-center gap-1.5 px-3 py-2 text-[11px] font-semibold text-slate-700 transition hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 dark:text-slate-200 dark:hover:text-violet-200"
          title="New chat (resets chat, beam, and reasoning chain)"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New chat</span>
        </button>
      </div>

      {/* Scrollable messages */}
      <div className="chat-scroll flex min-h-0 flex-1 flex-col justify-start space-y-3 overflow-y-auto px-4 py-3">
        {messages.length === 0 ? (
          <div className="flex min-h-[120px] flex-1 flex-col items-center justify-center px-4 text-center">
            <p className="max-w-[320px] text-[14px] leading-relaxed text-slate-600 dark:text-slate-300">
              No messages yet. Ask about SFlyra services, prices, or request a quote...
            </p>
            <div className="mt-4 flex w-full max-w-[360px] flex-col gap-2">
              {STARTER_PROMPTS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => onQuickPrompt(chip)}
                  disabled={busy}
                  className="glass-pill w-full rounded-xl px-3 py-2 text-left text-[12px] font-medium text-slate-700 transition hover:-translate-y-[1px] hover:border-violet-300 hover:text-violet-700 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 disabled:cursor-not-allowed disabled:opacity-60 dark:text-slate-200 dark:hover:border-violet-400/40 dark:hover:text-violet-200"
                >
                  <span className="mr-2 text-violet-500 dark:text-cyan-300">✦</span>
                  {chip}
                </button>
              ))}
            </div>
            <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
              Click a starter prompt to see the live beam + reasoning chain.
            </p>
          </div>
        ) : (
          messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[94%] rounded-2xl px-4 py-3 text-[13px] leading-relaxed shadow-sm sm:text-[14px] ${
                  m.role === "user"
                    ? "bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white"
                    : "border border-white/90 bg-white/95 font-medium text-slate-900 dark:border-violet-400/25 dark:bg-[#1a1238]/90 dark:text-slate-100"
                }`}
              >
                <div
                  className={`mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide ${
                    m.role === "user" ? "text-violet-100" : "text-violet-700 dark:text-violet-300"
                  }`}
                >
                  {m.role === "user" ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                  <span>{m.role === "user" ? "User" : "SFlyra Agent"}</span>
                  <span className={m.role === "user" ? "text-violet-100/90" : "text-slate-500 dark:text-slate-300"}>
                    {m.time}
                  </span>
                </div>
                <p className="whitespace-pre-line">{m.text}</p>
              </div>
            </div>
          ))
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input bar */}
      <div className="shrink-0 border-t border-white/70 p-3 dark:border-violet-400/15">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <div className="glass-card flex min-w-0 flex-1 items-center gap-2 rounded-full px-3.5 py-1 shadow-sm focus-within:ring-2 focus-within:ring-violet-300 dark:focus-within:ring-cyan-400/40">
            <MessageCircle className="h-4 w-4 shrink-0 text-violet-500 dark:text-cyan-300" />
            <input
              value={prompt}
              onChange={(e) => onPromptChange(e.target.value)}
              placeholder="Ask about SFlyra services, prices, or request a quote…"
              className="w-full rounded bg-transparent py-2 text-[13px] text-slate-900 outline-none placeholder:text-slate-600 focus-visible:ring-2 focus-visible:ring-violet-400 dark:text-slate-100 dark:placeholder:text-slate-300 sm:text-sm"
              aria-label="Ask about SFlyra services"
            />
          </div>
          <button
            type="submit"
            disabled={busy || !prompt.trim()}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white shadow-md transition hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:from-cyan-500 dark:to-violet-600"
            aria-label="Send prompt"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </button>
        </form>
        <p className="mt-2 truncate px-1 text-[11px] text-slate-600 dark:text-slate-300" title="Connected via agent-manifest.json · Peer: open-agentic-web-frontend.vercel.app">
          Connected via agent-manifest.json · Peer: open-agentic-web-frontend.vercel.app
        </p>
      </div>
    </section>
  );
}
