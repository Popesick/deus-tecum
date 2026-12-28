// Der Kampf: welche Hand was tut, wie weit und wie hart ein Hieb trifft, und was an der Deckung hängen bleibt.
// Linke Maustaste: schlagen, gehalten aufladen. Rechte Maustaste: decken, dabei links: mit einer Axt stoßen. Mit zwei Äxten hält die linke auf Abstand, die rechte schlägt.
import * as T from '../lib/three.module.js';
import { Waffe } from './schlag.js';
import { Bogen } from './bogen.js'; import { Held, KOSTET } from './held.js';
const V = (...a) => new T.Vector3(...a);
export const HIEB = { // Schaden, Wucht (wirft zurück), Taumeln in Sekunden, Reichweite in Metern
  leicht: () => ({ schaden: 1, wucht: 1.9, taumel: .85, weit: 1.72 }), stark: l => ({ schaden: 1.4 + 1.7 * l, wucht: 3.2 + 1.6 * l, taumel: 1.7, weit: 1.92, stark: true }), stoss: () => ({ schaden: 0, wucht: 4.4, taumel: 1.35, weit: 1.58, stoss: true }) };
export const PARADE = .28, VORAUS = .32; // So kurz nach dem Heben fängt die Deckung einen Hieb ganz ab; so lange merkt sich die Hand einen zu frühen Klick. Was alles Ausdauer kostet, steht in held.js
export class Kampf {
  constructor(ich, kam, held = new Held()) { this.held = held; this.ich = ich; this.kam = kam; this.r = new Waffe(); this.l = new Waffe(true); this.beide = [this.r, this.l]; this.bogen = new Bogen(held); this.was = 'axt'; this.steigt = false; this.ruhe = 9; this.matt = 9; this.bruch = 0; this.wunsch = 0; this.taste = false; this.deckt = false; this.zuletzt = this.l; this.seit = 9; this.fern = 0; this.meldung = null; }
  get kraft() { return this.held.kraft; } // Ausdauer von 0 bis 1
  set kraft(v) { this.held.kraft = v; }
  get zwei() { return this.l.da; }
  get schild() { return this.zwei ? this.l : this.r; } // womit gedeckt wird
  get laedt() { return this.beide.some(w => w.laedt); }
  get aktiv() { return this.beide.some(w => w.t >= 0); }
  get mitBogen() { return this.was === 'bogen' && this.beide.every(w => w.weg > .8 || !w.da); } // erst wenn die Äxte unten sind, kommt der Bogen hoch
  waehle(was) { if (was === this.was || (was === 'bogen' ? !this.bogen.da : !this.r.da)) return; this.frei(); this.bogen.absetzen(); this.was = was; }
  nimm(sofort) { this.was = 'axt'; const w = this.r.da ? this.l : this.r; w.da = true; w.weg = sofort ? 0 : 1; }
  druck() { this.taste = true; if (this.was === 'bogen') { if (!this.bogen.druck()) this.wunsch = VORAUS; return; } if (!this.versuch()) this.wunsch = VORAUS; }
  /* Reicht die Ausdauer? Wenn nicht, sinkt der Arm, und er japst */
  reicht(k) { if (this.held.kann(k)) return true; this.wunsch = 0; if (this.matt > .8) { this.matt = 0; this.meldung = 'ermattet'; } return false; }
  versuch() { if (this.was === 'bogen') return this.taste && (!this.bogen.bereit || !this.held.leer || this.reicht('bogen')) && this.bogen.druck(); const { r, l } = this, d = this.deckt && this.schild.decken; let w = r; if (d && !this.zwei) { if (!r.frei || !this.reicht('stoss') || !r.stossen()) return false; this.held.zahl('stoss'); this.vor(1.4); return true; } if (this.zwei && !d) { w = this.zuletzt === r && this.seit < 1.6 ? l : r; const o = w === r ? l : r; if (!o.laesst || o.laedt) return false; } if (!w.frei || !this.reicht('leicht') || !w.druck()) return false; this.held.zahl('leicht'); this.zuletzt = w; this.seit = 0; if (!this.taste) w.los(); return true; }
  los() { this.taste = false; if (this.was === 'bogen') { this.wunsch = 0; this.bogen.los(); return; } for (const w of this.beide) if (w.halten) { const s = w.laedt; w.los(); if (s && w.art === 'stark') { w.wucht *= .3 + .7 * this.held.gib(KOSTET.stark - KOSTET.leicht); /* der starke Schlag kostet noch einmal so viel; fehlt die Kraft, fällt er schwächer aus */ this.vor(1.9); } } }
  vor(v) { const d = this.ich.dreh; this.ich.vx -= Math.sin(d) * v; this.ich.vz -= Math.cos(d) * v; } // kleiner Schritt in den Hieb hinein
  schlagen() { this.druck(); this.los(); }
  decken(an) { this.deckt = an; if (an) this.bogen.absetzen(); if (an && !this.zwei) { this.r.abbrechen(); this.wunsch = 0; } }
  /* Ein Hieb kommt aus Richtung -r (r zeigt vom Gegner zu mir). Ergebnis: 'parade', 'block', 'bruch' oder nichts */
  abwehr(r) { if (this.was === 'bogen') return null; const w = this.schild, d = this.ich.dreh; if (!w.deckt || Math.sin(d) * r.x + Math.cos(d) * r.z < .35) return null; this.ruhe = 0; if (w.deckZeit < PARADE) { w.prall = .55; this.held.zahl('parade'); return 'parade'; } w.prall = 1; this.held.zahl(this.zwei ? 'blockZwei' : 'block'); if (this.kraft > 0) return 'block'; this.bruch = 1.5; return 'bruch'; }
  frei() { this.wunsch = 0; this.taste = false; this.bogen.absetzen(); for (const w of this.beide) { w.abbrechen(); w.halten = false; } }
  schritt(dt, zeit, tempo, wesen, treffer, echt = dt) { // treffer(waffe, was) sucht, was im Weg war
    this.seit += dt; this.ruhe += dt; this.bruch -= dt; this.fern -= dt; this.matt += dt; this.held.schritt(dt, tempo, this.schild.decken, this.laedt || this.bogen.spannt); if (this.wunsch > 0) { this.wunsch -= dt; if (this.versuch()) this.wunsch = 0; }
    const S = this.schild, B = this.was === 'bogen'; for (const w of this.beide) { w.unten = this.steigt || B; w.decken = this.deckt && w === S && this.bruch <= 0 && w.da && !w.unten && !w.gebunden; w.matt = 1 - this.kraft; }
    if (this.zwei && S.deckt && this.fern <= 0 && S.t < 0) for (const z of wesen) if (z.lebt && vorne(this.kam, z, 1.18, .80)) { if (this.held.kann('stossLinks') && S.stossen()) { this.held.zahl('stossLinks'); this.fern = 1.15; } break; } // die linke Axt schiebt weg, wer zu nah kommt
    let hat = null; for (const w of this.beide) { const vor = w.t, t = w.schritt(dt, this.kam, this.ich.gang, tempo, zeit, x => treffer(x, HIEB[x.art](x.wucht || 0)), echt); hat ||= t; if (w.art === 'leicht' && vor < .29 && w.t >= .29 && !w.laedt) this.vor(1.1); } // mit dem Hieb geht das Gewicht nach vorn
    this.bogen.schritt(dt, this.kam, this.ich.gang, tempo, zeit, this.mitBogen && !this.steigt, this.r); return hat; }
  bremse() { return this.was === 'bogen' ? 1 - .5 * Math.min(1, this.bogen.zug * 1.8) : this.bruch > 0 ? .5 : this.schild.decken ? .55 : this.laedt ? .72 : 1; }
}
/* Steht der Gegner höchstens weit Meter vor mir, in einem Kegel um die Blickrichtung? */
export function vorne(kam, z, weit, eng) { const e = kam.matrixWorld.elements, dx = z.P[0].x - e[12], dz = z.P[0].z - e[14], l = Math.hypot(dx, dz) || 1, b = Math.hypot(e[8], e[10]) || 1; return l < weit && (-e[8] * dx - e[10] * dz) / l / b > eng && Math.abs(z.P[0].y + .72 - e[13]) < .9; }
export const richtung = (kam, art, links) => V((links ? 1 : -1) * (art === 'stark' ? .05 : .10), art === 'stark' ? -.13 : -.05, -.99).normalize().applyQuaternion(kam.quaternion);
