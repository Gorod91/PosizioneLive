#!/usr/bin/env python3
"""Scarica le statistiche di guida da Supabase in file JSON (tratti, incroci, viaggi).

Usa la funzione esporta_statistiche (strumenti/supabase_lettura.sql). Servono due header:
  apikey     la chiave publishable del progetto (env SUPABASE_KEY, oppure network secret)
  x-lettore  la chiave di lettura (env SUPABASE_LETTORE, oppure network secret)
Se un header arriva da un network secret dell'ambiente cloud, qui basta un valore qualsiasi:
il proxy lo sostituisce con quello vero.

Uso: python3 strumenti/leggi_statistiche.py [cartella]   (default: dati_statistiche)
Scarica solo le righe nuove rispetto ai file già presenti nella cartella.
"""
import json, os, sys, urllib.request, urllib.error

URL = os.environ.get("SUPABASE_URL", "https://eymvyuqjgnfwlnijjcgw.supabase.co")
KEY = os.environ.get("SUPABASE_KEY", "da-network-secret")
LET = os.environ.get("SUPABASE_LETTORE", "da-network-secret")
PASSO = 5000


def pagina(tabella, da_id):
    body = json.dumps({"tabella": tabella, "da_id": da_id, "n": PASSO}).encode()
    req = urllib.request.Request(
        URL + "/rest/v1/rpc/esporta_statistiche", data=body, method="POST",
        headers={"apikey": KEY, "x-lettore": LET, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        sys.exit(f"{tabella}: HTTP {e.code} {e.read().decode(errors='replace')[:300]}")


def main():
    cartella = sys.argv[1] if len(sys.argv) > 1 else "dati_statistiche"
    os.makedirs(cartella, exist_ok=True)
    for tabella in ("tratti", "incroci", "viaggi"):
        path = os.path.join(cartella, tabella + ".json")
        righe = json.load(open(path)) if os.path.exists(path) else []
        ultimo = max((r["id"] for r in righe), default=0)
        nuove = 0
        while True:
            p = pagina(tabella, ultimo)
            if not p:
                break
            righe += p
            nuove += len(p)
            ultimo = p[-1]["id"]
            if len(p) < PASSO:
                break
        json.dump(righe, open(path, "w"))
        print(f"{tabella}: {len(righe)} righe ({nuove} nuove)")


if __name__ == "__main__":
    main()
