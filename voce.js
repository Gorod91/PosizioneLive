// Voce di Miro: le frasi si creano sul telefono (cartella voce/) e si suonano come file audio, perché con CarPlay
// dalle casse dell'auto escono solo quelli; la voce dell'iPhone resta sul telefono (prove di Francesco del 22/12/2026).
// I file (48 MB) si scaricano una volta dalle Impostazioni e restano in IndexedDB, in comune con prova-voce/.
// Una frase richiede uno o più secondi: quelle delle svolte si preparano in anticipo, le altre al momento.
// Finché Miro non è pronto, o se una frase tarda, parla la voce dell'iPhone (vedi speak in index.html).
const Miro = (() => {
  const FILE = {ort: ['ort.wasm', 14848852], fonemiWasm: ['fonemi.wasm', 635212], fonemiData: ['fonemi.data', 800332], modello: ['miro.onnx', 31927950], simboli: ['simboli.json', 1274]};
  const TOT = Object.values(FILE).reduce((s, f) => s + f[1], 0), CACHE = 40, AVVIO = 'nav-miroAvvio';
  // assente (mai scaricata), scarica, avvia, pronta, errore
  let stato = '', quota = 0, errore = '', W = null, inCorso = null, volute = [], urgente = null, suCambio = () => {};
  const audio = new Map();        // testo → URL del WAV, le più recenti in fondo
  const cambia = (s, e = '') => { stato = s; errore = e; suCambio(); };

  let dbp = null;
  const db = () => dbp || (dbp = new Promise((ok, no) => {
    const r = indexedDB.open('voce-miro', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => { dbp = null; no(r.error); };
  }));
  const tx = (modo, fn) => db().then(d => new Promise((ok, no) => {
    const t = d.transaction('f', modo), q = fn(t.objectStore('f')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error);
  }));
  const leggi = ([nome, peso]) => tx('readonly', s => s.get(nome)).then(b => b && b.byteLength === peso ? b : null).catch(() => null);
  const presente = async () => { for (const f of Object.values(FILE)) if (!await tx('readonly', s => s.count(f[0])).catch(() => 0)) return false; return true; };

  // uno scaricamento alla volta, anche se nel frattempo si cambia modalità e si torna indietro
  let filep = null;
  const file = scaricabili => filep || (filep = prendi(scaricabili).finally(() => { filep = null; }));
  async function prendi(scaricabili) {
    const out = {}; let fatti = 0;
    for (const [k, f] of Object.entries(FILE)) {
      const [nome, peso] = f; let b = await leggi(f);
      if (!b) {
        if (!scaricabili) return null;
        const r = await fetch('voce/' + nome); if (!r.ok) throw new Error('file non trovato');
        const u = new Uint8Array(peso), rd = r.body.getReader(); let n = 0;
        for (;;) {
          const {done, value} = await rd.read(); if (done) break;
          if (n + value.length > peso) throw new Error('file non valido');
          u.set(value, n); n += value.length;
          const q = Math.floor((fatti + n) / TOT * 100); if (q !== quota) { quota = q; suCambio(); }
        }
        if (n !== peso) throw new Error('scaricamento interrotto');
        b = u.buffer; await tx('readwrite', s => s.put(b, nome)).catch(() => {});   // senza spazio si usa lo stesso, ma si riscarica
      }
      fatti += peso; out[k] = b;
    }
    return out;
  }

  function motore(f) {
    return new Promise((ok, no) => {
      W = new Worker('voce/worker.js', {type: 'module'});
      W.onerror = e => { no(new Error(e.message || 'il motore non parte')); if (stato === 'pronta') guasto(); };
      W.onmessage = ({data: m}) => {
        if (m.tipo === 'pronta') return ok();
        if (m.id == null) return no(new Error(m.errore));
        const t = inCorso; inCorso = null;
        if (m.tipo === 'frase') metti(t, URL.createObjectURL(new Blob([m.wav], {type: 'audio/wav'})));
        if (urgente && urgente.testo === t) { const u = urgente; urgente = null; u.fatto(m.tipo === 'frase' ? audio.get(t) : null); }
        else if (m.tipo !== 'frase') volute = volute.filter(x => x !== t);
        avanti();
      };
      W.postMessage({tipo: 'avvia', file: f}, [f.ort, f.modello]);
    });
  }
  function guasto() { spegni(); cambia('errore', 'si è fermata'); }
  function metti(t, url) {
    if (audio.has(t)) URL.revokeObjectURL(audio.get(t));
    audio.delete(t); audio.set(t, url);
    for (const k of audio.keys()) { if (audio.size <= CACHE) break; if (!volute.includes(k)) { URL.revokeObjectURL(audio.get(k)); audio.delete(k); } }
  }
  // una frase alla volta: prima quella che va detta adesso, poi quelle da tenere pronte
  let id = 0;
  function avanti() {
    if (inCorso != null || stato !== 'pronta') return;
    const t = urgente ? urgente.testo : volute.find(x => !audio.has(x));
    if (t == null) return;
    inCorso = t; W.postMessage({tipo: 'frase', id: ++id, testo: pronuncia(t)});
  }
  // sigle delle strade dette per esteso
  const pronuncia = t => t.replace(/\bSP\s?(\d+)/g, 'provinciale $1').replace(/\bSS\s?(\d+)/g, 'statale $1').replace(/\bSR\s?(\d+)/g, 'regionale $1').replace(/\bA(\d+)/g, 'a $1').replace(/(\d) km\b/g, '$1 chilometri').replace(/(\d) m\b/g, '$1 metri').replace(/\bZTL\b/g, 'zeta ti elle');

  function spegni() {
    if (W) W.terminate(); W = null; inCorso = null;
    if (urgente) { urgente.fatto(null); urgente = null; }
  }
  let giro = 0;                  // cambia a ogni accensione e spegnimento: chi era rimasto indietro si ferma
  async function accendi(scaricabili) {
    if (['scarica', 'avvia', 'pronta'].includes(stato)) return;
    // se l'app si è chiusa due volte di fila durante l'avvio della voce (poca memoria) non ci si riprova da soli
    let n = 0; try { n = +localStorage.getItem(AVVIO) || 0; } catch (_) {}
    if (!scaricabili && n >= 2) return cambia('errore', 'troppo pesante per questo telefono');
    const mio = ++giro, vuota = !await presente();
    if (mio !== giro) return;
    if (vuota && !scaricabili) return cambia('assente');
    try {
      quota = 0; cambia(vuota ? 'scarica' : 'avvia');
      if (vuota) navigator.storage?.persist?.().catch(() => {});
      const f = await file(scaricabili); if (mio !== giro) return;
      if (!f) return cambia('assente');
      cambia('avvia');
      try { localStorage.setItem(AVVIO, scaricabili ? 1 : n + 1); } catch (_) {}
      await motore(f);
      try { localStorage.removeItem(AVVIO); } catch (_) {}
      if (mio !== giro) return;
      cambia('pronta'); avanti();
    } catch (e) { try { localStorage.removeItem(AVVIO); } catch (_) {} if (mio !== giro) return; spegni(); cambia('errore', e.message); }
  }
  return {
    accendi,
    // con Suoni o Muto si libera la memoria; un download in corso finisce e resta salvato
    spegni() { giro++; try { localStorage.removeItem(AVVIO); } catch (_) {} spegni(); volute = []; stato = 'spenta'; suCambio(); },
    // frasi da avere pronte, in ordine di importanza
    prepara(testi) { volute = testi; avanti(); },
    // URL della frase, o null se non arriva entro ms (allora parla la voce dell'iPhone)
    frase(testo, ms) {
      if (urgente) { urgente.fatto(null); urgente = null; }
      if (audio.has(testo)) { const u = audio.get(testo); audio.delete(testo); audio.set(testo, u); return Promise.resolve(u); }
      return new Promise(ok => {
        const u = urgente = {testo, fatto: x => { clearTimeout(tm); ok(x); }};
        const tm = setTimeout(() => { if (urgente === u) urgente = null; ok(null); }, ms);
        avanti();
      });
    },
    get pronta() { return stato === 'pronta'; }, get stato() { return stato; }, get quota() { return quota; }, get errore() { return errore; },
    set suCambio(f) { suCambio = f; }
  };
})();
