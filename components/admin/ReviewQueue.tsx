"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { ProvenanceBadge } from "../ui/Badges";
import { EmptyState } from "../ui/States";
import { StaggerGroup, StaggerItem } from "../ui/FadeIn";
import type { ReviewItem } from "../../server/data/types";

const TABS = [
  { key: "UNREVIEWED", label: "Needs Verification" },
  { key: "NEEDS_REVIEW", label: "Conflicts / Low Confidence" },
  { key: "VERIFIED", label: "Verified" },
  { key: "REJECTED", label: "Rejected History" },
] as const;

export function ReviewQueue({ initialItems }: { initialItems: ReviewItem[] }) {
  const [items, setItems] = useState(initialItems);
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("UNREVIEWED");
  const [busyId, setBusyId] = useState<string | null>(null);

  async function decide(itemId: string, action: "verify" | "reject") {
    setBusyId(itemId);
    try {
      const res = await fetch(`/api/admin/knowledge-graph/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (data.item) setItems((prev) => prev.map((i) => (i.itemId === itemId ? data.item : i)));
      toast.success(action === "verify" ? "Item verified" : "Item rejected");
    } catch {
      toast.error("Could not update this item.");
    } finally {
      setBusyId(null);
    }
  }

  const filtered = items.filter((i) => i.status === tab);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium ${tab === t.key ? "bg-accent text-bg0" : "bg-bg2 text-textSecondary hover:text-textPrimary"}`}
          >
            {t.label} ({items.filter((i) => i.status === t.key).length})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="Nothing here" description="No items in this queue right now." />
      ) : (
        <StaggerGroup className="flex flex-col gap-3">
          {filtered.map((item) => (
            <StaggerItem key={item.itemId}>
              <div className="card flex items-start justify-between gap-4 p-4 transition-colors hover:border-border/80">
                <div className="flex-1">
                  <div className="mb-1 flex items-center gap-2">
                    <span className="badge bg-bg2 text-textSecondary">{item.kind.replace("_", " ")}</span>
                    <ProvenanceBadge type={item.provenanceType} />
                    <span className="text-xs text-textSecondary">confidence {Math.round(item.confidence * 100)}%</span>
                  </div>
                  <p className="text-sm text-textPrimary">{item.summary}</p>
                  <p className="mt-1 text-xs text-textSecondary">Source: {item.sourceChunk}</p>
                </div>
                {(item.status === "UNREVIEWED" || item.status === "NEEDS_REVIEW") && (
                  <div className="flex shrink-0 gap-2">
                    <button onClick={() => decide(item.itemId, "verify")} disabled={busyId === item.itemId} className="flex items-center gap-1 rounded-lg bg-success/15 px-3 py-1.5 text-xs font-semibold text-success disabled:opacity-50">
                      <Check size={13} /> Verify
                    </button>
                    <button onClick={() => decide(item.itemId, "reject")} disabled={busyId === item.itemId} className="flex items-center gap-1 rounded-lg bg-critical/15 px-3 py-1.5 text-xs font-semibold text-critical disabled:opacity-50">
                      <X size={13} /> Reject
                    </button>
                  </div>
                )}
              </div>
            </StaggerItem>
          ))}
        </StaggerGroup>
      )}
    </div>
  );
}
