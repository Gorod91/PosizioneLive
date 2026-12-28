// Campi riconosciuti dalle foto satellitari (Fields of The World 2025, licenza CC BY 4.0): servono dove OpenStreetMap non ha i campi.
// È un unico file di 40 GB in formato PMTiles: se ne chiedono solo i pezzetti che servono. Usato sia dalla pagina sia dal worker.
const campiRiquadri = (() => {
  const URL = 'https://s3.us-west-2.amazonaws.com/us-west-2.opendata.source.coop/ftw/global-data-2e/vector/2025/fields-2025.pmtiles';
  const cartelle = new Map(), pronti = new Map(); let testa = null, pausa = 0;
  async function pezzo(da, n) {
    const r = await fetch(URL, {headers: {Range: `bytes=${da}-${da + n - 1}`}});
    if (r.status !== 206) { r.body && r.body.cancel(); throw new Error('campi: HTTP ' + r.status); }   // mai scaricare tutto il file
    return r.arrayBuffer();
  }
  const apri = b => new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  function elenco(buf) {
    const b = new Uint8Array(buf); let p = 0; const v = () => { let r = 0, m = 1, x; do { x = b[p++]; r += (x & 127) * m; m *= 128; } while (x & 128); return r; };
    const n = v(), id = [], corsa = [], lung = [], da = []; let t = 0;
    for (let i = 0; i < n; i++) id.push(t += v()); for (let i = 0; i < n; i++) corsa.push(v()); for (let i = 0; i < n; i++) lung.push(v());
    for (let i = 0; i < n; i++) { const o = v(); da.push(o ? o - 1 : da[i - 1] + lung[i - 1]); }
    return {id, corsa, lung, da};
  }
  function numero(z, x, y) {   // posto del riquadro lungo la curva di Hilbert
    let t = (4 ** z - 1) / 3; for (let s = 2 ** (z - 1); s >= 1; s /= 2) { const a = x & s ? 1 : 0, b = y & s ? 1 : 0; t += s * s * ((3 * a) ^ b); if (!b) { if (a) { x = s - 1 - (x & (s - 1)); y = s - 1 - (y & (s - 1)); } [x, y] = [y, x]; } } return t;
  }
  const una = (m, k, fa, max) => { let p = m.get(k); if (p) { m.delete(k); m.set(k, p); return p; } p = fa(); m.set(k, p); p.catch(() => m.delete(k)); while (m.size > max) m.delete(m.keys().next().value); return p; };
  async function cerca(z, x, y) {
    if (!testa) { testa = pezzo(0, 16384).then(async b => { const d = new DataView(b), n = o => Number(d.getBigUint64(o, true)); return {foglie: n(40), dati: n(56), radice: elenco(await apri(b.slice(n(8), n(8) + n(16))))}; }); testa.catch(() => { testa = null; }); }
    const H = await testa, t = numero(z, x, y); let E = H.radice;
    for (let giro = 0; giro < 4; giro++) {
      let a = 0, b = E.id.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (E.id[m] <= t) a = m; else b = m - 1; }
      if (!(E.id[a] <= t)) return null;
      if (E.corsa[a]) return t < E.id[a] + E.corsa[a] ? apri(await pezzo(H.dati + E.da[a], E.lung[a])) : null;
      const o = E.da[a], l = E.lung[a]; E = await una(cartelle, o, async () => elenco(await apri(await pezzo(H.foglie + o, l))), 12);
    }
    return null;
  }
  return {
    ZOOM: 13, SICURO: 12,   // SICURO: quanto dev'essere convinto il riconoscimento, da 0 a 100
    async leggi(z, x, y) {   // il riquadro (MVT, livello "fields") oppure null se lì non c'è niente
      if (Date.now() < pausa) throw new Error('campi: in pausa');
      try { return await una(pronti, `${z}/${x}/${y}`, () => cerca(z, x, y), 12); } catch (e) { pausa = Date.now() + 20000; throw e; }
    },
  };
})();
