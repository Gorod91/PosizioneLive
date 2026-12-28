// Quote del terreno con le strade in piano di lato (worker). Usato da "rilievi" in index.html.
// Le quote pubbliche hanno un punto ogni ~27 m: una strada a mezza costa, stesa così com'è, pende come il versante.
// Qui si rifanno riquadri più fitti (fino a ~3 m) dove ogni strada ha una fascia piana larga quanto è disegnata: sale e scende
// nel senso di marcia, ma da un bordo all'altro è alla stessa quota, come se fosse scavata nel pendio. Accanto, una scarpata.
/* global OffscreenCanvas */
let mvtDecode = null, URLV = '', LARGHEZZE = {};
const Z0 = 12, N = 256, EXT = 4096, CIRC = 40075016;

function memoria(max, carica) {   // ultime promesse riuscite; quelle fallite si riprovano
  const m = new Map();
  return k => {
    let v = m.get(k);
    if (v) { m.delete(k); m.set(k, v); return v; }
    v = carica(k); m.set(k, v); v.catch(() => m.delete(k));
    if (m.size > max) m.delete(m.keys().next().value);
    return v;
  };
}
const quote = memoria(12, async k => {
  const [x, y] = k.split('/'), r = await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${Z0}/${x}/${y}.png`);
  if (!r.ok) throw new Error('quote ' + r.status);
  const im = await createImageBitmap(await r.blob(), {colorSpaceConversion: 'none', premultiplyAlpha: 'none'});
  const g = new OffscreenCanvas(N, N).getContext('2d', {willReadFrequently: true}); g.drawImage(im, 0, 0); im.close();
  const d = g.getImageData(0, 0, N, N).data, h = new Float32Array(N * N);
  for (let i = 0; i < h.length; i++) h[i] = d[i * 4] * 256 + d[i * 4 + 1] + d[i * 4 + 2] / 256 - 32768;
  return h;
});
function classe(p) {
  const r = p.ramp === 1;
  switch (p.class) {
    case 'motorway': return r ? 'mlink' : 'motorway';
    case 'trunk': case 'primary': case 'secondary': case 'tertiary': return r ? 'link' : p.class;
    case 'minor': case 'busway': return r ? 'link' : 'minor';
    case 'service': case 'track': return 'service';
  }
  return null;
}
// strade di un riquadro z14, in unità di mondo (riquadri z14 × 4096). Ponti e gallerie no: lì la strada non tocca il pendio
const strade = memoria(24, async k => {
  const [x, y] = k.split('/').map(Number), r = await fetch(URLV.replace('{z}', 14).replace('{x}', x).replace('{y}', y));
  if (r.status === 404 || r.status === 204) return [];
  if (!r.ok) throw new Error('strade ' + r.status);
  const L = mvtDecode(new Uint8Array(await r.arrayBuffer()), 'transportation').find(l => l.name === 'transportation'), out = [];
  if (L) for (const f of L.feats) {
    if (f.type !== 2 || f.props.brunnel === 'bridge' || f.props.brunnel === 'tunnel') continue;
    const c = classe(f.props); if (!c) continue;
    for (const l of f.lines) out.push({c, l: l.map(p => [p[0] * EXT / L.extent + x * EXT, p[1] * EXT / L.extent + y * EXT])});
  }
  return out;
});
// quota in un punto (pixel del mondo a z12): B-spline cubica, che toglie anche gli spigoli fra una quota e l'altra
function campo(q, X0, Y0, w) {   // q: quote copiate in un quadrato w×w che comincia al pixel X0,Y0
  const b = t => { const u = 1 - t; return [u * u * u / 6, (3 * t * t * t - 6 * t * t + 4) / 6, (3 * u * u * u - 6 * u * u + 4) / 6, t * t * t / 6]; };
  return (X, Y) => {
    X -= X0 + .5; Y -= Y0 + .5;   // ogni quota sta al centro del suo pixel
    const i = Math.floor(X), j = Math.floor(Y), a = b(X - i), c = b(Y - j); let s = 0;
    for (let m = 0; m < 4; m++) { const o = Math.min(w - 1, Math.max(0, j - 1 + m)) * w; let r = 0; for (let n = 0; n < 4; n++) r += a[n] * q[o + Math.min(w - 1, Math.max(0, i - 1 + n))]; s += c[m] * r; }
    return s;
  };
}
async function fai(z, x, y) {
  const lat = Math.atan(Math.sinh(Math.PI * (1 - 2 * (y + .5) / 2 ** z))), px = CIRC * Math.cos(lat) / (N * 2 ** z);   // metri per punto
  const f = 2 ** (Z0 - z), MARG = 12, X0 = Math.floor(x * N * f) - MARG, Y0 = Math.floor(y * N * f) - MARG, w = Math.ceil(N * f) + 2 * MARG + 1;
  // quote attorno (servono anche oltre il bordo, così riquadri vicini combaciano)
  const q = new Float32Array(w * w), T = [];
  for (let ty = Math.floor(Y0 / N); ty <= Math.floor((Y0 + w - 1) / N); ty++) for (let tx = Math.floor(X0 / N); tx <= Math.floor((X0 + w - 1) / N); tx++)
    T.push(quote(tx + '/' + ty).then(h => {
      for (let j = Math.max(Y0, ty * N); j < Math.min(Y0 + w, ty * N + N); j++) for (let i = Math.max(X0, tx * N); i < Math.min(X0 + w, tx * N + N); i++) q[(j - Y0) * w + i - X0] = h[(j - ty * N) * N + i - tx * N];
    }));
  // strade che possono arrivare fin qui
  const u = 2 ** (14 - z), m14 = CIRC * Math.cos(lat) / 16384, R = 60 / m14, S = [];
  for (let sy = Math.floor(y * u - R); sy <= Math.floor((y + 1) * u + R); sy++) for (let sx = Math.floor(x * u - R); sx <= Math.floor((x + 1) * u + R); sx++) S.push(strade(sx + '/' + sy));
  const vie = (await Promise.all([Promise.all(S), Promise.all(T)]))[0].flat();
  const quota = campo(q, X0, Y0, w), H = new Float32Array(N * N), somma = new Float32Array(N * N), peso = new Float32Array(N * N), forza = new Float32Array(N * N);
  for (let j = 0, i = 0; j < N; j++) for (let k = 0; k < N; k++, i++) H[i] = quota((x * N + k) * f, (y * N + j) * f);
  const s14 = N * 2 ** (z - 14) / EXT, passo = Math.max(3, 9 / px);
  for (const {c, l} of vie) {
    const semi = Math.min(16, (LARGHEZZE[z] || {})[c] || 6) / px, fuori = semi + Math.max(8 / px, semi * .8, 2), F2 = fuori * fuori;
    for (let n = 1; n < l.length; n++) {
      const ax = l[n - 1][0] * s14 - x * N, ay = l[n - 1][1] * s14 - y * N, bx = l[n][0] * s14 - x * N, by = l[n][1] * s14 - y * N;
      if (Math.max(ax, bx) < -fuori || Math.max(ay, by) < -fuori || Math.min(ax, bx) > N + fuori || Math.min(ay, by) > N + fuori) continue;
      const tot = Math.hypot(bx - ax, by - ay), pezzi = Math.max(1, Math.ceil(tot / passo));
      let px0 = ax, py0 = ay, h0 = quota((x * N + ax) * f, (y * N + ay) * f);
      for (let e = 1; e <= pezzi; e++) {
        const px1 = ax + (bx - ax) * e / pezzi, py1 = ay + (by - ay) * e / pezzi, h1 = quota((x * N + px1) * f, (y * N + py1) * f);
        const dx = px1 - px0, dy = py1 - py0, L2 = dx * dx + dy * dy || 1e-9;
        const i0 = Math.max(0, Math.ceil(Math.min(px0, px1) - fuori)), i1 = Math.min(N - 1, Math.floor(Math.max(px0, px1) + fuori));
        const j0 = Math.max(0, Math.ceil(Math.min(py0, py1) - fuori)), j1 = Math.min(N - 1, Math.floor(Math.max(py0, py1) + fuori));
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
          const t = Math.max(0, Math.min(1, ((i - px0) * dx + (j - py0) * dy) / L2)), ex = px0 + dx * t - i, ey = py0 + dy * t - j, d2 = ex * ex + ey * ey;
          if (d2 >= F2) continue;
          const d = Math.sqrt(d2), a = d <= semi ? 1 : 1 - (d - semi) / (fuori - semi), g = a * a * (3 - 2 * a), o = g * g / (d2 * d2 + .5), k = j * N + i;   // conta soprattutto la strada più vicina
          somma[k] += o * (h0 + (h1 - h0) * t); peso[k] += o; if (g > forza[k]) forza[k] = g;
        }
        px0 = px1; py0 = py1; h0 = h1;
      }
    }
  }
  const im = new ImageData(N, N), D = im.data;
  for (let i = 0; i < H.length; i++) {
    const v = Math.max(0, (forza[i] ? H[i] + (somma[i] / peso[i] - H[i]) * forza[i] : H[i]) + 32768), a = Math.floor(v / 256), b = Math.floor(v - a * 256);
    D[i * 4] = a; D[i * 4 + 1] = b; D[i * 4 + 2] = Math.floor((v - a * 256 - b) * 256); D[i * 4 + 3] = 255;
  }
  return createImageBitmap(im, {colorSpaceConversion: 'none', premultiplyAlpha: 'none'});
}
self.onmessage = async e => {
  const {codice, url, larghezze, id, z, x, y} = e.data;
  if (codice) { mvtDecode = (0, eval)('(' + codice + ')'); return; }
  if (url) URLV = url;
  if (larghezze) LARGHEZZE = larghezze;
  if (id == null) return;
  const t = performance.now();
  try { const im = await fai(z, x, y); self.postMessage({id, im, ms: performance.now() - t}, [im]); } catch (err) { self.postMessage({id, errore: String(err)}); }
};
