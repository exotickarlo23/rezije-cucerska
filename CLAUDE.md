# Upute za Claudea – rezije-cucerska

Dashboard režija za stan Čučerska cesta 181A. Podaci su u `data/bills.json` i `data/providers.json`.

## Dodavanje novih računa
Računi stižu na cucerska181a@gmail.com i prosljeđuju se na turic.karlo@gmail.com.
Gmail pretraga: `to:cucerska181a@gmail.com` ili po pošiljatelju (hep.hr, medjimurje-plin.hr,
zgh.hr, bmd-upravitelj.hr, a1.hr, telemach.hr).

Za svaki novi račun dodaj jedan redak u `data/bills.json`, u blok svog pružatelja:

```json
{"id":"<provider>-<YYYY-MM>","provider":"<provider>","mjesec":"YYYY-MM","opis":"…","iznos":12.34,"rok":"YYYY-MM-DD","poziv":"HR01 …","placeno":false,"placenoDatum":null,"racun":"racuni/<ime>.pdf"}
```

**Originalni račun (`racun`):** PDF iz maila spremi u `data/racuni/` (naziv samo slova, brojke i crtice, npr. `plin-2026-11.pdf`) i upiši `"racun":"racuni/plin-2026-11.pdf"`. Jedan PDF smije pokrivati više računa (npr. BMD uplatnice za 3 mjeseca). Ako PDF-a nema u mailu, upiši link na portal pružatelja (Telemach: link „PREUZMI” iz maila; A1: `https://moj.a1.hr/postpaid/residential/pregled-racuna`; plin: `https://eracun.medjimurje-plin.hr/webracun/home`).

**Automatsko preuzimanje (GitHub Action `Preuzmi račune`):** nakon svakog pusha u `data/bills.json` GitHub sam:
- za plin s linkom `https://eracun.medjimurje-plin.hr/download/<guid>` (iz maila) preuzme PDF, upiše `rok`, `poziv` (iz barkoda) i barkod – zato za plin upiši **točan download link iz maila**, a `poziv`/`rok` smiju biti `null`;
- za Telemach generira barkod iz uplatnice (`poziv` je uvijek `HR01 7135297801-6`; `racun` = link „PREUZMI” iz maila);
- pokrene `scripts/barkodovi.py` i commita rezultat.

**Barkod za gumb „Plati”:** nakon dodavanja PDF-ova pokreni `python3 scripts/barkodovi.py` (treba `pip install zxing-cpp pillow` i `pdftoppm`). Skripta za svaki račun s PDF-om i pozivom na broj izreže odgovarajući HUB-3 barkod u `data/racuni/barkod-<id>.png` i upiše `"barkod"` u račun. Ako javi „nije pronađen”, provjeri `poziv`.

Pravila:
- `id` mora biti jedinstven. Ako u istom mjesecu ima više računa istog pružatelja, dodaj sufiks (`hep-2026-11-obracun`).
- `mjesec` = mjesec na koji se račun odnosi (ne datum izdavanja).
- `iznos` = iznos za platiti s uplatnice, u eurima, broj s točkom.
- `rok` = datum dospijeća s uplatnice; `null` ako ga nema.
- Ne mijenjaj `placeno` postojećih računa – to označava vlasnik u dashboardu.
- Ne dodaj račun koji već postoji (provjeri `poziv` i `mjesec`).
- Jedan račun po retku, prazan redak između pružatelja.

Pružatelji (`provider`): `hep`, `plin`, `vio`, `holding`, `bmd`, `a1`, `telemach`.

## Gdje su iznosi
- HEP: PDF u privitku; rate (akontacije) su navedene na zadnjoj stranici računa.
- Međimurje-plin: PDF račun, „ZA PLATITI EUR”.
- BMD: PDF s uplatnicama (po jedna za svaki mjesec, `pričuva:` iznos, „platiti do”).
- Telemach: iznos u tijelu maila („Iznos: … EUR”).
- A1: e-račun; iznos u mailu ili PDF-u.
- VIO, Holding: još nema e-računa (zatraženo 11.12.2026).
