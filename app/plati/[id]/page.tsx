import Link from "next/link";
import { notFound } from "next/navigation";
import { canSave, getBills, getProviders } from "@/lib/data";
import { datum, eur } from "@/lib/format";
import { PaidToggle } from "@/components/PaidToggle";

export const dynamic = "force-dynamic";

export default async function Plati({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { bills } = await getBills();
  const bill = bills.find((b) => b.id === id);
  if (!bill) notFound();
  const provider = getProviders().find((p) => p.id === bill.provider);
  const src = bill.barkod?.startsWith("racuni/") ? `/api/racun/${bill.barkod.slice("racuni/".length)}` : null;

  return (
    // Preko cijelog ekrana, bijela pozadina – najbolje za skeniranje
    <div className="fixed inset-0 z-50 flex flex-col bg-white text-ink">
      <div className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
        <Link href="/" className="rounded-full px-3 py-1.5 text-muted hover:bg-paper">← Natrag</Link>
        <span className="flex items-center gap-2 text-xs text-muted">
          Plaćeno <PaidToggle id={bill.id} paid={bill.placeno} canSave={canSave()} />
        </span>
      </div>

      {/* Na uspravnom ekranu (mobitel) barkod se zakrene za 90° da bude što veći */}
      <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden px-2">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={`HUB-3 barkod: ${bill.opis}`}
            className="h-full max-h-full w-full max-w-full object-contain portrait:h-auto portrait:max-h-none portrait:w-[70vh] portrait:max-w-none portrait:rotate-90"
            style={{ imageRendering: "pixelated" }}
          />
        ) : (
          <p className="text-sm text-muted">Za ovaj račun još nema barkoda.</p>
        )}
      </div>

      <div className="px-4 pb-5 pt-3 text-center">
        <p className="num text-2xl font-semibold">{eur(bill.iznos)}</p>
        <p className="mt-1 text-sm">{provider?.naziv} · {bill.opis}</p>
        <p className="num mt-0.5 text-xs text-muted">
          {bill.poziv ?? ""}{bill.rok ? ` · rok ${datum(bill.rok)}` : ""}
        </p>
      </div>
    </div>
  );
}
