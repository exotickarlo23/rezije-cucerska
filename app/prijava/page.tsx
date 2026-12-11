export default async function Prijava({ searchParams }: { searchParams: Promise<{ greska?: string }> }) {
  const { greska } = await searchParams;
  return (
    <form method="post" action="/api/prijava" className="mx-auto mt-16 max-w-xs space-y-3">
      <label className="block text-sm font-medium" htmlFor="lozinka">Lozinka</label>
      <input
        id="lozinka"
        name="lozinka"
        type="password"
        autoFocus
        required
        className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-ink/50"
      />
      {greska && <p className="text-xs text-late">Pogrešna lozinka.</p>}
      <button className="w-full rounded-lg bg-ink px-3 py-2 text-sm font-medium text-paper">Uđi</button>
    </form>
  );
}
