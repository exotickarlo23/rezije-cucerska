"""Preuzima PDF račune koji su u data/bills.json upisani kao link na portal.

Pokreće ga GitHub Action (.github/workflows/racuni.yml), jer GitHub smije
pristupiti stranicama pružatelja. Za svaki račun čiji `racun` je link:
  - Međimurje-plin  .../download/<guid>        → javni PDF s api.medjimurje-plin.hr
  - Telemach        .../ebill-preview?hash=<h> → PDF ako je dostupan bez prijave
spremi PDF u data/racuni/<id>.pdf, upiše "racun":"racuni/<id>.pdf" i,
ako nedostaje, rok plaćanja iz teksta PDF-a. Barkod zatim izreže barkodovi.py.
"""
import os
import re
import subprocess
import sys
import urllib.request
from urllib.parse import urljoin

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from barkodovi import ROOT, load, save  # noqa: E402

UA = {"User-Agent": "Mozilla/5.0 (rezije-cucerska)"}
ROK = re.compile(r"(?:dospije\w*|rok\s+pla\w*|platiti\s+do|valuta\s+pla\w*)[^0-9]{0,40}(\d{1,2})\.\s?(\d{1,2})\.\s?(\d{4})", re.I)


def get(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.headers.get("Content-Type", ""), r.read(), r.geturl()


def pdf_from(url):
    """Vrati bajtove PDF-a ili None. Ako je odgovor HTML, potraži link na PDF u njemu."""
    ctype, body, final = get(url)
    if body[:4] == b"%PDF":
        return body
    html = body.decode("utf-8", "replace")
    print(f"  odgovor nije PDF ({ctype}, {len(body)} B, {final})")
    for link in re.findall(r'(?:href|src|data)=["\']([^"\']+)["\']', html):
        if re.search(r"pdf|download|preuzmi|ebill", link, re.I) and not link.startswith(("javascript", "#")):
            try:
                c, b, _ = get(urljoin(final, link))
                if b[:4] == b"%PDF":
                    print(f"  PDF pronađen na {link}")
                    return b
            except Exception as e:  # noqa: BLE001
                print(f"  {link}: {e}")
    print("  isječak stranice:", re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", html))[:400])
    return None


def source(url):
    m = re.search(r"medjimurje-plin\.hr/download/([0-9a-f-]{36})", url)
    if m:
        return f"https://api.medjimurje-plin.hr/Eracun/v1/download/pdf/{m.group(1)}"
    if "telemach.hr" in url and "hash=" in url:
        return url
    return None


def main():
    bills = load()
    changed = 0
    for b in bills:
        url = b.get("racun") or ""
        src = source(url) if url.startswith("http") else None
        if not src:
            continue
        print(f"{b['id']}: {url}")
        try:
            pdf = pdf_from(src)
        except Exception as e:  # noqa: BLE001
            print(f"  ! greška: {e}")
            continue
        if not pdf:
            print("  ! PDF nije dostupan bez prijave – ostaje link")
            continue
        rel = f"racuni/{b['id']}.pdf"
        path = os.path.join(ROOT, "data", rel)
        with open(path, "wb") as f:
            f.write(pdf)
        b["racun"] = rel
        if not b.get("rok"):
            text = subprocess.run(["pdftotext", "-layout", path, "-"], capture_output=True, text=True).stdout
            m = ROK.search(text)
            if m:
                d, mo, y = m.groups()
                b["rok"] = f"{y}-{int(mo):02d}-{int(d):02d}"
                print(f"  rok = {b['rok']}")
            else:
                print("  rok nije pronađen u PDF-u")
        changed += 1
        print(f"  ✓ spremljeno {rel} ({len(pdf)} B)")
    save(bills)
    print(f"Preuzeto: {changed}")


if __name__ == "__main__":
    main()
