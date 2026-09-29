// AI assistant orchestration per AI_SPEC.md and ADR-012.
//
// Primary path: hosted LLM API (OpenAI-compatible) with tool calling restricted
// to the deterministic functions in tools.ts — the model never invents a
// probability, EAL, VaR, or optimizer result itself.
//
// Fallback path (AI_SPEC.md: "If no LLM is configured, use deterministic
// templates generated from structured data. Core product functionality must
// remain operational."): used when LLM_ENABLED is false, no key is configured,
// or the API call fails for any reason (network, auth, rate limit) — so a live
// demo never goes blank because of a third-party outage.

import { assets, businessServices } from "../data/dataset";
import { resolveChain } from "../data/graph";
import {
  TOOL_DEFINITIONS,
  executeTool,
  resolveControlId,
  toolGetComplianceSummary,
  toolGetEnterpriseRisk,
  toolGetTopRisks,
  toolOptimizeBudget,
  toolSimulateControls,
} from "./tools";
import { formatINR } from "../../lib/format";

export interface AssistantSource {
  chunkId?: string;
  document?: string;
  page?: number;
  label: string;
}

export interface AssistantResponse {
  answer: string;
  sources: AssistantSource[];
  toolCalls: string[];
  mode: "LLM" | "FALLBACK";
  model?: string;
}

interface LlmProvider {
  apiKey: string;
  baseURL?: string;
  model: string;
}

// Tried in order; any error (quota exhausted, 429/503, auth, network) moves to the next.
export function configuredProviders(): LlmProvider[] {
  if (process.env.LLM_ENABLED !== "true") return [];
  const providers: LlmProvider[] = [];
  if (process.env.LLM_API_KEY) {
    providers.push({ apiKey: process.env.LLM_API_KEY, baseURL: process.env.LLM_BASE_URL || undefined, model: process.env.LLM_MODEL || "gpt-4o-mini" });
  }
  if (process.env.LLM_FALLBACK_API_KEY && process.env.LLM_FALLBACK_MODEL) {
    providers.push({
      apiKey: process.env.LLM_FALLBACK_API_KEY,
      baseURL: process.env.LLM_FALLBACK_BASE_URL || undefined,
      model: process.env.LLM_FALLBACK_MODEL,
    });
  }
  return providers;
}

const SYSTEM_PROMPT = `You are the CyberQuant AI assistant for NexaBank Financial Services, an enterprise cyber-risk decision platform.

Rules you must follow (see 11_ai/AI_SPEC.md):
- You may explain, summarize and answer natural-language questions about cyber risk.
- You must NEVER invent or independently calculate a probability, loss amount, EAL, VaR, risk score, control effectiveness, or optimizer result. Always call a tool to get these numbers.
- Every quantitative claim in your answer must come from a tool result you actually received in this conversation.
- If a tool returns an error or missing data, say so plainly instead of guessing.
- Keep answers concise (3-6 sentences) and reference specific figures from tool results (they are already formatted in INR where relevant).
- Write plain text only: no Markdown, no asterisks, no headings or bullet syntax.
- When asked "what happens if" a control is deployed, call simulateControls.
- When asked about a budget, call optimizeBudget.
- When asked about compliance, call getComplianceSummary.
- When asked why something is risky, call getAssetRisk and/or getImpactChain and/or getTopRisks as appropriate.`;

export async function answerQuery(question: string): Promise<AssistantResponse> {
  for (const provider of configuredProviders()) {
    try {
      return await answerWithLLM(question, provider);
    } catch (err) {
      console.error(`[assistant] ${provider.model} failed, trying next provider:`, err);
    }
  }
  return answerWithFallback(question);
}

async function answerWithLLM(question: string, provider: LlmProvider): Promise<AssistantResponse> {
  const { default: OpenAI } = await import("openai");
  // maxRetries 0: fail fast to the next provider instead of retrying an exhausted one.
  const client = new OpenAI({ apiKey: provider.apiKey, baseURL: provider.baseURL, maxRetries: 0, timeout: 20_000 });
  const model = provider.model;

  type ChatMessage = {
    role: "system" | "user" | "assistant" | "tool";
    content: string;
    tool_call_id?: string;
    tool_calls?: { id: string; type: "function"; function: { name: string; arguments: string } }[];
  };

  const messages: ChatMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: question },
  ];

  const toolCallsUsed: string[] = [];
  const toolResults: unknown[] = [];

  for (let round = 0; round < 4; round++) {
    const completion = await client.chat.completions.create({
      model,
      messages: messages as never,
      tools: TOOL_DEFINITIONS,
      tool_choice: "auto",
      temperature: 0.2,
    });
    const choice = completion.choices[0];
    const message = choice.message;

    if (message.tool_calls && message.tool_calls.length > 0) {
      messages.push({
        role: "assistant",
        content: message.content ?? "",
        tool_calls: message.tool_calls.map((tc) => ({
          id: tc.id,
          type: "function",
          function: { name: tc.function.name, arguments: tc.function.arguments },
        })),
      });
      for (const call of message.tool_calls) {
        let args: Record<string, unknown> = {};
        try {
          args = JSON.parse(call.function.arguments || "{}");
        } catch {
          args = {};
        }
        const result = executeTool(call.function.name, args);
        toolCallsUsed.push(call.function.name);
        toolResults.push(result);
        messages.push({ role: "tool", tool_call_id: call.id, content: JSON.stringify(result) });
      }
      continue;
    }

    return {
      answer: message.content ?? "I couldn't generate a response from the current risk data.",
      sources: sourcesFromToolResults(toolCallsUsed, toolResults),
      toolCalls: toolCallsUsed,
      mode: "LLM",
      model,
    };
  }

  return {
    answer: "The assistant made several tool calls but did not reach a final answer in time. Please rephrase your question.",
    sources: sourcesFromToolResults(toolCallsUsed, toolResults),
    toolCalls: toolCallsUsed,
    mode: "LLM",
    model,
  };
}

function sourcesFromToolResults(toolCalls: string[], results: unknown[]): AssistantSource[] {
  const sources: AssistantSource[] = [];
  results.forEach((r, i) => {
    if (toolCalls[i] === "searchEvidence" && r && typeof r === "object") {
      const evidenceList = (r as { evidence?: { label: string; document?: string; page?: number }[] }).evidence ?? [];
      for (const e of evidenceList) sources.push({ label: e.label, document: e.document, page: e.page });
    }
    if (toolCalls[i] === "getImpactChain" && r && typeof r === "object" && !("error" in r)) {
      const chain = r as { findingId: string; findingTitle: string };
      sources.push({ label: `${chain.findingTitle} (${chain.findingId})` });
    }
  });
  if (sources.length === 0) {
    sources.push({ label: "CyberQuant risk engine — current structured risk data (see Source of Truth drawer on any figure)" });
  }
  return sources;
}

// --- Deterministic fallback -------------------------------------------------

function findNamedEntity(question: string) {
  const q = question.toLowerCase();
  const namedAssets = assets.map((a) => ({ kind: "asset" as const, id: a.assetId, name: a.canonicalName }));
  const namedServices = businessServices.map((s) => ({ kind: "service" as const, id: s.serviceId, name: s.name }));
  return [...namedAssets, ...namedServices].find((n) => q.includes(n.name.toLowerCase()));
}

function parseInrAmount(text: string): number | undefined {
  const m = text.match(/₹?\s*(\d+(?:\.\d+)?)\s*(crore|cr|lakh|lakhs|l)\b/i);
  if (!m) return undefined;
  const num = parseFloat(m[1]);
  const unit = m[2].toLowerCase();
  if (unit.startsWith("cr")) return num * 10_000_000;
  return num * 100_000;
}

function answerWithFallback(question: string): AssistantResponse {
  const q = question.toLowerCase();
  const toolCalls: string[] = [];

  if (q.includes("mfa") || q.includes("control") || q.includes("deploy")) {
    const controlId = resolveControlId(q.includes("mfa") ? "MFA" : q) ?? "CTRL-MFA";
    toolCalls.push("simulateControls");
    const result = toolSimulateControls({ enabledControls: [controlId] });
    return {
      answer: `Deploying ${controlId.replace("CTRL-", "")} is modeled to reduce enterprise EAL from ${formatINR(result.currentEal)} to ${formatINR(result.scenarioEal)} (a ${result.reductionPercent.toFixed(1)}% reduction), for a modeled investment of ${formatINR(result.investment)} — ROSI ${result.rosi.toFixed(2)}x. VaR95 moves from ${formatINR(result.currentVar95)} to ${formatINR(result.scenarioVar95)}.`,
      sources: [{ label: "CyberQuant scenario engine (deterministic fallback — LLM unavailable)" }],
      toolCalls,
      mode: "FALLBACK",
    };
  }

  if (q.includes("budget") || /₹?\s*\d+(\.\d+)?\s*(crore|cr|lakh|lakhs|l)\b/i.test(question)) {
    const budget = parseInrAmount(question) ?? 10_000_000;
    toolCalls.push("optimizeBudget");
    const result = toolOptimizeBudget(budget);
    const list = result.selectedControls.map((c) => c.name).join(", ") || "no controls within budget";
    return {
      answer: `With a budget of ${formatINR(budget)}, the optimizer selects: ${list}. Total cost ${formatINR(result.totalCost)}, modeled risk reduction ${formatINR(result.riskReduction)}, ROSI ${result.rosi.toFixed(2)}x, remaining budget ${formatINR(result.remainingBudget)}.`,
      sources: [{ label: "CyberQuant investment optimizer (deterministic fallback — LLM unavailable)" }],
      toolCalls,
      mode: "FALLBACK",
    };
  }

  if (q.includes("complian")) {
    toolCalls.push("getComplianceSummary");
    const summary = toolGetComplianceSummary();
    const gaps = summary.filter((f) => f.gapCount > 0).map((f) => `${f.name} (${f.gapCount} gaps, ${f.coveragePercent}% covered)`);
    return {
      answer: `Compliance gaps by framework: ${gaps.join("; ") || "no gaps recorded"}. These gaps are linked to the same findings driving current financial risk exposure — see the Compliance page for evidence and related findings.`,
      sources: [{ label: "CyberQuant compliance service (deterministic fallback — LLM unavailable)" }],
      toolCalls,
      mode: "FALLBACK",
    };
  }

  if (q.includes("why") || q.includes("exposed")) {
    const named = findNamedEntity(question);
    if (named?.kind === "asset") {
      toolCalls.push("getAssetRisk");
      const risk = executeTool("getAssetRisk", { assetId: named.id }) as { ealFormatted: string; drivers: { factor: string }[] };
      const topDriver = risk.drivers?.[0]?.factor ?? "internet exposure and control gaps";
      return {
        answer: `${named.name} carries an estimated EAL of ${risk.ealFormatted}. The largest contributing factor is ${topDriver}. See the Impact Explorer for the full chain from finding to business consequence.`,
        sources: [{ label: `CyberQuant risk engine — ${named.name} (deterministic fallback — LLM unavailable)` }],
        toolCalls,
        mode: "FALLBACK",
      };
    }
    if (named?.kind === "service") {
      const chain = businessServices.find((s) => s.serviceId === named.id);
      toolCalls.push("getTopRisks");
      const top = toolGetTopRisks(10).find((c) => c.scopeId === named.id);
      return {
        answer: `${named.name} is estimated at ${top ? top.ealFormatted : "a currently low modeled EAL"} of enterprise exposure${chain ? `, with a downtime cost of ${formatINR(chain.downtimeCostPerHour)}/hour` : ""}. Open the Impact Explorer for the finding-by-finding breakdown feeding this number.`,
        sources: [{ label: `CyberQuant risk engine — ${named.name} (deterministic fallback — LLM unavailable)` }],
        toolCalls,
        mode: "FALLBACK",
      };
    }
  }

  // Default: "largest financial risk" / generic overview.
  toolCalls.push("getEnterpriseRisk", "getTopRisks");
  const summary = toolGetEnterpriseRisk();
  const top = toolGetTopRisks(1)[0];
  return {
    answer: `Current enterprise EAL is ${summary.enterpriseEalFormatted} (VaR95 ${summary.var95Formatted}, risk score ${summary.riskScore}/100). The largest single contributor is ${top ? `${top.name} at ${top.ealFormatted} (${top.sharePercent.toFixed(1)}% of total)` : "not yet determined"}. Ask about a specific asset, control, or budget for a deeper breakdown.`,
    sources: [{ label: "CyberQuant risk engine (deterministic fallback — LLM unavailable)" }],
    toolCalls,
    mode: "FALLBACK",
  };
}
