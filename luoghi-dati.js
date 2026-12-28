// Luoghi speciali della mappa 3D: decide cosa disegnare e dove. Gira nel worker di citta3d-dati.js; il disegno è in luoghi.js.
// Dove stanno i luoghi e che forma hanno viene da OpenStreetMap (gli stessi riquadri della mappa). Croci, righe dei posti
// auto, campanili e merli sono messi da noi con una regola fissa: danno l'idea del posto, non ne sono la pianta esatta.
/* exported luoghiDati */
const luoghiDati = (() => {
  // tipi dei disegni a terra e dei modelli: gli stessi numeri sono in luoghi.js
  const T = {TINTA: 0, CALCIO: 1, TENNIS: 2, BASKET: 3, PALLAVOLO: 4, POSTO: 5, BINARIO: 6, PISTA: 7, RULLAGGIO: 8, CAMPO: 9, TESTATA: 10};
  const COLORI = {cimitero: 0, atletica: 1, giochi: 2, piazzale: 3, pietra: 4};
  const MODELLI = ['croce', 'campanile', 'ospedale', 'torre', 'merlo', 'scivolo', 'altalena', 'pensilina', 'pompa', 'insegna'];
  const nuovo = () => ({sport: new Map(), zone: [], corsie: [], viali: [], binari: [], piste: [], punti: []});

  // un oggetto del riquadro, se riguarda i luoghi (chiamata per ogni oggetto letto)
  function leggi(R, L, f, m) {
    const p = f.props, c = p.class, s = p.subclass || '';
    if (L.name === 'poi') {
      if (c === 'pitch') R.sport.set(f.id, s);
      const t = c === 'place_of_worship' && s === 'christian' ? 'chiesa' : c === 'hospital' && s === 'hospital' ? 'ospedale' : c === 'castle' && s === 'castle' ? 'castello' : c === 'fuel' && s === 'fuel' ? 'benzina' : c === 'playground' ? 'giochi' : '';
      if (t && f.lines[0]) R.punti.push({t, id: f.id, p: m(f.lines[0])[0]});
    } else if (L.name === 'landuse' && f.type === 3 && /^(cemetery|pitch|track|playground|hospital)$/.test(c)) R.zone.push({t: c, id: f.id, r: f.lines.map(m)});
    else if (L.name === 'aeroway' && f.type === 2 && /^(runway|taxiway)$/.test(c)) for (const l of f.lines) R.piste.push({t: c, ref: p.ref || f.id, l: m(l)});
    else if (L.name === 'transportation' && f.type === 2 && p.brunnel !== 'tunnel') {
      if (p.service === 'parking_aisle') for (const l of f.lines) R.corsie.push(m(l));
      else if (c === 'rail' || (c === 'transit' && s !== 'subway')) for (const l of f.lines) R.binari.push(m(l));
      if (/^(path|service|track)$/.test(c)) for (const l of f.lines) R.viali.push(m(l));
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
    const modello = (k, x, y, z, sx, h, rot, sy = sx) => M[MODELLI.indexOf(k)].push(x, y, z, sx, sy, h, rot);
    // rettangolo a terra: u lungo c,s e v di traverso, in metri dal centro
    const lastra = (x, y, c, s, a, b, t, k = 0, u0 = 0) => {
      const i = V.length / 7; for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) V.push(x + c * a * u - s * b * v, y + s * a * u + c * b * v, u0 + a * u, b * v, a, b, t * 16 + k);
      I.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
    };
    const tinta = (r, k) => {   // zona piena di un colore; i contorni che girano al contrario sono buchi
      let piatti = [], buchi = [];
      const chiudi = () => { const i = V.length / 7; for (let j = 0; j < piatti.length; j += 2) V.push(piatti[j], piatti[j + 1], 0, 0, 1, 1, k); for (const j of earcut(piatti, buchi)) I.push(i + j); piatti = []; buchi = []; };
      const segno = l => { let a = 0; for (let i = 0, j = l.length - 1; i < l.length; j = i++) a += l[j][0] * l[i][1] - l[i][0] * l[j][1]; return a; }, primo = Math.sign(segno(r[0].map(p => [X(p), Y(p)])));
      for (const l of r.map(metri)) { if (l.length < 4) continue; if (Math.sign(segno(l)) === primo) chiudi(); else buchi.push(piatti.length / 2); for (const q of l.slice(0, -1)) piatti.push(...q); } chiudi();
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
      const c = (B[0] - A[0]) / L, n = (B[1] - A[1]) / L; for (const [p, g] of [[A, 1], [B, -1]]) if (qui(p[0], p[1], 40)) lastra(p[0] + c * g * 26, p[1] + n * g * 26, c, n, 17, 19, T.TESTATA);
    }
    for (const l of RR.flatMap(R => R.binari)) nastro(metri(l), 2.1, T.BINARIO, true);

    // ---- cimiteri: croci in file lungo il lato principale, lasciando liberi vialetti e cappelle
    const passo = new Set(), cella = (x, y, q) => Math.round(x / q) + ',' + Math.round(y / q);
    for (const l of RR.flatMap(R => R.viali)) { const P = metri(l); for (let i = 1; i < P.length; i++) { const L = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); for (let u = 0; u <= L; u += 1.5) { const f = u / (L || 1); passo.add(cella(P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f, 3)); } } }
    for (const z of Z) if (z.t === 'cemetery') {
      z.pezzi.forEach(r => tinta(r, COLORI.cimitero)); const {x, y, a, b, c, s} = z.R, S = Math.max(1, Math.sqrt(4 * a * b / (6.5 * 5) / 900)), su = 6.5 * S, sv = 5 * S;
      for (let u = -a + 4; u < a - 2; u += su) for (let v = -b + 4; v < b - 2; v += sv) {
        if (Math.abs(u) < 3 || Math.abs(v) < 3) continue;   // i due viali principali
        const px = x + u * c - v * s, py = y + u * s + v * c; if (!qui(px, py, 5) || !inZona(z, px, py) || !E.libero(px, py) || strada(px, py) < 3 || passo.has(cella(px, py, 3))) continue;
        modello('croce', px, py, 0, 1.15, 1.15, Math.atan2(s, c) + Math.PI / 2);
      }
    }

    // ---- campi sportivi: righe vere se la forma è un rettangolo, altrimenti solo il colore
    for (const z of Z) if (z.t === 'track') z.pezzi.forEach(r => tinta(r, COLORI.atletica));
    for (const z of Z) if (z.t === 'pitch') {
      const {x, y, a, b, c, s, A} = z.R, q = sport.get(z.id) || '', pieno = z.pezzi.length > 1 || area(z.P[0][0]) / A > .85; if (!pieno || b < 3) continue;
      if (/tennis|padel/.test(q) && !/table/.test(q)) {   // un contorno può tenere più campi affiancati
        const [L, W] = /padel/.test(q) ? [20, 10] : [35, 17]; let n = 1, m = 1, best = 9; for (let i = 1; i < 9; i++) for (let j = 1; j < 4; j++) for (const g of [0, 1]) { const r = Math.abs(Math.log((g ? 2 * a / i : 2 * b / i) / W)) + Math.abs(Math.log((g ? 2 * b / j : 2 * a / j) / L)); if (r < best) { best = r; [n, m] = g ? [-i, j] : [i, j]; } }
        for (let i = 0; i < Math.abs(n); i++) for (let j = 0; j < m; j++) {
          const g = n < 0, k = Math.abs(n), ha = (g ? b : a) / m, hb = (g ? a : b) / k, p = (2 * i + 1 - k) * hb, o = (2 * j + 1 - m) * ha, u = g ? p : o, v = g ? o : p;
          lastra(x + u * c - v * s, y + u * s + v * c, g ? -s : c, g ? c : s, ha, hb, T.TENNIS);
        }
      } else lastra(x, y, c, s, a, b, /soccer|rugby|football/.test(q) ? T.CALCIO : /basket|multi/.test(q) ? T.BASKET : /volley/.test(q) ? T.PALLAVOLO : T.CAMPO);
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
    const usate = new Set(), nelle = z => C.filter(c => { const p = rettangolo(c.P[0]); return inZona(z, p.x, p.y); });
    for (const p of punti.values()) {
      if (p.t === 'chiesa') {
        const e = casa(p.x, p.y, 12); if (!e || usate.has(e)) continue; usate.add(e); const R = rettangolo(e.P[0]), A = area(e.P[0]), l = Math.min(7, Math.max(3, Math.sqrt(A) * .2));
        if (A < 40) continue;
        // in un angolo dell'edificio, un po' dentro il muro: si prova da quello più riparato
        let px = R.x, py = R.y; for (const [u, v] of [[-1, 1], [-1, -1], [1, 1], [1, -1]]) { const a = u * (R.a - l * .55), b = v * (R.b - l * .55), qx = R.x + a * R.c - b * R.s, qy = R.y + a * R.s + b * R.c; if (dentro(qx, qy, e.P)) { px = qx; py = qy; break; } }
        modello('campanile', px, py, 0, l, e.h + l * 2.6 + 4, Math.atan2(R.s, R.c));
      } else if (p.t === 'ospedale' && !Z.some(z => z.t === 'hospital' && inZona(z, p.x, p.y))) { const e = casa(p.x, p.y, 15); if (e) usate.add(e), tetto(e); }
      else if (p.t === 'castello') {
        let e = casa(p.x, p.y, 0), E2 = e ? [e] : C.filter(c => Math.hypot(c.P[0][0][0] - p.x, c.P[0][0][1] - p.y) < 90 && area(c.P[0]) > 50); if (E2.length > 14) E2 = [];
        for (const c of E2) if (!usate.has(c)) { usate.add(c); mura(c, area(c.P[0]) > 250 || c === e); }
      } else if (p.t === 'benzina') distributore(p);
      else if (p.t === 'giochi' && !Z.some(z => z.t === 'playground' && Math.hypot(z.R.x - p.x, z.R.y - p.y) < z.R.a + 8) && E.libero(p.x, p.y) && strada(p.x, p.y) > 4) modello('scivolo', p.x, p.y, 0, .9, .9, 1);
    }
    for (const z of Z) if (z.t === 'hospital') { const e = nelle(z).sort((a, b) => area(b.P[0]) - area(a.P[0]))[0]; if (e) tetto(e); }
    function tetto(e) {   // la croce sta dove il tetto è più largo
      const R = rettangolo(e.P[0]); let best = [R.x, R.y, 0];
      for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) { const u = i / 8 * R.a, v = j / 8 * R.b, x = R.x + u * R.c - v * R.s, y = R.y + u * R.s + v * R.c; if (!dentro(x, y, e.P)) continue; let d = 1e9; for (const l of e.P) for (let a = 0, b = l.length - 1; a < l.length; b = a++) { const dx = l[b][0] - l[a][0], dy = l[b][1] - l[a][1], t = Math.max(0, Math.min(1, ((x - l[a][0]) * dx + (y - l[a][1]) * dy) / (dx * dx + dy * dy || 1))); d = Math.min(d, Math.hypot(l[a][0] + dx * t - x, l[a][1] + dy * t - y)); } if (d > best[2] + .3) best = [x, y, d]; }
      modello('ospedale', best[0], best[1], e.h, Math.min(11, Math.max(4, best[2] * .85)), 1, Math.atan2(R.s, R.c));
    }
    function mura(e, torri) {
      const P = e.P[0], R = rettangolo(P);
      for (let i = 0; i < P.length; i++) { const [ax, ay] = P[i], [bx, by] = P[(i + 1) % P.length], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy), n = Math.floor(L / 3.4); for (let j = 0; j < n; j++) { const f = (j + .5) / n; modello('merlo', ax + dx * f, ay + dy * f, e.h - .3, 1, 1, Math.atan2(dy, dx)); } }
      if (torri) for (const [u, v] of [[-1, 1], [-1, -1], [1, 1], [1, -1]]) { const qx = R.x + u * R.a * R.c - v * R.b * R.s, qy = R.y + u * R.a * R.s + v * R.b * R.c; let p = null, d = Math.max(8, R.b * .6); for (const q of P) { const k = Math.hypot(q[0] - qx, q[1] - qy); if (k < d) { d = k; p = q; } } if (p) modello('torre', p[0], p[1], 0, Math.min(5, Math.max(2.6, R.b * .22)), e.h + 7, 0); }
    }
    function distributore(p) {   // pensilina, pompe e insegna, parallele alla strada più vicina
      let {x, y} = p; const e = casa(x, y, 0); let R = e ? rettangolo(e.P[0]) : null; if (R && (area(e.P[0]) > 700 || R.b > 14)) R = null;
      const s = E.vicina(x, y) || {d: 30, c: 1, s: 0, nx: 0, ny: 1};
      let a = 8, b = 4.5, c = s.c, n = s.s;
      if (R) { ({x, y, c, s: n} = R); a = Math.max(5, R.a); b = Math.max(3.5, R.b); via.add(e.o); }   // la pensilina è già disegnata come casa: si sostituisce
      else { const m = s.w / 2 + b + 3.5 - s.d; if (m > 0) { x += s.nx * m; y += s.ny * m; } }
      const k = cella(x, y, 25); if (fatte.has(k)) return; fatte.add(k);
      if (!R && C.some(q => q !== e && [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => dentro(x + u * a * c - v * b * n, y + u * a * n + v * b * c, q.P)))) { a = 5; b = 3.5; }
      const r = Math.atan2(n, c); lastra(x, y, c, n, a + 3.5, b + 3, T.TINTA, COLORI.piazzale); modello('pensilina', x, y, 0, a, 1, r, b);
      for (const g of a > 6.5 ? [-.5, .5] : [0]) modello('pompa', x + c * a * g, y + n * a * g, 0, 1.3, 1.3, r);
      modello('insegna', x + c * (a + 2.5), y + n * (a + 2.5), 0, 1.2, 1.2, r);
    }
    return {via, V: new Float32Array(V), I: new Uint32Array(I), M: M.map(a => new Float32Array(a))};
  }
  return {nuovo, leggi, prepara};
})();
