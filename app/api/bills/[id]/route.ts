import { NextResponse } from "next/server";
import { canSave, updateBill } from "@/lib/data";
import { danas } from "@/lib/format";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!canSave()) {
    return NextResponse.json({ error: "Spremanje nije uključeno (GITHUB_TOKEN)" }, { status: 501 });
  }
  const { id } = await ctx.params;
  const body = (await req.json().catch(() => ({}))) as { placeno?: unknown };
  if (typeof body.placeno !== "boolean") {
    return NextResponse.json({ error: "Nedostaje 'placeno'" }, { status: 400 });
  }
  try {
    const bill = await updateBill(id, {
      placeno: body.placeno,
      placenoDatum: body.placeno ? danas() : null,
    });
    return NextResponse.json({ ok: true, bill });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
