"use client";

import { useEffect, useState } from "react";

export function RadialGauge({ value, size = 148, label }: { value: number; size?: number; label?: string }) {
  const [animated, setAnimated] = useState(0);
  const stroke = size * 0.09;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, value));

  useEffect(() => {
    const raf = requestAnimationFrame(() => setAnimated(clamped));
    return () => cancelAnimationFrame(raf);
  }, [clamped]);

  const offset = circumference - (animated / 100) * circumference;
  const color = clamped >= 70 ? "#EF4444" : clamped >= 45 ? "#F59E0B" : "#22C55E";
  const glow = clamped >= 70 ? "rgba(239,68,68,0.35)" : clamped >= 45 ? "rgba(245,158,11,0.3)" : "rgba(34,197,94,0.3)";

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#161D29" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1s cubic-bezier(0.16,1,0.3,1), stroke 0.6s ease", filter: `drop-shadow(0 0 8px ${glow})` }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-3xl font-bold tracking-tight text-textPrimary">{Math.round(animated)}</span>
        {label && <span className="text-[10px] uppercase tracking-wider text-textSecondary">{label}</span>}
      </div>
    </div>
  );
}
