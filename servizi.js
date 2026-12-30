// Stazioni di servizio in autostrada (richiesta di Francesco, 30/12/2026): in guida si vedono la prossima e quella dopo,
// in un riquadro a parte sulla mappa e come cartello 3D dove si stacca la corsia per entrarci.
// Non sono manovre: niente voce, niente suoni, non toccano il riquadro della svolta e lasciano il posto quando la svolta è vicina.
// Elenco da OpenStreetMap, solo Italia (strumenti/servizi.py → servizi.json): [lat, lon, verso, nome, lat area, lon area].
/* exported creaServizi */
function creaServizi(app) {
  const R = 6371008.8, D2R = Math.PI / 180, ky = D2R * R, AUTO = /^(motorway|motorway_link|trunk_link)$/;
  const POMPA = 'M5 20V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v7h1a2 2 0 0 1 2 2v3a1 1 0 0 0 2 0V9.500l-2.500-2.500 1.200-1.200 3.300 3.300V17a2.700 2.700 0 0 1-5.400 0v-3.300H15V20h1v1.500H4V20zM7 5v5h6V5z';
  let dati = null;

  async function carica() {
    try { const r = await fetch('servizi.json', {cache: 'no-cache'}); if (r.ok) dati = (await r.json()).v; } catch (_) {}
    return !!dati;
  }
  // tratti di autostrada senza uscire: anche gli svincoli da un'autostrada all'altra. hw: tipo di strada di ogni pezzo del percorso
  function tratti(cum, hw) {
    const T = [];
    for (let i = 0; i < hw.length; i++) { if (!AUTO.test(hw[i])) continue;
      const l = T[T.length - 1]; if (l && cum[i] - l[1] < 100) l[1] = cum[i + 1]; else T.push([cum[i], cum[i + 1]]); }
    return T;
  }
  // stazioni raggiungibili dal percorso: la corsia per entrarci si stacca dalla tua carreggiata, nel tuo verso, e tu lì prosegui
  // in autostrada. Quelle dopo la tua uscita non sono sul percorso, quindi restano fuori da sole
  function sulPercorso(pts, cum, hw) {
    if (!dati || !hw.includes('motorway')) return [];
    const M = .0003, T = tratti(cum, hw), out = [], griglia = new Map();
    const cella = (a, b) => Math.floor(a / .02) + ':' + Math.floor(b / .02);
    for (let i = 0; i < hw.length; i++) { if (hw[i] !== 'motorway') continue;   // pezzi di autostrada, per casella
      const [a, b] = [pts[i], pts[i + 1]];
      for (let y = Math.floor((Math.min(a[0], b[0]) - M) / .02); y <= Math.floor((Math.max(a[0], b[0]) + M) / .02); y++)
        for (let x = Math.floor((Math.min(a[1], b[1]) - M) / .02); x <= Math.floor((Math.max(a[1], b[1]) + M) / .02); x++) {
          const k = y + ':' + x; if (!griglia.has(k)) griglia.set(k, []); griglia.get(k).push(i); } }
    for (const [la, lo, verso, nome, ala, alo] of dati) {
      const kx = ky * Math.cos(la * D2R); let best = null;
      for (const i of griglia.get(cella(la, lo)) || []) {
        const [a, b] = [pts[i], pts[i + 1]], bx = (b[1] - a[1]) * kx, by = (b[0] - a[0]) * ky, l2 = bx * bx + by * by;
        if (!l2 || Math.abs(((Math.atan2(bx, by) / D2R - verso + 540) % 360 + 360) % 360 - 180) > 40) continue;
        const px = (lo - a[1]) * kx, py = (la - a[0]) * ky, t = Math.max(0, Math.min(1, (px * bx + py * by) / l2)), d = Math.hypot(px - t * bx, py - t * by);
        if (d <= 12 && (!best || d < best.d)) best = {d, m: cum[i] + t * (cum[i + 1] - cum[i])};
      }
      if (!best) continue;
      const dopo = cum.findIndex(c => c >= best.m - 1);          // il pezzo dopo lo svincolo: se esci anche tu lì, niente
      if (dopo < 0 || dopo >= hw.length || hw[dopo] !== 'motorway') continue;
      const q = T.findIndex(t => best.m >= t[0] && best.m <= t[1]);
      out.push({m: best.m, nome: nome || 'Area di servizio', p: [la, lo], area: [ala, alo], h: verso, tratto: T[q]});
    }
    out.sort((a, b) => a.m - b.m);
    // due entrate per la stessa area: vale la prima
    return out.filter((x, i) => !out.slice(0, i).some(y => x.m - y.m < 5000 && Math.hypot((x.area[0] - y.area[0]) * ky, (x.area[1] - y.area[1]) * ky * Math.cos(x.area[0] * D2R)) < 400));
  }
  // la prossima e quella dopo, solo se adesso sei in autostrada e prima di uscirne
  function prossime(nav) {
    const s = nav.s;
    return (nav.serv || []).filter(x => x.tratto && s >= x.tratto[0] - 5 && x.m > s - 10).slice(0, 2);
  }

  // ---- riquadro sulla mappa ----
  function riquadro(nav, acceso) {
    const el = document.getElementById('serv');
    let L = nav && acceso && !nav.rerouting ? prossime(nav) : [];
    // svolta, uscita o bivio entro 600 m: si fa da parte, a meno che la stazione venga prima
    const m = nav && nav.man.slice(nav.k).find(x => x.kind !== 'lane' && x.kind !== 'toll');
    if (L.length && m && m.s - nav.s < 600 && L[0].m > m.s) L = [];
    el.classList.toggle('show', !!L.length);
    if (!L.length) return;
    [...el.children].forEach((r, i) => {
      const x = L[i]; r.style.display = x ? '' : 'none'; if (!x) return;
      r.classList.toggle('ora', !i && x.m - nav.s < 1500);
      const [b, d] = [r.querySelector('b'), r.querySelector('span')], t = x.m - nav.s < 15 ? 'qui' : app.fmtDist(x.m - nav.s);
      if (b.textContent !== x.nome) b.textContent = x.nome;
      if (d.textContent !== t) d.textContent = t;
    });
  }

  // ---- cartello 3D ----
  // Pannello blu con la pompa e il nome su due pali, a destra della carreggiata dove si stacca la corsia (a sinistra se lì il
  // percorso piega a destra: non deve coprirlo). Sta sotto la freccia della svolta. Misura quasi fissa sullo schermo.
  const TW = 512, TH = 128;
  function disegna(nome) {
    const c = document.createElement('canvas'); c.width = TW; c.height = TH;
    const x = c.getContext('2d'), F = n => `800 ${n}px Figtree,-apple-system,Helvetica,Arial,sans-serif`;
    const lastra = (c, a, b, w, h, q) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, h, q); x.fill(); };
    // margine trasparente: i bordi restano lisci; sotto, spostata, la lastra scura che fa lo spessore
    lastra('#07285c', 10, 9, TW - 14, TH - 13, 18); lastra('#ffffff', 4, 4, TW - 14, TH - 13, 18); lastra('#0b4fb3', 9, 9, TW - 24, TH - 23, 14); lastra('#ffffff', 17, 17, 88, 88, 10);
    x.save(); x.translate(18, 17); x.scale(3.55, 3.55); x.fillStyle = '#11161f'; x.fill(new Path2D(POMPA), 'evenodd'); x.restore();
    // nome su una riga, o su due se è lungo
    x.fillStyle = '#ffffff'; x.textBaseline = 'middle';
    const W = TW - 148, P = nome.split(' '); let righe = [nome], n = 54;
    x.font = F(n);
    if (x.measureText(nome).width > W && P.length > 1) {
      let k = 1, d = 1e9; for (let i = 1; i < P.length; i++) { const e = Math.max(x.measureText(P.slice(0, i).join(' ')).width, x.measureText(P.slice(i).join(' ')).width); if (e < d) { d = e; k = i; } }
      righe = [P.slice(0, k).join(' '), P.slice(k).join(' ')]; n = 46;
    }
    for (; n > 20; n -= 2) { x.font = F(n); if (righe.every(r => x.measureText(r).width <= W)) break; }
    righe.forEach((r, i) => x.fillText(r, 120, TH / 2 - 1 + (i - (righe.length - 1) / 2) * n * 1.08));
    return c;
  }
  function strato() {
    // unità: altezza del pannello = 1. Vertici: x di traverso, z in su, u, v, colore (0 = immagine, 1 = palo)
    const L = TW / TH / 2, Z = .55, V = [];
    const q = (x0, x1, z0, z1, k) => { for (const [x, z, u, v] of [[x0, z0, 0, 1], [x1, z0, 1, 1], [x1, z1, 1, 0], [x0, z0, 0, 1], [x1, z1, 1, 0], [x0, z1, 0, 0]]) V.push(x, 0, z, u, v, k); };
    for (const x of [-L * .62, L * .62]) q(x - .05, x + .05, 0, Z + .1, 1);
    q(-L, L, Z, Z + 1, 0);
    const N = V.length / 6; let prog, buf, U, tex = new Map();
    return {id: 'signs-servizi', type: 'custom', renderingMode: '3d',
      onAdd(map, gl) {
        this.map = map; tex = new Map();
        const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
        prog = gl.createProgram();
        gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec3 p;attribute vec3 t;uniform mat4 M;varying vec3 v;void main(){v=t;gl_Position=M*vec4(p,1.);}'));
        gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec3 v;uniform sampler2D S;uniform float dietro;void main(){vec4 c=texture2D(S,v.xy);gl_FragColor=v.z>.5?vec4(.36,.39,.44,1.):dietro>.5?vec4(vec3(.6,.63,.68)*c.a,c.a):c;}'));
        gl.linkProgram(prog);
        buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW);
        U = {}; for (const k of ['M', 'S', 'dietro']) U[k] = gl.getUniformLocation(prog, k); U.p = gl.getAttribLocation(prog, 'p'); U.t = gl.getAttribLocation(prog, 't');
      },
      onRemove(map, gl) { for (const t of tex.values()) gl.deleteTexture(t); tex.clear(); gl.deleteBuffer(buf); gl.deleteProgram(prog); },
      immagine(gl, nome) {
        let t = tex.get(nome); if (t) { gl.bindTexture(gl.TEXTURE_2D, t); return; }
        if (tex.size > 7) { const [k, v] = tex.entries().next().value; gl.deleteTexture(v); tex.delete(k); }
        tex.set(nome, t = gl.createTexture()); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, disegna(nome)); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      },
      render(gl, mt) {
        const nav = app.nav(), map = this.map, z = map.getZoom();
        if (!nav || !app.acceso() || nav.rerouting || z < 12.5) return;
        const L2 = prossime(nav).filter(x => x.m - nav.s < 6000); if (!L2.length) return;
        const cv = map.getCanvas(), cw = cv.clientWidth, ch = cv.clientHeight, br = map.getBearing() * D2R;
        const alto = Math.max(26, Math.min(40, ch * .085));          // pixel del pannello al centro della mappa
        gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.enableVertexAttribArray(U.p); gl.vertexAttribPointer(U.p, 3, gl.FLOAT, false, 24, 0);
        gl.enableVertexAttribArray(U.t); gl.vertexAttribPointer(U.t, 3, gl.FLOAT, false, 24, 12);
        gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.STENCIL_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(U.S, 0);
        for (const x of L2.reverse()) {                             // dalla più lontana
          const kLon = 111320 * Math.cos(x.p[0] * D2R), h = x.h * D2R, f = [Math.sin(h), Math.cos(h)], d = [f[1], -f[0]];   // avanti, a destra
          const E = alto * 40075016 * Math.cos(x.p[0] * D2R) / (512 * 2 ** z);
          if (x.lato == null) {   // da che parte: dove il percorso, nei 500 m dopo, non passa
            let dx = 0; for (const s of [150, 300, 500]) { const q = app.pointAt(x.m + s).p, a = ((q[1] - x.p[1]) * d[0] * kLon + (q[0] - x.p[0]) * d[1] * 111320) / s; if (Math.abs(a) > Math.abs(dx)) dx = a; }
            x.lato = dx > .25 ? -1 : 1;
          }
          const o = (L * E + Math.max(14, E * .5)) * x.lato, pos = [x.p[1] + d[0] * o / kLon, x.p[0] + d[1] * o / 111320];
          const q = map.project(pos); if (!(q.x > -300 && q.x < cw + 300 && q.y > -100 && q.y < ch + 300)) continue;
          const mc = maplibregl.MercatorCoordinate.fromLngLat(pos, app.quota(pos[0], pos[1], x)), s = mc.meterInMercatorCoordinateUnits() * E;
          const tl = Math.max(map.getPitch() * .65, 65 - map.getPitch()) * D2R, u = [f[0] * Math.sin(tl), f[1] * Math.sin(tl), Math.cos(tl)];   // piegato all'indietro come il semaforo
          const n = [-f[0] * Math.cos(tl), -f[1] * Math.cos(tl), Math.sin(tl)];
          // prodotto in doppia precisione, come per il semaforo: in float32 il cartello tremerebbe
          const W = [s * d[0], -s * d[1], 0, 0, s * n[0], -s * n[1], s * n[2], 0, s * u[0], -s * u[1], s * u[2], 0, mc.x, mc.y, mc.z, 1], M = new Float32Array(16);
          for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let v = 0; for (let k = 0; k < 4; k++) v += mt[k * 4 + r] * W[c * 4 + k]; M[c * 4 + r] = v; }
          this.immagine(gl, x.nome); gl.uniformMatrix4fv(U.M, false, M); gl.uniform1f(U.dietro, Math.cos(br - h) < 0 ? 1 : 0);
          gl.drawArrays(gl.TRIANGLES, 0, N);
        }
      }};
  }
  return {carica, sulPercorso, prossime, riquadro, strato, POMPA};
}
