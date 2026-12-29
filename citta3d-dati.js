// Lavora in un worker, così la mappa resta fluida: prende i riquadri della mappa attorno a un punto e prepara la città in 3D
// (muri e tetti, spigoli, alberi, distanze dalle strade). Il disegno è in citta3d.js.
/* global earcut, importScripts, luoghiDati, treniDati, caseItaliane */
importScripts('lib/earcut-2.2.4.min.js', 'campi-riquadri.js', 'luoghi-dati.js', 'treni-dati.js', 'case-italiane.js');
const RAGGIO = 1500, PX = 2.5, LATO = 2 * RAGGIO / PX, MAXD = 12, MAXPUNTI = 110000, ALB = 2 ** 21.5;   // metri, metri per punto, punti, metri, vertici di pianta, celle degli alberi per giro del mondo
const N14 = 16384, riquadri = new Map(), versi = new Map(), doppioni = new Set();   // versi: direzione dei solchi, per numero del campo
let mvtDecode = null;

const area = r => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return a; };
// bordo vero = lato del campo; gli altri sono i tagli fatti dal margine del riquadro
function campo(id, t, ll, E, tx, ty, N) {
  const taglio = (p, q) => [0, 1].some(i => p[i] === q[i] && (p[i] <= 0 || p[i] >= E));
  return {id, t, r: ll.map(l => l.map(p => [(tx + p[0] / E) / N, (ty + p[1] / E) / N])), veri: ll.map(l => l.slice(1).map((p, i) => !taglio(l[i], p))), a: ll.map(area), box: [tx / N, ty / N, (tx + 1) / N, (ty + 1) / N]};
}
// i campi visti dal satellite hanno bordi a scalini: si tolgono i punti che spostano il bordo di meno di tol
function liscia(l, tol) {
  const n = l.length - 1; if (n < 5) return l; let m = 0, dm = 0; for (let i = 1; i < n; i++) { const d = Math.hypot(l[i][0] - l[0][0], l[i][1] - l[0][1]); if (d > dm) { dm = d; m = i; } }
  const tieni = new Uint8Array(n + 1); tieni[0] = tieni[m] = tieni[n] = 1; const da = [[0, m], [m, n]];
  while (da.length) { const [a, b] = da.pop(), [ax, ay] = l[a], dx = l[b][0] - ax, dy = l[b][1] - ay, q = Math.hypot(dx, dy) || 1e-9; let k = 0, max = tol; for (let i = a + 1; i < b; i++) { const d = Math.abs((l[i][0] - ax) * dy - (l[i][1] - ay) * dx) / q; if (d > max) { max = d; k = i; } } if (k) { tieni[k] = 1; da.push([a, k], [k, b]); } }
  return l.filter((_, i) => tieni[i]);
}
const visti = new Map();
async function leggiVisti(k) {
  const [x, y] = k.split('/').map(Number), N = 2 ** campiRiquadri.ZOOM, b = await campiRiquadri.leggi(campiRiquadri.ZOOM, x, y), T = [];
  if (b) for (const L of mvtDecode(b)) if (L.name === 'fields') for (const f of L.feats) {
    if (f.type !== 3 || f.props.score < campiRiquadri.SICURO) continue;
    const ll = f.lines.filter(l => l.length > 3).map(l => liscia(l, 5)).filter(l => l.length > 3);   // 5 unità sono circa 4 metri, meno di un punto della foto (10 m)
    if (ll.length) T.push(campo(f.props.id, Math.floor(f.props['metrics:area']) % 4, ll, L.extent, x, y, N));
  }
  return T;
}
// un riquadro → coordinate mercatore (0-1): case, strade, verde e zone senza alberi
async function leggi(k, url) {
  const r = await fetch(url.replace('{z}', 14).replace('{x}', k.split('/')[0]).replace('{y}', k.split('/')[1]));
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const [tx, ty] = k.split('/').map(Number), T = {case: [], strade: [], verde: [], senza: [], campi: [], pieno: [], acqua: [], industria: [], binari: [], luoghi: luoghiDati.nuovo()};
  for (const L of mvtDecode(await r.arrayBuffer())) {
    if (!/^(building|transportation|landcover|landuse|park|water|poi|aeroway)$/.test(L.name)) continue;
    const m = l => l.map(p => [(tx + p[0] / L.extent) / N14, (ty + p[1] / L.extent) / N14]);
    for (const f of L.feats) {
      const c = f.props.class; luoghiDati.leggi(T.luoghi, L, f, m); treniDati.leggi(T.binari, L, f, tx, ty, N14);
      if (L.name === 'aeroway' && c === 'aerodrome' && f.type === 3) T.senza.push(f.lines.map(m));   // niente alberi attorno alle piste
      if (L.name === 'poi' || L.name === 'aeroway') continue;
      if (L.name === 'transportation') {
        if (f.type !== 2 || f.props.brunnel === 'tunnel') continue;
        const w = /motorway|trunk/.test(c) ? 15 : /primary|secondary/.test(c) ? 12 : c === 'tertiary' ? 10 : /^minor|busway/.test(c) ? 7 : 0;
        if (w) for (const l of f.lines) T.strade.push([w, m(l)]);
        continue;
      }
      if (f.type !== 3) continue;
      if (L.name === 'landuse' && c === 'industrial') T.industria.push(f.lines.map(m));
      if (L.name === 'water' && c !== 'swimming_pool') T.acqua.push(f.lines.map(m));
      if (L.name === 'landcover' ? /farmland|wood|wetland|grass/.test(c) : L.name === 'landuse' ? /residential|industrial|commercial|retail|cemetery|school|hospital|railway|quarry|stadium|pitch/.test(c) : L.name !== 'park') T.pieno.push(f.lines.map(m));
      const v = L.name === 'park' ? 2 : L.name === 'landcover' ? (c === 'wood' ? 3 : c === 'grass' ? (/park|garden/.test(f.props.subclass) ? 2 : 1) : 0) : 0;
      if (L.name === 'landcover' && c === 'farmland') {
        const t = f.props.subclass; T.campi.push(campo(f.id, t === 'vineyard' ? 4 : /orchard|plant_nursery/.test(t) ? 5 : Math.floor(f.id / 10) % 4, f.lines, L.extent, tx, ty, N14));
      }
      if (v) T.verde.push([v, f.lines.map(m)]);
      else if (L.name === 'water' || (L.name === 'landuse' && /pitch|playground|track|stadium|cemetery|quarry/.test(c))) T.senza.push(f.lines.map(m));
      else if (L.name === 'building' && !f.props.hide_3d) {   // case unite per altezza nello stesso oggetto: si separano per contorno esterno
        let cur = null;
        for (const l of f.lines) { const g = l.slice(0, -1); if (g.length < 3) continue; if (area(g) > 0) { 
          // vicino al confine la stessa casa sta in due riquadri: la tiene quello che ne contiene il centro, se nessuno l'ha tagliata
          let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of g) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
          const E = L.extent, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, fuori = mx < 0 || my < 0 || mx >= E || my >= E, M = E / 64; if (fuori && x0 > -M && y0 > -M && x1 < E + M && y1 < E + M) { cur = null; continue; }
          cur = {h: f.props.render_height || 5, r: [m(g)]}; T.case.push(cur); } else if (cur) cur.r.push(m(g)); }
      }
    }
  }
  caseItaliane.classifica(T.case, T.industria, tx, ty, N14);
  return T;
}

function prepara(cx, cy, K, TT, VV) {
  const X = p => (p[0] - cx) * K, Y = p => (cy - p[1]) * K;
  // ---- distanze dalle strade, fino a MAXD metri dal bordo
  const dist = new Uint8Array(LATO * LATO).fill(255);
  for (const T of TT) for (const [w, l] of T.strade) for (let i = 1; i < l.length; i++) {
    const ax = X(l[i - 1]), ay = Y(l[i - 1]), dx = X(l[i]) - ax, dy = Y(l[i]) - ay, L2 = dx * dx + dy * dy || 1e-9, m = w / 2 + MAXD;
    const x0 = Math.max(0, Math.floor((Math.min(ax, ax + dx) - m + RAGGIO) / PX)), x1 = Math.min(LATO - 1, Math.ceil((Math.max(ax, ax + dx) + m + RAGGIO) / PX));
    const y0 = Math.max(0, Math.floor((Math.min(ay, ay + dy) - m + RAGGIO) / PX)), y1 = Math.min(LATO - 1, Math.ceil((Math.max(ay, ay + dy) + m + RAGGIO) / PX));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = (x + .5) * PX - RAGGIO - ax, py = (y + .5) * PX - RAGGIO - ay, t = Math.max(0, Math.min(1, (px * dx + py * dy) / L2));
      const d = (Math.hypot(px - dx * t, py - dy * t) - w / 2) / MAXD * 255, k = y * LATO + x;
      if (d < dist[k]) dist[k] = d < 0 ? 0 : d;
    }
  }
  // ---- dove può stare un albero: verde vero, meno campi sportivi, acqua, case e strade
  const verdi = new Uint8Array(LATO * LATO);
  const riempi = (rs, v, verde = verdi) => {
    const P = rs.map(r => r.map(p => [(X(p) + RAGGIO) / PX, (Y(p) + RAGGIO) / PX]));
    let a = 1e9, b = -1e9; for (const p of P[0]) { a = Math.min(a, p[1]); b = Math.max(b, p[1]); }
    for (let y = Math.max(0, Math.ceil(a - .5)); y < Math.min(LATO, b - .5); y++) {
      const xs = []; for (const r of P) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] <= y + .5) !== (r[j][1] <= y + .5)) xs.push(r[i][0] + (y + .5 - r[i][1]) / (r[j][1] - r[i][1]) * (r[j][0] - r[i][0]));
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) { const da = Math.max(0, Math.ceil(xs[i] - .5)), fine = Math.min(LATO, xs[i + 1] - .5); for (let x = da; x < fine; x++) verde[y * LATO + x] = v; }
    }
  };
  for (const [v, r] of TT.flatMap(T => T.verde).sort((a, b) => a[0] - b[0])) riempi(r, v);
  for (const T of TT) { for (const r of T.senza) riempi(r, 0); for (const c of T.case) riempi(c.r, 0); }
  // ---- luoghi speciali (luoghi-dati.js)
  const chiuso = new Uint8Array(LATO * LATO); for (const T of TT) for (const c of T.case) riempi(c.r, 1, chiuso);
  const bagnato = new Uint8Array(LATO * LATO); for (const T of TT) for (const q of T.acqua) riempi(q, 1, bagnato);
  const cel = (x, y) => Math.floor((y + RAGGIO) / PX) * LATO + Math.floor((x + RAGGIO) / PX);
  const vicina = (x, y) => {   // strada più vicina: distanza dall'asse, larghezza, verso, e da che parte sta il punto
    let q = null; for (const T of TT) for (const [w, l] of T.strade) for (let i = 1; i < l.length; i++) {
      const ax = X(l[i - 1]), ay = Y(l[i - 1]), dx = X(l[i]) - ax, dy = Y(l[i]) - ay, L = Math.hypot(dx, dy); if (L < .1) continue;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L / L)), d = Math.hypot(ax + dx * t - x, ay + dy * t - y); if (q && d >= q.d) continue;
      const g = (x - ax) * -dy + (y - ay) * dx > 0 ? 1 : -1; q = {d, w, c: dx / L, s: dy / L, nx: -dy / L * g, ny: dx / L * g};
    } return q; };
  const luoghi = luoghiDati.prepara(TT.map(T => T.luoghi), TT.flatMap(T => T.case), {X, Y, RAGGIO, earcut, vicina, strada: (x, y) => dist[cel(x, y)] / 255 * MAXD, libero: (x, y) => !chiuso[cel(x, y)], acqua: (x, y) => !!bagnato[cel(x, y)],
    sgombra: (x, y, r) => { for (let b = -r; b <= r; b += PX) for (let a = -r; a <= r; a += PX) if (a * a + b * b <= r * r && Math.abs(x + a) < RAGGIO && Math.abs(y + b) < RAGGIO) verdi[cel(x + a, y + b)] = 0; }});
  // posizioni inventate ma sempre uguali: dipendono solo dalla cella del mondo
  const alberi = [], caso = (i, j, k) => { let h = Math.imul(i ^ k * 7919, 374761393) + Math.imul(j, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const r = RAGGIO / K;
  for (let j = Math.floor((cy - r) * ALB); j <= (cy + r) * ALB; j++) for (let i = Math.floor((cx - r) * ALB); i <= (cx + r) * ALB; i++) {
    const p = [(i + caso(i, j, 1) * .9) / ALB, (j + caso(i, j, 2) * .9) / ALB], x = X(p), y = Y(p), k = Math.floor((y + RAGGIO) / PX) * LATO + Math.floor((x + RAGGIO) / PX), g = verdi[k];
    if (!g || Math.abs(x) >= RAGGIO || Math.abs(y) >= RAGGIO || dist[k] < 60 || caso(i, j, 3) > [0, .18, .45, .62][g]) continue;
    alberi.push(x, y, 6 + caso(i, j, 4) * 6 + (g === 3 ? 2 : 0), Math.floor(caso(i, j, 5) * 99));
  }
  // ---- campi: solchi lungo il lato dominante, bordi e filari dei frutteti
  const cV = [], cI = [], solchi = [], perId = new Map();   // prima quelli del satellite, poi sopra quelli di OpenStreetMap
  // un campo del satellite che sta quasi tutto su qualcosa che OpenStreetMap conosce già (campo, bosco, paese, acqua) è un doppione: via
  const pieno = new Uint8Array(LATO * LATO), nascosti = []; if (VV.some(T => T.length)) for (const T of TT) for (const q of T.pieno) riempi(q, 1, pieno);
  for (const c of VV.flat()) {
    if (doppioni.has(c.id)) continue; let n = 0, tot = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    const P = c.r.map(l => l.map(p => [X(p), Y(p)])); for (const [x, y] of P[0]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x0 < -RAGGIO || y0 < -RAGGIO || x1 >= RAGGIO || y1 >= RAGGIO) continue;   // si giudica quando si vede tutto
    const S = Math.max(4, Math.sqrt((x1 - x0) * (y1 - y0) / 300));
    for (let y = y0 + S / 2; y < y1; y += S) for (let x = x0 + S / 2; x < x1; x += S) {
      let d = false; for (const l of P) for (let a = 0, b = l.length - 1; a < l.length; b = a++) if ((l[a][1] <= y) !== (l[b][1] <= y) && x < l[a][0] + (y - l[a][1]) / (l[b][1] - l[a][1]) * (l[b][0] - l[a][0])) d = !d;
      if (d) { tot++; n += pieno[Math.floor((y + RAGGIO) / PX) * LATO + Math.floor((x + RAGGIO) / PX)]; }
    }
    if (tot && n / tot > .4) doppioni.add(c.id);
  }
  for (const T of VV) for (const c of T) {
    if (doppioni.has(c.id)) { nascosti.push(c.id); continue; }
    let q = perId.get(c.id); if (!q) perId.set(c.id, q = []); q.push(c); }
  for (const T of TT) for (const c of T.campi) { let q = perId.get(c.id); if (!q) perId.set(c.id, q = []); q.push(c); }
  const bordo = c => c.r.forEach((l, k) => l.slice(1).forEach((p, i) => {
    if (!c.veri[k][i]) return; const ax = X(l[i]), ay = Y(l[i]), dx = X(p) - ax, dy = Y(p) - ay, q = Math.hypot(dx, dy); if (q < .1) return;
    const nx = dy / q * 2.4, ny = -dx / q * 2.4, b = cV.length / 5; for (const [x, y] of [[ax, ay], [ax + nx, ay + ny], [ax + dx, ay + dy], [ax + dx + nx, ay + dy + ny]]) cV.push(x, y, 0, 0, 6);
    cI.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
  }));
  let nVisti = -1;   // da quale indice cominciano i campi di OpenStreetMap: si disegnano in due riprese
  for (const [id, pezzi] of perId) {
    if (!pezzi.some(c => c.r[0].some(p => Math.abs(X(p)) < RAGGIO * 1.3 && Math.abs(Y(p)) < RAGGIO * 1.3))) continue;
    if (nVisti < 0 && typeof id === 'number') nVisti = cI.length;
    let o = versi.get(id);
    if (!o) {
      const h = new Float64Array(36); let gx = 0, gy = 0;   // quanti metri di bordo per ogni direzione, a passi di 5 gradi
      const lati = pezzi.flatMap(c => c.r.flatMap((l, k) => l.slice(1).flatMap((p, i) => c.veri[k][i] ? [[X(p) - X(l[i]), Y(p) - Y(l[i])]] : [])));
      for (const [x, y] of lati) h[(Math.round(Math.atan2(y, x) / Math.PI * 36) + 72) % 36] += Math.hypot(x, y);
      let b = 0; const somma = i => h[i] + .6 * (h[(i + 1) % 36] + h[(i + 35) % 36]); for (let i = 1; i < 36; i++) if (somma(i) > somma(b)) b = i;
      for (const [x, y] of lati) { const a = Math.atan2(y, x), d = Math.cos(2 * (a - b * Math.PI / 36)); if (d > .94) { const l = Math.hypot(x, y); gx += Math.cos(2 * a) * l; gy += Math.sin(2 * a) * l; } }
      o = {a: Math.atan2(gy, gx) / 2, p: pezzi[0].r[0][0]}; versi.set(id, o);   // si tiene: ricaricando i dati i solchi non si spostano
    }
    const cs = Math.cos(o.a), sn = Math.sin(o.a), ox = X(o.p), oy = Y(o.p);
    const punto = (x, y, t) => { cV.push(x, y, -(x - ox) * sn + (y - oy) * cs, (x - ox) * cs + (y - oy) * sn, t); return cV.length / 5 - 1; };
    for (const c of pezzi) {
      let piatti = [], buchi = [];
      const chiudi = () => { if (!piatti.length) return; const b = cV.length / 5; for (let i = 0; i < piatti.length; i += 2) punto(piatti[i], piatti[i + 1], c.t); for (const i of earcut(piatti, buchi)) cI.push(b + i); piatti = []; buchi = []; };
      c.r.forEach((l, k) => { if (l.length < 4) return; if (c.a[k] > 0) chiudi(); else if (piatti.length) buchi.push(piatti.length / 2); else return; for (const p of l.slice(0, -1)) piatti.push(X(p), Y(p)); }); chiudi();
    }
    pezzi.forEach(bordo);
    if (pezzi[0].t !== 5) for (const c of pezzi) {   // le stesse righe come linee: servono solo sui rilievi, dove si stendono sul terreno
      const P = c.r.map(l => l.map(p => { const x = X(p) - ox, y = Y(p) - oy; return [-x * sn + y * cs, x * cs + y * sn]; })), S = c.t === 4 ? 7 : 12;
      const b0 = (c.box[0] - cx) * K, b1 = (c.box[2] - cx) * K, h0 = (cy - c.box[3]) * K, h1 = (cy - c.box[1]) * K, A = [Math.max(b0, -RAGGIO), Math.max(h0, -RAGGIO)], B = [Math.min(b1, RAGGIO), Math.min(h1, RAGGIO)];   // i riquadri si sovrappongono: ognuno il suo
      let u0 = 1e9, u1 = -1e9; for (const p of P[0]) { u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); }
      for (let i = Math.ceil(u0 / S); i * S < u1; i++) {
        const u = i * S, vs = []; for (const l of P) for (let a = 0, b = l.length - 1; a < l.length; b = a++) if ((l[a][0] <= u) !== (l[b][0] <= u)) vs.push(l[a][1] + (u - l[a][0]) / (l[b][0] - l[a][0]) * (l[b][1] - l[a][1]));
        vs.sort((a, b) => a - b);
        for (let q = 0; q + 1 < vs.length; q += 2) {
          let v0 = vs[q] + 2.5, v1 = vs[q + 1] - 2.5; const o0 = [ox - u * sn, oy + u * cs], d = [cs, sn];
          for (const k of [0, 1]) { if (Math.abs(d[k]) < 1e-6) { if (o0[k] < A[k] || o0[k] > B[k]) v1 = -1e9; continue; } const p = (A[k] - o0[k]) / d[k], g = (B[k] - o0[k]) / d[k]; v0 = Math.max(v0, Math.min(p, g)); v1 = Math.min(v1, Math.max(p, g)); }
          if (v1 - v0 > 1) solchi.push(o0[0] + v0 * cs, o0[1] + v0 * sn, o0[0] + v1 * cs, o0[1] + v1 * sn, c.t === 4 ? 0 : typeof id === 'number' ? 1 : 2);
        }
      }
    }
    if (pezzi[0].t === 5) for (const c of pezzi) {   // frutteto: alberi in fila ogni 9 metri
      const P = c.r.map(l => l.map(p => [X(p), Y(p)])), U = P[0].map(([x, y]) => [-(x - ox) * sn + (y - oy) * cs, (x - ox) * cs + (y - oy) * sn]), S = 9;
      const [u0, u1, v0, v1] = [[0, Math.min], [0, Math.max], [1, Math.min], [1, Math.max]].map(([i, f]) => U.reduce((a, p) => f(a, p[i]), U[0][i]));
      for (let i = Math.ceil(u0 / S); i * S < u1; i++) for (let j = Math.ceil(v0 / S); j * S < v1; j++) {
        const u = i * S, v = j * S, x = ox - u * sn + v * cs, y = oy + u * cs + v * sn; if (Math.abs(x) >= RAGGIO || Math.abs(y) >= RAGGIO) continue;
        const m = [cx + x / K, cy - y / K]; if (m[0] < c.box[0] || m[0] >= c.box[2] || m[1] < c.box[1] || m[1] >= c.box[3]) continue;   // i riquadri si sovrappongono: niente doppioni
        let d = false; for (const l of P) for (let a = 0, b = l.length - 1; a < l.length; b = a++) if ((l[a][1] <= y) !== (l[b][1] <= y) && x < l[a][0] + (y - l[a][1]) / (l[b][1] - l[a][1]) * (l[b][0] - l[a][0])) d = !d;
        if (d && dist[Math.floor((y + RAGGIO) / PX) * LATO + Math.floor((x + RAGGIO) / PX)] > 60) alberi.push(x, y, 5 + caso(i, j, 6), Math.floor(caso(i, j, 5) * 99));
      }
    }
  }
  // ---- case, dalle più vicine: se la città è fittissima ci si ferma a MAXPUNTI
  let CC = [];
  for (const T of TT) for (const c of T.case) { if (luoghi.via.has(c)) continue; const q = c.r[0], x = X(q[0]), y = Y(q[0]), d = Math.hypot(x, y); if (d < RAGGIO) CC.push([d, c]); }
  CC.sort((a, b) => a[0] - b[0]);
  let punti = 0, fin = CC.length; for (let i = 0; i < CC.length; i++) { for (const q of CC[i][1].r) punti += q.length; if (punti > MAXPUNTI || i >= 65000) { fin = i; break; } }
  const oltre = fin < CC.length ? CC[fin][0] : RAGGIO; CC = CC.slice(0, fin);
  // tutto in numeri da 16 bit, metà memoria: vedi SCALE in citta3d.js per le unità
  // per vertice: x, y, 0 base / 1 cima del muro / 1 + metri sopra la cima, altezza, normale x, y (lunga 1 = muro, 0 = tetto piano, in mezzo = falda), metri lungo il lato, numero della casa
  const V = [], I = [], S = [], bordi = [], info = [], aspetto = new Uint8Array(256 * 256 * 4), CI = caseItaliane;
  CC.forEach(([dal, c], id) => {
    const i0 = I.length, q0 = bordi.length, h = (c.alta - 2) / 2, t = c.tipo; let sx = 0, sy = 0;   // h: l'altezza che gli shader raddoppiano
    const R = c.r.map(q => q.map(p => [X(p), Y(p)])), v = (x, y, z, nx, ny, u) => { V.push(x * 16, y * 16, z * 256, h * 256, nx * 32767, ny * 32767, Math.min(u, 1000) * 32, id); return V.length / 8 - 1; };
    const mx = X([c.cx, 0]), my = Y([0, c.cy]); aspetto.set([t * 10 + c.tetto, c.piani, c.tinta, c.persiane], id * 4);
    const piano = (rs, z) => { const piatti = [], buchi = [], b = V.length / 8; for (const q of rs) { if (piatti.length) buchi.push(piatti.length / 2); for (const p of q) { piatti.push(p[0], p[1]); v(p[0], p[1], 1 + z, 0, 0, 0); } } for (const i of earcut(piatti, buchi)) I.push(b + i); };
    const falda = (a, b, p, q, za, zp) => {   // a-b in basso, p-q in alto
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < .05) return; const ex = dx / l, ey = dy / l, largo = Math.max(.05, (p[0] - a[0]) * ey - (p[1] - a[1]) * ex), s = (zp - za) / Math.hypot(largo, zp - za);
      const n = [a, b, p, q].map((k, i) => v(k[0], k[1], 1 + (i < 2 ? za : zp), -ey * s, ex * s, (k[0] - mx) * ex + (k[1] - my) * ey)); I.push(n[0], n[1], n[2], n[1], n[3], n[2]);
    };
    const scatola = (x, y, a, b, cs, sn, z0, z1) => {   // camino, vano scale
      const P = [[-a, -b], [-a, b], [a, b], [a, -b]].map(([p, q]) => [x + p * cs - q * sn, y + p * sn + q * cs]);
      P.forEach((p, i) => { const q = P[(i + 1) % 4], l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l, n = [v(...p, 1 + z0, nx, ny, 0), v(...q, 1 + z0, nx, ny, l), v(...p, 1 + z1, nx, ny, 0), v(...q, 1 + z1, nx, ny, l)]; I.push(n[0], n[1], n[2], n[1], n[3], n[2]); });
      piano([P], z1);
    };
    // il lato più lungo dà la direzione a camini, vani scale e colmo
    const Q = CI.pulisci(R[0]); let cs = 1, sn = 0, lungo = 0; Q.forEach((p, i) => { const q = Q[(i + 1) % Q.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > lungo) { lungo = l; cs = (q[0] - p[0]) / l; sn = (q[1] - p[1]) / l; } });
    let falde = false; const dentro = CI.dentro(R, mx, my);
    if (c.tetto === CI.COPPI) {
      const pend = t === CI.VILLA ? .5 : t === CI.BOX ? .4 : t === CI.CENTRO ? .42 : .34, gr = t === CI.VILLA ? .8 : t === CI.BOX ? .3 : t === CI.CENTRO ? .45 : .7;
      const lat = Q.map((p, i) => Math.hypot(Q[(i + 1) % Q.length][0] - p[0], Q[(i + 1) % Q.length][1] - p[1]));
      if (R.length === 1 && Q.length === 4 && t !== CI.CONDOMINIO && c.persiane % 5 < 3 && Math.abs(lat[0] - lat[2]) < 1.5 && Math.abs(lat[1] - lat[3]) < 1.5) {   // a capanna: due falde e due timpani
        const k = lat[0] + lat[2] > lat[1] + lat[3] ? 0 : 1, [A, B, C, E] = [0, 1, 2, 3].map(i => Q[(i + k) % 4]), m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], M1 = m(B, C), M2 = m(E, A), z = lat[1 - k] / 2 * pend;
        const ax = (M1[0] - M2[0]) / lat[k], ay = (M1[1] - M2[1]) / lat[k], g = gr * .6, f = 1 + 2 * gr / lat[1 - k], sp = (p, m, d) => [m[0] + (p[0] - m[0]) * f + ax * d, m[1] + (p[1] - m[1]) * f + ay * d], co = (m, d) => [m[0] + ax * d, m[1] + ay * d];
        falda(sp(A, M2, -g), sp(B, M1, g), co(M2, -g), co(M1, g), -gr * pend, z); falda(sp(C, M1, g), sp(E, M2, -g), co(M1, g), co(M2, -g), -gr * pend, z);
        for (const [p, q, m, d] of [[B, C, M1, 1], [E, A, M2, -1]]) I.push(v(...p, 1, ax * d, ay * d, 0), v(...q, 1, ax * d, ay * d, lat[1 - k]), v(...m, 1 + z, ax * d, ay * d, lat[1 - k] / 2));
        falde = true;
      } else falde = CI.falde(R, pend, gr, falda, piano);
      if (falde && dal < 600 && dentro && t !== CI.BOX) { const n = t === CI.VILLA ? 1 : c.m2 > 250 ? 2 : 1; for (let i = 0; i < n; i++) { const o = (i ? -1 : 1) * Math.min(lungo * .24, 7), x = mx + cs * o, y = my + sn * o; if (CI.dentro(R, x, y)) scatola(x, y, .55, .4, cs, sn, 0, pend * Math.min(5, c.m2 / lungo / 2) + 1.5); } }
    }
    if (!falde) {
      if (c.tetto === CI.COPPI) aspetto[id * 4] = t * 10 + CI.PIANO;
      piano(R, 0);
      if (t === CI.CONDOMINIO && dentro && c.m2 > 150) { const o = lungo > 34 ? lungo * .25 : 0; for (const k of o ? [-1, 1] : [0]) { const x = mx + cs * o * k, y = my + sn * o * k; if (CI.dentro(R, x, y)) scatola(x, y, 3, 2.2, cs, sn, 0, 3.6); } }   // vano scale e ascensore
    }
    R.forEach((q, k) => {
      let u = 0;
      q.forEach(([ax, ay], i) => {
        const [bx, by] = q[(i + 1) % q.length], [px, py] = q[(i + q.length - 1) % q.length], l = Math.hypot(bx - ax, by - ay);
        if (!k) { sx += ax; sy += ay; bordi.push(ax, ay); for (let s = 12; s < l - 4; s += 12) bordi.push(ax + (bx - ax) * s / l, ay + (by - ay) * s / l); }
        if (l < .05) return;
        const cl = Math.hypot(ax - px, ay - py) || 1, gira = ((ax - px) * (bx - ax) + (ay - py) * (by - ay)) / cl / l < .9; if (gira) u = 0;   // le finestre ripartono da ogni spigolo
        const nx = -(by - ay) / l, ny = (bx - ax) / l, b = V.length / 8;   // verso l'esterno (i contorni girano in senso orario)
        v(ax, ay, 0, nx, ny, u); v(bx, by, 0, nx, ny, u + l); v(ax, ay, 1, nx, ny, u); v(bx, by, 1, nx, ny, u + l); u += l;
        I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); if (!falde) S.push(b + 2, b + 3);
        if (gira) S.push(b, b + 2);   // spigolo verticale solo dove il muro gira davvero
      });
    });
    const n = R[0].length, x = sx / n, y = sy / n; let raggio = 0;
    for (let i = q0; i < bordi.length; i += 2) raggio = Math.max(raggio, Math.hypot(bordi[i] - x, bordi[i + 1] - y));
    info.push(x, y, h, raggio, i0, I.length - i0, q0, bordi.length);
  });
  delete luoghi.via;
  return {aspetto, binari: treniDati.prepara(TT.flatMap(T => T.binari), {X, Y}), luoghi, nascosti, solchi: new Float32Array(solchi), nVisti: nVisti < 0 ? cI.length : nVisti, campiV: new Float32Array(cV), campiI: new Uint32Array(cI), cx, cy, K, RAGGIO, PX, LATO, MAXD, oltre, dist, alberi: new Float32Array(alberi), V: Int16Array.from(V, Math.round), I: new Uint32Array(I), S: new Uint32Array(S), bordi: new Float32Array(bordi), info: new Float32Array(info)};
}

let ultimo = 0;
self.onmessage = async e => {
  const {n, cx, cy, url, codice} = e.data;
  if (codice) { mvtDecode = (0, eval)('(' + codice + ')'); return; }   // la funzione dell'app, per non tenerne due copie
  ultimo = n;
  try {
    const lat = Math.atan(Math.sinh(Math.PI * (1 - 2 * cy))), K = 40075016.686 * Math.cos(lat), r = RAGGIO / K, ks = [];
    for (let x = Math.floor((cx - r) * N14); x <= (cx + r) * N14; x++) for (let y = Math.floor((cy - r) * N14); y <= (cy + r) * N14; y++) ks.push(x + '/' + y);
    const TT = await Promise.all(ks.map(async k => { let T = riquadri.get(k); if (!T) { T = await leggi(k, url); } riquadri.delete(k); riquadri.set(k, T); return T; }));
    const N = 2 ** campiRiquadri.ZOOM, vs = []; for (let x = Math.floor((cx - r) * N); x <= (cx + r) * N; x++) for (let y = Math.floor((cy - r) * N); y <= (cy + r) * N; y++) vs.push(x + '/' + y);
    // se il satellite non risponde la mappa si disegna lo stesso, senza quei campi
    const VV = await Promise.all(vs.map(async k => { let T = visti.get(k); if (!T) try { T = await Promise.race([leggiVisti(k), new Promise((_, no) => setTimeout(no, 4000))]); } catch (_) { return []; } visti.delete(k); visti.set(k, T); return T; }));
    while (visti.size > 9) visti.delete(visti.keys().next().value);
    while (riquadri.size > 16) riquadri.delete(riquadri.keys().next().value);
    if (n !== ultimo) return;   // nel frattempo ti sei spostato: vale la richiesta nuova
    const d = prepara(cx, cy, K, TT, VV); d.n = n;
    self.postMessage(d, [d.aspetto.buffer, d.dist.buffer, d.alberi.buffer, d.V.buffer, d.I.buffer, d.S.buffer, d.bordi.buffer, d.info.buffer, d.campiV.buffer, d.solchi.buffer, d.campiI.buffer, d.luoghi.V.buffer, d.luoghi.I.buffer, ...d.luoghi.M.map(a => a.buffer)]);
  } catch (err) { self.postMessage({n, errore: String(err && err.message || err)}); }
};
