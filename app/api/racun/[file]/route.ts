import { readFile } from "node:fs/promises";
import path from "node:path";

/** Vraća PDF računa ili sliku barkoda iz data/racuni/. Zaštićeno lozinkom preko proxy.ts. */
export async function GET(_req: Request, ctx: { params: Promise<{ file: string }> }) {
  const { file } = await ctx.params;
  if (!/^[a-z0-9-]+\.(pdf|png)$/i.test(file)) return new Response("Neispravan naziv", { status: 400 });

  const pdf = (await fromGitHub(file)) ?? (await fromDisk(file));
  if (!pdf) return new Response("Račun nije pronađen", { status: 404 });

  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": file.endsWith(".png") ? "image/png" : "application/pdf",
      "Content-Disposition": `inline; filename="${file}"`,
      "Cache-Control": "private, max-age=3600",
    },
  });
}

async function fromGitHub(file: string) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return null;
  const repo = process.env.GITHUB_REPO ?? "exotickarlo23/rezije-cucerska";
  const branch = process.env.GITHUB_BRANCH ?? "main";
  const res = await fetch(`https://api.github.com/repos/${repo}/contents/data/racuni/${file}?ref=${branch}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github.raw" },
    cache: "no-store",
  });
  return res.ok ? Buffer.from(await res.arrayBuffer()) : null;
}

async function fromDisk(file: string) {
  try {
    return await readFile(path.join(process.cwd(), "data", "racuni", file));
  } catch {
    return null;
  }
}
