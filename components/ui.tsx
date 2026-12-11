import type { BillStatus } from "@/lib/types";

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-line bg-card p-5 ${className}`}>{children}</section>;
}

export function CardTitle({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-3">
      <h2 className="text-sm font-semibold">{children}</h2>
      {right && <div className="text-xs text-muted">{right}</div>}
    </div>
  );
}

export function Stat({ label, value, hint, tone }: { label: string; value: string; hint?: string; tone?: "late" | "ok" }) {
  const color = tone === "late" ? "text-late" : tone === "ok" ? "text-ok" : "text-ink";
  return (
    <Card className="p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className={`num mt-1 text-2xl font-semibold tracking-tight ${color}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </Card>
  );
}

const STATUS: Record<BillStatus, { label: string; cls: string }> = {
  placeno: { label: "Plaćeno", cls: "bg-ok/10 text-ok" },
  kasni: { label: "Kasni", cls: "bg-late/10 text-late" },
  otvoreno: { label: "Otvoreno", cls: "bg-due/10 text-due" },
  najavljeno: { label: "Najavljeno", cls: "bg-line text-muted" },
};

export function StatusBadge({ s }: { s: BillStatus }) {
  const v = STATUS[s];
  return <span className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${v.cls}`}>{v.label}</span>;
}

export function Dot({ color }: { color: string }) {
  return <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: color }} />;
}
