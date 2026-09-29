const ITEMS: { label: string; color: string }[] = [
  { label: "Organization / Unit / Service", color: "#4CC9F0" },
  { label: "Application", color: "#98A2B3" },
  { label: "Asset", color: "#22C55E" },
  { label: "Finding", color: "#EF4444" },
  { label: "Threat scenario (inferred)", color: "#8B5CF6" },
];

export function GraphLegend() {
  return (
    <div className="flex flex-wrap items-center gap-4 text-xs text-textSecondary">
      {ITEMS.map((item) => (
        <span key={item.label} className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
          {item.label}
        </span>
      ))}
      <span className="flex items-center gap-1.5">
        <span className="h-px w-4 border-t border-dashed border-textSecondary" /> inferred relationship
      </span>
    </div>
  );
}
