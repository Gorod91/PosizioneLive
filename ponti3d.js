// Ponti e cavalcavia in 3D. Usato da index.html con creaPonti3D(app).
// Dai riquadri della mappa (brunnel = bridge): dove un ponte scavalca una strada o una ferrovia l'impalcato sale, con rampe sulle
// strade collegate; su valli e fiumi va dritto da una sponda all'altra. Percorso, freccia, code e auto ci stanno sopra.
// Si appoggia al terreno acceso o spento da "rilievi" (index.html): qui le quote si leggono soltanto.
/* global maplibregl */
function creaPonti3D(app) {
  const HP = 13, RAMPA = 120, Z_ON = 14.8, Z_PIENO = 15.4;   // altezza di un cavalcavia (m, più del vero perché si veda), lunghezza rampe (m), zoom in cui compaiono
  const D2R = Math.PI / 180, EXT = 4096, N14 = 16384 * EXT;
  let map = null, pontiOn = true, sospesi = false, demVer = 0;

  const esag = () => map && map.terrain ? map.terrain.exaggeration : 0;
  function quotaVera(lon, lat) {    // metri sul mare, non esagerati (0 senza terreno)
    const t = map.terrain; if (!t) return 0;
    const {tileID, mercatorX, mercatorY} = t._getOverscaledTileIDFromLngLatZoom(new maplibregl.LngLat(lon, lat), map.transform.tileZoom);
    return t.getDEMElevation(tileID, mercatorX % 8192, mercatorY % 8192) || 0;
  }
  // altezza (m) per i livelli WebGL: 0 = quota del centro della mappa, dove punta la telecamera
  const alt = (lon, lat) => map && map.terrain ? quotaVera(lon, lat) * esag() - map.transform.elevation : 0;

  // ───────────── rete dei ponti ─────────────
  const CLS = ['motorway', 'mlink', 'primary', 'secondary', 'link', 'minor', 'service', 'rail', 'trunk', 'tertiary', 'privata'];
  function classe(p) {
    const r = p.ramp === 1;
    if (p.access === 'no' && /^(minor|service|track)$/.test(p.class)) return 10;
    switch (p.class) {
      case 'motorway': return r ? 1 : 0;
      case 'trunk': return r ? 4 : 8;
      case 'primary': return r ? 4 : 2;
      case 'secondary': return r ? 4 : 3;
      case 'tertiary': return r ? 4 : 9;
      case 'minor': case 'busway': return r ? 4 : 5;
      case 'service': case 'track': return 6;
      case 'rail': case 'transit': return 7;
    }
    return -1;
  }
  const tiles = new Map();          // 'x/y' → strade del riquadro z14, null se non arrivato
  async function caricaRiquadro(k) {
    tiles.set(k, null);
    try {
      const src = map.getSource('openmaptiles'), u = src && src.tiles && src.tiles[0];
      if (!u) throw new Error('niente riquadri');
      const [x, y] = k.split('/'), r = await fetch(u.replace('{z}', 14).replace('{x}', x).replace('{y}', y));
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const L = app.mvtDecode(new Uint8Array(await r.arrayBuffer()), 'transportation').find(l => l.name === 'transportation'), out = [];
      if (L) for (const f of L.feats) {
        if (f.type !== 2 || f.props.brunnel === 'tunnel') continue;
        const c = classe(f.props); if (c < 0) continue;
        const br = f.props.brunnel === 'bridge', lv = +f.props.layer || 0, q = EXT / L.extent;
        for (const l of f.lines) for (const s of ritaglia(l.map(p => [p[0] * q, p[1] * q]))) out.push({c, br, lv: br ? Math.max(1, lv) : lv, l: s.map(p => [p[0] + x * EXT, p[1] + y * EXT])});
      }
      tiles.set(k, out);
      while (tiles.size > 30) tiles.delete(tiles.keys().next().value);
    } catch (_) { setTimeout(() => { if (!tiles.get(k)) tiles.delete(k); }, 8000); }
  }
  function ritaglia(l) {   // i riquadri si sovrappongono un po' ai bordi: si tiene solo la parte dentro
    const out = []; let cur = null;
    for (let i = 1; i < l.length; i++) {
      const [ax, ay] = l[i - 1], dx = l[i][0] - ax, dy = l[i][1] - ay; let t0 = 0, t1 = 1, ok = true;
      for (const [p, q] of [[-dx, ax], [dx, EXT - ax], [-dy, ay], [dy, EXT - ay]]) {
        if (!p) { if (q < 0) ok = false; } else { const r = q / p; if (p < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r); }
      }
      if (!ok || t0 >= t1) { cur = null; continue; }
      const P = t => [Math.round(ax + dx * t), Math.round(ay + dy * t)];
      if (!cur || t0 > 0) { cur = [P(t0)]; out.push(cur); }
      cur.push(P(t1)); if (t1 < 1) cur = null;
    }
    return out;
  }
  // coda di priorità minima
  function coda() {
    const h = [];
    return {get n() { return h.length; },
      push(k, v) { let i = h.push([k, v]) - 1; while (i) { const p = (i - 1) >> 1; if (h[p][0] <= h[i][0]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } },
      pop() { const r = h[0], x = h.pop(); if (h.length) { h[0] = x; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= h.length) break; if (c + 1 < h.length && h[c + 1][0] < h[c][0]) c++; if (h[i][0] <= h[c][0]) break; [h[i], h[c]] = [h[c], h[i]]; i = c; } } return r; }};
  }
  const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  let rete = null;         // {st: stazioni alzate, grid}
  // calcola le altezze su un grafo delle strade dei riquadri attorno: ogni scavalco "tira su" i punti collegati, sempre meno
  // allontanandosi (rampe); la strada scavalcata resta a terra
  function costruisciRete(ks) {
    const lat0 = 2 * Math.atan(Math.exp(Math.PI - 2 * Math.PI * (+ks[0].split('/')[1] + .5) / 16384)) / D2R - 90;
    const U = 40075016.7 * Math.cos(lat0 * D2R) / N14;          // metri per unità
    const X = [], Y = [], adj = [], idx = new Map(), E = [], linee = [];
    const VIC = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]], chiave = (x, y, rail) => (rail ? -1 : 1) * (x * 134217728 + y);
    const nodo = (x, y, rail, capo) => {     // capo: estremità di una strada, può differire di un'unità da quella con cui si unisce
      const e = idx.get(chiave(x, y, rail)); if (e !== undefined) return e;
      if (capo) for (const [dx, dy] of VIC) { const v = idx.get(chiave(x + dx, y + dy, rail)); if (v !== undefined) return v; }
      const v = X.length; X.push(x); Y.push(y); adj.push([]); idx.set(chiave(x, y, rail), v); return v;
    };
    let ponti = 0;
    for (const k of ks) for (const f of tiles.get(k) || []) {
      const rail = f.c === 7, vs = [nodo(f.l[0][0], f.l[0][1], rail, true)];
      if (f.br) ponti++;
      for (let i = 1; i < f.l.length; i++) {
        const [ax, ay] = f.l[i - 1], [bx, by] = f.l[i], n = f.br ? Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * U / 25)) : 1;
        for (let j = 1; j <= n; j++) {
          const v = nodo(Math.round(ax + (bx - ax) * j / n), Math.round(ay + (by - ay) * j / n), rail, i === f.l.length - 1 && j === n), u = vs[vs.length - 1];
          if (v === u) continue;
          const e = {a: u, b: v, L: Math.hypot(X[v] - X[u], Y[v] - Y[u]) * U, f, src: null, zero: null};
          adj[u].push(E.length); adj[v].push(E.length); E.push(e); vs.push(v);
        }
      }
      if (vs.length > 1) linee.push({f, vs});
    }
    if (!ponti) return {st: [], linee: [], grid: new Map(), U, lat0};
    const n = X.length, CELL = 60 / U, grid = new Map();
    const celle = (e, fn) => { const x0 = Math.min(X[e.a], X[e.b]), x1 = Math.max(X[e.a], X[e.b]), y0 = Math.min(Y[e.a], Y[e.b]), y1 = Math.max(Y[e.a], Y[e.b]);
      for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) for (let j = Math.floor(y0 / CELL); j <= Math.floor(y1 / CELL); j++) fn(i * 1e6 + j); };
    // solo le celle toccate dai ponti
    const attive = new Set(); for (const e of E) if (e.f.br) celle(e, k => attive.add(k));
    E.forEach((e, i) => celle(e, k => { if (attive.has(k)) { if (!grid.has(k)) grid.set(k, []); grid.get(k).push(i); } }));
    // scavalchi
    const visti = new Set();
    E.forEach((e, i) => { if (!e.f.br) return; celle(e, k => { for (const j of grid.get(k) || []) {
      const g = E[j]; if (g.f.lv >= e.f.lv || g.a === e.a || g.a === e.b || g.b === e.a || g.b === e.b) continue;
      const key = i * 1e6 + j; if (visti.has(key)) continue; visti.add(key);
      const ax = X[e.a], ay = Y[e.a], rx = X[e.b] - ax, ry = Y[e.b] - ay, sx = X[g.b] - X[g.a], sy = Y[g.b] - Y[g.a], den = rx * sy - ry * sx;
      if (Math.abs(den) < 1e-9) continue;
      const t = ((X[g.a] - ax) * sy - (Y[g.a] - ay) * sx) / den, u = ((X[g.a] - ax) * ry - (Y[g.a] - ay) * rx) / den;
      if (t < 0 || t > 1 || u < 0 || u > 1) continue;
      (e.src ||= []).push([t * e.L, HP * e.f.lv]);
      if (!g.f.br) (g.zero ||= []).push(u * g.L);
    } }); });
    // ponti lunghi: componenti collegate, estremi, tratto centrale tutto alzato
    const comp = new Int32Array(n).fill(-1), comps = [];
    const brAdj = v => adj[v].filter(i => E[i].f.br);
    for (let s = 0; s < n; s++) {
      if (comp[s] >= 0 || !brAdj(s).length) continue;
      const C = {vs: [], bordi: [], L: 0, H: 0}, st = [s]; comp[s] = comps.length;
      while (st.length) { const v = st.pop(); C.vs.push(v);
        const b = brAdj(v); if (b.length < 2 || b.length < adj[v].length) C.bordi.push(v);
        for (const i of b) { const e = E[i], w = e.a === v ? e.b : e.a; C.L += e.L / 2; if (e.src) for (const q of e.src) C.H = Math.max(C.H, q[1]); if (comp[w] < 0) { comp[w] = comps.length; st.push(w); } } }
      comps.push(C);
    }
    const dist = (semi, soloPonti, max) => { const d = new Map(), q = coda(); for (const [v, x] of semi) if (!(d.get(v) <= x)) { d.set(v, x); q.push(x, v); }
      while (q.n) { const [x, v] = q.pop(); if (x > d.get(v)) continue; for (const i of adj[v]) { const e = E[i]; if (soloPonti && !e.f.br) continue; const w = e.a === v ? e.b : e.a, y = x + e.L; if (y > max || d.get(w) <= y) continue; d.set(w, y); q.push(y, w); } } return d; };
    const PEND = HP / RAMPA, phi = new Float32Array(n), alto = new Float32Array(n), q = coda();   // phi = altezza lineare, alto = quella dello scavalco da cui viene
    const semina = (v, x, H) => { if (x > phi[v]) { phi[v] = x; alto[v] = H; q.push(-x, v); } };
    const lonlat = v => [X[v] / N14 * 360 - 180, 2 * Math.atan(Math.exp(Math.PI - 2 * Math.PI * Y[v] / N14)) / D2R - 90];
    const base = new Float32Array(n);
    comps.forEach(C => {
      const H = C.H || (C.L > 60 ? 3 : 0);
      if (H && C.L > 90) for (const [v, d] of dist(C.bordi.map(v => [v, 0]), true, 1e9)) if (d > 40) semina(v, H, H);
      // piano del ponte: dritto fra le quote delle sponde
      const pesi = C.vs.length > 1 && map.terrain ? C.bordi.slice(0, 12).map(b => { const [lo, la] = lonlat(b); return [quotaVera(lo, la), dist([[b, 0]], true, 1e9)]; }) : [];
      for (const v of C.vs) { let s = 0, w = 0; for (const [g, d] of pesi) { const x = 1 / Math.max(.01, d.get(v) ?? 1e9); s += g * x; w += x; } base[v] = w ? s / w : -1e4; }
    });
    for (const e of E) if (e.src) for (const [x, H] of e.src) { semina(e.a, H - x * PEND, H); semina(e.b, H - (e.L - x) * PEND, H); }
    while (q.n) { const [m, v] = q.pop(); if (-m < phi[v] - 1e-4) continue; for (const i of adj[v]) { const e = E[i], w = e.a === v ? e.b : e.a, y = phi[v] - e.L * PEND; if (y > phi[w] + 1e-3) { phi[w] = y; alto[w] = alto[v]; q.push(-y, w); } } }
    const zeri = []; for (const e of E) if (e.zero) for (const x of e.zero) { zeri.push([e.a, x], [e.b, e.L - x]); }
    const d0 = dist(zeri, false, 60);
    const altezza = (e, x) => {
      let p = phi[e.a] - x * PEND, H = alto[e.a]; const p2 = phi[e.b] - (e.L - x) * PEND; if (p2 > p) { p = p2; H = alto[e.b]; }
      if (e.src) for (const [s, h] of e.src) { const y = h - Math.abs(x - s) * PEND; if (y > p) { p = y; H = h; } }
      if (p <= 0) return 0;
      let z = Math.min((d0.get(e.a) ?? 1e9) + x, (d0.get(e.b) ?? 1e9) + e.L - x); if (e.zero) for (const s of e.zero) z = Math.min(z, Math.abs(x - s));
      return H * smooth(p / H) * (e.f.br ? 1 : smooth(z / 50));
    };
    // stazioni ogni ≤ 8 m lungo le strade alzate
    const strisce = [], gst = new Map(), gsr = new Map(), edgeOf = new Map(); E.forEach(e => edgeOf.set(e.a + '_' + e.b, e));
    for (const {f, vs} of linee) {
      let cur = null; if (!f.br && !vs.some((v, i) => phi[v] > 0)) continue;
      for (let i = 1; i < vs.length; i++) {
        const e = edgeOf.get(vs[i - 1] + '_' + vs[i]); if (!e) { cur = null; continue; }
        const m = Math.max(1, Math.ceil(e.L / 8));
        for (let j = cur ? 1 : 0; j <= m; j++) {
          const t = j / m, h = altezza(e, t * e.L), on = f.br || h > .25;
          if (!on) { cur = null; continue; }
          const x = X[e.a] + (X[e.b] - X[e.a]) * t, y = Y[e.a] + (Y[e.b] - Y[e.a]) * t;
          const S = {x: x / N14, y: y / N14, h: Math.max(h, f.br ? .4 : 0), b: f.br ? base[e.a] + (base[e.b] - base[e.a]) * t : -1e4, br: f.br,
            sotto: !!(e.src && e.src.some(s => Math.abs(s[0] - t * e.L) < 9)), dx: X[e.b] - X[e.a], dy: Y[e.b] - Y[e.a]};
          const lo = S.x * 360 - 180, la = 2 * Math.atan(Math.exp(Math.PI - 2 * Math.PI * S.y)) / D2R - 90; S.g = quotaVera(lo, la); if (S.b < -9e3) S.b = S.g;   // rampe: seguono il terreno
          if (!cur) strisce.push(cur = {c: f.c, st: []});
          cur.st.push(S);
        }
      }
    }
    const C2 = 30 / 40075016.7;          // griglia per cercare il ponte sotto un punto
    for (const s of strisce) for (let i = 1; i < s.st.length; i++) { const a = s.st[i - 1], b = s.st[i];
      const g = s.c === 7 ? gsr : gst, k = Math.floor((a.x + b.x) / 2 / C2) * 4e6 + Math.floor((a.y + b.y) / 2 / C2); if (!g.has(k)) g.set(k, []); g.get(k).push([a, b]); }   // gsr: ferrovie, per i treni
    return {strisce, gst, gsr, C2, lat0};
  }
  // altezza (m, sopra il terreno disegnato) del ponte o rampa sotto il punto, se corre nella stessa direzione; null se non c'è
  function sopra(lat, lon, hdg, vicino = null, treno = false) {
    if (!rete || !rete.gst) return null; const C2 = rete.C2, gst = treno ? rete.gsr : rete.gst; if (!gst.size) return null;
    const m = maplibregl.MercatorCoordinate.fromLngLat([lon, lat]), i0 = Math.floor(m.x / C2), j0 = Math.floor(m.y / C2), M = 40075016.7 * Math.cos(lat * D2R);
    const ux = Math.sin(hdg * D2R), uy = -Math.cos(hdg * D2R); let best = null;
    for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) for (const [a, b] of gst.get(i * 4e6 + j) || []) {
      const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy; if (!l2) continue;
      const t = Math.max(0, Math.min(1, ((m.x - a.x) * dx + (m.y - a.y) * dy) / l2)), d = Math.hypot(a.x + dx * t - m.x, a.y + dy * t - m.y) * M;
      if (d > 7 || Math.abs((dx * ux + dy * uy) / Math.sqrt(l2)) < .88) continue;
      const S = {h: a.h + (b.h - a.h) * t, b: a.b + (b.b - a.b) * t, g: a.g + (b.g - a.g) * t, d}, h = rialzo(S);
      const voto = d + (vicino == null ? 0 : Math.abs(h - vicino) * 2); if (vicino != null && Math.abs(h - vicino) > 5) continue;
      if (!best || voto < best.voto) best = {voto, h};
    }
    return best ? best.h : null;
  }
  const rialzo = S => Math.max(S.b * ESe() + S.h, S.g * ESe() + .3) - S.g * ESe();
  const ESe = () => map.terrain ? app.esagera() || esag() : 0;   // quella finale: mentre il rilievo si alza non si rifà il conto

  // ───────────── tratti del percorso sui ponti ─────────────
  let alti = [], altiDi = null, campioni = [];   // [[s0, s1], …] in metri di percorso
  function profilo(P) {
    alti = []; campioni = []; altiDi = P && P.pts; if (!P || !rete || !rete.gst || !rete.gst.size) return;
    const c = map.getCenter(); let h = null, on = null;
    for (let i = 0; i < P.pts.length - 1; i++) {
      const a = P.pts[i], b = P.pts[i + 1], L = P.cum[i + 1] - P.cum[i]; if (!(L > 0)) continue;
      if (Math.min(Math.abs(a[0] - c.lat), Math.abs(b[0] - c.lat)) > .04 && L < 3000) { h = null; continue; }
      const hd = Math.atan2((b[1] - a[1]) * Math.cos(a[0] * D2R), b[0] - a[0]) / D2R, n = Math.max(1, Math.ceil(L / 6));
      for (let j = 0; j < n; j++) {
        const t = j / n, s = P.cum[i] + L * t, q = sopra(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, hd, h);
        h = q == null ? 0 : q; campioni.push({s, h, hx: Math.sin(hd * D2R), hy: -Math.cos(hd * D2R), la: a[0] + (b[0] - a[0]) * t, lo: a[1] + (b[1] - a[1]) * t, c: app.livello(P.cls[i])});
        if (h > .8) { if (!on) alti.push(on = [s, s]); on[1] = s; } else if (on) { on[1] = s; on = null; }
      }
    }
  }
  function altezzaPercorso(s) {
    if (!campioni.length || s < campioni[0].s || s > campioni[campioni.length - 1].s + 6) return 0;
    let a = 0, b = campioni.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (campioni[m].s <= s) a = m; else b = m; }
    const A = campioni[a], B = campioni[b], t = B.s > A.s ? Math.min(1, (s - A.s) / (B.s - A.s)) : 0; return A.h + (B.h - A.h) * t;
  }

  // ───────────── disegno (WebGL) ─────────────
  const VS = `precision highp float;
    attribute vec4 p;attribute vec4 n;attribute vec4 d;attribute float rc;
    uniform mat4 M;uniform vec4 W[11];uniform vec3 C[11];uniform float K,EX,UM,EC;uniform vec3 RW;uniform vec2 JW;
    varying vec4 v;varying vec2 w;varying vec2 q;varying float cl;varying vec3 co;
    void main(){ int c=int(d.x+.5); vec4 wc=W[0]; co=C[0]; for(int i=1;i<11;i++) if(i==c){ wc=W[i]; co=C[i]; }
      float hw=d.z>6.5?min(JW.x,wc.y):d.z>5.5?min(RW.x,wc.x):d.z>4.5?wc.y:wc.x, top=max(p.z*EX+n.w*K,p.w*EX+.3), z=top;
      if(d.z>1.5&&d.z<2.5) z=max(top-2.2*K,p.w*EX); else if(d.z>2.5&&d.z<3.5) z=p.w*EX-1.; else if(d.z>3.5&&d.z<4.5) z=top-1.5*K; 
      vec2 xy=p.xy+n.xy*hw*n.z; float zm=(z-EC)*UM;
      gl_Position=M*vec4(xy,zm,1.);
      // un po' più "vicino" di dov'è: il terreno di traverso alla strada non buca l'impalcato
      vec4 u=M*vec4(xy,zm+(d.z<.5?3.:d.z<4.5?0.:d.z<5.5?5.5:7.)*UM,1.); if(u.w>0.&&gl_Position.w>0.) gl_Position.z=u.z/u.w*gl_Position.w;
      v=vec4(d.y,d.z,d.w,rc); w=vec2(hw,wc.y); q=n.xy; cl=d.x; }`;
  const FS = `precision highp float;varying vec4 v;varying vec2 w;varying vec2 q;varying float cl;
    varying vec3 co;uniform vec3 CB,CM,JC[5],VC[5];uniform vec3 RW;uniform float SN,NAV;
    vec3 liv(vec3 t[5]){ vec3 c=t[0]; for(int i=1;i<5;i++) if(v.w>float(i)+.5) c=t[i]; return c; }   // livello di traffico 1…5 → colore
    void main(){ vec3 c; float a=abs(v.x)*w.x;
      if(v.y<.5) c=cl>6.5&&cl<7.5?co*.62:CB;
      else if(v.y>6.5) c=liv(JC);
      else if(v.y>5.5){ if(NAV<.5||v.z<SN) discard; c=a<RW.z&&v.w>.5?liv(VC):a<RW.y?vec3(.184,.49,1.):vec3(.024,.25,.72); }
      else if(v.y>4.5) c=co;
      else { float l=.82+.18*abs(q.x*.8+q.y*.6); c=CM*l; if(v.y<1.7) c*=1.06; }
      gl_FragColor=vec4(c,1.); }`;
  // nastri semplici sul terreno: la freccia della manovra sui ponti
  const VS2 = `precision highp float;attribute vec3 p;attribute vec3 n;uniform mat4 M;uniform float WD,UM,SU;varying float u;
    void main(){ u=n.z; vec2 xy=p.xy+n.xy*WD*n.z; gl_Position=M*vec4(xy,p.z,1.); vec4 q=M*vec4(xy,p.z+SU*UM,1.); if(q.w>0.&&gl_Position.w>0.) gl_Position.z=q.z/q.w*gl_Position.w; }`;
  const FS2 = 'precision mediump float;varying float u;uniform vec4 CO;void main(){gl_FragColor=CO;}';
  function programma(gl, vs, fs, at, un) {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn('ponti3d', gl.getShaderInfoLog(o)); return o; };
    const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(P);
    const r = {P, a: {}, u: {}, buf: gl.createBuffer()}; for (const x of at) r.a[x] = gl.getAttribLocation(P, x); for (const x of un) r.u[x] = gl.getUniformLocation(P, x); return r;
  }
  let code = {dati: null, seg: []};       // tratti in coda [lon, lat, lon, lat, livello da 1, dal più leggero]
  let maglia = null, magliaVer = 0, attivi = false, coperti = false;    // maglia: vertici pronti, origine
  const kZoom = () => smooth((map.getZoom() - Z_ON) / (Z_PIENO - Z_ON));
  function costruisciMaglia(P) {
    const D = [], O = map.getCenter(), o = maplibregl.MercatorCoordinate.fromLngLat(O);
    // punti del percorso alzati, per colorare l'impalcato
    const gr = new Map(), C2 = 20 / 40075016.7;
    for (const c of campioni) if (c.h > .2) { const m = maplibregl.MercatorCoordinate.fromLngLat([c.lo, c.la]); c.x = m.x; c.y = m.y; const k = Math.floor(m.x / C2) * 6e6 + Math.floor(m.y / C2); if (!gr.has(k)) gr.set(k, []); gr.get(k).push(c); }
    const MM = 40075016.7 * Math.cos(rete.lat0 * D2R);
    const delPercorso = S => { let b = null; const i0 = Math.floor(S.x / C2), j0 = Math.floor(S.y / C2), H = rialzo(S);
      for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) for (const c of gr.get(i * 6e6 + j) || []) {
        const dx = (c.x - S.x) * MM, dy = (c.y - S.y) * MM, l = Math.hypot(S.dx, S.dy) || 1, lato = Math.abs(dx * S.dy - dy * S.dx) / l, lungo = (dx * S.dx + dy * S.dy) / l;
        if (lato > 3.5 || Math.abs(lungo) > 7 || Math.abs(c.h - H) > 2 || Math.abs(c.hx * S.dx + c.hy * S.dy) / l < .94) continue; if (!b || Math.abs(lungo) < Math.abs(b.lungo)) b = {c, lungo}; }
      return b; };
    // code: riga al centro dell'impalcato, come 'speed-jam' a terra
    const gj = new Map(), cj = 60 / 40075016.7;
    for (const [lo1, la1, lo2, la2, liv] of code.seg) { const a = maplibregl.MercatorCoordinate.fromLngLat([lo1, la1]), b = maplibregl.MercatorCoordinate.fromLngLat([lo2, la2]), s = {a, b, liv};
      const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / cj)); for (let j = 0; j <= n; j++) { const k = Math.floor((a.x + (b.x - a.x) * j / n) / cj) * 6e6 + Math.floor((a.y + (b.y - a.y) * j / n) / cj); if (!gj.has(k)) gj.set(k, new Set()); gj.get(k).add(s); } }
    const inCoda = S => { let r = 0, bd = 6; if (!gj.size) return 0; const i0 = Math.floor(S.x / cj), j0 = Math.floor(S.y / cj), l = Math.hypot(S.dx, S.dy) || 1;
      for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) for (const {a, b, liv} of gj.get(i * 6e6 + j) || []) {
        const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy; if (!l2 || Math.abs(dx * S.dx + dy * S.dy) / Math.sqrt(l2) / l < .94) continue;
        const t = Math.max(0, Math.min(1, ((S.x - a.x) * dx + (S.y - a.y) * dy) / l2)), d = Math.hypot(a.x + dx * t - S.x, a.y + dy * t - S.y) * MM; if (d < bd) { bd = d; r = liv; } }
      return r; };
    const v = (S, side, off, u, tipo, c, s, rc) => D.push(S.x - o.x, S.y - o.y, S.b, S.g, S.nx, S.ny, off * side, S.h, c, u, tipo, s, rc);
    for (const {c, st} of rete.strisce) {
      if (st.length < 2) continue;
      for (let i = 0; i < st.length; i++) { const a = st[Math.max(0, i - 1)], b = st[Math.min(st.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; st[i].nx = -(b.y - a.y) / l; st[i].ny = (b.x - a.x) / l; st[i].r = c === 7 ? null : delPercorso(st[i]); st[i].j = c === 7 ? 0 : inCoda(st[i]); }
      for (const [i, k] of [[0, 1], [st.length - 1, st.length - 2]]) {   // si allunga di mezzo metro: niente fessure fra un pezzo e l'altro
        const a = st[i], l = Math.hypot(a.x - st[k].x, a.y - st[k].y); if (l && !a.lungo) { a.lungo = 1; a.x += (a.x - st[k].x) / l * .5 / MM; a.y += (a.y - st[k].y) / l * .5 / MM; } }
      let piede = 0;
      for (let i = 1; i < st.length; i++) {
        const A = st[i - 1], B = st[i]; let sa = -1, sb = -1, rc = 0;
        if (A.r && B.r && Math.abs(A.r.c.s - B.r.c.s) < 30) { const vr = Math.sign(A.r.c.hx * (B.x - A.x) + A.r.c.hy * (B.y - A.y)) || 1; sa = A.r.c.s - A.r.lungo * vr; sb = B.r.c.s - B.r.lungo * vr; rc = A.r.c.c; }
        const T = [[A, -1, sa], [A, 1, sa], [B, 1, sb], [A, -1, sa], [B, 1, sb], [B, -1, sb]];
        for (const [S, k] of T) { v(S, k, 1, k, 0, c, -1, 0); } for (const [S, k] of T) v(S, k, 1, k, 5, c, -1, 0);   // bordo, strada e percorso a strati: dove due strade si uniscono i bordi non si accavallano
        if (sa >= 0 && sb >= 0) for (const [S, k, s] of T) v(S, k, 1, k, 6, c, s, rc);
        else if (A.j && B.j) for (const [S, k] of T) v(S, k, 1, k, 7, c, -1, Math.max(A.j, B.j));
        const ponte = A.br && B.br, bot = ponte ? 2 : 3;
        for (const k of [-1, 1]) for (const [S, t] of [[A, 1], [B, 1], [B, bot], [A, 1], [B, bot], [A, bot]]) v(S, k, 1, k, t, c, -1, 0);
        const l = Math.hypot(B.x - A.x, B.y - A.y) * MM; piede += l;
        if (ponte && piede > 26 && !A.sotto && !B.sotto) {   // pilone
          piede = 0; if (rialzo(A) > 4) { const lar = 2 / MM, dx = -A.ny * -lar, dy = A.nx * -lar, F = {...A, x: A.x + dx, y: A.y + dy};
            for (const [P1, k1, P2, k2] of [[A, -.45, A, .45], [F, -.45, F, .45], [A, -.45, F, -.45], [A, .45, F, .45]])
              for (const [S, k, t] of [[P1, k1, 4], [P2, k2, 4], [P2, k2, 3], [P1, k1, 4], [P2, k2, 3], [P1, k1, 3]]) v(S, k, 1, k, t, c, -1, 0); }
        }
      }
    }
    maglia = {D: new Float32Array(D), n: D.length / 13, o}; magliaVer++;
  }
  // nastro lungo dei punti [lon, lat, alzata]: quota del terreno (o del ponte) a ogni pezzetto
  function nastro(pts, o, um, passo = 6) {
    const P = [];
    for (let i = 0; i < pts.length; i++) { const m = maplibregl.MercatorCoordinate.fromLngLat(pts[i]); if (i) { const a = P[P.length - 1], L = Math.hypot(m.x - a.x, m.y - a.y) / um, n = Math.min(200, Math.ceil(L / passo));
      for (let j = 1; j < n; j++) P.push({x: a.x + (m.x - a.x) * j / n, y: a.y + (m.y - a.y) * j / n, h: (a.h || 0) + ((pts[i][2] || 0) - (a.h || 0)) * j / n}); } P.push({x: m.x, y: m.y, h: pts[i][2] || 0}); }
    for (const p of P) { const lo = p.x * 360 - 180, la = 2 * Math.atan(Math.exp(Math.PI - 2 * Math.PI * p.y)) / D2R - 90; p.z = (alt(lo, la) + p.h + .3) * um; }
    const D = [];
    for (let i = 0; i < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; P[i].nx = -(b.y - a.y) / l; P[i].ny = (b.x - a.x) / l; }
    const v = (p, k) => D.push(p.x - o.x, p.y - o.y, p.z, p.nx, p.ny, k);
    for (let i = 1; i < P.length; i++) { const A = P[i - 1], B = P[i]; v(A, -1); v(A, 1); v(B, 1); v(A, -1); v(B, 1); v(B, -1); }
    // testa tonda all'inizio
    if (P.length) for (let i = 0; i < 10; i++) for (const t of [null, i, i + 1]) { const a = t == null ? 0 : t / 10 * 2 * Math.PI; D.push(P[0].x - o.x, P[0].y - o.y, P[0].z, t == null ? 0 : Math.cos(a), t == null ? 0 : Math.sin(a), 1); }
    return D;
  }
  const spostata = (matrix, o) => { const M = new Float32Array(16); for (let i = 0; i < 12; i++) M[i] = matrix[i]; for (let r = 0; r < 4; r++) M[12 + r] = matrix[r] * o.x + matrix[4 + r] * o.y + matrix[12 + r]; return M; };
  const hex = h => { const m = /^#(..)(..)(..)/.exec(h); if (m) return [1, 2, 3].map(i => parseInt(m[i], 16) / 255); const s = /^#(.)(.)(.)$/.exec(h); if (s) return [1, 2, 3].map(i => parseInt(s[i] + s[i], 16) / 255); return [1, 1, 1]; };
  let pr2 = null;
  function disegnaNastro(gl, matrix, D, o, um, px, colore, su) {
    gl.useProgram(pr2.P); gl.bindBuffer(gl.ARRAY_BUFFER, pr2.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(D), gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(pr2.a.p); gl.vertexAttribPointer(pr2.a.p, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(pr2.a.n); gl.vertexAttribPointer(pr2.a.n, 3, gl.FLOAT, false, 24, 12);
    gl.uniformMatrix4fv(pr2.u.M, false, spostata(matrix, o)); gl.uniform1f(pr2.u.UM, um); gl.uniform1f(pr2.u.SU, su); gl.uniform1f(pr2.u.WD, px / 2 / (512 * 2 ** map.getZoom()));
    gl.uniform4f(pr2.u.CO, ...hex(colore), 1); gl.drawArrays(gl.TRIANGLES, 0, D.length / 6);
  }
  const prepara2 = gl => { pr2 = programma(gl, VS2, FS2, ['p', 'n'], ['M', 'WD', 'UM', 'SU', 'CO']); };
  let pr = null, bufVer = -1, ultima = null, frec = null;
  const ponti3d = {id: 'ponti3d', type: 'custom', renderingMode: '3d',
    onAdd(m, gl) { pr = programma(gl, VS, FS, ['p', 'n', 'd', 'rc'], ['M', 'W', 'K', 'EX', 'UM', 'EC', 'RW', 'JW', 'C', 'CB', 'CM', 'JC', 'VC', 'SN', 'NAV']); bufVer = -1; if (!pr2) prepara2(gl); },
    render(gl, matrix) {
      ultima = {m: Array.from(matrix)};
      if (!attivi || !maglia || !maglia.n) return;
      const z = map.getZoom(), px = 1 / (512 * 2 ** z), o = maglia.o, um = o.meterInMercatorCoordinateUnits(), st = app.stileStrade(CLS, z);
      gl.useProgram(pr.P); gl.bindBuffer(gl.ARRAY_BUFFER, pr.buf);
      if (bufVer !== magliaVer) { gl.bufferData(gl.ARRAY_BUFFER, maglia.D, gl.STATIC_DRAW); bufVer = magliaVer; }
      for (const [k, n, off] of [['p', 4, 0], ['n', 4, 16], ['d', 4, 32], ['rc', 1, 48]]) { gl.enableVertexAttribArray(pr.a[k]); gl.vertexAttribPointer(pr.a[k], n, gl.FLOAT, false, 52, off); }
      gl.uniformMatrix4fv(pr.u.M, false, spostata(matrix, o)); gl.uniform4fv(pr.u.W, new Float32Array(st.flatMap(s => [s.bordo / 2 * px, s.dentro / 2 * px, 0, 0]))); gl.uniform3fv(pr.u.C, new Float32Array(st.flatMap(s => s.colore)));
      gl.uniform1f(pr.u.K, kZoom()); gl.uniform1f(pr.u.EX, esag()); gl.uniform1f(pr.u.UM, um); gl.uniform1f(pr.u.EC, map.terrain ? map.transform.elevation : 0);
      gl.uniform3f(pr.u.RW, ...app.larghezzaPercorso().map(w => w / 2 * px)); const J = app.stileCode(z); gl.uniform2f(pr.u.JW, J.w / 2 * px, 0); const cinque = l => new Float32Array([0, 1, 2, 3, 4].flatMap(i => [...hex(l[Math.min(i, l.length - 1)])])); gl.uniform3fv(pr.u.JC, cinque(J.colori)); gl.uniform3fv(pr.u.VC, cinque(app.coloriPercorso())); gl.uniform1f(pr.u.SN, app.sAdesso()); gl.uniform1f(pr.u.NAV, altiDi && app.percorso() && app.percorso().pts === altiDi ? 1 : 0);
      const d = app.scuro(); gl.uniform3fv(pr.u.CB, d ? [.08, .09, .11] : [.1, .12, .14]); gl.uniform3fv(pr.u.CM, d ? [.33, .36, .41] : [.60, .59, .57]);
      gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
      // senza rilievi le case sono in 3D: non devono coprire il ponte e il percorso che ci passa, come non coprono quello a terra
      const dr = map.painter.depthRangeFor3D; if (!map.terrain) gl.depthRange(0, dr[1] * .5);
      gl.drawArrays(gl.TRIANGLES, 0, maglia.n);
      disegnaFreccia(gl, matrix, um);
      gl.depthRange(dr[0], dr[1]);
    }};
  // freccia della manovra: se cade su un ponte la sua copia a terra finisce sotto l'impalcato, qui si ridisegna sopra
  function altezzaVicina(q) {      // la freccia sta sul percorso: altezza del suo punto più vicino
    let bd = 1e9, h = 0; const cx = Math.cos(q[1] * D2R);
    for (const c of campioni) { const d = Math.hypot((c.lo - q[0]) * cx, c.la - q[1]) * 111320; if (d < bd) { bd = d; h = c.h; } }
    return bd > 15 ? 0 : h;
  }
  function infittisci(C, passo) {
    const G = [];
    C.forEach((q, i) => { if (i) { const a = C[i - 1], n = Math.ceil(Math.hypot((q[0] - a[0]) * Math.cos(q[1] * D2R), q[1] - a[1]) * 111320 / passo); for (let j = 1; j < n; j++) G.push([a[0] + (q[0] - a[0]) * j / n, a[1] + (q[1] - a[1]) * j / n]); } G.push(q); });
    return G.map(q => [q[0], q[1], altezzaVicina(q)]);
  }
  function disegnaFreccia(gl, matrix, um) {
    const F = app.freccia(); if (!F) { frec = null; return; }
    if (!frec || frec.F !== F || frec.v !== magliaVer) {
      frec = {F, v: magliaVer, l: null};
      const L = [], P = [];
      for (const f of F.features) if (f.geometry.type === 'LineString') L.push(infittisci(f.geometry.coordinates, 4)); else if (f.geometry.type === 'Polygon') P.push(infittisci(f.geometry.coordinates[0], 1e6));
      if (L.length && L.some(l => l.some(q => q[2] > .8))) { frec.l = L; frec.p = P; }
    }
    if (!frec.l) return;
    const o = maplibregl.MercatorCoordinate.fromLngLat(frec.l[0][0]), D = frec.l.flatMap(l => nastro(l, o, um, 5)), [w1, w2] = app.larghezzaFreccia();
    const T = [], bordo = [];
    for (const p of frec.p) {
      const pq = p.map(q => { const m = maplibregl.MercatorCoordinate.fromLngLat(q); return [m.x - o.x, m.y - o.y, (alt(q[0], q[1]) + q[2] + .4) * um, 0, 0, 0]; });
      for (let i = 1; i + 1 < pq.length; i++) T.push(...pq[0], ...pq[i], ...pq[i + 1]);
      bordo.push(...nastro(p, o, um, 50));
    }
    gl.depthMask(false);
    disegnaNastro(gl, matrix, D, o, um, w1, '#13284f', 7.5);
    if (bordo.length) disegnaNastro(gl, matrix, bordo, o, um, 5, '#13284f', 7.7);
    disegnaNastro(gl, matrix, D, o, um, w2, '#ffffff', 8); if (T.length) disegnaNastro(gl, matrix, T, o, um, 1, '#ffffff', 8.2);
    gl.depthMask(true);
  }

  // ponti disegnati piatti dallo stile: quando ci sono quelli 3D diventano l'ombra a terra (stile chiaro) o spariscono (scuro)
  const originali = new Map();
  function copri(on) {
    if (on === coperti) return; coperti = on;
    for (const L of map.getStyle().layers) {
      if (L['source-layer'] !== 'transportation' || L.type !== 'line') continue;
      try {
        if (/^bridge_/.test(L.id)) {
          if (/path/.test(L.id)) continue;
          if (/_casing$/.test(L.id)) { if (on) { originali.set(L.id, map.getPaintProperty(L.id, 'line-opacity')); map.setPaintProperty(L.id, 'line-opacity-transition', {duration: 0}); map.setPaintProperty(L.id, 'line-opacity', .22); } else map.setPaintProperty(L.id, 'line-opacity', originali.get(L.id)); }
          else map.setLayoutProperty(L.id, 'visibility', on ? 'none' : 'visible');
        } else if (/^(highway_(minor|major|motorway)|railway)/.test(L.id)) {
          if (on) { originali.set(L.id, map.getFilter(L.id)); map.setFilter(L.id, ['all', originali.get(L.id), ['!=', ['get', 'brunnel'], 'bridge']]); }
          else if (originali.has(L.id)) map.setFilter(L.id, originali.get(L.id));
        }
      } catch (_) {}
    }
  }
  let firma = null, firmaRete = '';
  function aggiornaPonti() {
    const vuole = pontiOn && !sospesi && app.inclinata() && map.getZoom() > Z_ON && !!map.getSource('openmaptiles');
    let pronti = false;
    if (vuole) {
      const c = maplibregl.MercatorCoordinate.fromLngLat(map.getCenter()), x = Math.floor(c.x * 16384), y = Math.floor(c.y * 16384), ks = [];
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) ks.push((x + i) + '/' + (y + j));
      for (const k of ks) if (!tiles.has(k)) caricaRiquadro(k);
      if (ks.every(k => tiles.get(k))) {
        const fr = ks.join() + '|' + (map.terrain ? app.esagera() : 0) + '|' + (map.terrain ? demVer : 0);
        if (fr !== firmaRete) { firmaRete = fr; rete = costruisciRete(ks); firma = null; }
        const P = app.percorso(), nuove = app.code(), f = P ? P.id : '';
        if (nuove.dati !== code.dati) { const c = code.seg.length || nuove.seg.length; code = nuove; if (c) firma = null; }
        if (f !== firma || (P && P.pts !== altiDi)) { firma = f; profilo(P); if (rete.strisce) costruisciMaglia(P); else maglia = null; app.percorsoCambiato(); }
        pronti = true;
      } else pronti = attivi && !!maglia;     // riquadri nuovi in arrivo: restano quelli di prima
    }
    if (pronti !== attivi) { attivi = pronti; copri(attivi); app.percorsoCambiato(); map.triggerRepaint(); }
  }

  // la freccia a terra si nasconde quando la si disegna sul ponte
  let frecciaVia = false;
  function nascondiFreccia() {
    const via = attivi && !!(frec && frec.l && app.freccia() === frec.F); if (via === frecciaVia) return; frecciaVia = via;
    for (const id of ['arrow-casing', 'arrow-head', 'arrow-head-line', 'arrow-line']) if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', via ? 'none' : 'visible');
  }
  let hAuto = 0;
  const api = {
    // da chiamare a ogni cambio di stile, dopo aver aggiunto i livelli dell'app
    stile(m) {
      if (map !== m) { map = m;
        map.on('sourcedata', e => { if (e.sourceId === 'quote3d' && e.tile && e.tile.dem) { clearTimeout(api._t); api._t = setTimeout(() => demVer++, 300); } });
        setInterval(() => api.tic(), 400);
      }
      originali.clear(); coperti = false; attivi = false; frecciaVia = false; frec = null; firmaRete = ''; bufVer = -1; pr2 = null;
      if (!map.getLayer('ponti3d')) map.addLayer(ponti3d, map.getLayer('signs') ? 'signs' : 'arrow-casing');   // sopra strade e percorso, sotto semafori, cartelli e icone
      api.tic();
    },
    tic() { if (!map || !map.getLayer('ponti3d')) return; try { aggiornaPonti(); nascondiFreccia(); } catch (e) { console.warn('ponti 3D', e); } },
    sospendi(v) { sospesi = v; if (map) api.tic(); },   // la guida con le corsie disegna le strade tutte a terra
    get on() { return pontiOn; }, set on(v) { pontiOn = v; api.tic(); }, get accesi() { return attivi; },
    // metri sopra il terreno disegnato, se il punto è su un ponte percorso in quella direzione (0 altrove)
    su(lon, lat, hdg) { return attivi ? (sopra(lat, lon, hdg) || 0) * kZoom() : 0; },
    suFerrovia(lon, lat, hdg) { return attivi ? (sopra(lat, lon, hdg, null, true) || 0) * kZoom() : 0; },
    // tratti di percorso già disegnati sui ponti: a terra non vanno ripetuti
    tratti() { return attivi && altiDi && app.percorso() && app.percorso().pts === altiDi ? alti : []; },
    // di quanti pixel alzare l'auto (è un elemento HTML): altezza del ponte su cui si trova
    alzaAuto(lat, lon, hdg, s, dt) {
      let h = 0;
      if (attivi) h = s != null && altiDi && app.percorso() && app.percorso().pts === altiDi ? altezzaPercorso(s) : sopra(lat, lon, hdg) || 0;
      hAuto += (h - hAuto) * (1 - Math.exp(-dt / .25)); if (hAuto < .02 && !h) hAuto = 0;
      if (!hAuto || !ultima) return 0;
      const c = maplibregl.MercatorCoordinate.fromLngLat([lon, lat]), um = c.meterInMercatorCoordinateUnits(), M = ultima.m, z = alt(lon, lat) * um, H = map.getContainer().clientHeight;
      const sy = zz => { const y = M[1] * c.x + M[5] * c.y + M[9] * zz + M[13], w = M[3] * c.x + M[7] * c.y + M[11] * zz + M[15]; return (1 - y / w) / 2 * H; };
      return sy(z + hAuto * kZoom() * um) - sy(z);
    },
    _forza() { firmaRete = ''; },      // solo per i test
    get _dbg() { return {rete, alti, maglia: maglia && maglia.n, campioni: campioni.length, hAuto, attivi, demVer, frec, frecciaVia, camp: campioni}; },
  };
  return api;
}
