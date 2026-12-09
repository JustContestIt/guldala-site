import Link from "next/link";
import type { ReactNode } from "react";
import type { Dict } from "@/content/dict/ru";
import type { StockStatus } from "@/lib/season";

// Client-safe building blocks: no dictionary lookups here, texts come in as props

const STOCK: Record<StockStatus, string> = {
  many: "bg-mint text-accent-dark",
  few: "bg-warn-bg text-warn",
  none: "bg-surface text-muted",
};

export function StockBadge({ status, t, className = "" }: { status: StockStatus; t: Dict["stock"]; className?: string }) {
  return (
    // a size up: «В наличии: много / мало» has to read at a glance in the catalog (review 12.11.2026, С4)
    <span className={`inline-flex rounded-full px-3.5 py-1.5 text-base font-semibold ${STOCK[status]} ${className}`}>
      {t.label}: {t[status]}
    </span>
  );
}

export function ColorDot({ hex, className = "size-3" }: { hex: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 rounded-full border border-black/15 ${className}`}
      style={{ background: hex }}
    />
  );
}

// Visible marker for a fact we still need from Tatiana
export function Ph({ children }: { children: ReactNode }) {
  return <span className="rounded bg-warn-bg px-1 text-warn">[{children}]</span>;
}

const VARIANTS = {
  primary: "bg-accent text-white hover:bg-accent-dark",
  secondary: "border border-line bg-white text-ink hover:bg-surface",
  light: "bg-white text-ink hover:bg-mint",
  soft: "bg-mint text-accent-dark hover:bg-line",
};

export function ButtonLink({
  href,
  children,
  variant = "primary",
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: keyof typeof VARIANTS;
  className?: string;
}) {
  const cls = `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-colors ${VARIANTS[variant]} ${className}`;
  return href.startsWith("http") ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
      {children}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

export function SectionTitle({ title, lead, dark }: { title: string; lead?: ReactNode; dark?: boolean }) {
  return (
    <div className="mb-6 max-w-2xl">
      <h2 className={`text-2xl sm:text-3xl ${dark ? "text-white" : ""}`}>{title}</h2>
      {lead && <p className={`mt-2 ${dark ? "" : "text-muted"}`}>{lead}</p>}
    </div>
  );
}

// Label + control stacked; used by the calculator and Botanica forms.
// error: the field is required (a star by the label); the text shows under it once a form with data-checked holds it empty or wrong
// `error` marks the field required (*) unless it is `optional`: then it only explains a wrong value
export function Field({ label, children, hint, error, optional }: { label: string; children: ReactNode; hint?: string; error?: string; optional?: boolean }) {
  return (
    // content-start: in a two-column row the field without a hint must not stretch its label and input to the neighbour's height
    <label className="group/field grid content-start gap-1.5 text-sm">
      <span className="font-medium">
        {label}
        {error && !optional && <span aria-hidden="true" className="text-up"> *</span>}
      </span>
      {children}
      {hint && <span className="text-xs text-muted">{hint}</span>}
      {error && <span className="hidden text-xs font-medium text-up in-data-checked:group-has-invalid/field:block">{error}</span>}
    </label>
  );
}

export const inputCls =
  "min-h-11 w-full rounded-xl border border-line bg-white px-3 text-base text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/25 in-data-checked:invalid:border-up in-data-checked:invalid:bg-up-bg";
