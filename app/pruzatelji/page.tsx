import { getBills, getProviders } from "@/lib/data";
import { eur, trenutniMjesec } from "@/lib/format";
import { Card, Dot } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function Pruzatelji() {
  const { bills } = await getBills();
  const providers = getProviders();

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {providers.map((p) => {
        const pb = bills.filter((b) => b.provider === p.id && b.mjesec <= trenutniMjesec());
        const zadnji = [...pb].sort((a, b) => b.mjesec.localeCompare(a.mjesec))[0];
        return (
          <Card key={p.id}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 text-sm font-semibold"><Dot color={p.boja} />{p.naziv}</p>
                <p className="mt-0.5 text-xs text-muted">{p.kategorija}</p>
              </div>
              {zadnji && (
                <div className="text-right">
                  <p className="num text-sm font-semibold">{eur(zadnji.iznos)}</p>
                  <p className="text-[11px] text-muted">zadnji račun</p>
                </div>
              )}
            </div>
            <dl className="mt-4 space-y-1.5 text-xs">
              <Row k="Šifre" v={p.sifra} />
              {p.iban && <Row k="IBAN" v={p.iban} mono />}
              <Row k="Dostava" v={p.dostava} />
              <Row k="Kontakt" v={p.kontakt} />
            </dl>
            {p.napomena && <p className="mt-3 border-t border-line pt-3 text-xs text-muted">{p.napomena}</p>}
          </Card>
        );
      })}
    </div>
  );
}

function Row({ k, v, mono }: { k: string; v: string; mono?: boolean }) {
  return (
    <div className="flex gap-3">
      <dt className="w-16 shrink-0 text-muted">{k}</dt>
      <dd className={`min-w-0 break-words ${mono ? "font-mono text-[11px]" : ""}`}>{v}</dd>
    </div>
  );
}
