// Strade vere: da OpenStreetMap (vie con corsie, sensi, strisce pedonali, semafori, stop) alle figure da disegnare.
// È anche il worker di corsie.js (in fondo): scarica i riquadri delle strade e prepara la zona davanti all'auto. Tutto in metri dal centro della zona (x a est, y a nord).
// Ogni punto è base + scarto * k: k allarga la carreggiata quando la mappa è lontana, così le corsie restano leggibili.
// Le righe NON sono figure: le calcola lo shader di corsie.js, che per ogni tratto legge una riga della tabella T.
// Misure delle righe: Regolamento del Codice della strada, artt. 138-150. Dove OSM non dice com'è la riga, la regola è in `continua`.
/* exported corsieDati */
const corsieDati = (() => {
  const COL = 11, K0 = 1.5, MAXZ = 6;          // colonne della tabella; allargamento medio usato per misurare gli incroci; attraversamenti per tratto
  const LARGA = {motorway: 3.75, trunk: 3.5, primary: 3.5, secondary: 3.4, tertiary: 3.1, unclassified: 2.9, residential: 2.75, living_street: 2.6, service: 3.6, busway: 3.5};
  const PESO = {motorway: 7, trunk: 6, primary: 5, secondary: 4, tertiary: 3, unclassified: 2, residential: 2, living_street: 1, busway: 1, service: 0};
  const num = x => { const n = parseFloat(x); return isFinite(n) ? n : 0; }, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  // frecce: 1 sinistra, 2 dritto, 4 destra
  const frecce = s => (s || '').split('|').map(c => c.split(';').reduce((b, t) => b | (/left/.test(t) && !/merge/.test(t) ? 1 : /right/.test(t) && !/merge/.test(t) ? 4 : t === 'through' ? 2 : 0), 0));

  // ───────────── com'è fatta la carreggiata di una via ─────────────
  function sezione(t) {
    const h = t.highway.replace('_link', ''), link = /_link$/.test(t.highway), rot = t.junction === 'roundabout' || t.junction === 'circular';
    const uno = /^(yes|1|true|-1)$/.test(t.oneway || '') || rot || (h === 'motorway' && t.oneway !== 'no'), vel = num(t.maxspeed), W = num(t.width);
    let n = Math.round(num(t.lanes)), nf, nb = 0, unica = false;
    const tf = t['turn:lanes:forward'] || (uno ? t['turn:lanes'] : ''), tb = t['turn:lanes:backward'];
    if (uno) nf = n || (tf ? tf.split('|').length : h === 'motorway' && !link ? 2 : 1);
    else {
      nf = num(t['lanes:forward']) || (tf ? tf.split('|').length : 0); nb = num(t['lanes:backward']) || (tb ? tb.split('|').length : 0);
      if (n && nf && !nb) nb = Math.max(1, n - nf); else if (n && nb && !nf) nf = Math.max(1, n - nb);
      if (!nf) { nf = Math.max(1, Math.ceil(n / 2)); nb = n === 1 ? 0 : Math.max(1, Math.floor(n / 2)); }
      if (!nb) { if (n === 1) unica = true; else nb = 1; }
      if (h === 'service') { nf = 1; nb = 0; unica = true; }
    }
    nf = clamp(nf, 1, 6); nb = clamp(nb, 0, 5); n = nf + nb;
    const forte = PESO[h] >= 3, bordi = forte || (h === 'unclassified' && num(t.lanes) >= 2 && !t.sidewalk);
    let mL = h === 'motorway' ? .7 : h === 'trunk' ? .6 : forte ? .45 : .3, mR = h === 'motorway' && !link && t.shoulder !== 'no' ? 3 : link ? .8 : h === 'trunk' ? .8 : mL;
    if (!uno) mR = mL = Math.max(mL, h === 'trunk' ? .8 : 0);
    let lw = LARGA[h] + (rot && nf === 1 ? 1.6 : link && nf === 1 ? .5 : uno && nf === 1 && h !== 'service' ? .8 : unica && h !== 'service' ? 1.2 : 0);
    if (W > 2.5 && W < 30 && h !== 'motorway') lw = clamp((W - mL - mR) / n, 2.5, unica || n === 1 ? 7 : 4.2);
    if (h === 'service') lw = /drive|parking_aisle/.test(t.service || '') ? 2.8 : 3.6;
    const niente = t.lane_markings === 'no' || h === 'service' || h === 'living_street', noti = num(t.lanes) >= 2 || t.lane_markings === 'yes';
    const sw = t.sidewalk || '', sb = t['sidewalk:both'], sR = /both|right/.test(sw) || /yes/.test(sb || t['sidewalk:right'] || ''), sL = /both|left/.test(sw) || /yes/.test(sb || t['sidewalk:left'] || '');
    return {h, link, rot, uno, nf, nb, n, lw, mL, mR, peso: PESO[h] - (link ? .5 : 0), vel, unica, bordi: bordi && !niente, righe: !niente && (forte || noti), servizio: h === 'service', autostrada: h === 'motorway',
      strada: num(t.layer) || (t.bridge && t.bridge !== 'no' ? 1 : t.tunnel && t.tunnel !== 'no' ? -1 : 0), tf: frecce(tf), tb: frecce(tb), sL, sR, niente, sorpasso: t.overtaking || '', nome: t.name || t.ref || ''};
  }
  const gira = s => ({...s, nf: s.nb, nb: s.nf, tf: s.tb, tb: s.tf, mL: s.mR, mR: s.mL, sL: s.sR, sR: s.sL, sorpasso: s.sorpasso === 'forward' ? 'backward' : s.sorpasso === 'backward' ? 'forward' : s.sorpasso});
  const firma = s => [s.h, s.link, s.rot, s.uno, s.nf, s.nb, s.lw.toFixed(1), s.mL, s.mR, s.strada, s.tf, s.tb, s.niente, s.sorpasso, s.sL, s.sR].join();
  const meta = s => s.n * s.lw / 2;   // mezza carreggiata, senza banchine

  // ───────────── geometria delle linee ─────────────
  const lungo = P => { const c = [0]; for (let i = 1; i < P.length; i++) c.push(c[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return c; };
  function punto(P, c, s) { let a = 0, b = c.length - 1; s = clamp(s, 0, c[b]); while (b - a > 1) { const m = (a + b) >> 1; if (c[m] <= s) a = m; else b = m; } const t = (s - c[a]) / (c[b] - c[a] || 1); return [P[a][0] + (P[b][0] - P[a][0]) * t, P[a][1] + (P[b][1] - P[a][1]) * t]; }
  // smussa gli spigoli: le vie di OSM sono spezzate, le strade no
  function smussa(P) {
    for (let g = 0; g < 2; g++) {
      if (P.length < 3) return P;
      const Q = [P[0]];
      for (let i = 1; i < P.length - 1; i++) { const p = P[i], t = q => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, d = Math.min(.27 * l, 9); return [p[0] + (q[0] - p[0]) / l * d, p[1] + (q[1] - p[1]) / l * d]; }; Q.push(t(P[i - 1]), t(P[i + 1])); }
      Q.push(P.at(-1)); P = Q;
    }
    return P;
  }
  // rotonde: una curva che passa per i nodi, con p e q i punti prima e dopo il tratto
  function curva(P, p, q) {
    const Q = [p, ...P, q], R = [P[0]];
    for (let i = 1; i < Q.length - 2; i++) for (let j = 1; j <= 4; j++) { const t = j / 4, [a, b, c, d] = Q.slice(i - 1, i + 3); R.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); }
    return R;
  }
  function campiona(P, passo) { const c = lungo(P), L = c.at(-1), n = Math.max(2, Math.ceil(L / passo)); return {P: Array.from({length: n + 1}, (_, i) => punto(P, c, L * i / n)), L}; }
  const versore = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };

  // centro: [lat, lon] della zona; giro: percorso dell'app, [lat, lon, metri dalla partenza, indice del nodo o -1]
  function costruisci({nodi, vie, giro, centro}) {
    // metri sul piano della mappa (Mercatore), così il disegno combacia con case e parchi anche lontano dal centro
    const [la0, lo0] = centro, KX = 111195 * Math.cos(la0 * Math.PI / 180), my = la => Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360)) * 180 / Math.PI, m0 = my(la0);
    const XY = nodi.map(n => [(n[1] - lo0) * KX, (my(n[0]) - m0) * KX]), segno = nodi.map(n => n[2] || 0);

    // 1. si tagliano le vie agli incroci
    const usi = new Uint8Array(nodi.length); let E = [];
    const V = vie.map(([t, ns]) => { const s = sezione(t); return [s, /^-1$/.test(t.oneway || '') ? [...ns].reverse() : ns]; });
    for (const [, ns] of V) ns.forEach((n, i) => { usi[n] = Math.min(9, usi[n] + (i && i < ns.length - 1 ? 2 : 1)); });
    for (const [s, ns] of V) { let a = 0; for (let i = 1; i < ns.length; i++) if (i === ns.length - 1 || usi[ns[i]] > 2) { E.push({s, n: ns.slice(a, i + 1)}); a = i; } }
    // 2. e si riuniscono i pezzi uguali: in OSM una strada è divisa anche dove cambia solo un'etichetta
    const da = new Map(), metti = e => { for (const n of [e.n[0], e.n.at(-1)]) { if (!da.has(n)) da.set(n, []); da.get(n).push(e); } };
    E.forEach(metti);
    const contaZ = e => e.n.filter(n => segno[n] & 1).length;
    for (const [n, l] of da) {
      if (l.length !== 2 || l[0] === l[1]) continue; let [a, b] = l;
      if (a.n[0] === n && b.n.at(-1) === n) [a, b] = [b, a];
      let sb = b.s, nb = b.n, sa = a.s, na = a.n;
      if (na.at(-1) !== n) { if (sa.uno) continue; na = [...na].reverse(); sa = gira(sa); }
      if (nb[0] !== n) { if (sb.uno) continue; nb = [...nb].reverse(); sb = gira(sb); }
      if (firma(sa) !== firma(sb) || contaZ(a) + contaZ(b) > MAXZ || na[0] === nb.at(-1)) continue;
      const e = {s: sa, n: [...na, ...nb.slice(1)]}; a.via = b.via = true;
      for (const [x, y] of [[a, a.n], [b, b.n]]) for (const m of [y[0], y.at(-1)]) if (m !== n) { const q = da.get(m); q[q.indexOf(x)] = e; }
      l.length = 0; E.push(e);
    }
    E = E.filter(e => !e.via);

    // 3. linee lisce, lunghezze, segnali lungo il tratto
    const dopo = new Map(), prima = new Map(); for (const e of E) if (e.s.rot) { dopo.set(e.n[0], e.n[1]); prima.set(e.n.at(-1), e.n.at(-2)); }
    for (const e of E) {
      const R = e.n.map(n => XY[n]), rc = lungo(R), rl = rc.at(-1);
      Object.assign(e, e.s.rot ? campiona(curva(R, XY[prima.get(e.n[0])] || R[0], XY[dopo.get(e.n.at(-1))] || R.at(-1)), 2.5) : campiona(smussa(R), 5)); const f = e.L / (rl || 1);
      e.c = e.P.map((_, i) => e.L * i / (e.P.length - 1));
      e.sn = rc.map(x => x * f);   // a che metro del tratto sta ogni nodo
      e.segni = e.n.map((n, i) => [rc[i] * f, segno[n], n]).filter(q => q[1]);
      e.z = e.segni.filter(q => q[1] & 1 && q[0] > .5 && q[0] < e.L - .5).slice(0, MAXZ).map(q => ({s: q[0], sem: q[1] & 2 ? 1 : 0, isola: q[1] & 16 ? 1 : 0}));
      e.T = [{c: [0, 0, 0], liscio: 0, stop: 0, sd: 0, in: 0}, {c: [0, 0, 0], liscio: 0, stop: 0, sd: 0, in: 0}]; e.N = []; e.km = e.P.map(() => 9);
    }
    // 4. incroci: a ogni nodo i tratti che ci arrivano
    const nodo = new Map();
    E.forEach((e, i) => { e.i = i; for (const f of [0, 1]) { const n = f ? e.n.at(-1) : e.n[0]; if (!nodo.has(n)) nodo.set(n, []); nodo.get(n).push({e, f}); } });
    const lungoArm = (a, s) => punto(a.e.P, a.e.c, a.f ? a.e.L - s : s);   // s metri dal nodo, andando via
    const destra = a => meta(a.e.s) + (a.f ? a.e.s.mL : a.e.s.mR), sinistra = a => meta(a.e.s) + (a.f ? a.e.s.mR : a.e.s.mL);   // guardando via dal nodo
    const angoli = [], dischi = [], spicchi = [];
    // dentro la carreggiata del braccio b? (p in metri, allargata di K0)
    function dentro(b, p) {
      const P = b.e.P, n = P.length; let m = Infinity, lato = 0;
      for (let j = 0; j < Math.min(n - 1, 16); j++) {
        const u = b.f ? P[n - 1 - j] : P[j], v = b.f ? P[n - 2 - j] : P[j + 1], dx = v[0] - u[0], dy = v[1] - u[1], q = dx * dx + dy * dy || 1, t = ((p[0] - u[0]) * dx + (p[1] - u[1]) * dy) / q;
        if (t < 0 && !j) continue; const w = clamp(t, 0, 1), ex = p[0] - u[0] - dx * w, ey = p[1] - u[1] - dy * w, d = Math.hypot(ex, ey); if (d < m) { m = d; lato = dx * ey - dy * ex; }
      }
      return m < K0 * (lato > 0 ? sinistra(b) : destra(b));
    }
    for (const [n, A] of nodo) {
      for (const a of A) { a.d = versore(lungoArm(a, 0), lungoArm(a, Math.min(9, a.e.L * .6))); a.ang = Math.atan2(a.d[1], a.d[0]); a.t = a.e.T[a.f]; }
      A.sort((x, y) => x.ang - y.ang);
      // chi prosegue dritto in chi: così le due punte combaciano
      const cp = []; for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { const c = A[i].d[0] * A[j].d[0] + A[i].d[1] * A[j].d[1]; if (c < -.55 || A.length === 2) cp.push([c + Math.abs(A[i].e.s.peso - A[j].e.s.peso) * .06, A[i], A[j]]); }
      cp.sort((a, b) => a[0] - b[0]); for (const [, a, b] of cp) if (!a.con && !b.con) { a.con = b; b.con = a; const m = [b.d[0] - a.d[0], b.d[1] - a.d[1]], l = Math.hypot(...m); a.t.tg = l > .3 ? [-m[0] / l, -m[1] / l] : a.d; b.t.tg = l > .3 ? [m[0] / l, m[1] / l] : b.d; }
      const veri = A.filter(a => !a.e.s.servizio); if (veri.length === 2) { const [a, b] = veri; cambio(a, b); if ((a.e.s.sL || a.e.s.sR) !== (b.e.s.sL || b.e.s.sR)) a.t.solo = b.t.solo = true; }
      if (A.length === 2) continue;
      if (A.length < 2) continue;
      // dove una strada si divide in due carreggiate si stringe un po' prima, senza gradino
      if (veri.length === 3) for (const a of veri) { const q = veri.filter(b => b !== a); if (!a.e.s.uno && q.every(b => b.e.s.uno && a.d[0] * b.d[0] + a.d[1] * b.d[1] < -.6)) { const u = Math.max(...q.map(b => meta(b.e.s))) / meta(a.e.s); if (u < 1) a.t.stringe = Math.max(.55, u); } }
      const W = A.map(a => Math.min(destra(a), sinistra(a))).sort((x, y) => y - x); dischi.push([n, W[1] * .97, Math.min(...A.map(a => a.e.s.strada))]);
      // quanto si accorciano le righe di ogni braccio: finché il suo bordo sta dentro la carreggiata di un altro
      for (const a of veri) {
        const c = [0, 0]; let stretto = 0;
        for (const b of veri) {
          if (a === b) continue; const cos = a.d[0] * b.d[0] + a.d[1] * b.d[1], piano = cos > .8;
          for (const lato of [0, 1]) {   // 0 sinistra, 1 destra, guardando via dal nodo
            const o = (lato ? destra(a) : sinistra(a)) * K0 * (lato ? 1 : -1), fine = Math.min(a.e.L, 150); let s = 0, fuori = 0;
            for (let q = 0; q <= fine && fuori < 3; q += 1) { const p = lungoArm(a, q), r = lungoArm(a, q + .5), v = versore(lungoArm(a, Math.max(0, q - .5)), r); if (dentro(b, [p[0] + v[1] * o, p[1] - v[0] * o])) { s = q + 1; fuori = 0; } else if (q > 12) fuori++; }
            if (s > c[lato]) { c[lato] = s; if (piano) stretto |= 1 << lato; else stretto &= ~(1 << lato); }
          }
        }
        // da "guardando via dal nodo" a "nel verso del tratto"
        const [l, r] = a.f ? [c[1], c[0]] : c; a.t.c = [l / K0, Math.max(l, r) / K0, r / K0]; if (a.f) stretto = (stretto & 1) << 1 | stretto >> 1; a.t.liscio = stretto; a.t.in = veri.length > 2 ? 1 : 0;
      }
      // raccordi curvi agli angoli, e zebrature dove due carreggiate si dividono
      for (let i = 0; i < A.length; i++) {
        const a = A[i], b = A[(i + 1) % A.length]; let th = b.ang - a.ang; if (th <= 0) th += 2 * Math.PI; if (a === b) continue;
        const ha = sinistra(a), hb = destra(b);
        if (th > .42 && th < 2.7 && !(a.e.s.rot && b.e.s.rot)) {
          const sn = Math.sin(th), cs = Math.cos(th), da_ = (hb + ha * cs) / sn, db = (ha + hb * cs) / sn, minore = Math.min(a.e.s.peso, b.e.s.peso), r = minore <= 0 ? 1.6 : minore <= 2 ? 3.2 : 5.5;
          let t = Math.min(r / Math.tan(th / 2), 9, Math.max(1, a.e.L / K0 - da_), Math.max(1, b.e.L / K0 - db)); if (Math.max(da_, db) > 30 || t < .4) continue;
          const X = [a.d[0] * da_ - a.d[1] * ha, a.d[1] * da_ + a.d[0] * ha], T1 = [X[0] + a.d[0] * t, X[1] + a.d[1] * t], T2 = [X[0] + b.d[0] * t, X[1] + b.d[1] * t], rr = t * Math.tan(th / 2), C = [T1[0] - a.d[1] * rr, T1[1] + a.d[0] * rr];
          angoli.push({n, X, C, T1, T2, strada: Math.max(a.e.s.strada, b.e.s.strada), marc: a.e.s.sL || a.e.s.sR || b.e.s.sL || b.e.s.sR});
          if (!a.e.s.servizio && !b.e.s.servizio) { const q = a.t, w = b.t, k = .75 * t; const ia = a.f ? 2 : 0, ib = b.f ? 0 : 2; q.rac = Math.max(q.rac || 0, k); w.rac = Math.max(w.rac || 0, k); (q.agg ||= [0, 0, 0])[ia] = k; (w.agg ||= [0, 0, 0])[ib] = k; }
        } else if (th <= .75 && !a.e.s.servizio && !b.e.s.servizio && a.e.s.righe && b.e.s.righe && a.e.s.strada === b.e.s.strada) spicchi.push({a, b, ha, hb});
      }
      for (const a of veri) if (a.t.agg) { const g = a.t.agg; a.t.c[0] += a.t.c[0] ? g[0] : 0; a.t.c[2] += a.t.c[2] ? g[2] : 0; a.t.c[1] = Math.max(a.t.c[1], a.t.c[0], a.t.c[2]); }
    }
    // dove cambia il numero di corsie quella in più si apre da un lato, senza gradini
    function cambio(a, b) {
      if (a.e.s.n < b.e.s.n) [a, b] = [b, a]; const S = a.e.s, Z = b.e.s, su = a.f === b.f;   // su: i due tratti hanno versi opposti
      if (S.n === Z.n) { const u = meta(S), v = meta(Z); if (u > v) a.t.stringe = v / u; else b.t.stringe = u / v; return; }   // stesse corsie, larghezza diversa
      const zf = su ? Z.nb : Z.nf, zb = su ? Z.nf : Z.nb; let m = 0;
      const scegli = (n, q, tt) => { const d = n - q; if (d <= 0) return []; const sin = tt[0] === 1 && !(tt.at(-1) === 4); return Array.from({length: d}, (_, i) => sin ? i : n - 1 - i); };
      for (const i of scegli(S.nf, zf, S.tf)) m |= 1 << (S.nb + i); for (const i of scegli(S.nb, zb, S.tb)) m |= 1 << (S.nb - 1 - i);
      a.t.apre = m;
    }
    const APRE = 26;   // metri per aprire una corsia

    // 5. chi si ferma e dove
    for (const e of E) {
      if (e.s.servizio) continue; const S = e.s;
      for (const f of [0, 1]) {
        if (f === 0 && S.uno) continue; const t = e.T[f], A = nodo.get(f ? e.n.at(-1) : e.n[0]), inc = t.in, sn = segno[f ? e.n.at(-1) : e.n[0]];
        let k = 0, d = 0;
        for (const [s, b] of e.segni) {
          const q = f ? e.L - s : s; if (!(b & 14) || q > 45 || q > e.L * .75 && q > 8) continue;
          if (b & 32 && !f || b & 64 && f) continue;                                    // vale solo per l'altro senso
          const w = b & 4 ? 2 : b & 8 ? 3 : 1; if (w > 1 && !(b & 96) && q > e.L / 2 && !S.uno) continue; if (!inc && w > 1) continue;
          if (!k || w === 1) { k = w; d = q; }
        }
        if (inc && sn & 2) { k = 1; d = 0; }
        if (inc && !S.rot && A.some(a => a.e.s.rot) && k !== 1) { k = 3; d = 0; }        // chi entra in rotonda dà la precedenza
        if (!inc && k === 1 && !e.z.some(z => Math.abs((f ? e.L - z.s : z.s) - d) < 12)) k = 0;
        t.stop = k; t.sd = d;
      }
      // pezzetti in mezzo a un incrocio (fra due carreggiate): niente righe
      e.muto = e.T[0].in && e.T[1].in && !S.rot && !e.z.length && e.L < Math.max(30, (e.T[0].c[1] + e.T[1].c[1]) * 1.5 + 6) && !e.T[0].stop && !e.T[1].stop && !S.link;
      if (e.T[0].in && e.T[1].in && e.L < (e.T[0].c[1] + e.T[1].c[1]) * 1.6 + 3) e.muto = true;
    }
    // 6. quanto si può allargare senza finire sulla carreggiata accanto
    const G = new Map(), CEL = 25, chiave = (x, y) => Math.floor(x / CEL) + ',' + Math.floor(y / CEL);
    for (const e of E) if (!e.s.servizio) e.P.forEach((p, i) => { const k = chiave(...p); if (!G.has(k)) G.set(k, []); G.get(k).push([e, i]); });
    for (const e of E) {
      if (e.s.servizio) continue; const S = e.s, K = e.km;
      e.P.forEach((p, i) => {
        const v = versore(e.P[Math.max(0, i - 1)], e.P[Math.min(e.P.length - 1, i + 1)]), x = Math.floor(p[0] / CEL), y = Math.floor(p[1] / CEL);
        for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const [q, j] of G.get((x + a) + ',' + (y + b)) || []) {
          if (q === e || q.s.strada !== S.strada) continue; const w = versore(q.P[Math.max(0, j - 1)], q.P[Math.min(q.P.length - 1, j + 1)]), c = v[0] * w[0] + v[1] * w[1]; if (Math.abs(c) < .9) continue;
          const dx = q.P[j][0] - p[0], dy = q.P[j][1] - p[1], fronte = dx * v[0] + dy * v[1], lat = dx * v[1] - dy * v[0]; if (Math.abs(fronte) > 4) continue;
          const mio = meta(S) + (lat > 0 ? S.mR : S.mL), suo = meta(q.s) + ((lat > 0) === (c > 0) ? q.s.mL : q.s.mR), d = Math.abs(lat); if (d < (mio + suo) * .8) continue;   // si stanno già unendo
          K[i] = Math.min(K[i], Math.max(1, (d - .8) / (mio + suo)));
        }
      });
    }
    const pari = () => { for (const [, A] of nodo) { const V = A.filter(a => !a.e.s.servizio); if (V.length < 2) continue; const k = Math.min(...V.map(a => a.e.km[a.f ? a.e.km.length - 1 : 0])); for (const a of V) a.e.km[a.f ? a.e.km.length - 1 : 0] = k; } };
    const liscia = () => { for (const e of E) { const K = e.km, d = .02 * (e.L / (K.length - 1)); for (let i = 1; i < K.length; i++) K[i] = Math.min(K[i], K[i - 1] + d); for (let i = K.length - 2; i >= 0; i--) K[i] = Math.min(K[i], K[i + 1] + d); } };
    for (let g = 0; g < 4; g++) { liscia(); pari(); }

    // 7. normali, larghezze, riga continua o tratteggiata
    for (const e of E) {
      const P = e.P, n = P.length, S = e.s, tv = i => i === 0 ? e.T[0].tg || versore(P[0], P[1]) : i === n - 1 ? (e.T[1].tg ? [-e.T[1].tg[0], -e.T[1].tg[1]] : versore(P[n - 2], P[n - 1])) : versore(P[i - 1], P[i + 1]);
      e.N = P.map((_, i) => { const t = tv(i); return [t[1], -t[0]]; });   // verso destra
      e.w = P.map((_, i) => { let w = S.n * S.lw; for (const f of [0, 1]) { const m = e.T[f].apre; if (!m) continue; let q = 0; for (let j = 0; j < 12; j++) q += m >> j & 1; w -= q * S.lw * (1 - clamp((f ? e.L - e.c[i] : e.c[i]) / APRE, 0, 1)); } for (const f of [0, 1]) { const g = e.T[f].stringe; if (g) w *= g + (1 - g) * clamp((f ? e.L - e.c[i] : e.c[i]) / APRE, 0, 1); } return w / 2; });
      // continua: vicino agli incroci e alle strisce, in curva, con quattro corsie, o dove OSM dice che non si sorpassa
      const lontano = S.vel >= 70, Z = [], piega = i => { const a = tv(Math.max(1, i - 3)), b = tv(Math.min(n - 2, i + 3)), k = e.c[Math.min(n - 1, i + 3)] - e.c[Math.max(0, i - 3)]; return Math.abs(Math.asin(clamp(a[0] * b[1] - a[1] * b[0], -1, 1))) / (k || 1); };
      for (const f of [0, 1]) if (e.T[f].in && (e.T[f].stop || e.T[f].c[1] > 4)) { const q = (lontano ? 60 : 24) + e.T[f].c[1]; Z.push(f ? [e.L - q, e.L] : [0, q]); }
      for (const z of e.z) Z.push([z.s - 18, z.s + 18]);
      const sempre = S.nf + S.nb > 2 || S.sorpasso === 'no', maiPiu = S.sorpasso === 'yes';
      const D = P.map((_, i) => { if (sempre) return 0; let d = 999; for (const [a, b] of Z) d = Math.min(d, e.c[i] < a ? a - e.c[i] : e.c[i] > b ? e.c[i] - b : 0); if (!maiPiu && n > 8 && piega(i) > 1 / (lontano ? 190 : 75)) d = 0; return d; });
      for (let i = 1; i < n; i++) D[i] = Math.min(D[i], D[i - 1] + e.c[i] - e.c[i - 1]); for (let i = n - 2; i >= 0; i--) D[i] = Math.min(D[i], D[i + 1] + e.c[i + 1] - e.c[i]);
      e.cont = D.map(d => d < 4 ? 1 : d < (lontano ? 55 : 20) ? .5 : 0);
    }

    // 8. tabella per lo shader
    const T = new Float32Array(COL * 4 * E.length), impacca = a => a.reduce((s, b, i) => i < 8 ? s + b * 8 ** i : s, 0);
    for (const e of E) {
      const S = e.s, [A, B] = e.T, o = e.i * COL * 4, passo = S.vel > 110 || S.autostrada && !S.link ? 0 : S.vel > 50 || PESO[S.h] >= 6 ? 1 : 2;
      T.set([S.nf, S.nb, S.lw, (S.bordi ? 1 : 0) | (S.righe ? 2 : 0) | (e.muto ? 4 : 0) | (S.rot ? 8 : 0) | (S.uno || S.unica ? 16 : 0) | (PESO[S.h] >= 6 ? 32 : 0) | (PESO[S.h] <= 2 ? 64 : 0) | (S.servizio ? 128 : 0),
        S.mL, S.mR, e.L, passo, ...A.c, A.liscio, ...B.c, B.liscio, A.stop, A.sd, B.stop, B.sd, A.apre || 0, B.apre || 0, e.z.length, S.peso,
        impacca(S.tf), impacca(S.tb), (A.rac || 0) + (A.in ? 100 : 0), (B.rac || 0) + (B.in ? 100 : 0)], o);
      T[o + 40] = A.stringe || 1; T[o + 41] = B.stringe || 1;
      e.z.forEach((z, i) => { T[o + 28 + i * 2] = z.s; T[o + 29 + i * 2] = z.sem | z.isola << 1; });
    }

    // 9. figure: nastri (vertice: base xy, scarto xy, bordo xy, u, s, riga di T, kmax, continua), dischi e raccordi
    const F = 11, livelli = new Map([[0, {as: [], ri: [], zi: []}]]), liv = l => { if (!livelli.has(l)) livelli.set(l, {as: [], ri: [], zi: []}); return livelli.get(l); };
    const Vt = [], nuovo = (...x) => { for (const y of x) Vt.push(y); return Vt.length / F - 1; };
    for (const e of [...E].sort((a, b) => a.s.peso - b.s.peso)) {
      const S = e.s, l = liv(S.strada); let p = -1;
      e.P.forEach((q, i) => {
        const N = e.N[i], a = e.w[i] + S.mL, b = e.w[i] + S.mR, mk = d => d && !(i === 0 && e.T[0].solo || i === e.P.length - 1 && e.T[1].solo) ? 1.7 : .35;
        const u = nuovo(q[0], q[1], -N[0] * a, -N[1] * a, -N[0] * mk(S.sL), -N[1] * mk(S.sL), -a, e.c[i], e.i, e.km[i], e.cont[i]); nuovo(q[0], q[1], N[0] * b, N[1] * b, N[0] * mk(S.sR), N[1] * mk(S.sR), b, e.c[i], e.i, e.km[i], e.cont[i]);
        if (p >= 0) { l.as.push(p, p + 1, u, u, p + 1, u + 1); if (!S.servizio && !e.muto) l.ri.push(p, p + 1, u, u, p + 1, u + 1); } p = u;
      });
    }
    const kmNodo = n => Math.min(9, ...nodo.get(n).filter(a => !a.e.s.servizio).map(a => a.e.km[a.f ? a.e.km.length - 1 : 0]));
    for (const [n, r, l] of dischi) { const p = XY[n], k = kmNodo(n), c = nuovo(p[0], p[1], 0, 0, 0, 0, 0, 0, -1, k, 0), I = liv(l).as; for (let i = 0; i <= 14; i++) { const x = Math.cos(i / 14 * 2 * Math.PI), y = Math.sin(i / 14 * 2 * Math.PI), q = nuovo(p[0], p[1], x * r, y * r, 0, 0, 0, 0, -1, k, 0); if (i) I.push(c, q - 1, q); } }
    for (const {n, X, C, T1, T2, strada, marc} of angoli) {
      const p = XY[n], k = kmNodo(n), I = liv(strada).as, c = nuovo(p[0], p[1], X[0], X[1], 0, 0, 0, 0, -1, k, 0), a0 = Math.atan2(T1[1] - C[1], T1[0] - C[0]); let da_ = Math.atan2(T2[1] - C[1], T2[0] - C[0]) - a0; da_ = Math.atan2(Math.sin(da_), Math.cos(da_));
      const r = Math.hypot(T1[0] - C[0], T1[1] - C[1]), m = Math.min(marc ? 1.7 : .35, r * .8);
      for (let i = 0; i <= 7; i++) { const x = Math.cos(a0 + da_ * i / 7), y = Math.sin(a0 + da_ * i / 7), q = nuovo(p[0], p[1], C[0] + x * r, C[1] + y * r, -x * m, -y * m, 0, 0, -1, k, 0); if (i) I.push(c, q - 1, q); }
    }
    // zebrature: fra i bordi interni di due carreggiate che si dividono. Vertice: base e scarto dei due bordi, lato, distanza, kmax
    const Zv = [], FZ = 11;
    for (const {a, b, ha, hb} of spicchi) {
      let p = -1; const M = Math.min(a.e.L, b.e.L, 130);
      for (let s = 0; s <= M; s += 3) {
        const g = (x, h, seg) => { const P = lungoArm(x, s), v = versore(lungoArm(x, Math.max(0, s - 1)), lungoArm(x, s + 1)); return [P[0], P[1], -v[1] * h * seg, v[0] * h * seg]; }, A = g(a, ha, 1), B = g(b, hb, -1);
        const k = Math.min(kmNodo(a.f ? a.e.n.at(-1) : a.e.n[0]), 1.8), gap = Math.hypot(B[0] + B[2] * k - A[0] - A[2] * k, B[1] + B[3] * k - A[1] - A[3] * k);
        const u = Zv.length / FZ; for (const q of [0, 1]) Zv.push(...A, ...B, q, s, Math.min(9, kmNodo(a.f ? a.e.n.at(-1) : a.e.n[0])));
        if (p >= 0) liv(a.e.s.strada).zi.push(p, p + 1, u, u, p + 1, u + 1); p = u;
        if (s > 6 && gap > 5.5 && s > (a.t.c[1] + b.t.c[1]) / 2 * k) break;
      }
    }
    // indici in fila, livello per livello
    const I = [], Iz = [], strati = [...livelli].sort((a, b) => a[0] - b[0]).map(([l, q]) => { const o = {l, as: [I.length, q.as.length]}; for (const x of q.as) I.push(x); o.ri = [I.length, q.ri.length]; for (const x of q.ri) I.push(x); o.zi = [Iz.length, q.zi.length]; for (const x of q.zi) Iz.push(x); return o; });

    return {la0, lo0, KX, m0, T, COL, righe: E.length, V: new Float32Array(Vt), F, I: new Uint32Array(I), Zv: new Float32Array(Zv), FZ, Iz: new Uint32Array(Iz), strati, percorso: percorso(giro)};

    // ───────────── il percorso dentro la corsia giusta ─────────────
    function percorso(giro) {
      const dove = new Map(); for (const e of E) e.n.forEach((n, i) => { if (i) { dove.set(e.n[i - 1] + '>' + n, [e, 1, i]); if (!e.s.uno) dove.set(n + '>' + e.n[i - 1], [e, 0, i]); } });
      // passi: un pezzo di tratto (da che metro a che metro, e i metri dell'app corrispondenti) o, dove la strada non c'è, la linea com'è
      const passi = [], piano = q => [(q[1] - lo0) * KX, (my(q[0]) - m0) * KX];
      for (let i = 1; i < giro.length; i++) {
        const a = giro[i - 1], b = giro[i], q = a[3] >= 0 && b[3] >= 0 && dove.get(a[3] + '>' + b[3]), u = passi.at(-1);
        if (!q) { if (u && !u.e) u.P.push([...piano(b), b[2]]); else passi.push({P: [[...piano(a), a[2]], [...piano(b), b[2]]]}); continue; }
        const [e, av, j] = q, p0 = e.sn[av ? j - 1 : j], p1 = e.sn[av ? j : j - 1];
        if (u && u.e === e && u.av === av && Math.abs(u.pos.at(-1) - p0) < .01) { u.pos.push(p1); u.ss.push(b[2]); } else passi.push({e, av, pos: [p0, p1], ss: [a[2], b[2]]});
      }
      const B = [];
      passi.forEach((u, j) => {
        if (!u.e) { for (const [x, y, s] of u.P) B.push([x, y, 0, 1.3, 0, 3.2, 50, s]); return; }
        const {e, av, pos, ss} = u, S = av ? e.s : gira(e.s), P = av ? e.P : [...e.P].reverse(), pros = passi[j + 1], fine = av ? 1 : 0, inFondo = Math.abs(pos.at(-1) - (av ? e.L : 0)) < .5; let giraA = 2;
        if (pros && pros.e && inFondo && e.T[fine].in) { const q = pros.av ? pros.e.P : [...pros.e.P].reverse(), a = versore(P.at(-2), P.at(-1)), b = versore(q[0], q[Math.min(2, q.length - 1)]), s = a[0] * b[1] - a[1] * b[0], c = a[0] * b[0] + a[1] * b[1]; if (s > .5 || c < -.3) giraA = 1; else if (s < -.5) giraA = 4; }
        const conf = S.tf.map((b, i) => b & giraA ? i : -1).filter(i => i >= 0); let c = S.nf - 1; if (S.tf.length === S.nf && conf.length) c = giraA === 1 ? conf[0] : conf.at(-1); else if (giraA === 1 && S.nf > 1 && !S.rot) c = 0;
        const off = S.unica ? 0 : (S.nb + c + .5 - S.n / 2) * S.lw;   // centro della corsia, dal centro della strada
        const lo = Math.min(pos[0], pos.at(-1)), hi = Math.max(pos[0], pos.at(-1)), D = [lo, ...e.c.filter(x => x > lo + .5 && x < hi - .5), hi]; if (!av) D.reverse();
        let k = 0; const passo = e.L / (e.P.length - 1);
        for (const d of D) { while (k < pos.length - 2 && (av ? pos[k + 1] < d : pos[k + 1] > d)) k++; const t = clamp((d - pos[k]) / (pos[k + 1] - pos[k] || 1), 0, 1); B.push([...punto(e.P, e.c, d), off, e.km[Math.round(d / passo)], S.strada, S.lw, S.vel || (PESO[S.h] >= 6 ? 90 : 50), ss[k] + (ss[k + 1] - ss[k]) * t]); }
      });
      if (B.length < 2) return {pts: [], da: 0, a: 0};
      // passo costante e curve morbide
      const c = lungo(B), L = c.at(-1), n = Math.floor(L / 2), R = []; let k = 0;
      for (let i = 0; i <= n; i++) { const s = i * 2; while (k < B.length - 2 && c[k + 1] < s) k++; const t = clamp((s - c[k]) / (c[k + 1] - c[k] || 1), 0, 1); R.push([0, 1, 2, 3, 5].map(q => B[k][q] + (B[k + 1][q] - B[k][q]) * t).concat(B[k][4], B[k][6], B[k][7] + (B[k + 1][7] - B[k][7]) * t)); }
      const media = (q, r) => { const x = R.map(p => p[q]), m = x.length - 1; R.forEach((p, i) => { let a = 0; for (let j = -r; j <= r; j++) a += x[clamp(i + j, 0, m)]; p[q] = a / (2 * r + 1); }); };
      for (let g = 0; g < 2; g++) { media(0, 3); media(1, 3); media(2, 6); media(3, 3); media(4, 4); }
      const pts = R.map((p, i) => { const t = versore(R[Math.max(0, i - 1)], R[Math.min(R.length - 1, i + 1)]), N = [t[1], -t[0]]; return {x: p[0], y: p[1], ox: N[0] * p[2], oy: N[1] * p[2], nx: N[0], ny: N[1], km: p[3], lw: p[4], strada: p[5], vel: p[6], s: p[7]}; });
      return {pts, da: pts[0]?.s, a: pts.at(-1)?.s};
    }
  }
  return {costruisci};
})();

// ───────────── worker: dai riquadri del sito alla zona da disegnare ─────────────
// {codice, base, creato, celle, corsie} una volta; poi {n, centro, raggio, giro} → {n, dati} o {n, errore}.
// L = strade, C = in più numero di corsie, larghezze e strisce pedonali (strumenti/costruisci_strade.py). Senza C si va a occhio.
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  const DLAT = .05, DLON = .07, aperti = new Map(); let leggi, conf, coda = Promise.resolve();
  async function scarica(lv, k) {
    const url = `${conf.base}${lv}/${k}.bin`; let c = null, r = null;
    try { c = await caches.open('corsie-' + conf.creato); r = await c.match(url); } catch (_) {}
    if (!r) { const ac = new AbortController(), t = setTimeout(() => ac.abort(), 15000); try { r = await fetch(url, {signal: ac.signal}); if (!r.ok) throw new Error('HTTP ' + r.status); if (c) await c.put(url, r.clone()).catch(() => {}); else r = r.clone(); } finally { clearTimeout(t); } }
    return new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  }
  // livello C: vie → tag in più, nodi → segnaletica
  function leggiC(u8) {
    let o = 4; const uv = () => { let v = 0, m = 1, b; do { b = u8[o++]; v += (b & 127) * m; m *= 128; } while (b & 128); return v; }, td = new TextDecoder();
    if (String.fromCharCode(...u8.subarray(0, 4)) !== 'PLC1') throw new Error('formato corsie sconosciuto');
    const S = Array.from({length: uv()}, () => { const l = uv(), t = td.decode(u8.subarray(o, o + l)); o += l; return t; }), G = Array.from({length: uv()}, () => { const t = {}; for (let n = uv(); n--;) { const k = S[uv()]; t[k] = S[uv()]; } return t; });
    const vie = new Map(), nodi = new Map(); let id = 0; for (let n = uv(); n--;) { id += uv(); vie.set(id, G[uv()]); } id = 0; for (let n = uv(); n--;) { id += uv(); nodi.set(id, uv()); }
    return {vie, nodi};
  }
  async function riquadro(k) {
    if (aperti.has(k)) { const q = aperti.get(k); aperti.delete(k); aperti.set(k, q); return q; }
    const [L, C] = await Promise.all([scarica('L', k), conf.corsie ? scarica('C', k).then(leggiC).catch(() => null) : null]), pos = new Map(), vie = [];
    for (const el of leggi(L).elements) {
      if (el.type === 'node') { const t = el.tags || {}; pos.set(el.id, [el.lat, el.lon, (t.highway === 'traffic_signals' ? 2 : t.highway === 'stop' ? 4 : t.highway === 'give_way' ? 8 : 0) | (C && C.nodi.get(el.id) || 0)]); }
      else if (el.type === 'way' && el.tags && el.tags.highway) vie.push([el.id, C && C.vie.has(el.id) ? {...el.tags, ...C.vie.get(el.id)} : el.tags, el.nodes]);
    }
    const q = {pos, vie}; aperti.set(k, q); while (aperti.size > 6) aperti.delete(aperti.keys().next().value); return q;
  }
  async function zona({centro, raggio, giro}) {
    const dla = raggio / 111195, dlo = dla / Math.cos(centro[0] * Math.PI / 180), Q = [];
    for (let i = Math.floor((centro[0] - dla) / DLAT); i <= Math.floor((centro[0] + dla) / DLAT); i++) for (let j = Math.floor((centro[1] - dlo) / DLON); j <= Math.floor((centro[1] + dlo) / DLON); j++) if (conf.celle.has(`${i}_${j}`)) Q.push(riquadro(`${i}_${j}`));
    if (!Q.length) throw new Error('fuori zona');
    const nodi = [], vie = [], num = new Map(), viste = new Set(), qui = new Map(), ch = (a, b) => Math.round(a * 1e7) + ',' + Math.round(b * 1e7);
    for (const {pos, vie: V} of await Promise.all(Q)) for (const [id, t, ns] of V) {
      if (viste.has(id) || !ns.some(n => { const p = pos.get(n); return p && Math.abs(p[0] - centro[0]) < dla && Math.abs(p[1] - centro[1]) < dlo; })) continue; viste.add(id);
      vie.push([t, ns.map(n => { if (!num.has(n)) { const p = pos.get(n); num.set(n, nodi.length); qui.set(ch(p[0], p[1]), nodi.length); nodi.push(p); } return num.get(n); })]);
    }
    const G = []; for (let i = 0; i < giro.length; i += 3) G.push([giro[i], giro[i + 1], giro[i + 2], qui.get(ch(giro[i], giro[i + 1])) ?? -1]);
    return corsieDati.costruisci({nodi, vie, giro: G, centro});
  }
  onmessage = ({data: m}) => {
    if (m.codice) { conf = m; leggi = new Function('return ' + m.codice)(); self.caches?.keys().then(K => K.forEach(k => { if (/^corsie-/.test(k) && k !== 'corsie-' + m.creato) caches.delete(k); })).catch(() => {}); return; }
    coda = coda.then(() => zona(m)).then(d => postMessage({n: m.n, dati: d}, [d.T, d.V, d.I, d.Zv, d.Iz].map(x => x.buffer)), e => postMessage({n: m.n, errore: String(e && e.message || e)}));
  };
}
if (typeof module !== 'undefined') module.exports = corsieDati;
