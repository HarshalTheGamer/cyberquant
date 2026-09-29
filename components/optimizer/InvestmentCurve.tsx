"use client";

import { CartesianGrid, Line, LineChart, ReferenceDot, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatINR } from "../../lib/format";
import type { CurvePoint } from "../../server/optimization/optimizer";

export function InvestmentCurve({ points, currentBudget, currentReduction }: { points: CurvePoint[]; currentBudget: number; currentReduction: number }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={points} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="#223047" strokeDasharray="3 3" />
        <XAxis dataKey="budget" type="number" domain={["dataMin", "dataMax"]} stroke="#98A2B3" fontSize={11} tickFormatter={(v) => formatINR(v)} tickLine={false} axisLine={false} />
        <YAxis stroke="#98A2B3" fontSize={11} tickFormatter={(v) => formatINR(v)} tickLine={false} axisLine={false} width={70} />
        <Tooltip
          contentStyle={{ background: "#0C111B", border: "1px solid #223047", borderRadius: 8, fontSize: 12 }}
          formatter={(value: number, name: string) => [formatINR(value), name === "riskReduction" ? "Risk reduction" : name]}
          labelFormatter={(v) => `Budget ${formatINR(Number(v))}`}
        />
        <Line type="monotone" dataKey="riskReduction" stroke="#4CC9F0" strokeWidth={2} dot={false} />
        <ReferenceDot x={currentBudget} y={currentReduction} r={5} fill="#8B5CF6" stroke="none" />
      </LineChart>
    </ResponsiveContainer>
  );
}
