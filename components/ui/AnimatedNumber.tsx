"use client";

import { useEffect, useRef, useState } from "react";
import { animate } from "framer-motion";
import { formatINR, formatNumber, formatPercent } from "../../lib/format";

// A function prop (e.g. `format={formatINR}`) cannot be passed from a Server
// Component into this Client Component — Next.js can't serialize functions
// across that boundary (see the same class of bug fixed in NavList/Shell).
// So callers pass a format *name*, and the actual formatter is resolved here,
// entirely inside client code.
export type NumberFormat = "inr" | "number" | "percent";

const FORMATTERS: Record<NumberFormat, (n: number) => string> = {
  inr: formatINR,
  number: formatNumber,
  percent: (n) => formatPercent(n),
};

export function AnimatedNumber({ value, format = "inr", duration = 1 }: { value: number; format?: NumberFormat; duration?: number }) {
  const [display, setDisplay] = useState(0);
  const prevValue = useRef(0);
  const formatter = FORMATTERS[format];

  useEffect(() => {
    const controls = animate(prevValue.current, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(v),
    });
    prevValue.current = value;
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return <>{formatter(display)}</>;
}
