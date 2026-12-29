// Die eingesprochenen Sätze. Welche es gibt und wie lange sie dauern, steht in stimmen.js; was dort fehlt, bleibt beim Untertitel. Kastl hört man aus der eigenen Mitte, alle anderen von dort, wo sie stehen, mit dem Hall des Raums.
import { Quelle } from './klang.js'; import { STIMMEN } from './stimmen.js'; import { RIEGEL } from './welt.js';
const NACH = .3, VIELE = 6, TAKT = 30; // Pause nach dem letzten Wort; so viele Sätze bleiben entpackt; Werte je Sekunde für den Mund
export const laut = { ich: 1.3, andere: 1.6 };

export class Stimme {
  constructor(klang, ort = 'stimmen/') { this.k = klang; this.ort = ort; this.roh = new Map(); this.da = new Map(); this.jetzt = null; this.marke = null; this.q = new Quelle(klang, klang.fein, 2.6, .8, 1700, 0); const c = klang.c; this.mitte = c.createGain(); this.mitte.gain.value = .5; for (const g of klang.ich) this.mitte.connect(g); }
  /* Die Dateien kommen nacheinander, während man spielt; entpackt wird erst, was gleich gebraucht wird */
  hole(id) { let p = this.roh.get(id); if (!p) { p = fetch(this.ort + id + '.mp3').then(a => { if (!a.ok) throw new Error(id + ' fehlt'); return a.arrayBuffer(); }); p.catch(() => this.roh.delete(id)); this.roh.set(id, p); } return p; }
  async vorrat(gesagt = () => false) { for (const id in STIMMEN) if (!gesagt(id)) try { await this.hole(id); } catch { /* dann eben ohne */ } }
  async bereit(id) { if (!STIMMEN[id] || this.da.has(id)) return this.da.get(id); const b = await this.k.c.decodeAudioData((await this.hole(id)).slice(0)), x = b.getChannelData(0), n = b.sampleRate / TAKT | 0, h = []; let m = 0; for (let i = 0; i < x.length; i += n) { let s = 0; const e = Math.min(x.length, i + n); for (let k = i; k < e; k++) s += x[k] * x[k]; h.push(Math.sqrt(s / (e - i))); m = Math.max(m, h.at(-1)); } const v = { b, mund: h.map(w => Math.min(1, w / m * 1.5)) }; this.da.set(id, v); if (this.da.size > VIELE) this.da.delete(this.da.keys().next().value); return v; }
  /* z: die Zeile vom Sprecher; m: wer sie spricht, wenn er zu sehen ist */
  sprich(z, m) { this.still(); const id = m?.wer === 'jobst' && STIMMEN[z.laut + '_B'] ? z.laut + '_B' : z.laut; if (!STIMMEN[id]) return; const marke = this.marke = {}, los = v => { if (this.marke === marke && v && z.t < 2) this.los(z, m, v); }, v = this.da.get(id); if (v) los(v); else this.bereit(id).then(los, () => {}); }
  los(z, m, { b, mund }) { const k = this.k, c = k.c, s = c.createBufferSource(), g = c.createGain(), n = c.currentTime, ich = z.wer === 'Kastl'; s.buffer = b; g.gain.value = ich ? laut.ich : laut.andere; s.connect(g).connect(ich ? this.mitte : this.q.ein); s.start(n); z.bis = z.t + b.duration + (z.nach ?? NACH); k.zaehler.stimme = (k.zaehler.stimme || 0) + 1;
    /* An der Laubentür spricht die Wache durchs Holz, ganz gleich, wer es später auf dem Söller ist */
    const tuer = /^K3_GAL/.test(z.id), I = k.ohrOrt, vorn = { x: I.x - Math.sin(k.dreh || 0) * 5, y: I.y, z: I.z - Math.cos(k.dreh || 0) * 5 }, hinten = { x: RIEGEL.mitte[0] + RIEGEL.n[0] * .7, y: RIEGEL.y + 1.6, z: RIEGEL.mitte[1] + RIEGEL.n[1] * .7 };
    this.jetzt = { s, g, m, n, wo: tuer ? () => hinten : m ? () => m.P[m.nr.kopf] : () => vorn, dicht: () => tuer && RIEGEL.zu ? 1 : 0, ich }; if (!ich) this.q.setz(this.jetzt.wo(), true, this.jetzt.dicht()); if (m) { m.redet = m.ruft = b.duration; m.stimme = () => mund[(c.currentTime - n) * TAKT | 0] ?? 0; } }
  still() { this.marke = null; const j = this.jetzt; if (!j) return; this.jetzt = null; const n = this.k.c.currentTime; j.g.gain.setTargetAtTime(0, n, .03); try { j.s.stop(n + .2); } catch { /* war schon zu Ende */ } if (j.m) { j.m.stimme = null; j.m.ruft = j.m.redet = 0; } }
  schritt() { const j = this.jetzt; if (j && !j.ich) this.q.setz(j.wo(), false, j.dicht()); }
}
