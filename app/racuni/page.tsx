import { getBills, getProviders, canSave } from "@/lib/data";
import { danas, status } from "@/lib/format";
import { Card } from "@/components/ui";
import { BillTable } from "@/components/BillTable";

export const dynamic = "force-dynamic";

export default async function Racuni() {
  const { bills } = await getBills();
  const today = danas();
  const rows = bills.map((b) => ({ ...b, s: status(b, today) }));
  return (
    <Card>
      <BillTable rows={rows} providers={getProviders()} canSave={canSave()} />
    </Card>
  );
}
