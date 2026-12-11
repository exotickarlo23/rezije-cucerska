/** Barkod preko cijele površine; na uspravnom ekranu (mobitel) zakrenut za 90° da bude što veći. */
export function BarkodView({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-white px-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className="h-full max-h-full w-full max-w-full object-contain portrait:h-auto portrait:max-h-none portrait:w-[70vh] portrait:max-w-none portrait:rotate-90"
        style={{ imageRendering: "pixelated" }}
      />
    </div>
  );
}

export function fileUrl(path?: string | null) {
  return path?.startsWith("racuni/") ? `/api/racun/${path.slice("racuni/".length)}` : null;
}
