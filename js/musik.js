// Die Musik. Sie läuft neben den Geräuschen her, mit eigener Lautstärke, und wird beim Abspielen geladen, nicht vorher.
// Am Anfang des Spiels schweigt sie: Auf dem Wehrgang gibt es nur den Wind. Erst wenn die Musikanten im großen Hof verstummt sind, setzt sie ein.
// Danach wechseln sich vier ruhige Stücke ab, dazwischen darf der Wind ein paar Sekunden allein sein. Kommt ein Toter nah heran, übernimmt die Kampfmusik.
/* laut: gleicht die Stücke einander an. ab: Stellen in Sekunden, an denen die Kampfmusik mit Wucht einsetzt; anlauf: von dort schwillt sie langsam an */
export const STUECKE = {
  titel: { laut: .86 }, erkunden1: { laut: .87 }, erkunden2: { laut: 1 }, erkunden3: { laut: .92 }, erkunden4: { laut: .97 },
  kampf1: { laut: .83, ab: [56, 109.5, 71, 136], anlauf: 40.4 }, kampf2: { laut: .81, ab: [136, 68.3, 156.6, 121.3], anlauf: 68.3 },
};
export const PEGEL = { titel: 1, vorspann: .42, erkunden: .40, kampf: .66 };
const RUHIG = ['erkunden1', 'erkunden2', 'erkunden3', 'erkunden4'], KAMPF = ['kampf1', 'kampf2'], VORSPANN = 'erkunden3', zw = (a, b) => a + (b - a) * Math.random();
/* Sekunden. nach: So lange muss Ruhe sein, bis die Kampfmusik geht; noch: Bis dahin geht ein neuer Kampf an derselben Stelle weiter */
export const ZEIT = { nach: 6, noch: 40, ein: 9, aus: 8, wind: [6, 13] };
const STILLE = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQIAAAAAAA==', MERK = 'deus-tecum-musik';

export class Musik {
  /* lage(): { ort: 'titel' | 'vorspann' | 'spiel' | 'still', bald, darf, jagd, kampf, redet, pause, orgel, tafel, tot } */
  constructor(lage, ort = 'musik/') { this.lage = lage; this.ort = ort; this.c = null; this.art = 'still'; this.decks = new Map(); this.dran = null; this.ruhig = 99; this.kampfWar = 1e9; this.kampfNr = 0; this.leise = 1; this.folge = Math.random() * 4 | 0; this.v = .7; this.liegt = null; if (globalThis.Audio) { this.titel = new Audio(); this.titel.crossOrigin = 'anonymous'; this.titel.preload = 'auto'; this.titel.src = ort + 'titel.mp3'; } /* das Titellied kommt schon, während die Burg gebaut wird */ try { const v = parseFloat(localStorage.getItem(MERK)); if (v >= 0 && v <= 1) this.v = v; } catch { /* dann die übliche Lautstärke */ } }
  laut(v) { this.v = v; if (this.c) this.aus.gain.setTargetAtTime(v * v, this.c.currentTime, .04); try { localStorage.setItem(MERK, v); } catch { /* gilt nur bis zum Schließen */ } }
  /* Muss aus einem Klick oder Tastendruck kommen, vorher erlaubt der Browser keinen Ton */
  wecke(uhr = true) {
    if (this.c) { if (this.c.state !== 'running' && !document.hidden) this.c.resume(); return; } if (!window.AudioContext) return; const c = this.c = new AudioContext({ latencyHint: 'playback' }), G = v => { const g = c.createGain(); g.gain.value = v; return g; };
    this.misch = G(1); this.dumpf = c.createBiquadFilter(); this.dumpf.type = 'lowpass'; this.dumpf.frequency.value = 20000; this.dumpf.Q.value = .3; this.aus = G(this.v * this.v); this.misch.connect(this.dumpf).connect(this.aus).connect(c.destination);
    const safari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent); // dort muss jedes Stück einmal aus einem Klick heraus losgelaufen sein
    for (const n in STUECKE) { const vorab = n === 'titel', el = vorab ? this.titel : new Audio(), g = G(0); el.crossOrigin = 'anonymous'; el.preload = 'auto'; c.createMediaElementSource(el).connect(g).connect(this.misch); if (safari && !vorab) { el.src = STILLE; el.play().catch(() => {}); } this.decks.set(n, { n, el, g, h: 0, soll: 0, dauer: 1, laeuft: false, geholt: vorab, pegel: 1, bitte: 0 }); el.addEventListener('ended', () => { const d = this.decks.get(n); if (d.geholt) { d.laeuft = false; d.h = d.soll = 0; el.currentTime = 0; } }); el.addEventListener('error', () => { const d = this.decks.get(n); if (d.geholt) { d.laeuft = false; d.h = d.soll = 0; d.kaputt = true; } }); }
    c.resume(); if (uhr) { let t = performance.now(); setInterval(() => { const n = performance.now(), dt = Math.min(.3, (n - t) / 1000); t = n; if (!document.hidden) this.schritt(dt); }, 50); document.addEventListener('visibilitychange', () => { if (document.hidden) { for (const d of this.decks.values()) d.el.pause(); c.suspend(); } else c.resume(); }); this.schritt(.01); } }

  /* ---- Einzelne Stücke ---- */
  /* Holen und an die Stelle spulen, damit es im richtigen Augenblick sofort losgeht. ab: in Sekunden, null heißt: weiter, wo es aufgehört hat */
  hole(n, ab) { const d = this.decks.get(n), e = d.el; if (!d.geholt) { d.geholt = true; e.src = this.ort + n + '.mp3'; } d.kaputt = false; if (ab !== null && Math.abs(e.currentTime - ab) > .2) { const hin = () => { try { e.currentTime = ab; } catch { /* dann eben von vorn */ } }; if (e.readyState) hin(); else e.addEventListener('loadedmetadata', hin, { once: true }); d.h = 0; } return d; }
  an(n, ein, ab, pegel) { const d = this.hole(n, ab); d.laeuft = true; d.soll = 1; d.dauer = ein; d.pegel = pegel * STUECKE[n].laut; d.bitte = 0; }
  weg(sek, ausser = null) { for (const d of this.decks.values()) if (d.n !== ausser && d.soll) { d.soll = 0; d.dauer = sek; } }
  rest(d) { return d.el.duration > 1 ? d.el.duration - d.el.currentTime : 1e9; }
  /* Sofort still, etwa weil neben einem etwas in die Luft fliegt. sek: So lange klingt danach alles wie unter Wasser */
  schnitt(sek = 0) { if (!this.c) return; const l = this.laufend; for (const d of this.decks.values()) if (d.laeuft) { if (d !== l) { d.h = d.soll = 0; continue; } d.h = 0; d.soll = 1; d.dauer = Math.max(4, sek); d.v = 0; d.g.gain.setTargetAtTime(0, this.c.currentTime, .01); } if (sek) { const f = this.dumpf.frequency, n = this.c.currentTime; f.cancelScheduledValues(n); f.setValueAtTime(240, n); f.setValueAtTime(240, n + sek * .45); f.exponentialRampToValueAtTime(20000, n + sek * 1.6); } }

  /* ---- Was gerade passt ---- */
  passend(dt, L) {
    if (L.ort !== 'spiel') return L.ort; if (!L.darf) return 'wind'; const nah = L.kampf || L.jagd; this.ruhig = nah ? 0 : this.ruhig + dt; this.nah = nah ? (this.nah || 0) + dt : 0;
    return this.art === 'kampf' ? this.ruhig < ZEIT.nach ? 'kampf' : 'erkunden' : nah && (this.nah > .3 || this.art !== 'erkunden') ? 'kampf' : 'erkunden'; }
  /* Der nächste Kampf: abwechselnd eines der beiden Stücke, jedes Mal eine andere Stelle */
  get einsatz() { const n = KAMPF[this.kampfNr % 2], s = STUECKE[n]; return { n, ab: s.ab[(this.kampfNr >> 1) % s.ab.length] }; }
  naechstes(warte, ein = ZEIT.ein) { return { n: RUHIG[this.folge % 4], warte, ein, ab: null, pegel: PEGEL.erkunden }; }
  wechsel(art, L) {
    const war = this.art; this.art = art; this.dran = null;
    if (art === 'titel') { this.weg(1.5, 'titel'); this.dran = { n: 'titel', warte: 0, ein: war === 'still' ? .2 : 3, ab: 0, pegel: PEGEL.titel }; }
    else if (art === 'vorspann') { this.weg(3); this.folge = 3; /* damit im Spiel nicht gleich dasselbe Stück wiederkommt */ this.dran = { n: VORSPANN, warte: 2, ein: 6, ab: 0, pegel: PEGEL.vorspann }; }
    else if (art === 'kampf') { this.weg(1.2); if (war !== 'erkunden' && L.jagd) { /* Die Musikanten sind gerade verstummt: ein Atemzug Stille, dann schwillt es an */ this.dran = { n: 'kampf1', warte: 2.2, ein: 7, ab: STUECKE.kampf1.anlauf, pegel: PEGEL.kampf }; this.kampfNr = 1; } else if (this.kampfWar < ZEIT.noch && this.kampfStueck) this.dran = { n: this.kampfStueck, warte: 0, ein: .9, ab: null, pegel: PEGEL.kampf }; else { this.dran = { ...this.einsatz, warte: 0, ein: .22, pegel: PEGEL.kampf }; this.kampfNr++; } this.kampfStueck = this.dran.n; this.liegt = null; }
    else if (art === 'erkunden') { this.weg(5); this.dran = this.naechstes(war === 'kampf' ? 3.5 : 5, war === 'kampf' ? ZEIT.ein : 14); }
    else this.weg(art === 'wind' ? 5 : 2); }
  /* Ein Stück geht zu Ende: Das nächste kommt, bei den ruhigen erst nach einer Weile Wind */
  weiter() { const d = this.laufend; if (!d) return; const r = this.rest(d), zuEnde = !d.laeuft;
    if (this.art === 'kampf') { if (zuEnde || r < 3) { const n = KAMPF[d.n === KAMPF[0] ? 1 : 0]; this.weg(2.6); this.dran = { n, warte: 0, ein: 1.6, ab: STUECKE[n].anlauf, pegel: PEGEL.kampf }; this.kampfStueck = n; } }
    else if (this.art === 'erkunden') { if (zuEnde || r < ZEIT.aus + .6) { this.weg(ZEIT.aus); this.zurueck = d.n; this.folge++; this.dran = this.naechstes(ZEIT.aus + zw(...ZEIT.wind)); } }
    else if (this.art === 'titel') { if (zuEnde) this.dran = { n: 'titel', warte: 5, ein: .5, ab: 0, pegel: PEGEL.titel }; }
    else if (this.art === 'vorspann' && (zuEnde || r < 6)) { this.weg(5); this.dran = { n: 'erkunden1', warte: 5, ein: 6, ab: 0, pegel: PEGEL.vorspann }; } }
  get laufend() { return this.dran?.da ? this.decks.get(this.dran.n) : null; }

  schritt(dt) {
    if (!this.c) return; const L = this.lage(), art = this.passend(dt, L); this.kampfWar = this.art === 'kampf' ? 0 : this.kampfWar + dt; if (art !== this.art) this.wechsel(art, L);
    if (art === 'wind' && L.bald && !this.liegt) { this.liegt = 'kampf1'; this.hole('kampf1', STUECKE.kampf1.anlauf); } else if (art === 'erkunden' && !this.liegt && (!this.kampfStueck || this.kampfWar > ZEIT.noch)) { const e = this.einsatz; this.liegt = e.n; this.hole(e.n, e.ab); }
    const D = this.dran; if (D && !D.da) { if ((D.warte -= dt) <= 0) { D.da = true; this.an(D.n, D.ein, D.ab, D.pegel); } } else this.weiter();
    /* Wer spricht, geht vor. Auch im Gepäck und in der Ohnmacht tritt die Musik zurück, neben der Orgel und bei den Spielleuten in der Dürnitz schweigt sie fast */
    this.leise = (L.pause ? .45 : 1) * (L.redet ? .5 : 1) * (L.orgel ? .06 : 1) * (1 - .92 * (L.tafel || 0)) * (L.tot ? .3 : 1); const n = this.c.currentTime; if (this.leise !== this.leiseWar) { this.leiseWar = this.leise; this.misch.gain.setTargetAtTime(this.leise, n, L.orgel ? .25 : L.tafel ? .8 : .4); }
    for (const d of this.decks.values()) { if (!d.geholt) continue; if (d.h > d.soll || (d.h < d.soll && !d.el.paused && d.el.readyState > 2)) d.h = d.soll > d.h ? Math.min(d.soll, d.h + dt / d.dauer) : Math.max(d.soll, d.h - dt / d.dauer); const v = d.h ** 1.6 * d.pegel; if (v !== d.v) { d.v = v; d.g.gain.setTargetAtTime(v, n, .03); }
      if (d.laeuft && !d.soll && !d.h) { d.laeuft = false; if (d.n === this.zurueck) { d.el.currentTime = 0; this.zurueck = null; } } const soll = d.laeuft && this.v > 0; if (!soll && !d.el.paused) d.el.pause(); else if (soll && d.el.paused && !d.el.ended && (d.bitte -= dt) <= 0) { d.bitte = 1; d.el.play().catch(() => {}); } } }
  /* Was man gerade hört, für die Tests */
  get stand() { return { art: this.art, v: this.v, leise: this.leise, dran: this.dran && { ...this.dran }, decks: [...this.decks.values()].filter(d => d.laeuft).map(d => ({ n: d.n, h: +d.h.toFixed(3), t: +d.el.currentTime.toFixed(2), an: !d.el.paused })) }; }
}
