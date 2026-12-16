"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Celebration } from "./Celebration";
import { BarkodView } from "./BarkodView";
import { PaidToggle } from "./PaidToggle";

type Props = {
  id: string;
  naslov: string;
  iznos: string;
  detalji: string;
  /** PDF računa; null kad je račun samo na portalu (tada se prikazuje `link`) */
  pdf: string | null;
  link?: string | null;
  barkod: string | null;
  placeno: boolean;
  canSave: boolean;
  /** Odmah prikaži barkod (gumb „Plati” iz popisa) */
  startPlati?: boolean;
};

export function RacunViewer({ id, naslov, iznos, detalji, pdf, link, barkod, placeno, canSave, startPlati }: Props) {
  const router = useRouter();
  const [plati, setPlati] = useState(Boolean(startPlati && barkod));
  const [slavi, setSlavi] = useState(false);

  // Nakon označavanja „plaćeno” na barkodu: proslava, pa natrag na Pregled
  function onSaved(placeno: boolean) {
    if (!placeno) return router.refresh();
    setSlavi(true);
    setTimeout(() => {
      router.push("/");
      router.refresh();
    }, 2500);
  }

  // Esc zatvara barkod
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPlati(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-paper text-ink">
      <div className="flex items-center justify-between gap-3 border-b border-line bg-card px-4 py-2.5 text-sm">
        <Link href="/" className="shrink-0 rounded-full px-3 py-1.5 text-muted hover:bg-paper">← Natrag</Link>
        <p className="min-w-0 truncate text-center text-xs text-muted">{naslov}</p>
        {(pdf ?? link) ? (
          <a href={(pdf ?? link)!} target="_blank" rel="noopener noreferrer" className="shrink-0 text-xs text-muted underline">
            Nova kartica
          </a>
        ) : <span className="w-16" />}
      </div>

      {!pdf && (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 p-6 text-center text-sm text-muted">
          <p className="num text-3xl font-semibold text-ink">{iznos}</p>
          <p>{detalji}</p>
          {link && (
            <a href={link} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-line bg-white px-3 py-2 text-ink">
              Otvori račun
            </a>
          )}
        </div>
      )}

      {/* PDF u stranici; na mobitelima koji ne prikazuju PDF u stranici ostaje link */}
      {pdf && <object data={pdf} type="application/pdf" className="min-h-0 w-full flex-1">
        <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-sm text-muted">
          <p>Ovaj preglednik ne prikazuje PDF u stranici.</p>
          <a href={pdf} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-line bg-white px-3 py-2 text-ink">
            Otvori PDF
          </a>
        </div>
      </object>}

      {/* Fiksni gumb na dnu */}
      {barkod && !plati && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center pb-5">
          <button
            type="button"
            onClick={() => setPlati(true)}
            className="pointer-events-auto flex items-center gap-2 rounded-full bg-ink px-8 py-3.5 text-base font-semibold text-paper shadow-lg shadow-ink/30 hover:bg-ink/90"
          >
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="currentColor">
              <path d="M2 3h1v10H2zM4 3h.5v10H4zM5.5 3h1.5v10H5.5zM8 3h.5v10H8zM9.5 3h1v10h-1zM11.5 3h.5v10h-.5zM13 3h1v10h-1z" />
            </svg>
            Plati {iznos}
          </button>
        </div>
      )}

      {/* Barkod preko cijelog ekrana */}
      {plati && barkod && (
        <div className="absolute inset-0 flex flex-col bg-white">
          <div className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
            <button type="button" onClick={() => setPlati(false)} className="rounded-full px-3 py-1.5 text-muted hover:bg-paper">
              ✕ Zatvori
            </button>
            <span className="flex items-center gap-2 text-xs text-muted">
              Plaćeno <PaidToggle id={id} paid={placeno} canSave={canSave} onSaved={onSaved} />
            </span>
          </div>
          <BarkodView src={barkod} alt={`HUB-3 barkod: ${naslov}`} />
          <div className="px-4 pb-5 pt-3 text-center">
            <p className="num text-2xl font-semibold">{iznos}</p>
            <p className="mt-1 text-sm">{naslov}</p>
            <p className="num mt-0.5 text-xs text-muted">{detalji}</p>
          </div>
        </div>
      )}

      {slavi && <Celebration iznos={iznos} />}
    </div>
  );
}
