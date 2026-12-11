# Plan – dashboard režija, Čučerska cesta 181A

## Cilj
Jedno mjesto na kojem iz mjeseca u mjesec vidiš sve račune za stan: koliko je stiglo,
što je plaćeno, što kasni i kako se troškovi kreću kroz godinu.

## Izvori podataka
Svi računi stižu na **cucerska181a@gmail.com** i prosljeđuju se na turic.karlo@gmail.com.

| Pružatelj | Što | Učestalost | Ključni podaci |
|---|---|---|---|
| HEP Elektra | struja | rate + obračun 2× god. | ugovorni račun 2202826585, OMM 0157748138 |
| Međimurje-plin | plin | mjesečno | šifra M7149, OMM 293008, brojilo 25505684 |
| VIO | voda | mjesečno | šifra kupca 5327996 |
| Zagrebački holding | komunalna naknada, naknada za uređenje voda, odvoz otpada | mjesečno | jedinstvena uplatnica (čeka prijenos) |
| BMD upravitelj | pričuva | mjesečno | prostor 00781012 |
| A1 | internet | mjesečno | ID 2714992 |

Telemach (mobitel) nije trošak stana – izvan dashboarda, osim ako se ne odluči drukčije.

## Arhitektura (prijedlog)
- **Frontend:** Next.js (App Router) + Tailwind, deploy na **Vercel**.
- **Baza:** **Supabase** (Postgres) – tablice za pružatelje i račune.
- **Pristup:** samo vlasnik – Supabase Auth (magic link na turic.karlo@gmail.com).
- **Unos računa:**
  1. Ručni unos u dashboardu (iznos, rok, mjesec) – radi od prvog dana.
  2. Automatski: zakazani Claude zadatak jednom tjedno čita nove račune iz Gmaila
     (PDF/tekst), izvlači iznos, razdoblje, rok i poziv na broj i upisuje ih u Supabase.
- **Plaćanje:** status se označava u dashboardu (kvačica „plaćeno” + datum).
  Kasnije moguće: sparivanje s KABA izvodom.

## Model podataka
**providers** – id, naziv, kategorija (struja/plin/voda/komunalno/pričuva/internet),
šifra_kupca, iban, model, kanal_dostave, aktivan

**bills** – id, provider_id, mjesec (YYYY-MM), razdoblje_od, razdoblje_do, iznos,
rok_placanja, poziv_na_broj, status (otvoren / plaćen / kasni), placeno_datum,
izvor (gmail message id), pdf_link, napomena

**readings** (faza 4) – provider_id, datum, stanje, potrošnja (kWh / m³)

## Ekrani
1. **Pregled mjeseca** – ukupno za platiti, plaćeno, otvoreno, sljedeći rokovi, crveno što kasni.
2. **Računi** – tablica svih računa s filtrima (mjesec, pružatelj, status), označavanje plaćenog.
3. **Trend** – stupčasti graf po mjesecima složen po pružatelju + prosjek po mjesecu.
4. **Godina** – godišnji zbroj po kategoriji, usporedba s prošlom godinom.
5. **Pružatelji** – kontakt, šifre, IBAN, način dostave (sve na jednom mjestu).

## Faze
1. **Temelj** – Next.js projekt, Supabase shema, seed s poznatim računima, deploy na Vercel.
2. **Dashboard** – 5 ekrana iznad, ručni unos i označavanje plaćenog.
3. **Automatski unos** – tjedni zakazani zadatak Gmail → Supabase.
4. **Dodaci** – potrošnja (kWh, m³), podsjetnici prije roka, izvoz u CSV.

## Poznati računi (seed)
| Pružatelj | Mjesec | Iznos | Rok | Status |
|---|---|---|---|---|
| A1 | 2026-09 | 10,13 € | 15.10.2026 | plaćen |
| A1 | 2026-10 | 13,21 € | 13.11.2026 | plaćen |
| A1 | 2026-11 | 13,21 € | 15.12.2026 | plaćen |
| Međimurje-plin | 2026-09 | 9,61 € | – | provjeriti |
| Međimurje-plin | 2026-10 | 4,22 € | 30.11.2026 | provjeriti |
| HEP | 28.8.–30.11.2026 (razlika) | 3,64 € | 29.12.2026 | otvoren |

## Otvorena pitanja
- Stack Next.js + Supabase + Vercel – OK?
- Ide li Telemach (mobitel) u dashboard?
- Plaćanje: samo ručno označavanje ili kasnije i sparivanje s bankovnim izvodom?
