import Link from "next/link";

/** Gumb „Plati” – otvara ekran samo s barkodom tog računa. */
export function PlatiButton({ id, barkod }: { id: string; barkod?: string | null }) {
  if (!barkod) return <span className="w-7 sm:w-14" aria-hidden />;
  return (
    <Link
      href={`/racun/${id}?plati=1`}
      title="Prikaži barkod za plaćanje (m-zaba Foto plati)"
      className="inline-flex w-7 items-center justify-center gap-1 rounded-md bg-ink py-1 text-[11px] font-medium text-paper hover:bg-ink/85 sm:w-14 sm:px-2"
    >
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" fill="currentColor">
        <path d="M2 3h1v10H2zM4 3h.5v10H4zM5.5 3h1.5v10H5.5zM8 3h.5v10H8zM9.5 3h1v10h-1zM11.5 3h.5v10h-.5zM13 3h1v10h-1z" />
      </svg>
      <span className="hidden sm:inline">Plati</span>
    </Link>
  );
}
