// Lavora in un worker: prende i riquadri della mappa attorno a un punto e prepara i dati dell'acqua.
// - dist: distanza dalla riva in ogni punto (positiva in acqua, negativa a terra), da cui vengono fondali, schiuma e bordi
// - fossi: nastri larghi quanto il tipo di corso d'acqua, dove OpenStreetMap ha solo una linea
// - corrente: verso in cui scorrono i fiumi (in OpenStreetMap le linee dei fiumi vanno sempre verso valle)
const RAGGIO = 1800, LATO = 1536, PX = 2 * RAGGIO / LATO, VICINO = 16, LONTANO = 320, FL = 180, FPX = 2 * RAGGIO / FL, N14 = 16384;   // metri, punti, metri per punto
const LARGHI = {ditch: 2.6, drain: 3.2, stream: 3.6, canal: 6, river: 9};   // metri
let mvtDecode = null; const riquadri = new Map();

async function leggi(k, url) {
  const [tx, ty] = k.split('/').map(Number), r = await fetch(url.replace('{z}', 14).replace('{x}', tx).replace('{y}', ty));
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const T = {posto: [tx, ty], acqua: [], fiumi: []};
  for (const L of mvtDecode(await r.arrayBuffer())) {
    const m = l => l.map(p => [(tx + p[0] / L.extent) / N14, (ty + p[1] / L.extent) / N14]);
    if (L.name === 'water') { for (const f of L.feats) if (f.type === 3 && f.props.brunnel !== 'tunnel' && f.props.class !== 'swimming_pool') T.acqua.push(f.lines.map(m)); }
    else if (L.name === 'waterway') for (const f of L.feats) if (f.type === 2 && f.props.brunnel !== 'tunnel') for (const l of f.lines) T.fiumi.push({c: f.props.class, l: m(l)});
  }
  return T;
}

// distanza esatta dal punto acceso più vicino, prima per righe e poi per colonne (Felzenszwalb)
function edt(g, n) {
  const f = new Float64Array(n), v = new Uint16Array(n), z = new Float64Array(n + 1);
  const linea = (o, passo) => {
    v[0] = 0; z[0] = -1e20; z[1] = 1e20; f[0] = g[o];
    for (let q = 1, k = 0, s = 0; q < n; q++) {
      f[q] = g[o + q * passo];
      do { const r = v[k]; s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1);
      k++; v[k] = q; z[k] = s; z[k + 1] = 1e20;
    }
    for (let q = 0, k = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k]; g[o + q * passo] = f[r] + (q - r) * (q - r); }
  };
  for (let x = 0; x < n; x++) linea(x, n);
  for (let y = 0; y < n; y++) linea(y * n, 1);
}

function prepara(cx, cy, K, TT) {
  const X = p => ((p[0] - cx) * K + RAGGIO) / PX, Y = p => ((cy - p[1]) * K + RAGGIO) / PX;
  const c = new OffscreenCanvas(LATO, LATO).getContext('2d', {willReadFrequently: true}); let quanta = 0;
  // ogni riquadro disegna solo la sua parte e le coperture si sommano: dove due pezzi d'acqua si toccano (porto e lago) non resta una riva finta
  c.globalCompositeOperation = 'lighter';
  for (const T of TT) { const [bx, by] = T.posto; c.save(); c.beginPath(); c.rect(X([bx / N14]), Y([0, (by + 1) / N14]), K / N14 / PX, K / N14 / PX); c.clip(); for (const rs of T.acqua) { c.beginPath(); for (const r of rs) { r.forEach((p, i) => i ? c.lineTo(X(p), Y(p)) : c.moveTo(X(p), Y(p))); c.closePath(); } c.fill('evenodd'); } c.restore(); }
  const im = c.getImageData(0, 0, LATO, LATO).data, N = LATO * LATO, fuori = new Float32Array(N), dentro = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const a = im[i * 4 + 3] > 247 ? 1 : im[i * 4 + 3] / 255; if (a > .5) quanta++;
    fuori[i] = a >= 1 ? 0 : a <= 0 ? 1e10 : Math.max(0, .5 - a) ** 2; dentro[i] = a <= 0 ? 0 : a >= 1 ? 1e10 : Math.max(0, a - .5) ** 2;
  }
  const dist = new Uint8Array(N * 2);
  if (quanta) {
    edt(fuori, LATO); edt(dentro, LATO);
    for (let i = 0; i < N; i++) { const d = (Math.sqrt(dentro[i]) - Math.sqrt(fuori[i])) * PX; dist[i * 2] = Math.max(0, Math.min(255, 127.5 + d / VICINO * 127.5)); dist[i * 2 + 1] = Math.sqrt(Math.max(0, Math.min(1, d / LONTANO))) * 255; }
  }
  // corrente: la direzione del tratto di fiume più vicino, che si perde lontano dal fiume (nei laghi non c'è)
  let vx = new Float32Array(FL * FL), vy = new Float32Array(FL * FL); const vd = new Float32Array(FL * FL).fill(1e9), M = 130;
  for (const T of TT) for (const {c: classe, l} of T.fiumi) if (/river|canal/.test(classe)) for (let i = 1; i < l.length; i++) {
    const ax = X(l[i - 1]) * PX, ay = Y(l[i - 1]) * PX, dx = X(l[i]) * PX - ax, dy = Y(l[i]) * PX - ay, L = Math.hypot(dx, dy); if (L < .01) continue;
    const x0 = Math.max(0, Math.floor((Math.min(ax, ax + dx) - M) / FPX)), x1 = Math.min(FL - 1, Math.ceil((Math.max(ax, ax + dx) + M) / FPX)), y0 = Math.max(0, Math.floor((Math.min(ay, ay + dy) - M) / FPX)), y1 = Math.min(FL - 1, Math.ceil((Math.max(ay, ay + dy) + M) / FPX));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = (x + .5) * FPX - ax, py = (y + .5) * FPX - ay, t = Math.max(0, Math.min(1, (px * dx + py * dy) / (L * L))), d = Math.hypot(px - dx * t, py - dy * t), k = y * FL + x;
      if (d < vd[k]) { vd[k] = d; const f = Math.max(0, Math.min(1, (M - d) / 50)) / L; vx[k] = dx * f; vy[k] = dy * f; }
    }
  }
  for (let giro = 0; giro < 2; giro++) for (const asse of [1, FL]) {   // si ammorbidisce, così nelle curve l'acqua gira
    const sfuma = v => { const o = new Float32Array(v); for (let i = asse; i < v.length - asse; i++) o[i] = (v[i - asse] + 2 * v[i] + v[i + asse]) / 4; return o; }; vx = sfuma(vx); vy = sfuma(vy);
  }
  const corrente = new Uint8Array(FL * FL * 2); for (let i = 0; i < FL * FL; i++) { corrente[i * 2] = 127.5 + vx[i] * 127; corrente[i * 2 + 1] = 127.5 + vy[i] * 127; }
  // fossi, rogge e canali senza sagoma: un nastro lungo la linea. La larghezza in OpenStreetMap non c'è: è quella tipica del tipo.
  // Ogni punto: centro (2), verso l'esterno (2, più lungo negli angoli), lato ±1, mezza larghezza dell'acqua, corrente (2)
  const V = [], I = [], fuoriArea = p => Math.abs(p[0]) > RAGGIO || Math.abs(p[1]) > RAGGIO;
  for (const T of TT) for (const {c: classe, l} of T.fiumi) {
    const h = (LARGHI[classe] || 3) / 2, P = []; for (const p of l) { const q = [(p[0] - cx) * K, (cy - p[1]) * K], u = P[P.length - 1]; if (!u || Math.hypot(q[0] - u[0], q[1] - u[1]) > .3) P.push(q); }
    if (P.length < 2 || P.every(fuoriArea)) continue;
    const dir = P.slice(1).map((p, i) => { const x = p[0] - P[i][0], y = p[1] - P[i][1], q = Math.hypot(x, y); return [x / q, y / q]; }), base = V.length / 8;
    P.forEach((p, i) => {
      const a = dir[Math.max(0, i - 1)], b = dir[Math.min(dir.length - 1, i)]; let tx = a[0] + b[0], ty = a[1] + b[1]; const q = Math.hypot(tx, ty) || 1; tx /= q; ty /= q;
      const k = Math.min(1.8, 1 / Math.max(.2, tx * b[0] + ty * b[1])), e = i === 0 ? -h : i === P.length - 1 ? h : 0;   // le punte si allungano un po', così i tratti si toccano
      for (const s of [-1, 1]) V.push(p[0] + tx * e, p[1] + ty * e, -ty * k, tx * k, s, h, tx, ty);
      if (i) { const o = base + i * 2; I.push(o - 2, o - 1, o, o - 1, o + 1, o); }
    });
  }
  // dove c'è acqua, a maglie larghe: serve a sapere se se ne vede sullo schermo
  const celle = new Set(), C = 60, segna = (x, y) => { if (Math.abs(x) < RAGGIO && Math.abs(y) < RAGGIO) celle.add(Math.floor((y + RAGGIO) / C) * C + Math.floor((x + RAGGIO) / C)); };
  for (let j = 8; j < LATO; j += 12) for (let i = 8; i < LATO; i += 12) if (quanta && dist[(j * LATO + i) * 2] > 127) segna(i * PX - RAGGIO, j * PX - RAGGIO);
  for (let i = 0; i < V.length; i += 16) segna(V[i], V[i + 1]);
  const posti = new Float32Array(celle.size * 2); let q = 0; for (const k of celle) { posti[q++] = (k % C + .5) * C - RAGGIO; posti[q++] = (Math.floor(k / C) + .5) * C - RAGGIO; }
  return {posti, dist, corrente, quanta: quanta / N, fossiV: new Float32Array(V), fossiI: new Uint32Array(I)};
}

onmessage = async e => {
  if (e.data.codice) { mvtDecode = (0, eval)('(' + e.data.codice + ')'); return; }
  const {n, cx, cy, url} = e.data;
  try {
    const K = 40075016.686 / Math.cosh(Math.PI * (1 - 2 * cy)), r = RAGGIO / K, ks = [];   // metri veri per giro del mondo, a questa latitudine
    for (let x = Math.floor((cx - r) * N14); x <= (cx + r) * N14; x++) for (let y = Math.floor((cy - r) * N14); y <= (cy + r) * N14; y++) ks.push(x + '/' + y);
    for (const k of ks) if (!riquadri.has(k)) { const q = leggi(k, url); riquadri.set(k, q); q.catch(() => riquadri.delete(k)); }
    const TT = await Promise.all(ks.map(k => riquadri.get(k)));
    for (const k of riquadri.keys()) if (riquadri.size > 40 && !ks.includes(k)) riquadri.delete(k);
    const t = performance.now(), D = prepara(cx, cy, K, TT);
    postMessage({n, cx, cy, K, RAGGIO, LATO, FL, ms: performance.now() - t, ...D}, [D.dist.buffer, D.corrente.buffer, D.fossiV.buffer, D.fossiI.buffer]);
  } catch (err) { postMessage({n, errore: String(err)}); }
};
