import type { Bill, Provider } from "@/lib/types";
import { eur, mjesecNaziv } from "@/lib/format";
import { Dot } from "./ui";

export function StackedBars({
  months,
  bills,
  providers,
  current,
}: {
  months: string[];
  bills: Bill[];
  providers: Provider[];
  current?: string;
}) {
  const byMonth = months.map((m) => {
    const parts = providers
      .map((p) => ({
        p,
        sum: bills.filter((b) => b.mjesec === m && b.provider === p.id).reduce((s, b) => s + b.iznos, 0),
      }))
      .filter((x) => x.sum > 0);
    return { m, parts, total: parts.reduce((s, x) => s + x.sum, 0) };
  });
  const max = Math.max(1, ...byMonth.map((x) => x.total));
  const used = providers.filter((p) => byMonth.some((x) => x.parts.some((pp) => pp.p.id === p.id)));

  const H = 180;
  return (
    <div>
      <div className="flex items-end gap-2 sm:gap-3" style={{ height: H + 44 }}>
        {byMonth.map(({ m, parts, total }) => (
          <div key={m} className="group flex flex-1 flex-col items-center justify-end">
            <span className="num mb-1 text-[11px] text-muted">{total > 0 ? Math.round(total) + " €" : ""}</span>
            <div
              className="flex w-full max-w-12 flex-col-reverse overflow-hidden rounded-md"
              style={{ height: Math.max(2, (total / max) * H), background: total ? undefined : "var(--color-line)" }}
              title={parts.map((x) => `${x.p.naziv}: ${eur(x.sum)}`).join("\n")}
            >
              {parts.map((x) => (
                <div key={x.p.id} style={{ height: `${(x.sum / total) * 100}%`, background: x.p.boja }} />
              ))}
            </div>
            <span className={`mt-2 whitespace-nowrap text-[11px] ${m === current ? "font-semibold text-ink" : "text-muted"}`}>
              {months.length > 8 ? mjesecNaziv(m, true).split(" ")[0] : mjesecNaziv(m, true)}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted">
        {used.map((p) => (
          <span key={p.id} className="flex items-center gap-1.5">
            <Dot color={p.boja} />
            {p.naziv}
          </span>
        ))}
      </div>
    </div>
  );
}
