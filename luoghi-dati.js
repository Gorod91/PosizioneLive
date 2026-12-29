// Luoghi speciali della mappa 3D: decide cosa disegnare e dove. Gira nel worker di citta3d-dati.js; il disegno è in luoghi.js.
// Dove stanno i luoghi e che forma hanno viene da OpenStreetMap (gli stessi riquadri della mappa). Croci, righe dei posti
// auto, barche e tende sono messe da noi con una regola fissa: danno l'idea del posto, non ne sono la pianta esatta.
/* exported luoghiDati */
const luoghiDati = (() => {
  // tipi dei disegni a terra e dei modelli: gli stessi numeri sono in luoghi.js
  const T = {TINTA: 0, CALCIO: 1, TENNIS: 2, BASKET: 3, PALLAVOLO: 4, POSTO: 5, BINARIO: 6, PISTA: 7, RULLAGGIO: 8, CAMPO: 9, TESTATA: 10, PISCINA: 11, CIMITERO: 12, CAVA: 13, FAIRWAY: 14, GREEN: 15, SABBIA: 16, LAGHETTO: 17, AIUOLA: 18};
  const COLORI = {atletica: 1, giochi: 2};
  const MODELLI = ['croce', 'ospedale', 'scivolo', 'altalena', 'pompa', 'porta', 'retetennis', 'retevolley', 'canestro', 'rugby', 'aereo', 'barca', 'tenda', 'casello', 'ghiaia', 'bandierina', 'escavatore', 'camion', 'nastro', 'fiorerosso', 'fiorebianco', 'fioreviola'];
  const nuovo = () => ({sport: new Map(), zone: [], corsie: [], binari: [], piste: [], moli: [], punti: []});

  // un oggetto del riquadro, se riguarda i luoghi (chiamata per ogni oggetto letto)
  function leggi(R, L, f, m) {
    const p = f.props, c = p.class, s = p.subclass || '';
    if (L.name === 'poi') {
      if (c === 'pitch') R.sport.set(f.id, s);
      const t = c === 'hospital' && s === 'hospital' ? 'ospedale' : c === 'fuel' && s === 'fuel' ? 'benzina' : c === 'playground' ? 'giochi' : s === 'camp_site' ? 'campeggio' : '';   // i caselli ('casello') restano fuori finché il numero di porte non è quello vero
      if (t && f.lines[0]) R.punti.push({t, id: f.id, p: m(f.lines[0])[0]});
    } else if (L.name === 'landuse' && f.type === 3 && /^(cemetery|pitch|track|playground|hospital|quarry)$/.test(c)) R.zone.push({t: c, id: f.id, r: f.lines.map(m)});
    else if (L.name === 'landcover' && f.type === 3 && s === 'flowerbed') R.zone.push({t: 'aiuola', id: f.id, r: f.lines.map(m)});
    else if (f.type === 3 && ((L.name === 'water' && c === 'swimming_pool') || s === 'golf_course')) R.zone.push({t: s || c, id: f.id, r: f.lines.map(m)});
    else if (L.name === 'transportation' && f.type === 2 && c === 'pier') for (const l of f.lines) R.moli.push(m(l));
    else if (L.name === 'aeroway' && f.type === 2 && /^(runway|taxiway)$/.test(c)) for (const l of f.lines) R.piste.push({t: c, ref: p.ref || f.id, l: m(l)});
    else if (L.name === 'transportation' && f.type === 2 && p.brunnel !== 'tunnel') {
      if (p.service === 'parking_aisle') for (const l of f.lines) R.corsie.push(m(l));
      else if (c === 'rail' || (c === 'transit' && s !== 'subway')) for (const l of f.lines) R.binari.push(m(l));
    }
  }

  // rettangolo più piccolo che contiene i punti: centro, versi e mezze misure (a la più lunga)
  function rettangolo(P) {
    let best = null;
    for (let g = 0; g < 90; g += 1) {
      const c = Math.cos(g * Math.PI / 180), s = Math.sin(g * Math.PI / 180); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
      for (const [x, y] of P) { const u = x * c + y * s, v = -x * s + y * c; if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v; }
      const A = (u1 - u0) * (v1 - v0); if (!best || A < best.A) best = {A, c, s, u0, u1, v0, v1};
    }
    let {c, s, u0, u1, v0, v1} = best; const u = (u0 + u1) / 2, v = (v0 + v1) / 2, x = u * c - v * s, y = u * s + v * c;
    let a = (u1 - u0) / 2, b = (v1 - v0) / 2; if (b > a) { [a, b] = [b, a]; [c, s] = [-s, c]; }
    return {x, y, a, b, c, s, A: best.A};
  }
  const area = r => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return Math.abs(a / 2); };
  const dentro = (x, y, R) => { let d = false; for (const l of R) for (let a = 0, b = l.length - 1; a < l.length; b = a++) if ((l[a][1] <= y) !== (l[b][1] <= y) && x < l[a][0] + (y - l[a][1]) / (l[b][1] - l[a][1]) * (l[b][0] - l[a][0])) d = !d; return d; };

  // E: misure e aiuti di citta3d-dati.js (X, Y in metri, dist dalle strade, libero(x, y) = niente case né acqua)
  function prepara(RR, case_, E) {
    const {X, Y, RAGGIO, strada, earcut} = E, V = [], I = [], M = MODELLI.map(() => []), via = new Set();
    const metri = l => l.map(p => [X(p), Y(p)]), qui = (x, y, m = 0) => Math.abs(x) < RAGGIO - m && Math.abs(y) < RAGGIO - m;
    const LIBERI = {bandierina: 11, pompa: 9, tenda: 6, casello: 8, fiorerosso: 5, fiorebianco: 5, fioreviola: 5};   // metri senza alberi attorno
    const modello = (k, x, y, z, sx, h, rot, sy = sx) => { M[MODELLI.indexOf(k)].push(x, y, z, sx, sy, h, rot); if (LIBERI[k]) E.sgombra(x, y, LIBERI[k]); };
    // rettangolo a terra: u lungo c,s e v di traverso, in metri dal centro
    const acque = [];   // centri di piscine e laghetti
    const lastra = (x, y, c, s, a, b, t, k = 0, u0 = 0) => {
      if (t === T.PISCINA || t === T.LAGHETTO) acque.push(x, y);
      const nu = Math.max(1, Math.ceil(a / 12)), nv = Math.max(1, Math.ceil(b / 12)), i = V.length / 7;   // a pezzi, perché coi rilievi segua il terreno
      for (let q = 0; q <= nv; q++) for (let p = 0; p <= nu; p++) { const u = (p / nu * 2 - 1) * a, v = (q / nv * 2 - 1) * b; V.push(x + c * u - s * v, y + s * u + c * v, u0 + u, v, a, b, t * 16 + k); }
      for (let q = 0; q < nv; q++) for (let p = 0; p < nu; p++) { const n = i + q * (nu + 1) + p; I.push(n, n + 1, n + nu + 1, n + 1, n + nu + 2, n + nu + 1); }
    };
    const tinta = (r, k) => {   // zona piena di un colore; i contorni che girano al contrario sono buchi
      let piatti = [], buchi = [];
      const chiudi = () => { const i = V.length / 7; for (let j = 0; j < piatti.length; j += 2) V.push(piatti[j], piatti[j + 1], 0, 0, 1, 1, k); const q = earcut(piatti, buchi), da = []; for (let j = 0; j < q.length; j += 3) da.push([i + q[j], i + q[j + 1], i + q[j + 2]]);
        const meta = new Map(), mezzo = (a, b) => { const n = a < b ? a + '_' + b : b + '_' + a; let o = meta.get(n); if (o == null) { o = V.length / 7; V.push((V[a * 7] + V[b * 7]) / 2, (V[a * 7 + 1] + V[b * 7 + 1]) / 2, 0, 0, 1, 1, k); meta.set(n, o); } return o; };
        while (da.length) {   // triangoli grandi divisi a metà sul lato lungo: coi rilievi seguono il terreno
          let [a, b, c] = da.pop(); const l = (p, q) => Math.hypot(V[p * 7] - V[q * 7], V[p * 7 + 1] - V[q * 7 + 1]), A = l(a, b), B = l(b, c), C = l(c, a), m = Math.max(A, B, C); if (m === B) [a, b, c] = [b, c, a]; else if (m === C) [a, b, c] = [c, a, b];
          if (m > 40 && V.length < 6e5) { const o = mezzo(a, b); da.push([a, o, c], [o, b, c]); } else I.push(a, b, c);
        } piatti = []; buchi = []; };
      const segno = l => { let a = 0; for (let i = 0, j = l.length - 1; i < l.length; j = i++) a += l[j][0] * l[i][1] - l[i][0] * l[j][1]; return a; }, primo = Math.sign(segno(r[0].map(p => [X(p), Y(p)])));
      for (const l of r.map(metri)) { if (l.length < 4) continue; if (Math.sign(segno(l)) === primo) chiudi(); else buchi.push(piatti.length / 2); for (const q of l.slice(0, -1)) piatti.push(...q); } chiudi();
    };
    // zona a griglia: ogni punto sa quanti metri è dentro il bordo vero (non i tagli dei riquadri). Serve a muretti e gradoni
    const orlata = (z, t) => {
      const lati = []; for (const r of z.P) for (const l of r) for (let i = 1; i < l.length; i++) { const [ax, ay] = l[i - 1], [bx, by] = l[i], L = Math.hypot(bx - ax, by - ay); if (L < .05) continue; const mx = (ax + bx) / 2, my = (ay + by) / 2, nx = (by - ay) / L * .6, ny = -(bx - ax) / L * .6; if (z.P.length === 1 || !(inZona(z, mx + nx, my + ny) && inZona(z, mx - nx, my - ny))) lati.push([ax, ay, bx - ax, by - ay]); }
      const {x, y} = z.R, m = Math.max(z.R.a, z.R.b) * 1.05 + 4; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const r of z.P) for (const [a, b] of r[0]) { x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }
      const S = Math.max(3, Math.sqrt((x1 - x0) * (y1 - y0) / 5000)), nx = Math.ceil((x1 - x0) / S) + 2, ny = Math.ceil((y1 - y0) / S) + 2, i0 = V.length / 7, D = new Float32Array((nx + 1) * (ny + 1));
      for (let j = 0, k = 0; j <= ny; j++) for (let i = 0; i <= nx; i++, k++) { const px = x0 + (i - 1) * S, py = y0 + (j - 1) * S; let d = 1e9; for (const [ax, ay, dx, dy] of lati) { const f = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))), ex = ax + dx * f - px, ey = ay + dy * f - py, q = ex * ex + ey * ey; if (q < d) d = q; } d = Math.sqrt(d); if (!inZona(z, px, py)) d = -d; D[k] = d; V.push(px, py, d, 0, px - x, py - y, t * 16); }
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * (nx + 1) + i, q = [k, k + 1, k + nx + 1, k + nx + 2]; if (q.every(n => D[n] < 0)) continue; const n = q.map(v => v + i0); I.push(n[0], n[1], n[2], n[1], n[3], n[2]); }
      return D;
    };
    // nastro lungo una linea, con i metri percorsi (servono a traversine e strisce); tagliato dove passa una strada
    const nastro = (P, b, t, taglia) => { let u = 0; for (let i = 1; i < P.length; i++) {
      const [ax, ay] = P[i - 1], dx = P[i][0] - ax, dy = P[i][1] - ay, L = Math.hypot(dx, dy); if (L < .05) continue; const n = taglia ? Math.ceil(L / 6) : 1;
      for (let j = 0, da = -1; j <= n; j++) { const f = (j + .5) / n, ok = j < n && qui(ax + dx * f, ay + dy * f) && (!taglia || strada(ax + dx * f, ay + dy * f) > 1); if (ok && da < 0) da = j; if (!ok && da >= 0) { const f0 = da / n, f1 = j / n, m = (f0 + f1) / 2; lastra(ax + dx * m, ay + dy * m, dx / L, dy / L, L * (f1 - f0) / 2, b, t, 0, u + L * m); da = -1; } }
      u += L; } };

    const sport = new Map(RR.flatMap(R => [...R.sport])), zone = new Map(), punti = new Map();
    for (const z of RR.flatMap(R => R.zone)) { const k = z.t + z.id; if (!zone.has(k)) zone.set(k, {...z, pezzi: []}); zone.get(k).pezzi.push(z.r); }   // lo stesso posto può stare in più riquadri
    for (const p of RR.flatMap(R => R.punti)) { const x = X(p.p), y = Y(p.p); if (qui(x, y, 20)) punti.set(p.t + p.id, {t: p.t, x, y}); }
    const Z = [...zone.values()].map(z => ({...z, P: z.pezzi.map(r => r.map(metri))})).map(z => ({...z, R: rettangolo(z.P.flatMap(r => r[0]))})).filter(z => qui(z.R.x, z.R.y));
    const inZona = (z, x, y) => z.P.some(r => dentro(x, y, r));

    // ---- piste e binari
    const fatte = new Set();
    for (const p of RR.flatMap(R => R.piste)) nastro(metri(p.l), p.t === 'runway' ? 23 : 8, p.t === 'runway' ? T.PISTA : T.RULLAGGIO);
    const capi = new Map(); for (const p of RR.flatMap(R => R.piste)) if (p.t === 'runway') { const q = capi.get(p.ref) || []; q.push(...metri(p.l)); capi.set(p.ref, q); }
    for (const P of capi.values()) {   // strisce delle testate, ai due capi della pista
      const lontano = o => P.reduce((a, p) => Math.hypot(p[0] - o[0], p[1] - o[1]) > Math.hypot(a[0] - o[0], a[1] - o[1]) ? p : a, P[0]), A = lontano(P[0]), B = lontano(A), L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < 400) continue;
      const c = (B[0] - A[0]) / L, n = (B[1] - A[1]) / L, k = L > 1400 ? 1.7 : .8, g0 = qui(A[0], A[1], 60) ? [A, 1] : [B, -1]; if (qui(g0[0][0], g0[0][1], 60)) modello('aereo', g0[0][0] + c * g0[1] * 85, g0[0][1] + n * g0[1] * 85, 0, k, k, Math.atan2(n * g0[1], c * g0[1]));
      for (const [p, g] of [[A, 1], [B, -1]]) if (qui(p[0], p[1], 40)) lastra(p[0] + c * g * 26, p[1] + n * g * 26, c, n, 17, 19, T.TESTATA);
    }
    for (const l of RR.flatMap(R => R.binari)) nastro(metri(l), 2.1, T.BINARIO, true);

    // ---- cimiteri: croci in file lungo il lato principale
    const cella = (x, y, q) => Math.round(x / q) + ',' + Math.round(y / q);
    for (const z of Z) if (z.t === 'cemetery') {
      // poche e grandi: devono leggersi alla distanza da cui si guida
      orlata(z, T.CIMITERO); const {x, y, a, b, c, s} = z.R, S = Math.max(1, Math.sqrt(4 * a * b / 600 / 70)), su = 34 * S, sv = 36 * S, nu = Math.max(1, Math.round(2 * a / su)), nv = Math.max(1, Math.round(2 * b / sv)); let messe = 0, meglio = null;
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
        const u = ((i + .5) / nu * 2 - 1) * a, v = ((j + .5) / nv * 2 - 1) * b, px = x + u * c - v * s, py = y + u * s + v * c; if (!qui(px, py, 5) || !inZona(z, px, py)) continue;
        if (!meglio || Math.hypot(u, v) < meglio[0]) meglio = [Math.hypot(u, v), px, py]; if (!E.libero(px, py) || strada(px, py) < 3) continue;
        messe++; modello('croce', px, py, 0, 1, 1, Math.atan2(s, c) + Math.PI / 2);
      }
      if (!messe && meglio) modello('croce', meglio[1], meglio[2], 0, 1, 1, Math.atan2(s, c) + Math.PI / 2);
    }

    // ---- campi sportivi: righe vere se la forma è un rettangolo, altrimenti solo il colore
    for (const z of Z) if (z.t === 'track') z.pezzi.forEach(r => tinta(r, COLORI.atletica));
    for (const z of Z) if (z.t === 'pitch') {
      const {x, y, a, b, c, s, A} = z.R, q = sport.get(z.id) || '', pieno = z.pezzi.length > 1 || area(z.P[0][0]) / A > .85; if (!pieno || b < 3) continue;
      if (/tennis|padel/.test(q) && !/table/.test(q)) {   // un contorno può tenere più campi affiancati
        const [L, W] = /padel/.test(q) ? [20, 10] : [35, 17]; let n = 1, m = 1, best = 9; for (let i = 1; i < 9; i++) for (let j = 1; j < 4; j++) for (const g of [0, 1]) { const r = Math.abs(Math.log((g ? 2 * a / i : 2 * b / i) / W)) + Math.abs(Math.log((g ? 2 * b / j : 2 * a / j) / L)); if (r < best) { best = r; [n, m] = g ? [-i, j] : [i, j]; } }
        for (let i = 0; i < Math.abs(n); i++) for (let j = 0; j < m; j++) {
          const g = n < 0, k = Math.abs(n), ha = (g ? b : a) / m, hb = (g ? a : b) / k, p = (2 * i + 1 - k) * hb, o = (2 * j + 1 - m) * ha, u = g ? p : o, v = g ? o : p;
          lastra(x + u * c - v * s, y + u * s + v * c, g ? -s : c, g ? c : s, ha, hb, T.TENNIS); { const k = Math.min(ha / 17.5, hb / 8.5); if (!/padel/.test(q) || true) modello('retetennis', x + u * c - v * s, y + u * s + v * c, 0, k, Math.max(.9, k), Math.atan2(g ? c : s, g ? -s : c)); }
        }
      } else {
        const t = /soccer|rugby|football|futsal|handball/.test(q) ? T.CALCIO : /basket|multi/.test(q) ? T.BASKET : /volley/.test(q) ? T.PALLAVOLO : T.CAMPO, k = Math.min(a / 56, b / 37), giro = Math.atan2(s, c); lastra(x, y, c, s, a, b, t);
        if (t === T.CALCIO) { const m = /rugby/.test(q) ? 'rugby' : 'porta', g = Math.max(.55, k) * 1.25, u = a - 2.5 * Math.max(k, .5); for (const d of [1, -1]) modello(m, x + c * u * d, y + s * u * d, 0, g, g, giro + (d < 0 ? Math.PI : 0)); }
        else if (t === T.BASKET) { const u = a * 14 / 15, g = Math.max(.7, Math.min(1.25, b / 7)); for (const d of [1, -1]) modello('canestro', x + c * u * d, y + s * u * d, 0, g, g, giro + (d < 0 ? Math.PI : 0)); }
        else if (t === T.PALLAVOLO) modello('retevolley', x, y, 0, b / 6, 1.1, giro);
      }
    }

    // ---- parcheggi: posti ai due lati delle corsie
    const presi = new Map(), corsie = RR.flatMap(R => R.corsie).map(metri), corsia = new Set();
    const lungo = (P, S, f) => { let resto = S / 2; for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], dx = P[i][0] - ax, dy = P[i][1] - ay, L = Math.hypot(dx, dy); if (!L) continue; let u = resto; for (; u < L - .01; u += S) f(ax + dx * u / L, ay + dy * u / L, dx / L, dy / L, u, L); resto = u - L; } };
    for (const P of corsie) lungo(P, 1, (x, y) => corsia.add(cella(x, y, 2)));
    const occupata = (x, y) => { for (const i of [-1.5, 0, 1.5]) for (const j of [-1.5, 0, 1.5]) if (corsia.has(cella(x + i, y + j, 2))) return true; return false; };
    // un posto di un'altra fila è troppo vicino?
    const urta = (x, y, fila) => { const i = Math.round(x / 6), j = Math.round(y / 6); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const q of presi.get((i + a) + ',' + (j + b)) || []) if (q[2] !== fila && Math.hypot(q[0] - x, q[1] - y) < 4.4) return true; return false; };
    corsie.forEach((P, nP) => lungo(P, 2.7, (x, y, c, s, u, L) => {
      if (!qui(x, y, 10) || u < 1.4 || u > L - 1.4) return;
      for (const g of [1, -1]) {
        const nx = -s * g, ny = c * g, px = x + nx * 5.6, py = y + ny * 5.6, fila = nP * 2 + (g > 0), k = cella(px, py, 6);
        if (urta(px, py, fila) || [3.6, 5.6, 8].some(d => !E.libero(x + nx * d, y + ny * d) || strada(x + nx * d, y + ny * d) < 1 || (d > 5 && occupata(x + nx * d, y + ny * d)))) continue;
        if (!presi.has(k)) presi.set(k, []); presi.get(k).push([px, py, fila]); lastra(px, py, nx, ny, 2.6, 1.35, T.POSTO);
      }
    }));

    // ---- parchi giochi
    for (const z of Z) if (z.t === 'playground') {
      z.pezzi.forEach(r => tinta(r, COLORI.giochi)); const {x, y, a, b, c, s} = z.R, k = Math.min(1.5, Math.max(.8, b / 7)), r = Math.atan2(s, c);
      modello('scivolo', x - c * a * .4, y - s * a * .4, 0, k, k, r + .5); if (a > 5) modello('altalena', x + c * a * .42, y + s * a * .42, 0, k, k, r + 1.2);
    }

    // ---- edifici: chiese, ospedali, castelli. L'altezza è quella con cui citta3d.js disegna il tetto
    const C = case_.map(o => ({o, P: o.r.map(metri), h: 2 * (Math.min(o.h, 40) + Math.max(0, o.h - 40) * .4) + 2.7})).filter(c => qui(...c.P[0][0], 30));
    const casa = (x, y, m) => { let best = null, d0 = m; for (const c of C) { if (Math.hypot(c.P[0][0][0] - x, c.P[0][0][1] - y) > 200) continue; if (dentro(x, y, c.P)) return c; for (const [a, b] of c.P[0]) { const d = Math.hypot(a - x, b - y); if (d < d0) { d0 = d; best = c; } } } return best; };
    const nelle = z => C.filter(c => { const p = rettangolo(c.P[0]); return inZona(z, p.x, p.y); });
    const posto = (x, y) => qui(x, y, 5) && E.libero(x, y) && !E.acqua(x, y) && strada(x, y) > 3, caso = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

    // ---- aiuole segnalate in mappa: terra coi fiorellini e qualche fiore grande, che si riconosca anche da lontano
    const aiuole = [];
    for (const z of Z) if (z.t === 'aiuola') {
      const {x, y, a, b, c, s} = z.R, k = Math.floor(caso(Math.round(4 * a), Math.round(4 * b)) * 3), i0 = V.length / 7;   // il colore viene dalla forma: resta uguale quando si ricaricano i dati
      z.pezzi.forEach(r => tinta(r, T.AIUOLA * 16 + k)); for (let i = i0; i < V.length / 7; i++) { V[i * 7 + 2] = V[i * 7] - x; V[i * 7 + 3] = V[i * 7 + 1] - y; }
      const S = Math.max(9, Math.sqrt(4 * a * b / 14)), nu = Math.max(1, Math.round(2 * a / S)), nv = Math.max(1, Math.round(2 * b / S)), F = []; let meglio = null;
      for (let i = 0; i < nu * 3; i++) for (let j = 0; j < nv * 3; j++) {   // tre prove per lato: in un'aiuola stretta o curva il centro può cadere fuori
        const u = ((i + .5) / nu / 3 * 2 - 1) * a, v = ((j + .5) / nv / 3 * 2 - 1) * b, px = x + u * c - v * s, py = y + u * s + v * c; if (!qui(px, py, 5) || !inZona(z, px, py) || casa(px, py, 0)) continue;
        const d = Math.min(3, strada(px, py)); if (!meglio || d > meglio[2]) meglio = [px, py, d]; if (d > 1.5 && F.every(q => Math.hypot(q[0] - px, q[1] - py) > S * .8)) F.push([px, py]);
      }
      if (!F.length && meglio) F.push(meglio); F.forEach(([px, py], i) => aiuole.push([px, py, (k + i) % 3]));
    }
    aiuole.sort((p, q) => Math.hypot(p[0], p[1]) - Math.hypot(q[0], q[1])).slice(0, 500).forEach(([x, y, k]) => { const g = .85 + .3 * caso(Math.round(x), Math.round(y)); modello(['fiorerosso', 'fiorebianco', 'fioreviola'][k], x, y, 0, g, g, caso(Math.round(y), 3) * 6.28); });

    for (const p of punti.values()) {
      if (p.t === 'ospedale' && !Z.some(z => z.t === 'hospital' && inZona(z, p.x, p.y))) { const e = casa(p.x, p.y, 15); if (e) tetto(e); }
      else if (p.t === 'benzina') distributore(p);
      else if (p.t === 'giochi' && !Z.some(z => z.t === 'playground' && Math.hypot(z.R.x - p.x, z.R.y - p.y) < z.R.a + 8) && posto(p.x, p.y)) modello('scivolo', p.x, p.y, 0, .9, .9, 1);
      else if (p.t === 'campeggio') { let n = 0; for (let i = 0; i < 24 && n < 9; i++) { const a = i * 2.4, d = 7 + 5.2 * Math.sqrt(i) * 1.6, x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d; if (posto(x, y)) { n++; modello('tenda', x, y, 0, 1.5, 1.5, caso(i, 1) * 6.28); } } }
      else if (p.t === 'casello') {   // se la tettoia vera è in mappa, una fila di caselli al suo posto
        const s = E.vicina(p.x, p.y), e = casa(p.x, p.y, 6), R = e && area(e.P[0]) < 5000 ? rettangolo(e.P[0]) : null; if (!s || s.d > 25 || (e && via.has(e.o))) continue;
        if (!R) { modello('casello', p.x, p.y, 0, 1.2, 1.2, Math.atan2(s.s, s.c)); continue; }
        via.add(e.o); const n = Math.max(1, Math.round(2 * R.a / 10.5)); for (let i = 0; i < n; i++) { const u = (i + .5) / n * 2 * R.a - R.a; modello('casello', R.x + u * R.c, R.y + u * R.s, 0, 1.2, 1.2, Math.atan2(R.c, -R.s)); }
      }
    }
    // ---- piscine, cave, golf, barche ai moli
    for (const z of Z) if (z.t === 'swimming_pool') { const {x, y, a, b, c, s, A} = z.R; if (z.pezzi.length === 1 && area(z.P[0][0]) / A > .85) lastra(x, y, c, s, a + .8, b + .8, T.PISCINA); }
    // cava: gradoni verso il fondo, macchine e mucchi. Le macchine una volta sola ogni tanto, i mucchi vicino al nastro
    for (const z of Z) if (z.t === 'quarry') {
      orlata(z, T.CAVA); const {x, y, a, b, c, s} = z.R, S = Math.max(75, Math.sqrt(4 * a * b / 60)), nu = Math.max(1, Math.round(2 * a / S)), nv = Math.max(1, Math.round(2 * b / S)); let n = 0;
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
        const u = ((i + .5) / nu * 2 - 1) * a + (caso(i, j) - .5) * S * .3, v = ((j + .5) / nv * 2 - 1) * b + (caso(j, i + 9) - .5) * S * .3, X0 = x + u * c - v * s, Y0 = y + u * s + v * c, r = caso(i + 3, j) * 6.28; if (!inZona(z, X0, Y0) || !posto(X0, Y0)) continue;
        const accanto = (k, d, g, h) => { const px = X0 + Math.cos(r + g) * d, py = Y0 + Math.sin(r + g) * d; if (inZona(z, px, py) && posto(px, py)) modello(k, px, py, 0, h, h * (k === 'ghiaia' ? .75 : 1), r + g * 1.7); };
        if (n % 3 === 0) { modello('escavatore', X0, Y0, 0, 2, 2, r); accanto('camion', 19, .5, 2); accanto('ghiaia', 16, -.7, 9); }
        else if (n % 3 === 1) { modello('nastro', X0, Y0, 0, 1.6, 1.6, r); accanto('ghiaia', 26, 2.4, 11); accanto('ghiaia', 28, 3.5, 7); }
        else { modello('ghiaia', X0, Y0, 0, 13, 9, r); accanto('ghiaia', 17, 1, 8); accanto('camion', 24, 2.6, 2); }
        n++;
      }
    }
    // golf: buche inventate dentro il campo vero. Battitore, fairway curvo, green con la bandierina, sabbia attorno e ogni tanto un laghetto
    for (const z of Z) if (z.t === 'golf_course') {
      const {x, y, a, b, c, s} = z.R, dentroTutto = (u, v) => { const px = x + u * c - v * s, py = y + u * s + v * c; return inZona(z, px, py) && posto(px, py); }; let n = 0; const file = Math.max(1, Math.round(2 * b / 78)), F = [], L2 = [];
      for (let j = 0; j < file; j++) {
        const v = ((j + .5) / file * 2 - 1) * b; let da = null; const prove = [];   // tratti liberi lungo la fila
        for (let u = -a; u <= a + 6; u += 6) { const ok = u <= a && dentroTutto(u, v) && dentroTutto(u, v + 17) && dentroTutto(u, v - 17); if (ok && da == null) da = u; if (!ok && da != null) { prove.push([da, u - 6]); da = null; } }
        for (const [p, q] of prove) { const m = Math.floor((q - p) / 120) || (q - p > 70 ? 1 : 0); for (let i = 0; i < m; i++) F.push([p + (q - p) * i / m + 8, p + (q - p) * (i + 1) / m - 8, v]); }
      }
      for (const [p, q, v] of F) {
        const g = n % 2 ? -1 : 1, h = Math.min(105, (q - p) / 2), u0 = (p + q) / 2, C1 = c * g, S1 = s * g, k = n * 5 % 16, piega = k % 2 ? 1 : -1; n++;
        const a1 = (du, dv) => { const u = u0 * g + du, w = v * g + dv; return [x + u * C1 - w * S1, y + u * S1 + w * C1]; }, metti = (du, dv, ha, hb, t, kk) => { const [px, py] = a1(du, dv); lastra(px, py, C1, S1, ha, hb, t, kk); return [px, py]; };
        for (let du = -h; du <= h; du += 9) { const [px, py] = a1(du, piega * 7 * Math.cos(du / h * 1.571)); E.sgombra(px, py, 13); }
        L2.push(() => { metti(0, 0, h, 24, T.FAIRWAY, k); const ug = h - 15, [gx, gy] = metti(ug, 0, 15, 12, T.GREEN, k); modello('bandierina', gx + C1 * 3, gy + S1 * 3, 0, 2.6, 2.6, .6);
          metti(ug - 17, piega * -13, 9, 6, T.SABBIA, (k + 3) % 16); metti(ug + 3, piega * 17, 10, 5.5, T.SABBIA, (k + 7) % 16); if (h > 60) metti(ug * .1, piega * -11, 8, 5.5, T.SABBIA, (k + 11) % 16);
          if (k % 3 === 0 || F.length < 3) { const du = -h * .35, dv = piega * -22; if ([[0, 0], [20, 0], [-20, 0], [0, 11], [0, -11]].every(([i, j]) => { const [px, py] = a1(du + i, dv + j); return inZona(z, px, py) && posto(px, py); })) { const [px, py] = metti(du, dv, 24, 14, T.LAGHETTO, (k + 5) % 16); E.sgombra(px, py, 22); } } });
      }
      L2.forEach(f => f());
    }
    const ormeggi = new Set(); for (const l of RR.flatMap(R => R.moli)) lungo(metri(l), 7, (x, y, c, s) => {
      for (const g of [1, -1]) { const nx = -s * g, ny = c * g, px = x + nx * 7.5, py = y + ny * 7.5, k = cella(px, py, 6); if (ormeggi.has(k) || caso(Math.round(px), Math.round(py)) < .25 || !qui(px, py, 5) || !E.acqua(px, py) || !E.acqua(px + nx * 5, py + ny * 5)) continue; ormeggi.add(k); modello('barca', px, py, 0, .9, .9 + .3 * caso(Math.round(py), 2), Math.atan2(ny, nx)); }
    });
    for (const z of Z) if (z.t === 'hospital') { const e = nelle(z).sort((a, b) => area(b.P[0]) - area(a.P[0]))[0]; if (e) tetto(e); }
    function tetto(e) {   // la croce sta dove il tetto è più largo
      const R = rettangolo(e.P[0]); let best = [R.x, R.y, 0];
      for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) { const u = i / 8 * R.a, v = j / 8 * R.b, x = R.x + u * R.c - v * R.s, y = R.y + u * R.s + v * R.c; if (!dentro(x, y, e.P)) continue; let d = 1e9; for (const l of e.P) for (let a = 0, b = l.length - 1; a < l.length; b = a++) { const dx = l[b][0] - l[a][0], dy = l[b][1] - l[a][1], t = Math.max(0, Math.min(1, ((x - l[a][0]) * dx + (y - l[a][1]) * dy) / (dx * dx + dy * dy || 1))); d = Math.min(d, Math.hypot(l[a][0] + dx * t - x, l[a][1] + dy * t - y)); } if (d > best[2] + .3) best = [x, y, d]; }
      modello('ospedale', best[0], best[1], e.h, Math.min(11, Math.max(4, best[2] * .85)), 1, Math.atan2(R.s, R.c));
    }
    function distributore(p) {   // una pompa grande; se lì c'è solo la pensilina, prende il suo posto
      let {x, y} = p; const e = casa(x, y, 0), s = E.vicina(x, y) || {d: 30, w: 0, c: 1, s: 0, nx: 0, ny: 1};
      if (e && area(e.P[0]) < 700) via.add(e.o);
      const m = s.w / 2 + 5 - s.d; if (m > 0) { x += s.nx * m; y += s.ny * m; }
      const k = cella(x, y, 25); if (fatte.has(k)) return; fatte.add(k); modello('pompa', x, y, 0, 1, 1, Math.atan2(s.s, s.c));
    }
    return {via, acque: new Float32Array(acque), V: new Float32Array(V), I: new Uint32Array(I), M: M.map(a => new Float32Array(a))};
  }
  return {nuovo, leggi, prepara};
})();
