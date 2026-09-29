"use client";

import { useRouter } from "next/navigation";

export function FindingSwitcher({ current, findings }: { current: string; findings: { findingId: string; cveIdentifier: string; title: string }[] }) {
  const router = useRouter();
  return (
    <select
      defaultValue={current}
      onChange={(e) => router.push(`/impact-explorer/${e.target.value}`)}
      className="rounded-lg border border-border bg-bg2 px-3 py-2 text-sm text-textPrimary focus:border-accent focus:outline-none"
    >
      {findings.map((f) => (
        <option key={f.findingId} value={f.findingId}>
          {f.cveIdentifier} — {f.title.slice(0, 40)}
        </option>
      ))}
    </select>
  );
}
