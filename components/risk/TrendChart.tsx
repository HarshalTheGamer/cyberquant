"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatDateShort, formatINR } from "../../lib/format";
import type { TrendPoint } from "../../server/risk/readModel";

export function TrendChart({ points }: { points: TrendPoint[] }) {
  const data = points.map((p) => ({ ...p, dateLabel: formatDateShort(p.calculatedAt) }));
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="ealGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4CC9F0" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#4CC9F0" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#223047" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="dateLabel" stroke="#98A2B3" fontSize={11} tickLine={false} axisLine={false} />
        <YAxis
          stroke="#98A2B3"
          fontSize={11}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => formatINR(v)}
          width={70}
        />
        <Tooltip
          contentStyle={{ background: "#0C111B", border: "1px solid #223047", borderRadius: 8, fontSize: 12 }}
          labelStyle={{ color: "#98A2B3" }}
          formatter={(value: number, name: string) => [formatINR(value), name === "enterpriseEal" ? "Enterprise EAL" : "VaR95"]}
        />
        <Area type="monotone" dataKey="enterpriseEal" stroke="#4CC9F0" strokeWidth={2} fill="url(#ealGradient)" />
        <Area type="monotone" dataKey="var95" stroke="#8B5CF6" strokeWidth={1.5} fill="none" strokeDasharray="4 3" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
