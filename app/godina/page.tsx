import Link from "next/link";
import { getBills, getProviders } from "@/lib/data";
import { eur, MJESECI, trenutniMjesec } from "@/lib/format";
import { Card, CardTitle, Dot, Stat } from "@/components/ui";
import { StackedBars } from "@/components/StackedBars";

export const dynamic = "force-dynamic";

export default async function Godina({ searchParams }: { searchParams: Promise<{ g?: string }> }) {
  const { bills } = await getBills();
  const providers = getProviders();
  const years = [...new Set([trenutniMjesec().slice(0, 4), ...bills.map((b) => b.mjesec.slice(0, 4))])].sort();
  const { g } = await searchParams;
  const year = g && years.includes(g) ? g : trenutniMjesec().slice(0, 4);

  const yb = bills.filter((b) => b.mjesec.startsWith(year));
  const prev = bills.filter((b) => b.mjesec.startsWith(String(+year - 1)));
  const total = yb.reduce((s, b) => s + b.iznos, 0);
  const placeno = yb.filter((b) => b.placeno).reduce((s, b) => s + b.iznos, 0);
  const months = MJESECI.map((_, i) => `${year}-${String(i + 1).padStart(2, "0")}`);
  const mjSaRacunima = new Set(yb.map((b) => b.mjesec)).size;

  const poKat = providers
    .map((p) => ({
      p,
      sum: yb.filter((b) => b.provider === p.id).reduce((s, b) => s + b.iznos, 0),
      prev: prev.filter((b) => b.provider === p.id).reduce((s, b) => s + b.iznos, 0),
    }))
    .filter((x) => x.sum > 0 || x.prev > 0)
    .sort((a, b) => b.sum - a.sum);

  return (
    <div className="space-y-5">
      <div className="flex gap-1">
        {years.map((y) => (
          <Link
            key={y}
            href={`/godina?g=${y}`}
            className={`rounded-full px-3 py-1 text-sm ${y === year ? "bg-ink text-paper" : "text-muted hover:bg-line/60"}`}
          >
            {y}.
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label={`Ukupno ${year}.`} value={eur(total)} hint={`${yb.length} računa`} />
        <Stat label="Plaćeno" value={eur(placeno)} tone="ok" />
        <Stat label="Neplaćeno" value={eur(total - placeno)} tone={total - placeno > 0 ? "late" : "ok"} />
        <Stat label="Prosjek po mjesecu" value={eur(mjSaRacunima ? total / mjSaRacunima : 0)} hint={`${mjSaRacunima} mj. s računima`} />
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <Card className="min-w-0 lg:col-span-3">
          <CardTitle>Po mjesecima</CardTitle>
          <StackedBars months={months} bills={yb} providers={providers} current={trenutniMjesec()} />
        </Card>
        <Card className="min-w-0 lg:col-span-2">
          <CardTitle right={prev.length ? `vs ${+year - 1}.` : undefined}>Po kategoriji</CardTitle>
          <div className="space-y-3">
            {poKat.map(({ p, sum, prev: pv }) => (
              <div key={p.id}>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2"><Dot color={p.boja} />{p.kategorija}</span>
                  <span className="num font-medium">{eur(sum)}</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
                  <div className="h-full rounded-full" style={{ width: `${total ? (sum / total) * 100 : 0}%`, background: p.boja }} />
                </div>
                {pv > 0 && (
                  <p className="num mt-1 text-[11px] text-muted">
                    prošle godine {eur(pv)} ({sum >= pv ? "+" : ""}{Math.round(((sum - pv) / pv) * 100)} %)
                  </p>
                )}
              </div>
            ))}
            {poKat.length === 0 && <p className="text-sm text-muted">Nema računa za ovu godinu.</p>}
          </div>
        </Card>
      </div>
    </div>
  );
}
