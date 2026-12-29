// Treni della mappa 3D: dai pezzi di ferrovia dei riquadri (OpenStreetMap) ricava i binari interi su cui farli correre.
// Gira nel worker di citta3d-dati.js; i treni li muove e li disegna treni.js. I binari sono veri, i treni inventati.
/* exported treniDati */
const treniDati = (() => {
  // solo le linee: niente scali, raccordi e binari di precedenza; in galleria il treno sparisce all'imbocco
  function leggi(B, L, f, tx, ty, N) {
    const p = f.props; if (L.name !== 'transportation' || f.type !== 2 || p.class !== 'rail' || p.service || p.brunnel === 'tunnel') return;
    for (const l of f.lines) for (const s of ritaglia(l, L.extent)) B.push(s.map(q => [(tx + q[0] / L.extent) / N, (ty + q[1] / L.extent) / N]));
  }
  function ritaglia(l, E) {   // i riquadri si sovrappongono ai bordi: ognuno tiene solo la parte sua
    const out = []; let cur = null;
    for (let i = 1; i < l.length; i++) {
      const [ax, ay] = l[i - 1], dx = l[i][0] - ax, dy = l[i][1] - ay; let t0 = 0, t1 = 1, ok = dx || dy;
      for (const [p, q] of [[-dx, ax], [dx, E - ax], [-dy, ay], [dy, E - ay]]) if (!p) { if (q < 0) ok = false; } else if (p < 0) t0 = Math.max(t0, q / p); else t1 = Math.min(t1, q / p);
      if (!ok || t0 >= t1) { cur = null; continue; }
      if (!cur || t0 > 0) out.push(cur = [[ax + dx * t0, ay + dy * t0]]);
      cur.push([ax + dx * t1, ay + dy * t1]); if (t1 < 1) cur = null;
    }
    return out;
  }
  const verso = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const lungo = l => { let s = 0; for (let i = 1; i < l.length; i++) s += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); return s; };

  // binari in metri dal centro: [{p: Float32Array x, y, metri dall'inizio..., n: pezzi di cui è fatto, lato: da che parte ha l'altro binario}]
  function prepara(BB, {X, Y}) {
    const S = BB.map(l => l.map(p => [X(p), Y(p)])).filter(l => lungo(l) > .3), VICINO = 1.4, DRITTO = Math.cos(.4);
    // 1. capi che si toccano: si uniscono a due a due, cominciando da quelli che proseguono più dritti
    const capi = S.flatMap((l, i) => [{i, f: 0, p: l[0], d: verso(l[1], l[0])}, {i, f: 1, p: l[l.length - 1], d: verso(l[l.length - 2], l[l.length - 1])}]), griglia = new Map(), coppie = [];   // d: verso in cui si esce
    const cella = (x, y) => Math.floor(x / 4) + ',' + Math.floor(y / 4);
    capi.forEach((c, k) => { const q = cella(...c.p); if (!griglia.has(q)) griglia.set(q, []); griglia.get(q).push(k); });
    capi.forEach((c, k) => { for (let a = -4; a <= 4; a += 4) for (let b = -4; b <= 4; b += 4) for (const j of griglia.get(cella(c.p[0] + a, c.p[1] + b)) || []) {
      const o = capi[j]; if (j <= k || o.i === c.i || Math.hypot(o.p[0] - c.p[0], o.p[1] - c.p[1]) > VICINO) continue; const w = -(c.d[0] * o.d[0] + c.d[1] * o.d[1]); if (w > DRITTO) coppie.push([w, k, j]); } });
    const legato = new Int32Array(capi.length).fill(-1); for (const [, a, b] of coppie.sort((p, q) => q[0] - p[0])) if (legato[a] < 0 && legato[b] < 0) { legato[a] = b; legato[b] = a; }
    const preso = new Uint8Array(S.length), linee = [];
    const segui = k => {   // dal capo k in avanti, fino in fondo
      const out = []; for (;;) { const {i, f} = capi[k]; if (preso[i]) break; preso[i] = 1; const l = f ? S[i].slice().reverse() : S[i]; for (const p of l) { const u = out[out.length - 1]; if (!u || Math.hypot(u[0] - p[0], u[1] - p[1]) > .05) out.push(p); } k = legato[i * 2 + 1 - f]; if (k < 0) break; }
      return out; };
    capi.forEach((c, k) => { if (legato[k] < 0 && !preso[c.i]) linee.push(segui(k)); }); S.forEach((_, i) => { if (!preso[i]) linee.push(segui(i * 2)); });   // le ultime sono anelli
    // 2. un capo che finisce su un altro binario (scambio) continua su quello
    const lunghe = linee.map((l, i) => ({l, n: [i], s: lungo(l)})).filter(o => o.s > 60), base = lunghe.map(o => o.l);
    const continua = (o, io) => { const l = o.l, P = l[l.length - 1], d = verso(l[l.length - 2], P);
      for (let j = 0; j < base.length; j++) { if (j === io) continue; const b = base[j];
        for (let i = 1; i < b.length; i++) {
          const [ax, ay] = b[i - 1], dx = b[i][0] - ax, dy = b[i][1] - ay, L2 = dx * dx + dy * dy; if (!L2) continue; const t = Math.max(0, Math.min(1, ((P[0] - ax) * dx + (P[1] - ay) * dy) / L2)); if (Math.hypot(ax + dx * t - P[0], ay + dy * t - P[1]) > VICINO) continue;
          const w = (dx * d[0] + dy * d[1]) / Math.sqrt(L2); if (Math.abs(w) < DRITTO) continue; const resto = w > 0 ? b.slice(i) : b.slice(0, i).reverse(); if (!resto.length || lungo([P, ...resto]) < 30) continue;
          o.l = l.concat(resto.filter(q => Math.hypot(q[0] - P[0], q[1] - P[1]) > .5)); o.n.push(lunghe[j].n[0]); return;
        } } };
    lunghe.forEach((o, i) => { continua(o, i); o.l = o.l.slice().reverse(); continua(o, i); });
    // 3. doppio binario: da che parte sta l'altro (1 sinistra, -1 destra, 0 nessuno o tutti e due)
    const accanto = (o, x, y, nx, ny) => { let r = 0; for (const b of base) for (let i = 1; i < b.length; i++) { const [ax, ay] = b[i - 1], dx = b[i][0] - ax, dy = b[i][1] - ay, den = nx * dy - ny * dx; if (Math.abs(den) < Math.hypot(dx, dy) * .9) continue; const t = ((ax - x) * dy - (ay - y) * dx) / den, u = ((ax - x) * ny - (ay - y) * nx) / den; if (u < 0 || u > 1) continue; if (t > 2.5 && t < 8) r |= 1; if (t < -2.5 && t > -8) r |= 2; } return r; };
    return lunghe.map(o => {
      const p = new Float32Array(o.l.length * 3); let s = 0; o.l.forEach((q, i) => { if (i) s += Math.hypot(q[0] - o.l[i - 1][0], q[1] - o.l[i - 1][1]); p.set([q[0], q[1], s], i * 3); });
      let sin = 0, des = 0; for (let k = 1; k < 8; k++) { const m = s * k / 8; let i = 1; while (i < o.l.length - 1 && p[i * 3 + 2] < m) i++; const d = verso(o.l[i - 1], o.l[i]), t = m - p[i * 3 - 1], r = accanto(o, p[i * 3 - 3] + d[0] * t, p[i * 3 - 2] + d[1] * t, -d[1], d[0]); if (r === 1) sin++; if (r === 2) des++; }
      return {p, n: [...new Set(o.n)], lato: sin > des ? 1 : des > sin ? -1 : 0, L: s};
    }).filter(o => o.L > 350);
  }
  return {leggi, prepara};
})();
