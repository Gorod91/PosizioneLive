// Case all'italiana per la città in 3D: che tipo di edificio è, quanti piani ha e che tetto ci va. Gira nel worker di citta3d-dati.js.
// La mappa dice quasi solo la pianta: l'altezza manca (vale 5) in oltre l'80% degli edifici e il tipo non c'è mai. Si deducono da
// superficie, vicini attaccati, quanto è fitto il quartiere e zona industriale. Sono invenzioni verosimili, ma sempre uguali.
/* exported caseItaliane */
const caseItaliane = (() => {
  const BOX = 0, VILLA = 1, CENTRO = 2, CONDOMINIO = 3, CAPANNONE = 4, COPPI = 0, PIANO = 1, LAMIERA = 2;
  const caso = (p, k) => { let h = Math.imul(Math.round(p[0] * 2 ** 26) ^ k * 7919, 374761393) + Math.imul(Math.round(p[1] * 2 ** 26), 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const dentro = (rs, x, y) => { let d = false; for (const l of rs) for (let a = 0, b = l.length - 1; a < l.length; b = a++) if ((l[a][1] <= y) !== (l[b][1] <= y) && x < l[a][0] + (y - l[a][1]) / (l[b][1] - l[a][1]) * (l[b][0] - l[a][0])) d = !d; return d; };

  // Tutto dentro un riquadro (0-1 mercatore), così il risultato non cambia quando ti sposti. E = lato del riquadro.
  function classifica(CC, industria, tx, ty, N) {
    const K = 40075016.686 / Math.cosh(Math.PI * (1 - 2 * (ty + .5) / N)), G = 32, lato = K / N / G, fitto = new Float32Array(G * G), punti = new Map();
    const cella = c => { const i = Math.floor((c.cx * N - tx) * G), j = Math.floor((c.cy * N - ty) * G); return [Math.max(0, Math.min(G - 1, i)), Math.max(0, Math.min(G - 1, j))]; };
    CC.forEach((c, id) => {
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9, a = 0; for (const p of c.r[0]) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
      const o = c.r[0][0]; for (const r of c.r) for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] - o[0]) * (r[i][1] - o[1]) - (r[i][0] - o[0]) * (r[j][1] - o[1]);
      c.cx = (x0 + x1) / 2; c.cy = (y0 + y1) / 2; c.m2 = Math.abs(a) / 2 * K * K; const [i, j] = cella(c); fitto[j * G + i] += c.m2;
      for (const p of c.r[0]) { const k = Math.round(p[0] * N * 4096) + ',' + Math.round(p[1] * N * 4096), s = punti.get(k); if (s) s.push(id); else punti.set(k, [id]); }
    });
    CC.forEach((c, id) => {
      const [ci, cj] = cella(c); let s = 0, n = 0; for (let j = Math.max(0, cj - 1); j <= Math.min(G - 1, cj + 1); j++) for (let i = Math.max(0, ci - 1); i <= Math.min(G - 1, ci + 1); i++) { s += fitto[j * G + i]; n++; }
      const den = s / n / lato / lato, vicini = new Set(); for (const p of c.r[0]) for (const q of punti.get(Math.round(p[0] * N * 4096) + ',' + Math.round(p[1] * N * 4096))) if (q !== id) vicini.add(q);
      const a = c.m2, noto = c.h !== 5, h = c.h, P = [c.cx, c.cy], z = caso(P, 1), ind = industria.some(r => dentro(r, c.cx, c.cy)); c.den = den; c.vicini = vicini.size;
      const t = ind && a > 250 && h < 16 || a > 2600 && h < 13 && den < .3 ? CAPANNONE
        : a < 45 && h <= 6 ? BOX
        : den > .33 && (vicini.size || a > 300) && h < 24 ? CENTRO
        : noto && h >= 10 ? CONDOMINIO
        : a < 340 || h < 5 ? VILLA : CONDOMINIO;
      // altezza disegnata, in metri: a metà fra quella vera e quella esagerata del primo stile 3D (scelta di Francesco), con i piani veri
      const piani = noto ? Math.max(1, Math.round(h / 3.1)) : t === BOX ? 1 : t === VILLA ? (z < .18 && a > 140 ? 1 : 2) : t === CENTRO ? (a < 90 ? 2 : z < .45 ? 3 : 4) : t === CONDOMINIO ? 3 + Math.floor(z * (a > 480 ? 3.6 : 2)) : 2;
      const m = noto ? h : piani * 3.1, esagerata = t === BOX ? 3.4 : t === VILLA ? 1.3 * m + .6 : t === CAPANNONE ? 1.2 * Math.max(m, 7) + 1 : t === CENTRO ? (noto ? 1.8 : 1.6) * m + 1 : noto ? 2 * (Math.min(m, 40) + Math.max(0, m - 40) * .4) + 2 : 1.85 * m + 1, alta = (m + esagerata) / 2;
      c.tipo = t; c.alta = alta; c.piani = Math.max(1, t === BOX || t === CAPANNONE ? 1 : t === VILLA ? Math.min(piani, 3) : piani);
      c.tetto = t === CAPANNONE ? LAMIERA : t === BOX ? (z < .6 ? COPPI : PIANO) : t === CONDOMINIO ? (esagerata > 32 || z * 7 % 1 < .5 ? PIANO : COPPI) : COPPI;
      c.tinta = Math.floor(caso(P, 2) * 255); c.persiane = Math.floor(caso(P, 3) * 255);
    });
  }

  // ───────────── tetto a falde su una pianta qualsiasi ─────────────
  // Si restringe la pianta un passo alla volta, tutti i bordi alla stessa velocità, salendo con la pendenza: dove i bordi si incontrano
  // c'è il colmo. Se la pianta si spezzerebbe in due ci si ferma lì e resta un tratto piano in cima.
  const pulisci = q => { let r = q; for (let g = 0; g < 3; g++) { const n = r.length; r = r.filter((p, i) => { const a = r[(i + n - 1) % n], b = r[(i + 1) % n], ux = p[0] - a[0], uy = p[1] - a[1], vx = b[0] - p[0], vy = b[1] - p[1], l = Math.hypot(ux, uy), m = Math.hypot(vx, vy); return l > .25 && Math.abs(ux * vy - uy * vx) > .05 * l * m; }); if (r.length === n) break; } return r; };
  const incrocia = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };
  const mossi = (S, t) => S.map(q => q.map(p => [p[0] + p[2] * t, p[1] + p[3] * t]));
  function valida(R) {
    const L = []; R.forEach((q, k) => q.forEach((p, i) => L.push([p, q[(i + 1) % q.length], k, i, q.length])));
    for (let i = 0; i < L.length; i++) for (let j = i + 2; j < L.length; j++) { const a = L[i], b = L[j]; if (a[2] === b[2] && (b[3] - a[3] === 1 || b[3] - a[3] === a[4] - 1)) continue; if (incrocia(a[0], a[1], b[0], b[1])) return false; }
    return true;
  }
  // aggiunge a ogni punto la velocità verso l'interno; null se un angolo è troppo aguzzo
  function veloci(R) {
    const S = []; for (const q of R) {
      const n = q.length, no = q.map((p, i) => { const b = q[(i + 1) % n], l = Math.hypot(b[0] - p[0], b[1] - p[1]); return [-(b[1] - p[1]) / l, (b[0] - p[0]) / l]; });
      const v = q.map((p, i) => { const a = no[(i + n - 1) % n], b = no[i], d = 1 + a[0] * b[0] + a[1] * b[1]; return d < .12 ? null : [p[0], p[1], -(a[0] + b[0]) / d, -(a[1] + b[1]) / d]; }); if (v.includes(null)) return null; S.push(v);
    } return S;
  }
  // falda(a, b, c, d, za, zc): lato ab alla quota za, lato cd alla quota zc. cima(anelli, z): il tratto piano. Dà false se non ci riesce.
  function falde(R0, pendenza, gronda, falda, cima) {
    let R = R0.map(pulisci).filter(q => q.length > 2); if (!R.length || R.reduce((n, q) => n + q.length, 0) > 44) return false;
    let S = veloci(R), d = -gronda; if (!S) return false; const F = [];
    R = mossi(S, -gronda); if (!valida(R)) { R = S.map(q => q.map(p => [p[0], p[1]])); d = 0; }
    for (let giro = 0; giro < 14 && R.length; giro++) {
      S = veloci(R); if (!S) break; let t = 9 - d, fine = false;
      for (const q of S) q.forEach((p, i) => { const b = q[(i + 1) % q.length], dx = b[0] - p[0], dy = b[1] - p[1], l = Math.hypot(dx, dy), v = ((b[2] - p[2]) * dx + (b[3] - p[3]) * dy) / l; if (v < -1e-6) t = Math.min(t, -l / v); });
      if (t < 1e-3) break;
      if (!valida(mossi(S, t * .995))) { let a = 0, b = t; for (let i = 0; i < 8; i++) { const m = (a + b) / 2; if (valida(mossi(S, m))) a = m; else b = m; } t = a * .98; fine = true; }
      const T = mossi(S, t); R.forEach((q, k) => q.forEach((p, i) => { const j = (i + 1) % q.length; F.push([p, q[j], T[k][i], T[k][j], d * pendenza, (d + t) * pendenza]); }));
      d += t; if (fine || d >= 8.99) { R = T; break; }
      R = T.map(q => q.filter((p, i) => { const b = q[(i + 1) % q.length]; return Math.hypot(p[0] - b[0], p[1] - b[1]) > .06; })).map(q => q.length > 2 ? pulisci(q) : q).filter(q => q.length > 2);
    }
    if (d < .8) return false;
    for (const f of F) falda(...f); if (R.length) cima(R, d * pendenza);
    return true;
  }
  return {BOX, VILLA, CENTRO, CONDOMINIO, CAPANNONE, COPPI, PIANO, LAMIERA, classifica, falde, pulisci, dentro};
})();
