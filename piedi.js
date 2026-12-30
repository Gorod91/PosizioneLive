// Navigazione a piedi: legge i riquadri W (strumenti/costruisci_piedi.py), ne fa la rete pedonale, cerca il percorso (A*)
// e prepara le indicazioni. Niente DOM: si prova anche in Node.
// Tipi di tratto: 0 pedonale, 1 marciapiede, 2 attraversamento, 3 scale, 4 strada tranquilla, 5 strada grande con marciapiede, 6 strada grande senza, 7 ciclabile
// Bandiere: 1 semaforo, 2 strada grande, 4 portico, 8 passaggio sotto un palazzo, 16 sottopasso, 32 sale da a verso b, 64 scende, 128 attraversa solo un passo carraio
const Piedi = (() => {
const GRADO = 2e5;                                   // passi di coordinata per grado nei riquadri
const PASSO = 1.3;                                  // m/s in piano, circa 4,7 km/h
const KY = 111195, SPEZZA = 60, CELLA = 40;         // SPEZZA: un tratto più lungo si divide (salite e meta a metà strada)
const gradi = r => r * 180 / Math.PI, giro180 = a => ((a % 360) + 540) % 360 - 180;

// ---- riquadro W → {nomi, la, lo, sem, chiusi, vie: [tipo e bandiere, nome, punti]} ----
function leggi(u8) {
  let o = 4;
  const uv = () => { let v = 0, m = 1, b; do { b = u8[o++]; v += (b & 127) * m; m *= 128; } while (b & 128); return v; };
  const sv = () => { const v = uv(); return v % 2 ? -(v + 1) / 2 : v / 2; };
  if (String.fromCharCode(u8[0], u8[1], u8[2], u8[3]) !== 'PLW1') throw new Error('formato delle vie a piedi sconosciuto');
  const td = new TextDecoder(), nomi = []; for (let n = uv(); n--;) { const l = uv(); nomi.push(td.decode(u8.subarray(o, o + l))); o += l; }
  const n = uv(), la = new Int32Array(n), lo = new Int32Array(n); for (let i = 0, a = 0, b = 0; i < n; i++) { la[i] = a += sv(); lo[i] = b += sv(); }
  const lista = () => { const s = new Set(); for (let k = uv(), i = 0; k--;) s.add(i += uv()); return s; }, sem = lista(), chiusi = lista(), vie = [];
  for (let k = uv(); k--;) { const kf = uv(), nome = uv(), r = new Int32Array(uv()); let p = -1; for (let i = 0; i < r.length; i++) r[i] = p = p + 1 + sv(); vie.push([kf, nome, r]); }
  return {nomi, la, lo, sem, chiusi, vie};
}

// ---- riquadri → rete, solo dentro box [lat min, lon min, lat max, lon max] ----
function creaRete(riquadri, box) {
  const lat = [], lon = [], vic = [], nomi = [''], ino = new Map([['', 0]]), KX = KY * Math.cos((box[0] + box[2]) / 2 * Math.PI / 180);
  const R = {n: 0, lat, lon, alt: null, vic, nomi, KX, box}, B = box.map(x => x * GRADO);
  const nodo = (a, b) => { lat.push(a); lon.push(b); vic.push([]); return R.n++; };
  const nome = s => { let i = ino.get(s); if (i === undefined) { ino.set(s, i = nomi.length); nomi.push(s); } return i; };
  const X = i => (lon[i] - box[1]) * KX, Y = i => (lat[i] - box[0]) * KY;
  // un punto o una via a cavallo di due riquadri arriva da tutti e due: si riconoscono dalle coordinate
  const id = new Map(), sem = new Set(), chiusi = new Set(), visteVie = new Set(), vie = [];
  for (const T of riquadri) {
    const g = new Int32Array(T.la.length).fill(-1), punto = i => { if (g[i] < 0) { const k = T.la[i] * 4e7 + T.lo[i]; let v = id.get(k); if (v === undefined) id.set(k, v = nodo(T.la[i] / GRADO, T.lo[i] / GRADO)); g[i] = v; if (T.sem.has(i)) sem.add(v); if (T.chiusi.has(i)) chiusi.add(v); } return g[i]; };
    for (const [kf, no, r] of T.vie) {
      let s = Infinity, n = -Infinity, w = Infinity, e = -Infinity; for (const i of r) { const a = T.la[i], b = T.lo[i]; if (a < s) s = a; if (a > n) n = a; if (b < w) w = b; if (b > e) e = b; }
      if (n < B[0] || s > B[2] || e < B[1] || w > B[3]) continue;
      const ns = Array.from(r, punto), z = ns.length - 1, k = ns[0] + ',' + ns[1] + ',' + ns[z - 1] + ',' + ns[z] + ',' + z + ',' + kf; if (visteVie.has(k)) continue; visteVie.add(k);
      vie.push({k: kf & 7, f: kf >> 3, nome: nome(T.nomi[no]), ns});
    }
  }
  // strade col nome, a caselle: danno il nome ai marciapiedi e ai passaggi che ci corrono accanto
  const caselle = new Map(), diStrada = new Map(), casella = (x, y) => Math.floor(x / CELLA) * 1e5 + Math.floor(y / CELLA);
  for (const v of vie) {
    const strada = v.k >= 4 && v.k <= 6 || v.f & 256; if (!strada && !(v.f & 1024)) continue;
    const grande = v.k === 5 || v.k === 6;
    if (strada) for (const i of v.ns) { const u = diStrada.get(i); if (u) u.push(v); else diStrada.set(i, [v]); }
    if (v.nome) for (let i = 1; i < v.ns.length; i++) {
      const a = v.ns[i - 1], b = v.ns[i], ax = X(a), ay = Y(a), bx = X(b), by = Y(b), L = Math.hypot(bx - ax, by - ay); if (!L) continue;
      const q = {ax, ay, dx: (bx - ax) / L, dy: (by - ay) / L, L, nome: v.nome, grande}, m = Math.ceil(L / (CELLA / 2)); let u = null;
      for (let t = 0; t <= m; t++) { const c = casella(ax + (bx - ax) * t / m, ay + (by - ay) * t / m); if (c === u) continue; u = c; const l = caselle.get(c); if (l) l.push(q); else caselle.set(c, [q]); }
    }
  }
  const accanto = (a, b, r) => {
    const x = (X(a) + X(b)) / 2, y = (Y(a) + Y(b)) / 2, L = Math.hypot(X(b) - X(a), Y(b) - Y(a)) || 1, dx = (X(b) - X(a)) / L, dy = (Y(b) - Y(a)) / L; let best = null, m = Infinity;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of caselle.get(casella(x + i * CELLA, y + j * CELLA)) || []) {
      const k = Math.abs(q.dx * dy - q.dy * dx); if (k >= .45) continue;
      const t = Math.max(0, Math.min(q.L, (x - q.ax) * q.dx + (y - q.ay) * q.dy)), d = Math.hypot(x - q.ax - t * q.dx, y - q.ay - t * q.dy);
      if (d < r && d + 12 * k < m) { m = d + 12 * k; best = q; }
    }
    return best;
  };
  const dentro = i => lat[i] >= box[0] && lat[i] <= box[2] && lon[i] >= box[1] && lon[i] <= box[3];
  const lega = (a, b, k, no, f) => {
    if (a === b || chiusi.has(a) || chiusi.has(b) || !(dentro(a) || dentro(b)) || vic[a].some(e => e.v === b)) return;
    const m = metri(R, a, b), p = Math.ceil(m / SPEZZA), capo = f & 32 ? (f & ~32) | 64 : f & 64 ? (f & ~64) | 32 : f; let u = a;
    for (let i = 1; i <= p; i++) { const v = i === p ? b : nodo(lat[a] + (lat[b] - lat[a]) * i / p, lon[a] + (lon[b] - lon[a]) * i / p); vic[u].push({v, k, nome: no, f, m: m / p}); vic[v].push({v: u, k, nome: no, f: capo, m: m / p}); u = v; }
  };
  const usi = new Map(); for (const v of vie) if (!(v.f & 256)) for (const i of new Set(v.ns)) usi.set(i, (usi.get(i) || 0) + 1);
  for (const v of vie) {
    if (v.f & 256) continue;
    const {k, ns} = v; let f0 = v.f & 125, no = v.nome;
    if (k === 2) {   // attraversamento: prende il nome della strada più grande che tocca
      const S = [...new Set(ns.flatMap(i => diStrada.get(i) || []))].sort((a, b) => (b.k > 4) - (a.k > 4) || !!b.nome - !!a.nome), q = S[0];
      no = q ? q.nome : 0; if (q && q.k > 4) f0 |= 2; if (S.every(x => x.f & 512)) f0 |= 128; if (ns.some(i => sem.has(i))) f0 |= 1;
    } else if (k > 4 && k < 7) f0 |= 2;
    for (let i = 1; i < ns.length; i++) {
      let f = f0, n = no;
      if ((k < 2 || k === 3 || k === 7) && !(v.f & 1024) && ns[i - 1] !== ns[i]) { const q = accanto(ns[i - 1], ns[i], k === 3 ? 8 : 20); if (q) { n ||= q.nome; if (q.grande) f |= 2; } }
      lega(ns[i - 1], ns[i], k, n, f);
    }
    // piazza: si attraversa in diagonale fra un ingresso e l'altro, non girando attorno al bordo
    if (v.f & 128) {
      let ing = [...new Set(ns)].filter(i => usi.get(i) > 1); if (ing.length > 30) ing = ing.filter((_, i) => i % Math.ceil(ing.length / 30) === 0);
      const po = ns.map(i => [X(i), Y(i)]);
      for (let i = 0; i < ing.length; i++) for (let j = i + 1; j < ing.length; j++) { const a = ing[i], b = ing[j]; if (metri(R, a, b) > 3 && libero(po, [X(a), Y(a)], [X(b), Y(b)])) lega(a, b, 0, v.nome, 0); }
    }
  }
  // pezzi staccati dal resto (terrazze, cortili chiusi): conta solo la parte più grande
  const parte = new Int32Array(R.n).fill(-1); let grande = -1, max = 0;
  for (let i = 0; i < R.n; i++) { if (parte[i] >= 0 || !vic[i].length) continue; const c = [i]; parte[i] = i; for (let q = 0; q < c.length; q++) for (const e of vic[c[q]]) if (parte[e.v] < 0) { parte[e.v] = i; c.push(e.v); } if (c.length > max) { max = c.length; grande = i; } }
  R.buono = i => parte[i] === grande; R.parte = parte; R.grande = grande;
  R.alt = new Float32Array(R.n);
  return R;
}
// il segmento a-b sta dentro il poligono: non ne taglia i lati e il suo mezzo è dentro
function libero(po, a, b) {
  const lato = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; let in_ = false;
  for (let i = 1; i < po.length; i++) {
    const p = po[i - 1], q = po[i]; if (lato(a, b, p) * lato(a, b, q) < -1e-6 && lato(p, q, a) * lato(p, q, b) < -1e-6) return false;
    if ((p[1] > my) !== (q[1] > my) && mx < (q[0] - p[0]) * (my - p[1]) / (q[1] - p[1]) + p[0]) in_ = !in_;
  }
  return in_;
}
const metri = (R, a, b) => Math.hypot((R.lon[a] - R.lon[b]) * R.KX, (R.lat[a] - R.lat[b]) * KY);
// punto della rete più vicino a [lat, lon], anche a metà di un tratto: lì si aggiunge un nodo. {i, d} oppure null
function aggancia(R, p) {
  const px = p[1], py = p[0]; let D = Infinity, A = -1, E = null, T = 0;
  for (let i = 0; i < R.parte.length; i++) {
    if (R.parte[i] !== R.grande) continue;
    const ax = (R.lon[i] - px) * R.KX, ay = (R.lat[i] - py) * KY; if (Math.abs(ax) > D + SPEZZA + 5 || Math.abs(ay) > D + SPEZZA + 5) continue;
    for (const e of R.vic[i]) { const dx = (R.lon[e.v] - px) * R.KX - ax, dy = (R.lat[e.v] - py) * KY - ay, t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(ax + t * dx, ay + t * dy) + (e.k === 2 ? 3 : 0); if (d < D) { D = d; A = i; E = e; T = t; } }
  }
  if (!E) return null;
  if (T * E.m < 1) return {i: A, d: D}; if ((1 - T) * E.m < 1) return {i: E.v, d: D};
  const v = E.v, i = R.n++; R.lat.push(R.lat[A] + (R.lat[v] - R.lat[A]) * T); R.lon.push(R.lon[A] + (R.lon[v] - R.lon[A]) * T);
  const alt = new Float32Array(R.n); alt.set(R.alt); alt[i] = R.alt[A] + (R.alt[v] - R.alt[A]) * T; R.alt = alt;
  // il nodo nuovo entra solo in uscita (partenza) e in entrata (meta): il tratto vecchio resta
  const capo = R.vic[v].find(e => e.v === A && e.k === E.k) || E, no = [];
  no.push({...capo, v: A, m: E.m * T}, {...E, v, m: E.m * (1 - T)}); R.vic.push(no);
  R.vic[A].push({...E, v: i, m: E.m * T}); R.vic[v].push({...capo, v: i, m: E.m * (1 - T)});
  const p2 = new Int32Array(R.n); p2.set(R.parte); p2[i] = R.grande; R.parte = p2;
  return {i, d: D};
}
// secondi veri per un tratto. In salita si rallenta (Tobler), sulle scale si va a metà passo
function secondi(R, a, e) {
  if (e.k === 3) return e.m / (e.f & 64 ? .75 : .6);
  const p = e.m > 4 ? Math.max(-.25, Math.min(.25, (R.alt[e.v] - R.alt[a]) / e.m)) : 0;
  return e.m / (PASSO * Math.exp(-3.5 * (Math.abs(p + .05) - .05))) + (e.k === 2 && !(e.f & 128) ? (e.f & 1 ? 15 : 3) : 0);
}
// quanto "pesa" un tratto secondo il modo scelto
function peso(R, a, e, modo) {
  const s = secondi(R, a, e);
  if (modo === 'scale' && e.k === 3) return Infinity;
  if (e.k === 6) return s * (modo === 'calma' ? 3 : 1.5);           // strada grande senza marciapiede
  if (modo === 'calma') return s * (e.k === 5 ? 2.2 : e.k === 1 && e.f & 2 ? 1.7 : e.k === 2 && e.f & 2 ? 2 : e.k === 4 ? 1.25 : 1);
  return s * (e.k === 7 ? 1.15 : e.k === 5 ? 1.08 : 1);
}
function cerca(R, da, a, modo) {
  const g = new Float64Array(R.n).fill(Infinity), prima = new Int32Array(R.n).fill(-1), arco = new Array(R.n), fatto = new Uint8Array(R.n), visti = [];
  const H = [], h = i => metri(R, i, a) / (PASSO * Math.exp(.175));        // mai più del vero: il passo più veloce possibile in discesa
  const su = (f, i) => { let k = H.length; H.push(0); while (k) { const p = (k - 1) >> 1; if (H[p][0] <= f) break; H[k] = H[p]; k = p; } H[k] = [f, i]; };
  const giu = () => { const t = H[0], u = H.pop(); if (H.length) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= u[0]) break; H[k] = H[c]; k = c; } H[k] = u; } return t; };
  g[da] = 0; su(h(da), da);
  while (H.length) {
    const i = giu()[1]; if (fatto[i]) continue; fatto[i] = 1; if (prima[i] >= 0) visti.push(prima[i], i);
    if (i === a) break;
    for (const e of R.vic[i]) { const c = g[i] + peso(R, i, e, modo); if (c < g[e.v]) { g[e.v] = c; prima[e.v] = i; arco[e.v] = e; su(c + h(e.v), e.v); } }
  }
  if (g[a] === Infinity) return null;
  const nodi = [a], archi = []; for (let i = a; i !== da; i = prima[i]) { archi.push(arco[i]); nodi.push(prima[i]); } archi.reverse(); nodi.reverse();
  return {...forma(R, nodi, archi), visti, modo};
}
function forma(R, nodi, archi) {
  const P = {KX: R.KX, nodi, archi, pts: nodi.map(i => [R.lon[i], R.lat[i]]), alt: nodi.map(i => R.alt[i]), cum: [0], tempi: [0], scale: 0, strisce: 0, sale: 0, scende: 0};
  archi.forEach((e, i) => { P.cum.push(P.cum[i] + e.m); P.tempi.push(P.tempi[i] + secondi(R, nodi[i], e)); if (e.k === 3 && archi[i - 1]?.k !== 3) P.scale++; });
  let fermo = P.alt[0]; for (const q of P.alt) { if (q > fermo + 3) { P.sale += q - fermo; fermo = q; } else if (q < fermo - 3) { P.scende += fermo - q; fermo = q; } }
  P.lungo = P.cum.at(-1); P.tempo = P.tempi.at(-1); P.passi = indicazioni(R, P); P.strisce = P.passi.filter(p => p.tipo === 'strisce').length;
  return P;
}
// più tratti di fila (uno per tappa) diventano un percorso solo; fermate = metri a cui sta ogni tappa, l'ultima è la meta
function unisci(R, tratti, nomi) {
  const P = {R, KX: R.KX, nodi: tratti[0].nodi.slice(0, 1), archi: [], pts: tratti[0].pts.slice(0, 1), alt: tratti[0].alt.slice(0, 1), cum: [0], tempi: [0], scale: 0, strisce: 0, sale: 0, scende: 0, passi: [], fermate: [], visti: tratti[0].visti, modo: tratti[0].modo};
  tratti.forEach((q, k) => {
    const s = P.cum.at(-1), t = P.tempi.at(-1);
    for (let i = 1; i < q.nodi.length; i++) { P.nodi.push(q.nodi[i]); P.archi.push(q.archi[i - 1]); P.pts.push(q.pts[i]); P.alt.push(q.alt[i]); P.cum.push(s + q.cum[i]); P.tempi.push(t + q.tempi[i]); }
    for (const v of ['scale', 'strisce', 'sale', 'scende']) P[v] += q[v];
    const fine = P.cum.at(-1); P.fermate.push(fine);
    for (const o of q.passi) if (o.tipo !== 'arrivo') P.passi.push({...o, s: o.s + s, fine: o.fine + s});
    const o = k < tratti.length - 1 ? {tipo: 'tappa', s: fine, fine, k, nome: nomi[k]} : {tipo: 'arrivo', s: fine, fine}; o.testo = testo(o); P.passi.push(o);
  });
  P.lungo = P.cum.at(-1); P.tempo = P.tempi.at(-1); return P;
}
// punto del percorso a s metri, e direzione guardando un po' prima e un po' dopo (le spezzate dei marciapiedi non contano)
function punto(P, s) {
  s = Math.max(0, Math.min(P.lungo, s)); let a = 1, b = P.cum.length - 1; while (a < b) { const m = (a + b) >> 1; if (P.cum[m] < s) a = m + 1; else b = m; }
  const t = (s - P.cum[a - 1]) / (P.cum[a] - P.cum[a - 1] || 1), p = P.pts[a - 1], q = P.pts[a]; return {p: [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], i: a - 1, t};
}
function verso(P, s0, s1) { const a = punto(P, s0).p, b = punto(P, s1).p; return gradi(Math.atan2((b[0] - a[0]) * P.KX, (b[1] - a[1]) * KY)); }

// Indicazioni. A piedi conta: dove si gira davvero (non ogni gomito del marciapiede), dove si attraversa, dove ci sono scale.
function indicazioni(R, P) {
  const {archi: A, cum: C, nodi: N} = P, L = P.cum.at(-1), out = [];
  const nomeDopo = s => { const c = new Map(); for (let i = 0; i < A.length; i++) { const m = Math.min(C[i + 1], s + 60) - Math.max(C[i], s); if (m > 0 && A[i].k !== 2 && A[i].nome) c.set(A[i].nome, (c.get(A[i].nome) || 0) + m); } let b = 0, v = 4; for (const [k, m] of c) if (m > v) { v = m; b = k; } return R.nomi[b]; };
  const gomito = (s0, s1 = s0) => giro180(verso(P, s1 + 1, Math.min(L, s1 + 14)) - verso(P, Math.max(0, s0 - 14), s0 - 1));
  // gruppi di tratti dello stesso tipo, uniti se in mezzo c'è poco (isola pedonale, pianerottolo)
  const gruppi = (ok, buco) => { const g = []; for (let i = 0; i < A.length; i++) if (ok(A[i])) { const u = g.at(-1); if (u && C[i] - u.b < buco) { u.b = C[i + 1]; u.e.push(A[i]); } else g.push({a: C[i], b: C[i + 1], e: [A[i]]}); } return g; };
  const strisce = gruppi(e => e.k === 2 && !(e.f & 128), 6), scale = gruppi(e => e.k === 3, 9);
  for (const g of scale) { let su = 0; for (const e of g.e) su += e.f & 32 ? e.m : e.f & 64 ? -e.m : 0; if (!su) su = punto2alt(P, g.b) - punto2alt(P, g.a); out.push({tipo: 'scale', s: g.a, fine: g.b, su: su >= 0, nome: nomeDopo(g.a)}); }
  // svolte agli incroci: quelle a pochi metri una dall'altra sono una svolta sola
  const sv = []; for (let i = 1; i < A.length; i++) { if (R.vic[N[i]].length < 3) continue; const s = C[i]; if (s < 8 || L - s < 8) continue; if (Math.abs(giro180(verso(P, s, Math.min(L, s + 10)) - verso(P, Math.max(0, s - 10), s))) > 32) { const u = sv.at(-1); if (u && s - u.b < 14) u.b = s; else sv.push({a: s, b: s}); } }
  for (const v of sv) {
    const ang = gomito(v.a, v.b); if (Math.abs(ang) < 35) continue;
    if (scale.some(g => v.a > g.a + 1 && v.b < g.b - 1)) continue;          // il giro delle rampe non si dice
    out.push({tipo: 'svolta', s: v.a, fine: v.b, ang, nome: nomeDopo(v.b)});
  }
  // anche la svolta proprio all'inizio della scala è una cosa sola
  for (const o of out.filter(o => o.tipo === 'scale')) { const i = out.findIndex(v => v.tipo === 'svolta' && Math.abs(v.s - o.s) < 9); if (i >= 0) { o.ang = out[i].ang; out.splice(i, 1); } }
  for (const g of strisce) {
    const grande = g.e.some(e => e.f & 3), nome = R.nomi[(g.e.find(e => e.nome) || {nome: 0}).nome], sem = g.e.some(e => e.f & 1);
    // una svolta sul bordo della strada e l'attraversamento sono la stessa cosa da fare
    const i = out.findIndex(o => o.tipo === 'svolta' && o.s <= g.b - 1 && o.fine >= g.a - 9); let ang = 0; if (i >= 0) { ang = out[i].ang; if (out[i].s < g.a + 4) out.splice(i, 1); else ang = 0; }
    if (!grande && !ang) continue;                                         // le stradine attraversate andando dritto non si dicono
    out.push({tipo: 'strisce', s: Math.max(0, g.a), fine: g.b, ang, nome, sem});
  }
  // strade grandi attraversate dove la mappa non ha le strisce disegnate come passaggio a parte
  const grossa = e => e.k === 5 || e.k === 6;
  for (let i = 1; i < A.length; i++) {
    if (grossa(A[i - 1]) || grossa(A[i]) || A[i - 1].k === 2 || A[i].k === 2) continue;
    const G = R.vic[N[i]].filter(grossa); if (G.length < 2 || strisce.some(g => g.a - 8 < C[i] && g.b + 8 > C[i])) continue;
    const j = out.findIndex(o => o.tipo === 'svolta' && Math.abs(o.s - C[i]) < 9); let ang = 0; if (j >= 0) { ang = out[j].ang; out.splice(j, 1); }
    if (out.some(o => o.tipo === 'strisce' && Math.abs(o.s - C[i]) < 14)) continue;
    out.push({tipo: 'strisce', s: Math.max(0, C[i] - 4), fine: C[i] + 4, ang, nome: R.nomi[G[0].nome], sem: false, senza: true});
  }
  out.sort((a, b) => a.s - b.s);
  out.push({tipo: 'arrivo', s: L, fine: L}); out.forEach(o => { o.testo = testo(o); });
  return out;
}
function punto2alt(P, s) { const q = punto(P, s); return P.alt[q.i] + (P.alt[q.i + 1] - P.alt[q.i]) * q.t; }
const inVia = n => n ? ' in ' + n : '';
function testo(o) {
  if (o.tipo === 'arrivo') return 'Sei arrivato'; if (o.tipo === 'tappa') return 'Tappa: ' + o.nome;
  if (o.tipo === 'scale') { const v = o.su ? 'ali le scale' : 'cendi le scale'; return Math.abs(o.ang || 0) > 45 ? `A ${o.ang > 0 ? 'destra' : 'sinistra'}, s${v}` : 'S' + v; }
  const lato = o.ang > 0 ? 'destra' : 'sinistra', a = Math.abs(o.ang || 0);
  if (o.tipo === 'strisce') return (a > 45 ? `A ${lato}, attraversa` : 'Attraversa') + (o.nome ? ' ' + o.nome : '') + (o.sem ? ' al semaforo' : '');
  return (a > 150 ? 'Torna indietro' : a > 60 ? 'Gira a ' + lato : 'Tieni la ' + lato) + inVia(o.nome);
}
// dove cammini adesso, a parole
function dove(R, P, s) {
  const e = P.archi[Math.min(P.archi.length - 1, punto(P, s).i)], n = R.nomi[e.nome];
  const tipo = e.f & 4 ? 'Sotto i portici' : e.f & 16 ? 'Sottopasso' : e.f & 8 ? 'Passaggio coperto' : e.k === 3 ? 'Scale' : e.k === 2 ? 'Strisce pedonali' : e.k === 1 ? 'Marciapiede' : e.k === 7 ? 'Ciclopedonale' : e.k === 6 ? 'Strada senza marciapiede' : '';
  return {via: n, tipo, attento: e.k === 6 || (e.k === 2 && !!(e.f & 2))};
}
// dove sei sul percorso: il punto più vicino fra s0 e s1, con un piccolo prezzo per chi si allontana da dove dovresti essere
function posizione(P, p, s0, s1, atteso) {
  let best = null;
  for (let i = 1; i < P.cum.length; i++) {
    if (P.cum[i] < s0) continue; if (i > 1 && P.cum[i - 1] >= s1) break;
    const a = P.pts[i - 1], b = P.pts[i], ax = (a[0] - p[1]) * P.KX, ay = (a[1] - p[0]) * KY, dx = (b[0] - a[0]) * P.KX, dy = (b[1] - a[1]) * KY;
    const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1))), s = P.cum[i - 1] + (P.cum[i] - P.cum[i - 1]) * t, d = Math.hypot(ax + t * dx, ay + t * dy), c = d + Math.abs(s - atteso) * .08;
    if (!best || c < best.c) best = {s, d, c};
  }
  return best;
}
const tempoA = (P, s) => { const q = punto(P, s); return P.tempi[q.i] + (P.tempi[q.i + 1] - P.tempi[q.i]) * q.t; };
return {PASSO, leggi, creaRete, aggancia, cerca, unisci, punto, verso, posizione, dove, tempoA, testo};
})();
if (typeof module !== 'undefined') module.exports = Piedi;
