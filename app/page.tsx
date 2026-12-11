import { getBills, getProviders, canSave } from "@/lib/data";
import { addMonths, danas, datum, daniDo, eur, mjesecNaziv, status, trenutniMjesec } from "@/lib/format";
import { Card, CardTitle, Dot, Stat, StatusBadge } from "@/components/ui";
import { StackedBars } from "@/components/StackedBars";
import { PaidToggle } from "@/components/PaidToggle";
import { RacunLink } from "@/components/RacunLink";
import { PlatiButton } from "@/components/PlatiButton";

export const dynamic = "force-dynamic";

export default async function Pregled() {
  const { bills } = await getBills();
  const providers = getProviders();
  const pmap = Object.fromEntries(providers.map((p) => [p.id, p]));
  const today = danas();
  const cur = trenutniMjesec();
  const save = canSave();

  const rows = bills.map((b) => ({ ...b, s: status(b, today) }));
  const dospjelo = rows.filter((r) => r.s === "otvoreno" || r.s === "kasni");
  const kasni = rows.filter((r) => r.s === "kasni");
  const ovajMj = rows.filter((r) => r.mjesec === cur);

  const prosliMj = [1, 2, 3].map((n) => addMonths(cur, -n));
  const sume = prosliMj
    .map((m) => rows.filter((r) => r.mjesec === m).reduce((s, r) => s + r.iznos, 0))
    .filter((s) => s > 0);
  const prosjek = sume.length ? sume.reduce((a, b) => a + b, 0) / sume.length : 0;

  const horizont = addMonths(cur, 1) + "-31";
  const rokovi = rows
    .filter((r) => r.s !== "placeno" && (!r.rok || r.rok <= horizont))
    .sort((a, b) => (a.rok ?? "9999").localeCompare(b.rok ?? "9999"));

  const chartMonths = Array.from({ length: 6 }, (_, i) => addMonths(cur, i - 5));
  const bezRacuna = providers.filter((p) => !bills.some((b) => b.provider === p.id));

  return (
    <div className="space-y-5">
      {!save && (
        <p className="rounded-xl border border-due/30 bg-due/10 px-4 py-2.5 text-sm text-due">
          Spremanje kvačice „plaćeno” nije uključeno – postavi GITHUB_TOKEN na Vercelu.
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Za platiti sada" value={eur(dospjelo.reduce((s, r) => s + r.iznos, 0))} hint={`${dospjelo.length} računa`} />
        <Stat
          label="Kasni"
          value={eur(kasni.reduce((s, r) => s + r.iznos, 0))}
          hint={kasni.length ? `${kasni.length} računa iza roka` : "Sve u roku"}
          tone={kasni.length ? "late" : "ok"}
        />
        <Stat label={`Računi za ${mjesecNaziv(cur)}`} value={eur(ovajMj.reduce((s, r) => s + r.iznos, 0))} hint={`${ovajMj.length} stavki do sada`} />
        <Stat label="Prosjek zadnja 3 mj." value={eur(prosjek)} hint="po mjesecu" />
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <Card className="min-w-0 lg:col-span-3">
          <CardTitle right={`neplaćeno, rok do kraja: ${mjesecNaziv(addMonths(cur, 1))}`}>Rokovi</CardTitle>
          <div className="divide-y divide-line">
            {rokovi.map((r) => {
              const p = pmap[r.provider];
              const d = r.rok ? daniDo(r.rok, today) : null;
              return (
                <div key={r.id} className="flex items-center gap-3 py-2.5">
                  <Dot color={p?.boja ?? "#999"} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{p?.naziv} · {r.opis}</p>
                    <p className={`text-xs ${d !== null && d < 0 ? "text-late" : "text-muted"}`}>
                      {r.rok
                        ? d! < 0
                          ? `kasni ${-d!} ${-d! === 1 ? "dan" : "dana"} (rok ${datum(r.rok)})`
                          : d === 0
                            ? "rok danas"
                            : `za ${d} ${d === 1 ? "dan" : "dana"} · ${datum(r.rok)}`
                        : "rok nepoznat"}
                    </p>
                  </div>
                  <span className="hidden sm:inline"><StatusBadge s={r.s} /></span>
                  <span className="num w-20 text-right text-sm font-semibold">{eur(r.iznos)}</span>
                  <PlatiButton id={r.id} barkod={r.s === "placeno" ? null : r.barkod} />
                  <RacunLink id={r.id} racun={r.racun} />
                  <PaidToggle id={r.id} paid={r.placeno} canSave={save} />
                </div>
              );
            })}
            {rokovi.length === 0 && <p className="py-6 text-center text-sm text-muted">Nema otvorenih računa. 🎉</p>}
          </div>
        </Card>

        <Card className="min-w-0 lg:col-span-2">
          <CardTitle right="po mjesecu računa">Zadnjih 6 mjeseci</CardTitle>
          <StackedBars months={chartMonths} bills={bills} providers={providers} current={cur} />
        </Card>
      </div>

      {bezRacuna.length > 0 && (
        <p className="text-xs text-muted">
          Još nema nijednog računa od: {bezRacuna.map((p) => p.naziv).join(", ")}.
        </p>
      )}
    </div>
  );
}
