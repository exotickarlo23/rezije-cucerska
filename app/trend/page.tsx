import { getBills, getProviders } from "@/lib/data";
import { addMonths, eur, mjesecNaziv, trenutniMjesec } from "@/lib/format";
import { Card, CardTitle, Dot } from "@/components/ui";
import { StackedBars } from "@/components/StackedBars";

export const dynamic = "force-dynamic";

export default async function Trend() {
  const { bills: all } = await getBills();
  const bills = all.filter((b) => b.mjesec <= trenutniMjesec());
  const providers = getProviders();
  const cur = trenutniMjesec();

  const first = bills.map((b) => b.mjesec).sort()[0] ?? cur;
  const last = cur; // budući (najavljeni) računi ne ulaze u trend
  const months: string[] = [];
  for (let m = first; m <= last; m = addMonths(m, 1)) months.push(m);
  const shown = months.slice(-12);

  const cell = (pid: string, m: string) =>
    bills.filter((b) => b.provider === pid && b.mjesec === m).reduce((s, b) => s + b.iznos, 0);
  const active = providers.filter((p) => bills.some((b) => b.provider === p.id));

  return (
    <div className="space-y-5">
      <Card>
        <CardTitle right="iznos po mjesecu na koji se račun odnosi">Mjesečni troškovi</CardTitle>
        <StackedBars months={shown} bills={bills} providers={providers} current={cur} />
      </Card>

      <Card className="min-w-0">
        <CardTitle>Po pružatelju</CardTitle>
        <div style={{ overflowX: "auto" }}>
        <table className="num w-full min-w-[560px] text-sm">
          <thead>
            <tr className="text-left text-xs text-muted">
              <th className="pb-2 font-normal">Pružatelj</th>
              {shown.map((m) => (
                <th key={m} className={`pb-2 text-right font-normal ${m === cur ? "text-ink" : ""}`}>{mjesecNaziv(m, true)}</th>
              ))}
              <th className="pb-2 text-right font-normal">Prosjek</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {active.map((p) => {
              const vals = shown.map((m) => cell(p.id, m));
              const nz = vals.filter((v) => v > 0);
              return (
                <tr key={p.id}>
                  <td className="py-2">
                    <span className="flex items-center gap-2"><Dot color={p.boja} />{p.naziv}</span>
                  </td>
                  {vals.map((v, i) => (
                    <td key={i} className={`py-2 text-right ${v ? "" : "text-line"}`}>{v ? v.toFixed(2) : "–"}</td>
                  ))}
                  <td className="py-2 text-right font-medium">{nz.length ? (nz.reduce((a, b) => a + b, 0) / nz.length).toFixed(2) : "–"}</td>
                </tr>
              );
            })}
            <tr className="font-semibold">
              <td className="py-2">Ukupno</td>
              {shown.map((m) => {
                const t = active.reduce((s, p) => s + cell(p.id, m), 0);
                return <td key={m} className="py-2 text-right">{t ? t.toFixed(2) : "–"}</td>;
              })}
              <td />
            </tr>
          </tbody>
        </table>
        </div>
        <p className="mt-3 text-xs text-muted">Iznosi u eurima. Ukupno za cijelo razdoblje: {eur(bills.reduce((s, b) => s + b.iznos, 0))}.</p>
      </Card>
    </div>
  );
}
