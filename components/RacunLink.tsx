/** Gumb koji otvara originalni račun (PDF iz repoa ili portal pružatelja). */
export function RacunLink({ id, racun }: { id: string; racun?: string | null }) {
  if (!racun) return <span className="w-7 sm:w-14" aria-hidden />;
  const isPdf = racun.startsWith("racuni/");
  const href = isPdf ? `/racun/${id}` : racun;
  return (
    <a
      href={href}
      target={isPdf ? undefined : "_blank"}
      rel={isPdf ? undefined : "noopener noreferrer"}
      title={isPdf ? "Otvori originalni račun (PDF)" : "Otvori račun na portalu pružatelja"}
      className="inline-flex w-7 items-center justify-center gap-1 sm:w-14 rounded-md border border-line bg-white py-1 sm:px-2 text-[11px] font-medium text-ink hover:border-ink/40"
    >
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6">
        {isPdf ? (
          <path d="M4 1.5h5.5L12.5 4.5V14.5H4zM9.5 1.5v3h3M6 8h4.5M6 10.5h4.5" strokeLinejoin="round" />
        ) : (
          <path d="M6.5 3.5H3.5v9h9v-3M9 2.5h4.5V7M13.5 2.5L7.5 8.5" strokeLinecap="round" strokeLinejoin="round" />
        )}
      </svg>
      <span className="hidden sm:inline">{isPdf ? "PDF" : "Portal"}</span>
    </a>
  );
}
