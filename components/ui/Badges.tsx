import clsx from "clsx";
import type { ProvenanceType, VerificationStatus } from "../../server/data/types";

interface BadgeStyle {
  classes: string;
  dot: string;
  pulse?: boolean;
}

function Dot({ color, pulse }: { color: string; pulse?: boolean }) {
  return (
    <span className="relative flex h-1.5 w-1.5">
      {pulse && <span className={clsx("absolute inline-flex h-full w-full animate-ping rounded-full opacity-75", color)} />}
      <span className={clsx("relative inline-flex h-1.5 w-1.5 rounded-full", color)} />
    </span>
  );
}

function BadgeBase({ style, children }: { style: BadgeStyle; children: React.ReactNode }) {
  return (
    <span className={clsx("badge", style.classes)}>
      <Dot color={style.dot} pulse={style.pulse} />
      {children}
    </span>
  );
}

const PROVENANCE_STYLES: Record<ProvenanceType, BadgeStyle> = {
  OBSERVED: { classes: "bg-accent/12 text-accent", dot: "bg-accent" },
  INFERRED: { classes: "bg-accentSecondary/12 text-accentSecondary", dot: "bg-accentSecondary" },
  DERIVED: { classes: "bg-success/12 text-success", dot: "bg-success" },
  ASSUMED: { classes: "bg-warning/12 text-warning", dot: "bg-warning" },
};

export function ProvenanceBadge({ type }: { type: ProvenanceType }) {
  return <BadgeBase style={PROVENANCE_STYLES[type]}>{type}</BadgeBase>;
}

const VERIFICATION_STYLES: Record<VerificationStatus, BadgeStyle> = {
  VERIFIED: { classes: "bg-success/12 text-success", dot: "bg-success" },
  UNREVIEWED: { classes: "bg-textSecondary/12 text-textSecondary", dot: "bg-textSecondary" },
  NEEDS_REVIEW: { classes: "bg-warning/12 text-warning", dot: "bg-warning", pulse: true },
  REJECTED: { classes: "bg-critical/12 text-critical", dot: "bg-critical" },
};

export function VerificationBadge({ status }: { status: VerificationStatus }) {
  return <BadgeBase style={VERIFICATION_STYLES[status]}>{status.replace("_", " ")}</BadgeBase>;
}

const SEVERITY_STYLES: Record<string, BadgeStyle> = {
  CRITICAL: { classes: "bg-critical/12 text-critical", dot: "bg-critical", pulse: true },
  HIGH: { classes: "bg-warning/12 text-warning", dot: "bg-warning" },
  MEDIUM: { classes: "bg-accent/12 text-accent", dot: "bg-accent" },
  LOW: { classes: "bg-textSecondary/12 text-textSecondary", dot: "bg-textSecondary" },
};

export function SeverityBadge({ severity }: { severity: string }) {
  return <BadgeBase style={SEVERITY_STYLES[severity] ?? SEVERITY_STYLES.LOW}>{severity}</BadgeBase>;
}

const STATUS_STYLES: Record<string, BadgeStyle> = {
  OPEN: { classes: "bg-critical/12 text-critical", dot: "bg-critical" },
  ACKNOWLEDGED: { classes: "bg-warning/12 text-warning", dot: "bg-warning" },
  PATCHING: { classes: "bg-accent/12 text-accent", dot: "bg-accent" },
  RESOLVED: { classes: "bg-success/12 text-success", dot: "bg-success" },
  REOPENED: { classes: "bg-critical/12 text-critical", dot: "bg-critical", pulse: true },
  UNKNOWN: { classes: "bg-textSecondary/12 text-textSecondary", dot: "bg-textSecondary" },
};

export function StatusBadge({ status }: { status: string }) {
  return <BadgeBase style={STATUS_STYLES[status] ?? STATUS_STYLES.UNKNOWN}>{status}</BadgeBase>;
}

const COMPLIANCE_STYLES: Record<string, BadgeStyle> = {
  COMPLIANT: { classes: "bg-success/12 text-success", dot: "bg-success" },
  PARTIAL: { classes: "bg-warning/12 text-warning", dot: "bg-warning" },
  NON_COMPLIANT: { classes: "bg-critical/12 text-critical", dot: "bg-critical" },
  UNKNOWN: { classes: "bg-textSecondary/12 text-textSecondary", dot: "bg-textSecondary" },
  NOT_APPLICABLE: { classes: "bg-textSecondary/12 text-textSecondary", dot: "bg-textSecondary" },
};

export function ComplianceStatusBadge({ status }: { status: string }) {
  return <BadgeBase style={COMPLIANCE_STYLES[status] ?? COMPLIANCE_STYLES.UNKNOWN}>{status.replace("_", " ")}</BadgeBase>;
}

const PRIORITY_STYLES: Record<"HIGH" | "MEDIUM" | "LOW", BadgeStyle> = {
  HIGH: { classes: "bg-critical/12 text-critical", dot: "bg-critical" },
  MEDIUM: { classes: "bg-warning/12 text-warning", dot: "bg-warning" },
  LOW: { classes: "bg-textSecondary/12 text-textSecondary", dot: "bg-textSecondary" },
};

export function PriorityBadge({ priority }: { priority: "HIGH" | "MEDIUM" | "LOW" }) {
  return <BadgeBase style={PRIORITY_STYLES[priority]}>{priority}</BadgeBase>;
}

const TONE_STYLES = {
  neutral: { classes: "bg-textSecondary/12 text-textSecondary", dot: "bg-textSecondary" },
  accent: { classes: "bg-accent/12 text-accent", dot: "bg-accent" },
  violet: { classes: "bg-accentSecondary/12 text-accentSecondary", dot: "bg-accentSecondary" },
  warning: { classes: "bg-warning/12 text-warning", dot: "bg-warning" },
  success: { classes: "bg-success/12 text-success", dot: "bg-success" },
  critical: { classes: "bg-critical/12 text-critical", dot: "bg-critical", pulse: true },
} satisfies Record<string, BadgeStyle>;

/** Generic dot-badge for status vocabularies that don't fit one of the typed badges above. */
export function TagBadge({ tone, children }: { tone: keyof typeof TONE_STYLES; children: React.ReactNode }) {
  return <BadgeBase style={TONE_STYLES[tone]}>{children}</BadgeBase>;
}

export function DemoBadge() {
  return (
    <span className="badge border border-accentSecondary/25 bg-accentSecondary/10 text-accentSecondary">
      <Dot color="bg-accentSecondary" />
      Synthetic demo data
    </span>
  );
}
