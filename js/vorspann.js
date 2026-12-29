// Kapitel 1 als Bilderfolge: Kastl reitet durch die leere Stadt zur Burg hinauf, bis das Pulver am Tor hochgeht. Danach steht man vor dem Wehrgang und spielt.
// Was er sagt, steht in worte.js (K1_…). Gibt es dazu eine Aufnahme, bestimmt sie, wie lange ein Bild steht, sonst die Länge des Textes.
// Ein Klick (oder die Leertaste) holt das nächste Bild, gedrückt halten überspringt alles.
import { WORTE } from './worte.js'; import { STIMMEN } from './stimmen.js'; import { dauer } from './sprecher.js';
/* wann: steht vorher auf Schwarz, so viele Millisekunden (schwarz). sagt: Kennungen, Zahlen sind Pausen in Sekunden. von/nach: Ausschnitt am Anfang und am Ende, [Mitte x, Mitte y in Hundertsteln, Vergrößerung]. huf: So geht das Pferd */
export const BILDER = [
  { sagt: ['K1_REI_01', 'K1_REI_02'], von: [30, 45, 1.16], nach: [66, 36, 1.06], vor: 4.6, schwarz: 2100, wann: 'Sonntag, 12. November 1475' },
  { sagt: ['K1_REI_03'], von: [50, 60, 1.03], nach: [50, 42, 1.16], huf: 'schritt' },
  { sagt: ['K1_REI_04', 1.6], von: [50, 60, 1.22], nach: [50, 50, 1.02], huf: 'aus' },
  { sagt: ['K1_REI_05'], von: [58, 18, 1.18], nach: [40, 62, 1.10], huf: 'schritt' },
  { sagt: ['K1_REI_06', 'K1_REI_07'], von: [34, 40, 1.05], nach: [70, 66, 1.18] },
  { sagt: ['K1_REI_08'], von: [40, 40, 1.04], nach: [40, 72, 1.16], vor: 1.5 },
  { sagt: ['K1_REI_09'], von: [70, 45, 1.18], nach: [44, 45, 1.06], huf: 'zuegig' },
  { sagt: ['K1_REI_10'], von: [30, 40, 1.05], nach: [72, 62, 1.18] },
  { sagt: ['K1_REI_11'], von: [70, 30, 1.18], nach: [38, 50, 1.05], wiehert: .15, vor: 1.9, huf: 'scharrt' },
  { sagt: ['K1_REI_12'], von: [44, 60, 1.16], nach: [60, 34, 1.06], huf: 'galopp' },
  { sagt: ['K1_EXP_01'], von: [22, 52, 1.22], nach: [66, 46, 1.08], huf: 'galopp' },
  { sagt: ['K1_EXP_02', 'K1_EXP_03'], von: [70, 50, 1.03], nach: [58, 54, 1.24], huf: 'galopp', stoss: true },
  { sagt: [], von: [50, 55, 1.22], nach: [50, 50, 1.04], knallt: true, bis: 3.4, hart: true },
  { sagt: ['K1_EXP_04', 1.4, 'K1_EXP_05'], von: [50, 55, 1.14], nach: [74, 48, 1.06], vor: 2.2, benommen: true, wiehert: 4.1, flieht: 5.2, hart: true },
  { sagt: ['K1_EXP_06', 1.2], von: [58, 66, 1.16], nach: [44, 40, 1.05], vor: 1.8 },
];
const GANG = { schritt: [.29, 1, .30], zuegig: [.215, 1, .34], galopp: [0, 1.06, .55] }, zw = (a, b) => a + (b - a) * Math.random(), $ = i => document.getElementById(i), HALTEN = 1.1, KLICK = .38;
const text = id => { const w = WORTE[id]; return typeof w === 'string' ? w : w[1]; }, steht = id => STIMMEN[id] ? STIMMEN[id] + .35 : dauer(text(id)) * 1.22;
/* Die Explosion fällt ihm ins Wort: Sie kommt, bevor die Aufnahme ausklingt */
const INS_WORT = -.18;
/* So lange steht ein Bild, wenn niemand klickt */
export const laenge = b => b.bis || (b.vor ?? 1.1) + b.sagt.reduce((s, w) => s + (typeof w === 'number' ? w : steht(w) + .35), 0) + (b.stoss ? -.9 : .9);

export class Vorspann {
  /* fertig(): das Spiel beginnt. klang(): die Geräusche oder null. ich: wo der Spieler gleich steht. musik: die Musik */
  constructor({ fertig, klang, ich, musik, untertitel }) { Object.assign(this, { fertig, klang, ich, musik, untertitel }); this.nr = -1; this.laeuft = false; this.halt = -1; this.bilder = []; this.ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches; }
  /* Die Bilder kommen nacheinander, das erste schon mit dem Titelbild */
  hole(i) { if (i < 0 || i >= BILDER.length) return null; if (this.bilder[i]) return this.bilder[i]; const b = new Image(); b.decoding = 'async'; b.alt = ''; b.src = `vorspann/${String(i + 1).padStart(2, '0')}.webp`; return this.bilder[i] = b; }
  beginne() { this.laeuft = true; this.nr = -1; this.halt = -1; this.gehalten = 0; $('vorspann').hidden = false; $('vorspann').classList.remove('weg'); $('buehne').replaceChildren(); $('vorwort').classList.remove('da'); $('wink').classList.add('da'); this.wink = 7; const k = this.klang(); if (k && !this.pferd) fetch('vorspann/wiehern.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => k.c.decodeAudioData(b)).then(b => { this.pferd = b; }).catch(() => {}); this.hole(1); this.naechstes(); }

  naechstes() {
    const alt = this.bild, i = ++this.nr, B = BILDER[i]; this.klang()?.stimme?.still(); this.stille(alt && B?.knallt ? .02 : .5); if (!B) { this.ende(); return; } this.hole(i + 1); this.hole(i + 2);
    const e = document.createElement('div'), b = this.hole(i), d = laenge(B); e.className = 'seite' + (B.benommen ? ' benommen' : ''); e.append(b); $('buehne').append(e); this.bild = e; this.t = 0; this.w = 0; this.wt = B.vor ?? 1.1; this.zeile = null; this.d = d;
    const wo = ([x, y, z]) => `translate(${(50 - x) * (z - 1)}%,${(50 - y) * (z - 1)}%) scale(${z})`; if (!this.ruhig) b.animate([{ transform: wo(B.von) }, { transform: wo(B.nach) }], { duration: (d + 1.5) * 1000, easing: B.knallt ? 'cubic-bezier(.05,.7,.3,1)' : 'cubic-bezier(.3,.1,.6,1)', fill: 'forwards' });
    const weg = [...$('buehne').children].filter(x => x !== e), auf = B.hart ? (B.benommen ? 1600 : 30) : i ? 1100 : 2200; e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: auf, delay: B.schwarz || 0, fill: 'backwards', easing: 'ease-in-out' }).finished.then(() => { for (const x of weg) x.remove(); }, () => {}); if (B.benommen) for (const x of weg) x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: 'forwards' });
    $('vorwort').classList.remove('da'); $('wann').textContent = B.wann || $('wann').textContent; $('wann').classList.toggle('da', !!B.wann); if (B.wann) setTimeout(() => $('wann').classList.remove('da'), B.schwarz + 300); this.toene(B, d); this.voraus();
    if (B.knallt) { const I = this.ich; this.klang()?.knall({ x: I.x - Math.sin(I.dreh) * 2.5, y: I.y + 1, z: I.z - Math.cos(I.dreh) * 2.5 }, 1); this.musik.schnitt(9); $('blitz').animate([{ opacity: 1 }, { opacity: .85, offset: .12 }, { opacity: 0 }], { duration: this.ruhig ? 300 : 1300, easing: 'ease-out' }); if (!this.ruhig) $('buehne').animate(Array.from({ length: 14 }, (_, n) => { const s = 1.7 * (1 - n / 13) ** 1.5; return { transform: `translate(${zw(-s, s)}%,${zw(-s, s)}%) scale(${1 + s * .025})` }; }), { duration: 900 }); } }

  /* ---- Pferd ---- */
  toene(B, d) { const k = this.klang(); this.bus = null; if (!k) return; const c = k.c, n = c.currentTime, g = this.bus = c.createGain(); g.gain.value = 1; g.connect(k.ich[0]); g.connect(k.ich[1]); const h = c.createGain(); h.gain.value = .5; g.connect(h).connect(k.strasse);
    const huf = (wann, laut, tempo = 1, ziel = g) => k.eigen('huf', ziel, laut * zw(.75, 1.1), tempo * zw(.93, 1.08), wann);
    if (GANG[B.huf]) { const [takt, , laut] = GANG[B.huf]; if (B.huf === 'galopp') for (let t = .1; t < d + .3; t += .47) for (const [a, v] of [[0, .8], [.10, 1], [.21, 1.1]]) huf(t + a + zw(0, .012), laut * v, .8); else for (let t = .2, i = 0; t < d + .5; t += takt * (i % 2 ? 1.08 : .94), i++) huf(t, laut * [1, .8, .95, .75][i % 4]); }
    else if (B.huf === 'aus') for (const [i, t] of [.15, .46, .82, 1.3].entries()) huf(t, .3 - i * .05); else if (B.huf === 'scharrt') for (const t of [1.5, 1.68, 2.1, 2.3, 3.2]) huf(t, .42);
    /* Nach dem Knall: Es wiehert irgendwo im Nebel, dann galoppiert es davon, immer leiser und dumpfer */
    const fern = (von, bis, ab, sek, laut) => { const f = c.createBiquadFilter(), v = c.createGain(); f.type = 'lowpass'; f.frequency.setValueAtTime(von, n + ab); f.frequency.exponentialRampToValueAtTime(bis, n + ab + sek); v.gain.setValueAtTime(laut, n + ab); v.gain.exponentialRampToValueAtTime(laut * .04, n + ab + sek); f.connect(v).connect(g); v.connect(k.tor); return f; };
    if (B.wiehert && this.pferd) { const s = c.createBufferSource(); s.buffer = this.pferd; if (B.flieht) { s.playbackRate.value = .97; s.connect(fern(1500, 900, B.wiehert, 6, .85)); } else { s.playbackRate.value = 1.05; const v = c.createGain(); v.gain.value = .55; s.connect(v).connect(g); } s.start(n + B.wiehert); k.zaehler.wiehern = (k.zaehler.wiehern || 0) + 1; }
    if (B.flieht) { const f = fern(1300, 260, B.flieht, 6.5, .9); for (let t = B.flieht; t < B.flieht + 6.5; t += .45) for (const a of [0, .10, .20]) huf(t + a, .8, .85, f); } }
  stille(sek) { const k = this.klang(), g = this.bus; if (!k || !g) return; this.bus = null; g.gain.setTargetAtTime(0, k.c.currentTime, sek / 3); setTimeout(() => g.disconnect(), sek * 1000 + 400); }

  /* ---- Ablauf ---- */
  schritt(dt) {
    if (!this.laeuft) return; const B = BILDER[this.nr], z = this.zeile, k = this.klang(), Z = $('vorwort');
    if (this.halt >= 0) { this.halt = (performance.now() - this.seit) / 1000; /* echte Zeit, auch wenn es ruckelt */ const v = Math.max(0, Math.min(1, (this.halt - KLICK * .6) / (HALTEN - KLICK * .6))); $('ring').style.setProperty('--v', v); $('wink').classList.toggle('haelt', v > 0); if (this.halt >= HALTEN) { this.halt = -1; $('wink').classList.remove('haelt'); this.ende(); return; } }
    if (this.wink > 0 && (this.wink -= dt) <= 0) $('wink').classList.remove('da');
    if (!B) return; this.t += dt; if (z) { z.t += dt; if (z.t >= z.bis) { this.zeile = null; Z.classList.remove('da'); this.wt = .35; } } else if (this.w < B.sagt.length) { if ((this.wt -= dt) <= 0) { const w = B.sagt[this.w++]; if (typeof w === 'number') this.wt = w; else { this.zeile = { id: w, laut: w, wer: 'Kastl', t: 0, bis: steht(w) - (B.stoss && this.w === B.sagt.length ? .7 : 0) }; if (B.stoss && this.w === B.sagt.length) this.zeile.nach = INS_WORT; Z.textContent = text(w); Z.classList.toggle('da', this.untertitel() || !STIMMEN[w] || !k); k?.stimme?.sprich(this.zeile, null); this.voraus(); } } }
    else if (this.t >= this.d || (this.wt -= dt) < (B.stoss ? .35 : -.55)) { if (!B.bis || this.t >= B.bis) this.naechstes(); } }
  /* Den nächsten Satz schon holen und entpacken, damit er auf das Bild genau kommt */
  voraus() { const id = [...(BILDER[this.nr]?.sagt.slice(this.w) ?? []), ...(BILDER[this.nr + 1]?.sagt ?? [])].find(w => typeof w === 'string'); if (id) this.klang()?.stimme?.bereit(id)?.catch(() => {}); }
  /* Drücken und Loslassen, von der Maus, dem Finger oder der Leertaste */
  druck() { if (this.laeuft && this.halt < 0) { this.halt = 0; this.seit = performance.now(); this.wink = 4; $('wink').classList.add('da'); } }
  los() { if (!this.laeuft || this.halt < 0) return; const h = (performance.now() - this.seit) / 1000; this.halt = -1; $('ring').style.setProperty('--v', 0); $('wink').classList.remove('haelt'); if (h < KLICK) this.naechstes(); }
  ende() { if (!this.laeuft) return; this.laeuft = false; this.zeile = null; this.klang()?.stimme?.still(); this.stille(.6); $('vorwort').classList.remove('da'); $('wann').classList.remove('da'); $('wink').classList.remove('da'); $('vorspann').classList.add('weg'); setTimeout(() => { if (!this.laeuft) { $('vorspann').hidden = true; $('buehne').replaceChildren(); this.bild = null; this.bilder = []; /* gibt den Speicher frei */ } }, 1900); this.fertig(); }
}
