#!/usr/bin/env python3
"""Controllo: un riquadro preparato contiene le stesse strade che Overpass darebbe all'app?
Uso: confronta_overpass.py cartella_strade L:913:124 (riquadro con Malpensa)."""
import gzip, json, sys, urllib.parse, urllib.request

LEVELS = {'L': ('motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|motorway_link|trunk_link|primary_link|secondary_link|tertiary_link', .05, .07)}
ACC = '["access"!~"^(private|no)$"]["motor_vehicle"!~"^(private|no)$"]'
out, key = sys.argv[1], sys.argv[2]
lv, i, j = key.split(':'); i, j = int(i), int(j)
cls, dlat, dlon = LEVELS[lv]
q = (f'[out:json][timeout:90];way["highway"~"^({cls})$"]{ACC}({i*dlat:.4f},{j*dlon:.4f},{(i+1)*dlat:.4f},{(j+1)*dlon:.4f})->.w;'
     '.w out ids;rel(bw.w)["type"="restriction"];out ids;')
req = urllib.request.Request('https://overpass-api.de/api/interpreter', data=urllib.parse.urlencode({'data': q}).encode(), headers={'User-Agent': 'PosizioneLive-build'})
ref = json.load(urllib.request.urlopen(req, timeout=180))['elements']
ow = {e['id'] for e in ref if e['type'] == 'way'}; orl = {e['id'] for e in ref if e['type'] == 'relation'}

raw = gzip.decompress(open(f'{out}/{lv}/{i}_{j}.bin', 'rb').read())
o = 0
def uv():
    global o
    v = m = 0
    while True:
        b = raw[o]; o += 1; v |= (b & 127) << m; m += 7
        if not b & 128: return v
def sv():
    v = uv(); return -(v + 1) // 2 if v & 1 else v // 2
o = 4
S = []
for _ in range(uv()):
    l = uv(); S.append(raw[o:o+l].decode()); o += l
for _ in range(3 * uv()): sv()
for _ in range(uv()): uv()
mw, x = set(), 0
for _ in range(uv()):
    x += sv(); mw.add(x)
    for _ in range(2 * uv()): uv()
    for _ in range(uv()): sv()
mr, x = set(), 0
for _ in range(uv()):
    x += sv(); mr.add(x)
    for _ in range(2 * uv()): uv()
    for _ in range(3 * uv()): uv()
print(f'strade: Overpass {len(ow)}, riquadro {len(mw)}, solo Overpass {len(ow - mw)}, solo riquadro {len(mw - ow)}')
print(f'divieti: Overpass {len(orl)}, riquadro {len(mr)}, solo Overpass {len(orl - mr)}, solo riquadro {len(mr - orl)}')
print('esempi solo Overpass:', sorted(ow - mw)[:10], 'solo riquadro:', sorted(mw - ow)[:10])
