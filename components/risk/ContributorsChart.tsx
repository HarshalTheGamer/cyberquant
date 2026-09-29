"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatINR } from "../../lib/format";
import type { Contributor } from "../../server/risk/readModel";

export function ContributorsChart({ contributors }: { contributors: Contributor[] }) {
  const data = contributors.map((c) => ({ name: c.name, eal: Math.round(c.eal) }));
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 24, left: 8, bottom: 4 }}>
        <CartesianGrid stroke="#223047" strokeDasharray="3 3" horizontal={false} />
        <XAxis type="number" stroke="#98A2B3" fontSize={11} tickFormatter={(v) => formatINR(v)} tickLine={false} axisLine={false} />
        <YAxis type="category" dataKey="name" stroke="#98A2B3" fontSize={11} width={150} tickLine={false} axisLine={false} />
        <Tooltip
          contentStyle={{ background: "#0C111B", border: "1px solid #223047", borderRadius: 8, fontSize: 12 }}
          formatter={(value: number) => [formatINR(value), "EAL"]}
        />
        <Bar dataKey="eal" fill="#4CC9F0" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
