"""Izrezuje HUB-3 barkod (PDF417) za svaki račun iz njegovog PDF-a.

Za svaki račun u data/bills.json koji ima `racun` = "racuni/<ime>.pdf"
(ako nema `poziv`, uzima se barkod s istim iznosom i iz njega se upiše poziv):
  1. renderira PDF na 300 dpi,
  2. pronađe barkod čiji poziv na broj odgovara računu,
  3. izreže ga s bijelim rubom i spremi u data/racuni/barkod-<id>.png,
  4. upiše "barkod": "racuni/barkod-<id>.png" u račun.

Pokretanje (iz korijena repoa):
  pip install zxing-cpp pillow
  python3 scripts/barkodovi.py            # samo računi bez barkoda
  python3 scripts/barkodovi.py --sve      # ponovno za sve
Treba i `pdftoppm` (poppler-utils).
"""
import glob
import json
import os
import subprocess
import sys
import tempfile

import zxingcpp
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BILLS = os.path.join(ROOT, "data", "bills.json")
DPI = 300
MARGIN = 40  # px bijelog ruba oko barkoda (quiet zone)


def load():
    with open(BILLS, encoding="utf-8") as f:
        return json.load(f)


def save(bills):
    """Isti format kao lib/data.ts formatBills: jedan račun po retku, prazan redak između pružatelja."""
    lines, prev = [], None
    for b in bills:
        if prev and prev != b["provider"]:
            lines.append("")
        lines.append("  " + json.dumps(b, ensure_ascii=False, separators=(",", ":")))
        prev = b["provider"]
    out = [l + "," if l and any(lines[i + 1:]) else l for i, l in enumerate(lines)]
    with open(BILLS, "w", encoding="utf-8") as f:
        f.write("[\n" + "\n".join(out) + "\n]\n")


def barcodes_in_pdf(pdf):
    """Vrati listu (slika_stranice, barkod) za sve PDF417 barkodove u PDF-u."""
    found = []
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(["pdftoppm", "-r", str(DPI), "-png", pdf, os.path.join(tmp, "p")], check=True)
        for png in sorted(glob.glob(os.path.join(tmp, "p-*.png"))):
            page = Image.open(png).convert("L")
            page.load()
            for bc in zxingcpp.read_barcodes(page, formats=zxingcpp.BarcodeFormat.PDF417):
                found.append((page, bc))
    return found


def poziv_of(bc):
    lines = bc.bytes.decode("utf-8", "replace").split("\n")
    return f"{lines[10]} {lines[11]}".strip() if len(lines) > 11 else ""


def crop(page, bc):
    p = bc.position
    xs = [p.top_left.x, p.top_right.x, p.bottom_left.x, p.bottom_right.x]
    ys = [p.top_left.y, p.top_right.y, p.bottom_left.y, p.bottom_right.y]
    box = (max(0, min(xs) - 12), max(0, min(ys) - 12), min(page.width, max(xs) + 12), min(page.height, max(ys) + 12))
    img = page.crop(box)
    out = Image.new("L", (img.width + 2 * MARGIN, img.height + 2 * MARGIN), 255)
    out.paste(img, (MARGIN, MARGIN))
    return out


# Pružatelji bez PDF-a (račun samo na portalu): barkod se generira iz podataka uplatnice.
UPLATITELJ = ("Karlo Turić", "Čučerska cesta 181A", "10040 Zagreb")
HUB3 = {
    "telemach": {
        "primatelj": ("TELEMACH HRVATSKA D.O.O.", "JOSIPA MAROHNIĆA 1", "10000 ZAGREB"),
        "iban": "HR2124070001100210729",
        "namjena": "OTLC",
    },
}


def hub3(b):
    """Generira HUB-3 PDF417 barkod iz podataka računa (za račune bez PDF-a)."""
    from pdf417gen import encode, render_image  # pip install pdf417gen

    p = HUB3[b["provider"]]
    model, _, poziv = b["poziv"].partition(" ")
    data = "\n".join([
        "HRVHUB30", "EUR", f"{round(b['iznos'] * 100):015d}",
        *UPLATITELJ, *p["primatelj"], p["iban"], model, poziv, p["namjena"], b["opis"][:35],
    ]) + "\n"
    img = render_image(encode(data.encode("utf-8"), columns=9, security_level=4), scale=3, ratio=3, padding=0)
    out = Image.new("L", (img.width + 2 * MARGIN, img.height + 2 * MARGIN), 255)
    out.paste(img.convert("L"), (MARGIN, MARGIN))
    return out


def main():
    redo = "--sve" in sys.argv
    bills = load()
    cache = {}
    done = 0
    for b in bills:
        racun, poziv = b.get("racun") or "", b.get("poziv") or ""
        if b.get("barkod") and not redo:
            continue
        if not racun.startswith("racuni/") and b["provider"] in HUB3 and poziv:
            name = f"barkod-{b['id']}.png"
            try:
                img = hub3(b)
            except ImportError:
                print(f"! {b['id']}: za generiranje barkoda treba pip install pdf417gen")
                continue
            dec = zxingcpp.read_barcodes(img)
            if not dec or f"{round(b['iznos'] * 100):015d}" not in dec[0].text:
                print(f"! {b['id']}: generirani barkod se ne čita")
                continue
            img.save(os.path.join(ROOT, "data", "racuni", name), optimize=False)
            b["barkod"] = f"racuni/{name}"
            done += 1
            print(f"✓ {b['id']} → {name} (generiran iz uplatnice)")
            continue
        if not racun.startswith("racuni/") or not racun.endswith(".pdf"):
            continue
        pdf = os.path.join(ROOT, "data", racun)
        if pdf not in cache:
            cache[pdf] = barcodes_in_pdf(pdf)
        if poziv:
            match = [(pg, bc) for pg, bc in cache[pdf] if poziv_of(bc).replace(" ", "") == poziv.replace(" ", "")]
        else:
            # Nema poziva (npr. plin iz linka): uzmi barkod s istim iznosom, ili jedini barkod u PDF-u.
            cents = f"{round(b['iznos'] * 100):015d}"
            match = [(pg, bc) for pg, bc in cache[pdf] if cents in bc.bytes.decode("utf-8", "replace")] or (
                cache[pdf] if len(cache[pdf]) == 1 else [])
            if match:
                b["poziv"] = poziv_of(match[0][1]) or None
                print(f"  {b['id']}: poziv iz barkoda = {b['poziv']}")
        if not match:
            print(f"! {b['id']}: barkod s pozivom {poziv} nije pronađen u {racun}")
            continue
        name = f"barkod-{b['id']}.png"
        img = crop(*match[0])
        # provjera: izrezani barkod se mora moći pročitati
        if not zxingcpp.read_barcodes(img):
            print(f"! {b['id']}: izrezani barkod se ne čita")
            continue
        img.save(os.path.join(ROOT, "data", "racuni", name), optimize=False)
        b["barkod"] = f"racuni/{name}"
        done += 1
        print(f"✓ {b['id']} → {name}")
    save(bills)
    print(f"Gotovo: {done} barkodova.")


if __name__ == "__main__":
    main()
