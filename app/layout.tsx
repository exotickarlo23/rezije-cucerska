import type { Metadata } from "next";
import "./globals.css";
import { Nav } from "@/components/Nav";

export const metadata: Metadata = {
  title: "Režije · Čučerska 181A",
  description: "Praćenje računa za stan",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hr">
      <body className="min-h-screen antialiased">
        <div className="mx-auto max-w-5xl px-4 pb-16 sm:px-6">
          <header className="flex flex-col gap-4 pt-8 pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted">Čučerska cesta 181A</p>
              <h1 className="text-2xl font-semibold tracking-tight">Režije</h1>
            </div>
            <Nav />
          </header>
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
