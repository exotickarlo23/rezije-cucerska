import localBills from "@/data/bills.json";
import providersJson from "@/data/providers.json";
import type { Bill, Provider } from "./types";

const BILLS_PATH = "data/bills.json";

function gh() {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO ?? "exotickarlo23/rezije-cucerska";
  const branch = process.env.GITHUB_BRANCH ?? "main";
  return token ? { token, repo, branch } : null;
}

export function canSave() {
  return gh() !== null;
}

export function getProviders(): Provider[] {
  return providersJson as Provider[];
}

/** Čita račune. S tokenom uvijek svježe s GitHuba, bez njega iz builda. */
export async function getBills(): Promise<{ bills: Bill[]; sha: string | null }> {
  const cfg = gh();
  if (!cfg) return { bills: localBills as Bill[], sha: null };

  const res = await fetch(
    `https://api.github.com/repos/${cfg.repo}/contents/${BILLS_PATH}?ref=${cfg.branch}`,
    {
      headers: { Authorization: `Bearer ${cfg.token}`, Accept: "application/vnd.github+json" },
      cache: "no-store",
    },
  );
  if (!res.ok) return { bills: localBills as Bill[], sha: null };
  const json = (await res.json()) as { content: string; sha: string };
  const text = Buffer.from(json.content, "base64").toString("utf8");
  return { bills: JSON.parse(text) as Bill[], sha: json.sha };
}

/** Sprema promjenu jednog računa kao commit u repo. */
export async function updateBill(id: string, patch: Partial<Pick<Bill, "placeno" | "placenoDatum">>) {
  const cfg = gh();
  if (!cfg) throw new Error("GITHUB_TOKEN nije postavljen");

  // Dva pokušaja zbog mogućeg sukoba verzija (409)
  for (let attempt = 0; attempt < 2; attempt++) {
    const { bills, sha } = await getBills();
    if (!sha) throw new Error("Ne mogu pročitati bills.json s GitHuba");
    const bill = bills.find((b) => b.id === id);
    if (!bill) throw new Error(`Račun ${id} ne postoji`);
    Object.assign(bill, patch);

    const body = {
      message: `${bill.placeno ? "Plaćeno" : "Poništeno plaćanje"}: ${bill.opis} (${bill.iznos.toFixed(2)} €)`,
      content: Buffer.from(formatBills(bills), "utf8").toString("base64"),
      sha,
      branch: cfg.branch,
    };
    const res = await fetch(`https://api.github.com/repos/${cfg.repo}/contents/${BILLS_PATH}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${cfg.token}`, Accept: "application/vnd.github+json" },
      body: JSON.stringify(body),
    });
    if (res.ok) return bill;
    if (res.status !== 409) throw new Error(`GitHub je odbio spremanje (${res.status})`);
  }
  throw new Error("Sukob verzija, pokušaj ponovno");
}

/** Jedan račun po retku, grupirano po pružatelju – lako za čitanje i diff. */
export function formatBills(bills: Bill[]) {
  const lines: string[] = [];
  let prev = "";
  for (const b of bills) {
    if (prev && prev !== b.provider) lines.push("");
    lines.push("  " + JSON.stringify(b));
    prev = b.provider;
  }
  return "[\n" + lines.map((l, i) => (l && nextNonEmpty(lines, i) ? l + "," : l)).join("\n") + "\n]\n";
}

function nextNonEmpty(lines: string[], i: number) {
  for (let j = i + 1; j < lines.length; j++) if (lines[j]) return true;
  return false;
}
