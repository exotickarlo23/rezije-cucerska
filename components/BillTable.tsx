"use client";

import { useMemo, useState } from "react";
import type { Bill, BillStatus, Provider } from "@/lib/types";
import { datum, eur, mjesecNaziv } from "@/lib/format";
import { Dot, StatusBadge } from "./ui";
import { PaidToggle } from "./PaidToggle";
import { RacunLink } from "./RacunLink";
import { PlatiButton } from "./PlatiButton";

type Row = Bill & { s: BillStatus };

export function BillTable({ rows, providers, canSave }: { rows: Row[]; providers: Provider[]; canSave: boolean }) {
  const [prov, setProv] = useState("sve");
  const [stat, setStat] = useState("sve");
  const [mj, setMj] = useState("sve");

  const months = useMemo(() => [...new Set(rows.map((r) => r.mjesec))].sort().reverse(), [rows]);
  const pmap = useMemo(() => Object.fromEntries(providers.map((p) => [p.id, p])), [providers]);

  const filtered = rows
    .filter((r) => prov === "sve" || r.provider === prov)
    .filter((r) => stat === "sve" || (stat === "neplaceno" ? r.s !== "placeno" : r.s === stat))
    .filter((r) => mj === "sve" || r.mjesec === mj)
    .sort((a, b) => b.mjesec.localeCompare(a.mjesec) || a.provider.localeCompare(b.provider));

  const total = filtered.reduce((s, r) => s + r.iznos, 0);
  const select = "rounded-lg border border-line bg-white px-2.5 py-1.5 text-sm";

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        <select className={select} value={prov} onChange={(e) => setProv(e.target.value)}>
          <option value="sve">Svi pružatelji</option>
          {providers.map((p) => (
            <option key={p.id} value={p.id}>{p.naziv}</option>
          ))}
        </select>
        <select className={select} value={stat} onChange={(e) => setStat(e.target.value)}>
          <option value="sve">Svi statusi</option>
          <option value="neplaceno">Neplaćeno</option>
          <option value="kasni">Kasni</option>
          <option value="otvoreno">Otvoreno</option>
          <option value="najavljeno">Najavljeno</option>
          <option value="placeno">Plaćeno</option>
        </select>
        <select className={select} value={mj} onChange={(e) => setMj(e.target.value)}>
          <option value="sve">Svi mjeseci</option>
          {months.map((m) => (
            <option key={m} value={m}>{mjesecNaziv(m)}</option>
          ))}
        </select>
        <span className="num ml-auto self-center text-sm text-muted">
          {filtered.length} računa · <span className="font-semibold text-ink">{eur(total)}</span>
        </span>
      </div>

      <div className="divide-y divide-line">
        {filtered.map((r) => {
          const p = pmap[r.provider];
          return (
            <div key={r.id} className="flex items-center gap-3 py-3">
              <Dot color={p?.boja ?? "#999"} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{r.opis}</p>
                <p className="truncate text-xs text-muted">
                  {p?.naziv} · rok {datum(r.rok)}
                  {r.poziv ? ` · ${r.poziv}` : ""}
                </p>
              </div>
              <span className="hidden sm:inline"><StatusBadge s={r.s} /></span>
              <span className="num w-20 text-right text-sm font-semibold">{eur(r.iznos)}</span>
              <PlatiButton id={r.id} barkod={r.s === "placeno" ? null : r.barkod} />
              <RacunLink id={r.id} racun={r.racun} />
              <PaidToggle id={r.id} paid={r.placeno} canSave={canSave} />
            </div>
          );
        })}
        {filtered.length === 0 && <p className="py-8 text-center text-sm text-muted">Nema računa za ovaj filter.</p>}
      </div>
    </div>
  );
}
