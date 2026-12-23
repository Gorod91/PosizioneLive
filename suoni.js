// Suoni discreti degli avvisi (modalità "Suoni"): tutti sintetizzati qui con Web Audio, nessun file audio.
// Note di una sola scala per ciò che è tranquillo, note stonate solo per i pericoli; veloce = urgente, lento = informazione.
// Timbro scelto da Francesco nel prototipo ("Legno medio"): marimba smorzata, poche armoniche alte.
const Suoni = (() => {
  const BASE = 1.25, GIU = 5, TAGLIO = 3600;   // volume di partenza; semitoni sotto la nota scritta; Hz oltre cui si toglie brillantezza
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  const noiseOf = new WeakMap(), roomOf = new WeakMap();
  function noise(c) {
    if (!noiseOf.has(c)) {
      const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      noiseOf.set(c, b);
    }
    return noiseOf.get(c);
  }
  // stanza piccola: un filo di coda, così i suoni non sembrano "bip" elettronici
  function room(c) {
    if (!roomOf.has(c)) {
      const n = Math.floor(c.sampleRate * .55), b = c.createBuffer(2, n, c.sampleRate);
      for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let y = 0; for (let i = 0; i < n; i++) { y += .35 * ((Math.random() * 2 - 1) - y); d[i] = y * (1 - i / n) ** 3; } }
      roomOf.set(c, b);
    }
    return roomOf.get(c);
  }
  // posizione fra le casse dell'auto: -1 tutto a sinistra, 1 tutto a destra, [da, a] si sposta mentre suona.
  // da(x, ...) vale per tutto ciò che viene suonato dentro la funzione
  let lato = 0;
  function da(x, f) { const prima = lato; lato = x; f(); lato = prima; }
  // Profondità con due soli canali. lontano: davanti ma distante, più piano e più cupo, per far avvicinare un pericolo.
  // dietro: i due canali in controfase, che si percepiscono attorno o alle spalle (e che gli impianti con decodifica surround
  // mandano alle casse posteriori); il destro è più debole, così su un altoparlante solo il suono non si annulla.
  let fondo = '';
  function a(dove, f) { const prima = fondo; fondo = dove; f(); fondo = prima; }
  function posto(c, out, t, d) {
    if (fondo) {
      const b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = fondo === 'dietro' ? 3000 : 1100; b.Q.value = .4;
      if (fondo === 'dietro') {
        const m = c.createChannelMerger(2), l = c.createGain(), r = c.createGain(); l.gain.value = .9; r.gain.value = -.55;
        b.connect(l); b.connect(r); l.connect(m, 0, 0); r.connect(m, 0, 1); m.connect(out); return b;
      }
      const g = c.createGain(); g.gain.value = .45; b.connect(g); g.connect(out); out = b;
    }
    if (lato === 0 || !c.createStereoPanner) return out;
    const p = c.createStereoPanner(), [x, y] = (Array.isArray(lato) ? lato : [lato, lato]).map(v => Math.sign(v) * Math.sqrt(Math.abs(v)));   // radice: tutto spinto verso i lati
    p.pan.setValueAtTime(x, t); if (y !== x) p.pan.linearRampToValueAtTime(y, t + d);
    p.connect(out); return p;
  }
  function env(c, out, t, a, v, d) {
    const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(posto(c, out, t, a + d)); return g;
  }
  function tone(c, out, t, f, v, d, o = {}) {
    const s = c.createOscillator(); s.type = o.type || 'sine';
    if (o.from) { s.frequency.setValueAtTime(f * o.from, t); s.frequency.exponentialRampToValueAtTime(f, t + (o.glide || .05)); } else s.frequency.setValueAtTime(f, t);
    if (o.to) s.frequency.exponentialRampToValueAtTime(f * o.to, t + d);
    s.connect(env(c, out, t, o.a || .006, v, d)); s.start(t); s.stop(t + d + (o.a || .006) + .05);
  }
  function hiss(c, out, t, v, d, type, f, q = 1, a = .003, f2) {
    const s = c.createBufferSource(), b = c.createBiquadFilter(); s.buffer = noise(c); s.loop = true;
    b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.linearRampToValueAtTime(f2, t + a + d);
    s.connect(b); b.connect(env(c, out, t, a, v, d)); s.start(t, Math.random()); s.stop(t + a + d + .05);
  }
  function nota(c, o, t, m, v = 1, d = .4) {
    const f = hz(m - GIU), k = Math.min(d, .45) * .9;
    tone(c, o, t, f, v * .8, k, {a: .008}); tone(c, o, t, f * 2, v * .17, k * .55, {a: .008}); tone(c, o, t, f * 3.93, v * .09, k * .25);
    hiss(c, o, t, v * .3, .025, 'bandpass', 850, 1.2, .004);
  }
  // goccia "di legno": apre grandine, neve, ghiaccio e nebbia
  function drop(c, o, t, m, v = 1) { tone(c, o, t, hz(m - GIU), v * .85, .12, {from: .6, glide: .06, a: .01}); tone(c, o, t, hz(m - GIU) * 2, v * .22, .08, {from: .6, glide: .06, a: .01}); }
  const gocce = (c, o, t) => { da(-.7, () => drop(c, o, t, 79)); da(.7, () => drop(c, o, t + .13, 84, .9)); };
  // melodia: [istante, nota, forza, durata, posizione]
  const seq = (c, o, t, L) => L.forEach(([dt, m, v, d, x = lato]) => da(x, () => nota(c, o, t + dt, m, v, d)));
  const goccine = (c, o, t) => { da(-.8, () => plin(c, o, t, 950)); da(.8, () => plin(c, o, t + .16, 1250, .9)); };
  // richiamo: l'accordo avvolge, le due note finali arrivano dal lato dove si dovrà svoltare
  function richiamo(c, o, t, x) {
    for (const [k, m, p] of [[0, 60, -.8], [.12, 67, .8], [.24, 76, 0]]) da(p, () => { tone(c, o, t + k, hz(m), .4, 1.1, {a: .5}); tone(c, o, t + k, hz(m) * 2, .1, .9, {a: .5}); });
    seq(c, o, t, [[1.15, 79, .7, .3, x], [1.4, 84, .8, .6, x]]);
  }

  // dur: secondi; g: volume (livellati a misura); taglio: dove serve più brillantezza (scatto, pioggia)
  const S = {
    coda: {dur: 1.5, g: 1.30, f(c, o, t) { for (const k of [0, .82]) a(k ? '' : 'lontano', () => seq(c, o, t + k, [[0, 81, 1, .2, -.9], [.09, 81, 1, .2, .9], [.2, 77, 1, .25, -.4], [.38, 70, 1.1, .4, 0]])); }},
    incidente: {dur: 1.2, g: 1.75, taglio: 5200, f(c, o, t) { [[0, 79, -.85], [.36, 79, .85], [.72, 82, 0]].forEach(([k, m, x]) => a(k ? '' : 'lontano', () => { for (const j of [0, .085, .17]) seq(c, o, t + k + j, [[0, m, .8, .16, x || -.6], [0, m + 1, .8, .16, x || .6]]); })); }},
    velox: {dur: 0.9, g: 1.15, taglio: 9000, f(c, o, t) { fuoco(c, o, t); scatto(c, o, t + .3); motorino(c, o, t + .46, .3); }},
    veloxforte: {dur: 1.3, g: 1.15, taglio: 9000, f(c, o, t) { allarme(c, o, t); scatto(c, o, t + .68); motorino(c, o, t + .84, .3); }},   // oltre il limite: più bip, incalzanti, poi la stessa foto (Francesco)
    lavori: {dur: 0.6, g: 1.38, f(c, o, t) { for (const [k, m, x] of [[0, 76, -.7], [.2, 71, .7], [.31, 71, .7]]) da(x, () => { tone(c, o, t + k, hz(m - GIU), .9, .09); tone(c, o, t + k, hz(m - GIU) * 2, .3, .04); hiss(c, o, t + k, .3, .025, 'bandpass', 1500, 2); }); }},
    chiusa: {dur: 0.9, g: 1.30, f(c, o, t) { seq(c, o, t, [[0, 67, 1, .2, -.8], [.18, 67, 1, .2, .8], [.4, 60, 1.1, .5, 0]]); }},
    pioggia: {dur: 1.5, g: 1.7, taglio: 8000, f(c, o, t) { goccine(c, o, t); picchietta(c, o, t + .28, 1.15, 17, .85, 5); }},
    pioggiaforte: {dur: 1.7, g: 2, taglio: 8000, f(c, o, t) { goccine(c, o, t); for (const x of [-1, 1]) da(x, () => hiss(c, o, t + .25, .17, 1.1, 'bandpass', 2400, .5, .3)); a('dietro', () => hiss(c, o, t + .3, .14, 1, 'bandpass', 1900, .5, .3)); picchietta(c, o, t + .26, 1.35, 62, .9, 9); }},
    temporale: {dur: 3.1, g: .34, taglio: 7000, f(c, o, t) { picchietta(c, o, t, 1.6, 16, .4, 3); tuono(c, o, t + .3); }},
    grandine: {dur: 1.6, g: 1.23, f(c, o, t) { gocce(c, o, t); let k = .28; [96, 91, 98, 93, 96, 90, 97, 92, 96, 91].forEach((m, i) => { a(i % 3 === 1 ? 'dietro' : '', () => da([-.9, .6, -.3, .9, -.7, .2, .8, -.9, .4, -.5][i], () => nota(c, o, t + k, m - 5, .75, .1))); k += .1 - i * .006; }); nota(c, o, t + k + .06, 78, 1, .3); nota(c, o, t + k + .2, 72, 1, .45); }},
    neve: {dur: 1.6, g: 0.87, f(c, o, t) { gocce(c, o, t); seq(c, o, t, [[.36, 88, .7, .4, -.8], [.6, 86, .6, .4, .5], [.84, 81, .55, .4, -.4], [1.1, 79, .5, .6, .8]]); }},
    ghiaccio: {dur: 1.2, g: 0.93, f(c, o, t) { gocce(c, o, t); seq(c, o, t, [[.3, 90, .7, .2, -.9], [.38, 91, .7, .2, -.8], [.46, 90, .7, .2, -.9]]); da([-.9, .9], () => tone(c, o, t + .56, hz(91 - GIU), .55, .55, {to: .4, a: .02})); }},
    nebbia: {dur: 1.5, g: 0.66, f(c, o, t) { gocce(c, o, t); for (const x of [-1, 1]) da(x, () => hiss(c, o, t + .25, .26, .6, 'bandpass', 700, 1.2, .4, 450)); [[64, 'dietro'], [71, 'dietro'], [74, '']].forEach(([m, x]) => a(x, () => tone(c, o, t + .25, hz(m), .3, .8, {a: .4}))); }},
    destra: {dur: 0.5, g: 1.5, largo: 1, f(c, o, t) { seq(c, o, t, [[0, 74, .8, .18, 1], [.12, 81, .9, .3, 1]]); }},
    sinistra: {dur: 0.5, g: 1.5, largo: 1, f(c, o, t) { seq(c, o, t, [[0, 81, .8, .18, -1], [.12, 74, .9, .3, -1]]); }},
    richiamo: {dur: 2, g: .45, f(c, o, t) { richiamo(c, o, t, 1); }},
    richiamosx: {dur: 2, g: .45, f(c, o, t) { richiamo(c, o, t, -1); }},
    veloce: {dur: 0.8, g: 0.73, f(c, o, t) { seq(c, o, t, [[0, 72, .8, .2, -.9], [.07, 76, .8, .2, -.5], [.14, 79, .85, .2, 0], [.21, 84, .9, .25, .5], [.36, 88, .9, .45, .9]]); }},
    arrivo: {dur: 1.3, g: 0.77, f(c, o, t) { seq(c, o, t, [[0, 79, .8, .25, -.8], [.13, 84, .8, .25, .8], [.26, 88, .8, .25, -.4], [.46, 86, .8, .2, .4], [.59, 91, .9, .7, 0], [.59, 84, .5, .7, -.9], [.59, 79, .4, .7, .9]]); }}
  };
  // numeri "a caso" ma sempre uguali: ogni avviso deve suonare identico ogni volta
  const dado = seme => () => { seme = (seme * 16807) % 2147483647; return seme / 2147483647; };
  // macchina fotografica: i due bip della messa a fuoco, lo specchio e l'otturatore ("cia-clac"), il motorino
  function fuoco(c, o, t) { for (const k of [0, .1]) { tone(c, o, t + k, 2100, .42, .05, {a: .003}); tone(c, o, t + k, 4200, .06, .04, {a: .003}); } }
  // sei bip in due terzetti, il secondo più acuto e più forte, appena mossi fra sinistra e destra
  function allarme(c, o, t) {
    [0, .085, .17, .32, .405, .49].forEach((k, i) => da(i % 2 ? .2 : -.2, () => {
      const f = i < 3 ? 2100 : 2500, v = i < 3 ? .42 : .52;
      tone(c, o, t + k, f, v, .07, {a: .003}); tone(c, o, t + k, f * 2, v * .2, .045, {a: .003}); }));
  }
  function scatto(c, o, t) {
    const a = lato || -.6, b = lato || .6;     // da solo: "cia" a sinistra e "clac" a destra
    da(a, () => { hiss(c, o, t, 1.5, .012, 'bandpass', 4200, .7, .001); hiss(c, o, t, 1.3, .035, 'bandpass', 1300, 1.2, .001); tone(c, o, t, 330, .7, .045, {to: .5, a: .002}); hiss(c, o, t + .024, .7, .01, 'bandpass', 5200, .8, .001); });
    da(b, () => { hiss(c, o, t + .085, 1.7, .014, 'bandpass', 5000, .7, .001); hiss(c, o, t + .085, 1.2, .045, 'bandpass', 1900, 1.2, .001); tone(c, o, t + .085, 420, .5, .04, {to: .6, a: .002}); });
  }
  function motorino(c, o, t, d) { for (let k = 0, i = 0; k < d; k += .0125, i++) da(.8 - 1.6 * k / d, () => hiss(c, o, t + k, .42 * (1 - .6 * k / d), .007, 'bandpass', 1700 + i * 55, 2.5, .001)); }
  // goccia d'acqua vera: un tic e una bollicina che sale di tono
  function plin(c, o, t, f, v = 1) { hiss(c, o, t, .3 * v, .006, 'bandpass', 3500, 1, .001); tone(c, o, t + .012, f * 1.7, .75 * v, .075, {from: .58, glide: .06, a: .005}); }
  // pioggia sul tetto e sul vetro: ticchettii di forza e tono diversi, più fitti all'inizio e poi radi
  function picchietta(c, o, t, d, n, v, seme) {
    const r = dado(seme * 7919 + 1);
    for (let i = 0; i < n * d; i++) {
      const k = r() * d, forza = v * (.25 + .75 * r() ** 2) * Math.min(1, (d - k) / (d * .45)), f = 1400 + 3000 * r();
      a(r() < .4 ? 'dietro' : '', () => da(r() * 2 - 1, () => {                  // ogni goccia cade in un punto diverso, anche alle spalle
        hiss(c, o, t + k, forza * 1.6, .006 + .012 * r(), 'bandpass', f, 1.6, .001);
        if (r() < .4) tone(c, o, t + k, 500 + 500 * r(), forza * .35, .025, {to: .7, a: .001});
        if (r() < .13) plin(c, o, t + k, 750 + 700 * r(), forza * .6);
      }));
    }
  }
  // tuono lontano: niente schiocco secco (a Francesco faceva spaventare), il rombo cresce piano e rotola via
  const tuonoOf = new WeakMap();
  function tuono(c, o, t) {
    if (!tuonoOf.has(c)) {
      const n = Math.floor(c.sampleRate * 2.7), b = c.createBuffer(2, n, c.sampleRate), r = dado(4242), sr = c.sampleRate;
      const colpi = [[0, .3, .25, -.8], [.12, .45, .3, -.6]];
      for (let k = .2; k < 2; k += .07 + .16 * r()) colpi.push([k, (.45 + .55 * r()) * Math.exp(-k * .75), .12 + .22 * r(), Math.max(-1, Math.min(1, k - 1 + (r() - .5)))]);
      // scoppia a sinistra e rotola verso destra; il fruscio è diverso nei due canali, così riempie l'abitacolo
      for (const ch of [0, 1]) {
        const d = b.getChannelData(ch), segno = ch ? 1 : -1;
        let y1 = 0, y2 = 0, bassi = 0;
        for (let i = 0; i < n; i++) {
          const s = i / sr; let e = 0;
          for (const [k, v, dec, x] of colpi) if (s >= k) e += v * Math.sqrt((1 + segno * x * .8) / 2) * 1.4 * Math.min(1, (s - k) / .09) * Math.exp(-(s - k) / dec);
          const fc = 190 + 650 * Math.exp(-s * 3), a = 1 - Math.exp(-2 * Math.PI * fc / sr);      // sempre più cupo
          const w = r() * 2 - 1; y1 += a * (w - y1); y2 += a * (y1 - y2); bassi += .012 * (w - bassi);
          d[i] = Math.tanh((y2 * Math.sqrt(2800 / fc) * 1.5 + bassi * 5) * e * 1.6) * Math.min(1, (2.7 - s) / .5);
        }
      }
      tuonoOf.set(c, b);
    }
    const s = c.createBufferSource(); s.buffer = tuonoOf.get(c); s.connect(o); s.start(t);
  }

  // allarga lo stereo: più differenza fra i canali, stessa somma (su un altoparlante solo non cambia niente)
  function allarga(c, dest, w) {
    const sp = c.createChannelSplitter(2), m = c.createChannelMerger(2);
    for (const i of [0, 1]) for (const k of [0, 1]) { const g = c.createGain(); g.gain.value = (i === k ? 1 + w : 1 - w) / 2; sp.connect(g, i); g.connect(m, 0, k); }
    m.connect(dest);
    const ing = c.createGain(); ing.channelCount = 2; ing.channelCountMode = 'explicit'; ing.connect(sp); return ing;
  }
  // tetto morbido: fino a 0,6 il suono passa intatto, oltre si piega senza mai superare 1. Così si può alzare molto senza gracchiare
  const TETTO = 8, curva = new Float32Array(8193).map((_, i) => { const x = (i / 4096 - 1) * TETTO, a = Math.abs(x); return Math.sign(x) * (a < .6 ? a : .6 + .32 * Math.tanh((a - .6) / .32)); });
  function forte(c, dest, k) {
    const g = c.createGain(), w = c.createWaveShaper(); g.gain.value = k / TETTO; w.curve = curva; w.oversample = '2x'; g.connect(w); w.connect(dest); return g;
  }

  // vol: 1 = 100%
  function play(c, dest, id, t, vol = 1) {
    const s = S[id], g = c.createGain(), wet = c.createGain(), rv = c.createConvolver(), lp = c.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = Math.max(TAGLIO, s.taglio || 0); lp.Q.value = .5;
    lp.connect(allarga(c, forte(c, dest, vol * BASE), s.largo || 1.7));
    g.gain.value = .5 * s.g; wet.gain.value = .32; rv.buffer = room(c);
    g.connect(lp); g.connect(rv); rv.connect(wet); wet.connect(lp);
    s.f(c, g, t);
  }
  return {play, dur: id => S[id].dur, ids: Object.keys(S)};
})();
