import type { Bill, BillStatus } from "./types";

export const MJESECI = [
  "siječanj", "veljača", "ožujak", "travanj", "svibanj", "lipanj",
  "srpanj", "kolovoz", "rujan", "listopad", "studeni", "prosinac",
];
export const MJ_KRATKO = ["sij", "velj", "ožu", "tra", "svi", "lip", "srp", "kol", "ruj", "lis", "stu", "pro"];

export function eur(n: number) {
  return n.toLocaleString("hr-HR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
}

export function datum(iso: string | null) {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-").map(Number);
  return `${d}. ${m}. ${y}.`;
}

export function mjesecNaziv(ym: string, kratko = false) {
  const [y, m] = ym.split("-").map(Number);
  return kratko ? `${MJ_KRATKO[m - 1]} ${String(y).slice(2)}` : `${MJESECI[m - 1]} ${y}.`;
}

/** Danas u Zagrebu kao YYYY-MM-DD */
export function danas() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Zagreb" }).format(new Date());
}

export function trenutniMjesec() {
  return danas().slice(0, 7);
}

export function status(b: Bill, today = danas()): BillStatus {
  if (b.placeno) return "placeno";
  if (b.rok && b.rok < today) return "kasni";
  if (b.mjesec > today.slice(0, 7)) return "najavljeno";
  return "otvoreno";
}

export function daniDo(iso: string, today = danas()) {
  const a = Date.parse(iso + "T00:00:00Z");
  const b = Date.parse(today + "T00:00:00Z");
  return Math.round((a - b) / 86400000);
}

export function addMonths(ym: string, n: number) {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}
