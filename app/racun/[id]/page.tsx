import { notFound, redirect } from "next/navigation";
import { canSave, getBills, getProviders } from "@/lib/data";
import { datum, eur } from "@/lib/format";
import { fileUrl } from "@/components/BarkodView";
import { RacunViewer } from "@/components/RacunViewer";

export const dynamic = "force-dynamic";

export default async function Racun({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ plati?: string }>;
}) {
  const { id } = await params;
  const { plati } = await searchParams;
  const { bills } = await getBills();
  const bill = bills.find((b) => b.id === id);
  if (!bill) notFound();

  const pdf = fileUrl(bill.racun);
  const barkod = fileUrl(bill.barkod);
  if (!pdf && !barkod) {
    // Račun je samo na portalu pružatelja i nema barkoda
    if (bill.racun) redirect(bill.racun);
    notFound();
  }
  const provider = getProviders().find((p) => p.id === bill.provider);

  return (
    <RacunViewer
      id={bill.id}
      naslov={`${provider?.naziv ?? ""} · ${bill.opis}`}
      iznos={eur(bill.iznos)}
      detalji={`${bill.poziv ?? ""}${bill.rok ? ` · rok ${datum(bill.rok)}` : ""}`}
      pdf={pdf}
      link={bill.racun ?? null}
      barkod={barkod}
      placeno={bill.placeno}
      canSave={canSave()}
      startPlati={plati === "1"}
    />
  );
}
