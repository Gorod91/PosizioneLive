#!/usr/bin/env python3
"""Livello W dei riquadri: le vie percorribili a piedi (marciapiedi, strisce, scale, sentieri, piazze e strade normali),
per la navigazione a piedi dell'app (piedi.js). Si lancia dopo costruisci_strade.py e usa la stessa griglia del livello L:
prepara solo i riquadri che indice.json dice completi e che toccano l'Italia (tutti farebbero passare il sito il limite di 1 GB
di GitHub Pages), poi li elenca nell'indice (livelli.W).

Uso: costruisci_piedi.py strade.osm.pbf cartella_strade italy.poly
"""
import array, gzip, json, multiprocessing, os, sys, time
from collections import defaultdict

import numpy as np
import osmium
from shapely.geometry import box
from shapely.prepared import prep

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from costruisci_strade import read_poly

DLAT, DLON = .05, .07   # come il livello L
PEZZO = 8_000_000
GRADO = 200_000          # coordinate in passi di 5 milionesimi di grado, mezzo metro
GRANDI = {'trunk', 'primary', 'secondary', 'tertiary'}
STRADE = GRANDI | {'unclassified', 'residential', 'living_street', 'service', 'road'}
PIEDI = {'footway', 'pedestrian', 'path', 'steps', 'track', 'corridor', 'cycleway', 'elevator'}
SI = {'yes', 'designated', 'permissive', 'official'}
NO = {'no', 'private', 'customers', 'permit', 'delivery', 'agricultural', 'forestry', 'military', 'use_sidepath'}
ALPINI = {'demanding_mountain_hiking', 'alpine_hiking', 'demanding_alpine_hiking', 'difficult_alpine_hiking'}
# tipi (gli stessi di piedi.js): 0 pedonale, 1 marciapiede, 2 attraversamento, 3 scale, 4 strada tranquilla,
# 5 strada grande con marciapiede, 6 strada grande senza, 7 ciclabile
# bandiere: 1 semaforo, 4 portico, 8 passaggio sotto un palazzo, 16 sottopasso, 32 sale, 64 scende (nel verso della via),
# 128 piazza (area chiusa), 256 non si percorre a piedi (serve solo a dire che strada si attraversa), 512 strada di servizio,
# 1024 via pedonale vera (highway=pedestrian)


def log(*a):
    print(time.strftime('%H:%M:%S'), *a, flush=True)


def tipo(t, h):
    f = t.get('footway')
    if h == 'steps': return 3
    if f == 'crossing' or t.get('path') == 'crossing' or t.get('cycleway') == 'crossing': return 2
    if f == 'sidewalk': return 1
    if h == 'cycleway': return 7
    if h in PIEDI: return 0
    if h in GRANDI:
        return 5 if any(t.get(k) in ('both', 'left', 'right', 'yes') for k in ('sidewalk', 'sidewalk:both', 'sidewalk:left', 'sidewalk:right')) else 6
    return 4


def bandiere(t, h, aperta):
    f, tu, inc = 0, t.get('tunnel', ''), t.get('incline', '')
    if t.get('crossing') == 'traffic_signals' or t.get('crossing:signals') == 'yes': f |= 1
    if tu == 'arcade' or t.get('covered') == 'arcade': f |= 4
    elif tu in ('building_passage', 'covered'): f |= 8
    elif tu == 'yes': f |= 16
    if inc == 'up' or inc[:1].isdigit() and inc.strip('0%° '): f |= 32
    elif inc == 'down' or inc.startswith('-'): f |= 64
    if not aperta: f |= 256
    if h == 'service': f |= 512
    if h == 'pedestrian': f |= 1024
    return f


class Lettore(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.sem, self.chiusi = set(), set()
        self.nomi, self.inome = [''], {'': 0}
        self.k, self.f, self.n = array.array('B'), array.array('H'), array.array('i')
        self.inizio = array.array('q', [0])
        self.nid, self.la, self.lo = array.array('q'), array.array('i'), array.array('i')

    # solo i punti con questi tag (li sceglie osmium: chiamare Python per tutti i 120 milioni di punti sarebbe lentissimo)
    def segni(self, pbf):
        for n in osmium.FileProcessor(pbf, osmium.osm.NODE).with_filter(osmium.filter.KeyFilter('barrier', 'highway', 'crossing', 'crossing:signals')):
            t = n.tags
            if 'barrier' in t and (t.get('foot') or t.get('access')) in NO: self.chiusi.add(n.id)
            if t.get('highway') == 'traffic_signals' or 'traffic_signals' in t.get('crossing', '') or t.get('crossing:signals') == 'yes': self.sem.add(n.id)

    def way(self, w):
        t = w.tags; h = t.get('highway')
        if h is None: return
        h = h.replace('_link', '')
        if h not in STRADE and h not in PIEDI: return
        foot, acc = t.get('foot'), t.get('access')
        aperta = foot in SI or (foot not in NO and acc not in NO)
        if t.get('motorroad') == 'yes' or (h == 'trunk' and foot not in SI): aperta = False
        if t.get('sac_scale') in ALPINI: aperta = False
        if not aperta and h not in GRANDI: return
        if h == 'service' and t.get('service') in ('driveway', 'drive-through', 'emergency_access') and foot not in SI: return
        m = 0
        for n in w.nodes:
            if n.location.valid():
                self.nid.append(n.ref); self.la.append(round(n.location.y / 50)); self.lo.append(round(n.location.x / 50)); m += 1
        if m < 2:
            for a in (self.nid, self.la, self.lo): del a[len(a) - m:]
            return
        f = bandiere(t, h, aperta)
        if t.get('area') == 'yes' and self.nid[-1] == self.nid[-m] and m > 3: f |= 128
        s = t.get('name', ''); i = self.inome.get(s)
        if i is None: i = self.inome[s] = len(self.nomi); self.nomi.append(s)
        self.k.append(tipo(t, h)); self.f.append(f); self.n.append(i); self.inizio.append(len(self.nid))


def uvar(o, v):
    while v > 127: o.append(v & 127 | 128); v >>= 7
    o.append(v)


def svar(o, v): uvar(o, v << 1 if v >= 0 else (-v << 1) - 1)


def riquadro(vie, R, rilievo):
    """PLW1: nomi; punti (coordinate in passi di 1/GRADO, a differenze); punti con semaforo; punti chiusi; vie (tipo+bandiere, nome, punti)"""
    pos, ordine, corpo, nomi, ino = {}, [], bytearray(), [], {}
    uvar(corpo, len(vie))
    for w in vie:
        i = R.n[w]
        if i not in ino: ino[i] = len(nomi); nomi.append(R.nomi[i])
        a, b = R.inizio[w], R.inizio[w + 1]; refs = []
        for q in range(a, b):
            if not rilievo[q]: continue
            z = R.nid[q]; p = pos.get(z)
            if p is None: p = pos[z] = len(ordine); ordine.append(q)
            refs.append(p)
        uvar(corpo, R.k[w] | R.f[w] << 3); uvar(corpo, ino[i]); uvar(corpo, len(refs)); pr = -1
        for r in refs: svar(corpo, r - pr - 1); pr = r
    testa = bytearray(b'PLW1'); uvar(testa, len(nomi))
    for x in nomi: e = x.encode(); uvar(testa, len(e)); testa += e
    uvar(testa, len(ordine)); la = lo = 0; sem, chi = [], []
    for i, q in enumerate(ordine):
        svar(testa, R.la[q] - la); svar(testa, R.lo[q] - lo); la, lo = R.la[q], R.lo[q]
        if R.nid[q] in R.sem: sem.append(i)
        if R.nid[q] in R.chiusi: chi.append(i)
    for v in (sem, chi):
        uvar(testa, len(v)); p = 0
        for i in v: uvar(testa, i - p); p = i
    return gzip.compress(bytes(testa + corpo), 9, mtime=0)


def scrivi(k):
    per, R, tieni, cartella = LAVORO; i, j = map(int, k.split('_')); d = riquadro(per.get((i, j), []), R, tieni)
    with open(os.path.join(cartella, 'W', k + '.bin'), 'wb') as f: f.write(d)
    return len(d)


def main(pbf, cartella, poly):
    t0 = time.time(); R = Lettore(); R.segni(pbf); log(f'{len(R.sem)} semafori, {len(R.chiusi)} cancelli'); R.apply_file(pbf, locations=True, idx='flex_mem')
    NV = len(R.k); nid = np.frombuffer(R.nid, dtype=np.int64); la = np.frombuffer(R.la, dtype=np.int32); lo = np.frombuffer(R.lo, dtype=np.int32); ini = np.frombuffer(R.inizio, dtype=np.int64)
    log(f'letti {NV} vie, {len(nid)} punti, {len(R.nomi)} nomi')
    # punti che non servono: usati da una via sola, senza semaforo né cancello, e praticamente in linea con quelli accanto (meno di 80 cm)
    ordn = np.argsort(nid, kind='stable'); s = nid[ordn]; unico = np.ones(len(s), bool); unico[1:] &= s[1:] != s[:-1]; unico[:-1] &= s[:-1] != s[1:]
    solo = np.empty(len(s), bool); solo[ordn] = unico; del ordn, s, unico
    solo[ini[:-1]] = False; solo[ini[1:] - 1] = False
    segnati = np.fromiter(R.sem | R.chiusi, dtype=np.int64); togli = np.zeros(len(nid), bool)
    for a in range(0, len(nid), PEZZO):    # a pezzi: tutto insieme non sta nella memoria della macchina di GitHub
        i, j = max(0, a - 1), min(len(nid), a + PEZZO + 1); q = solo[i:j] & ~np.isin(nid[i:j], segnati)
        y = la[i:j] * (111195 / GRADO); x = lo[i:j] * (111195 / GRADO) * np.cos(np.radians(la[i:j] / GRADO)); ax, ay, bx, by = np.roll(x, 1), np.roll(y, 1), np.roll(x, -1), np.roll(y, -1)
        base = np.hypot(bx - ax, by - ay); scarto = np.abs((x - ax) * (by - ay) - (y - ay) * (bx - ax)) / np.maximum(base, .01)
        q &= (scarto < .8) & (base > .5); togli[a:a + PEZZO] = q[a - i:a - i + PEZZO]
    togli[1::2] &= ~togli[:-1:2][:len(togli[1::2])]; togli[2::2] &= ~togli[1:-1:2][:len(togli[2::2])]   # mai due di fila: l'errore non si somma
    tieni = (~togli).tobytes(); log(f'punti tolti perché in linea: {togli.sum()}'); del solo, togli
    # riquadri toccati da ogni via: uno per punto, più quelli attraversati da un tratto senza punti dentro
    per = defaultdict(lambda: array.array('i')); ini_l = R.inizio
    vf = np.arange(0, NV, PEZZO // 8).tolist() + [NV]
    for u, w in zip(vf, vf[1:]):
        a, b = ini_l[u], ini_l[w]; di = np.repeat(np.arange(u, w), np.diff(ini[u:w + 1])); ci = np.floor(la[a:b] / (DLAT * GRADO)).astype(np.int64); cj = np.floor(lo[a:b] / (DLON * GRADO)).astype(np.int64)
        c = np.unique((ci + 10000) * 10 ** 13 + (cj + 10000) * 10 ** 8 + di); visti = set()
        for x in c.tolist(): per[(x // 10 ** 13 - 10000, x // 10 ** 8 % 10 ** 5 - 10000)].append(x % 10 ** 8)
        for q in np.nonzero((di[1:] == di[:-1]) & (np.abs(ci[1:] - ci[:-1]) + np.abs(cj[1:] - cj[:-1]) > 1))[0].tolist():
            d = int(di[q]); toccati = set(zip(ci[di == d].tolist(), cj[di == d].tolist()))
            for i in range(min(ci[q], ci[q + 1]), max(ci[q], ci[q + 1]) + 1):
                for j in range(min(cj[q], cj[q + 1]), max(cj[q], cj[q + 1]) + 1):
                    if (i, j) not in toccati and (i, j, d) not in visti: visti.add((i, j, d)); per[(int(i), int(j))].append(d)
    log(f'{len(per)} riquadri toccati')
    ind = os.path.join(cartella, 'indice.json'); I = json.load(open(ind)); P = prep(read_poly(poly))
    W = [k for k in I['livelli']['L'] for i, j in [map(int, k.split('_'))] if P.intersects(box(j * DLON, i * DLAT, (j + 1) * DLON, (i + 1) * DLAT))]; os.makedirs(os.path.join(cartella, 'W'), exist_ok=True); tot = 0; grosso = 0
    global LAVORO; LAVORO = (per, R, tieni, cartella)
    with multiprocessing.get_context('fork').Pool() as P:
        for d in P.imap_unordered(scrivi, W, 32): tot += d; grosso = max(grosso, d)
    I['livelli']['W'] = W; json.dump(I, open(ind, 'w'), separators=(',', ':'))
    log(f'livello W: {len(W)} riquadri, {tot / 1048576:.1f} MB, il più grande {grosso / 1024:.0f} KB, in {time.time() - t0:.0f} s')


if __name__ == '__main__':
    main(*sys.argv[1:4])
