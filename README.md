# rezije-cucerska

Dashboard režija za stan Čučerska cesta 181A, Zagreb – praćenje računa iz mjeseca u mjesec.

- **Pregled** – za platiti sada, što kasni, rokovi, zadnjih 6 mjeseci
- **Računi** – svi računi s filtrima i kvačicom „plaćeno”
- **Trend** – mjesečni troškovi po pružatelju
- **Godina** – godišnji zbroj po kategoriji
- **Pružatelji** – šifre, IBAN-i, kontakti

Plan projekta: [PLAN.md](PLAN.md)

## Podaci
Bez baze – sve je u repou:
- `data/providers.json` – pružatelji
- `data/bills.json` – računi, jedan po retku

Kvačica „plaćeno” u dashboardu sprema promjenu kao commit u `data/bills.json`
preko GitHub API-ja. Nove račune upisuje Claude (vidi `CLAUDE.md`) ili ručno.

## Deploy na Vercel
1. Vercel → Add New Project → uvezi `exotickarlo23/rezije-cucerska` (framework: Next.js).
2. Environment Variables:
   - `DASHBOARD_PASSWORD` – lozinka za ulaz
   - `GITHUB_TOKEN` – GitHub fine-grained token, samo za ovaj repo, dozvola **Contents: Read and write**
   - `GITHUB_REPO` = `exotickarlo23/rezije-cucerska`
3. Deploy.

S tokenom dashboard uvijek čita svježe podatke s GitHuba, pa promjene vidiš odmah, bez čekanja na novi deploy.

## Lokalno
```bash
npm install
npm run dev
```
Bez `DASHBOARD_PASSWORD` lokalno nema lozinke; bez `GITHUB_TOKEN` čita se `data/bills.json` iz radnog direktorija.
