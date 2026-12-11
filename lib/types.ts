export type Provider = {
  id: string;
  naziv: string;
  kategorija: string;
  boja: string;
  sifra: string;
  iban: string;
  dostava: string;
  kontakt: string;
  napomena: string;
};

export type Bill = {
  id: string;
  provider: string;
  /** Mjesec na koji se račun odnosi, YYYY-MM */
  mjesec: string;
  opis: string;
  iznos: number;
  /** Rok plaćanja, YYYY-MM-DD ili null ako nije poznat */
  rok: string | null;
  poziv: string | null;
  placeno: boolean;
  placenoDatum: string | null;
  /** Originalni račun: "racuni/<ime>.pdf" (u data/) ili https link na portal pružatelja */
  racun?: string | null;
  /** Izrezani HUB-3 barkod: "racuni/barkod-<id>.png" */
  barkod?: string | null;
};

export type BillStatus = "placeno" | "kasni" | "otvoreno" | "najavljeno";
