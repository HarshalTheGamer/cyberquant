"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ShieldCheck, LineChart, Lock, ArrowRight, Sparkles } from "lucide-react";

const STATS = [
  { label: "Enterprise EAL modeled", value: "₹26.6 Cr" },
  { label: "Findings correlated", value: "8" },
  { label: "Compliance frameworks", value: "5" },
];

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState<"ADMIN" | "USER" | null>(null);

  async function continueAs(role: "ADMIN" | "USER") {
    setLoading(role);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    if (res.ok) {
      router.push(role === "ADMIN" ? "/admin" : "/dashboard");
      router.refresh();
    } else {
      setLoading(null);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-16">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_60%_50%_at_50%_30%,black,transparent)]" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-accent/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-32 right-1/4 h-[400px] w-[500px] animate-float rounded-full bg-accentSecondary/10 blur-[100px]" />

      <div className="relative w-full max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10 text-center"
        >
          <div className="mb-5 flex items-center justify-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-gradient shadow-glow-accent">
              <ShieldCheck size={20} className="text-bg0" />
            </span>
            <span className="font-mono text-sm font-medium tracking-[0.3em] text-textSecondary">CYBERQUANT</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-textPrimary sm:text-5xl">
            Cyber Risk, <span className="text-gradient">Quantified in Rupees</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-textSecondary">
            From CVSS score to boardroom currency — live scenario simulation, budget optimization, and an AI
            assistant grounded entirely in real risk data.
          </p>
          <div className="mx-auto mt-2 flex items-center justify-center gap-1.5 text-xs text-textMuted">
            <Sparkles size={12} className="text-accentSecondary" />
            NexaBank Financial Services — synthetic demo organization
          </div>
        </motion.div>

        <motion.div
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } } }}
          className="grid gap-5 sm:grid-cols-2"
        >
          <motion.button
            variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            whileHover={{ y: -3 }}
            onClick={() => continueAs("ADMIN")}
            disabled={loading !== null}
            className="card card-interactive group relative flex flex-col items-start gap-4 overflow-hidden p-8 text-left shadow-panel hover:border-accentSecondary/40 hover:shadow-glow-violet disabled:opacity-60"
          >
            <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-accentSecondary/10 blur-2xl transition-opacity group-hover:opacity-150" />
            <span className="relative rounded-xl bg-accentSecondary/10 p-3 text-accentSecondary">
              <Lock size={22} />
            </span>
            <div className="relative">
              <h2 className="text-lg font-semibold text-textPrimary">Enter as Admin</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-textSecondary">
                Organization onboarding, document ingestion, knowledge-graph review, telemetry sources, and financial
                model configuration.
              </p>
            </div>
            <span className="relative mt-auto flex items-center gap-1 text-sm font-medium text-accentSecondary">
              {loading === "ADMIN" ? "Signing in…" : "Continue as Admin"}
              {loading !== "ADMIN" && <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />}
            </span>
          </motion.button>

          <motion.button
            variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            whileHover={{ y: -3 }}
            onClick={() => continueAs("USER")}
            disabled={loading !== null}
            className="card card-interactive group relative flex flex-col items-start gap-4 overflow-hidden p-8 text-left shadow-panel hover:border-accent/40 hover:shadow-glow-accent disabled:opacity-60"
          >
            <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-accent/10 blur-2xl transition-opacity group-hover:opacity-150" />
            <span className="relative rounded-xl bg-accent/10 p-3 text-accent">
              <LineChart size={22} />
            </span>
            <div className="relative">
              <h2 className="text-lg font-semibold text-textPrimary">Enter as User</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-textSecondary">
                Risk intelligence, scenario simulation, investment optimization, compliance, and the AI assistant.
              </p>
            </div>
            <span className="relative mt-auto flex items-center gap-1 text-sm font-medium text-accent">
              {loading === "USER" ? "Signing in…" : "Continue as User"}
              {loading !== "USER" && <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />}
            </span>
          </motion.button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-10 flex items-center justify-center gap-8 border-t border-border pt-6"
        >
          {STATS.map((s) => (
            <div key={s.label} className="text-center">
              <div className="font-mono text-lg font-semibold text-textPrimary">{s.value}</div>
              <div className="text-[11px] text-textMuted">{s.label}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </main>
  );
}
