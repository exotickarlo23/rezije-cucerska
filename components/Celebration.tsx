"use client";

import { useMemo } from "react";

/**
 * Zlatna „slot” proslava nakon plaćanja: zrake koje se vrte, kiša zlatnika,
 * natpis PLAĆENO! s odsjajem. Egipatski motiv (piramida, sunce), originalna grafika.
 */
export function Celebration({ iznos }: { iznos: string }) {
  const coins = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        left: (i * 37) % 100,
        delay: ((i * 53) % 90) / 100,
        dur: 1.1 + ((i * 29) % 70) / 100,
        size: 18 + ((i * 17) % 18),
        spin: (i % 2 ? 1 : -1) * (360 + ((i * 41) % 360)),
      })),
    [],
  );

  return (
    <div className="cel-root fixed inset-0 z-[60] flex items-center justify-center overflow-hidden" role="status" aria-live="polite">
      {/* zrake */}
      <div className="cel-rays absolute left-1/2 top-1/2 h-[220vmax] w-[220vmax]" />
      {/* sjaj u sredini */}
      <div className="cel-glow absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] rounded-full" />

      {/* zlatnici */}
      {coins.map((c, i) => (
        <span
          key={i}
          className="cel-coin absolute top-0"
          style={
            {
              left: `${c.left}%`,
              width: c.size,
              height: c.size,
              animationDelay: `${c.delay}s`,
              animationDuration: `${c.dur}s`,
              "--spin": `${c.spin}deg`,
            } as React.CSSProperties
          }
        />
      ))}

      <div className="cel-card relative flex flex-col items-center text-center">
        {/* sunčani disk iznad piramide */}
        <svg viewBox="0 0 120 90" className="cel-emblem mb-3 h-24 w-32" aria-hidden>
          <defs>
            <linearGradient id="cel-g" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff3b0" />
              <stop offset="0.5" stopColor="#f2c14e" />
              <stop offset="1" stopColor="#b8821e" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="24" r="16" fill="url(#cel-g)" />
          <path d="M60 30 L104 86 H16 Z" fill="url(#cel-g)" stroke="#7a5310" strokeWidth="2" strokeLinejoin="round" />
          <path d="M60 30 L72 86 H60 Z" fill="#000" opacity="0.18" />
          <path d="M34 66h52M26 76h68M44 54h32" stroke="#7a5310" strokeWidth="1.5" opacity="0.5" />
        </svg>
        <p className="cel-title text-5xl font-black tracking-[0.12em] sm:text-7xl">PLAĆENO!</p>
        <p className="cel-sub mt-3 text-xl font-semibold sm:text-2xl">{iznos}</p>
      </div>
    </div>
  );
}
