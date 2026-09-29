"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Send, User, Wrench } from "lucide-react";
import clsx from "clsx";
import { motion, AnimatePresence } from "framer-motion";

const SUGGESTED_QUESTIONS = [
  "What is our largest financial risk?",
  "Why is Payment Processing exposed?",
  "What happens if we deploy MFA?",
  "What would a ₹1Cr security budget change?",
  "Which compliance gaps are linked to financial exposure?",
];

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  sources?: { label: string; document?: string; page?: number }[];
  toolCalls?: string[];
  mode?: "LLM" | "FALLBACK";
  model?: string;
}

export function ChatWindow() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function send(question: string) {
    if (!question.trim() || loading) return;
    setMessages((prev) => [...prev, { role: "user", content: question }]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/assistant/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = await res.json();
      if (!res.ok || typeof data.answer !== "string") throw new Error(data?.error?.message ?? "assistant error");
      setMessages((prev) => [...prev, { role: "assistant", content: data.answer, sources: data.sources, toolCalls: data.toolCalls, mode: data.mode, model: data.model }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "The assistant is temporarily unavailable. Please try again." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card flex h-[70vh] flex-col">
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-5">
        {messages.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="flex h-full flex-col items-center justify-center gap-4 text-center"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/15 text-accent shadow-glow-accent">
              <Bot size={26} />
            </span>
            <p className="max-w-sm text-sm text-textSecondary">Ask about risk, controls, budgets or compliance. Every number comes from the risk engine, never invented.</p>
            <div className="flex flex-wrap justify-center gap-2">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button key={q} onClick={() => send(q)} className="rounded-full border border-border bg-bg2 px-3 py-1.5 text-xs text-textSecondary transition-colors hover:border-accent hover:text-textPrimary">
                  {q}
                </button>
              ))}
            </div>
          </motion.div>
        )}
        <div className="flex flex-col gap-4">
          <AnimatePresence initial={false}>
            {messages.map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className={clsx("flex gap-3", m.role === "user" && "flex-row-reverse")}
              >
                <span className={clsx("mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full", m.role === "user" ? "bg-accentSecondary/15 text-accentSecondary" : "bg-accent/15 text-accent")}>
                  {m.role === "user" ? <User size={14} /> : <Bot size={14} />}
                </span>
                <div className={clsx("max-w-[75%] rounded-xl px-4 py-2.5 text-sm", m.role === "user" ? "bg-accentSecondary/10 text-textPrimary" : "bg-bg2 text-textPrimary")}>
                  <p className="whitespace-pre-wrap">{m.content}</p>
                  {m.toolCalls && m.toolCalls.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {m.toolCalls.map((t, j) => (
                        <span key={j} className="flex items-center gap-1 rounded-full bg-bg1 px-2 py-0.5 text-[10px] text-textSecondary">
                          <Wrench size={9} /> {t}
                        </span>
                      ))}
                      {m.mode === "FALLBACK" && <span className="rounded-full bg-warning/15 px-2 py-0.5 text-[10px] text-warning">fallback mode</span>}
                      {m.mode === "LLM" && m.model && <span className="rounded-full bg-accent/10 px-2 py-0.5 text-[10px] text-accent">{m.model}</span>}
                    </div>
                  )}
                  {m.sources && m.sources.length > 0 && (
                    <div className="mt-2 border-t border-border pt-2 text-xs text-textSecondary">
                      {m.sources.map((s, j) => (
                        <div key={j}>
                          {s.label}
                          {s.document && ` — ${s.document}${s.page ? ` p.${s.page}` : ""}`}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {loading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">
                <Bot size={14} />
              </span>
              <div className="flex items-center gap-1 rounded-xl bg-bg2 px-4 py-3">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-textSecondary [animation-delay:-0.3s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-textSecondary [animation-delay:-0.15s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-textSecondary" />
              </div>
            </motion.div>
          )}
        </div>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex items-center gap-2 border-t border-border p-3"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
          placeholder="Ask CyberQuant about your risk…"
          className="flex-1 rounded-lg border border-border bg-bg2 px-3 py-2 text-sm text-textPrimary placeholder:text-textSecondary focus:border-accent focus:outline-none disabled:opacity-60"
        />
        <button type="submit" disabled={loading || !input.trim()} aria-label="Send message" className="flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-bg0 transition-transform hover:scale-105 disabled:opacity-50 disabled:hover:scale-100">
          <Send size={14} />
        </button>
      </form>
    </div>
  );
}
