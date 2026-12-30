// Der Kampf: welche Hand was hält und tut, wie weit und wie hart ein Hieb trifft, und was an der Deckung hängen bleibt.
// Linke Maustaste: schlagen, gehalten aufladen. Rechte Maustaste: decken, dabei links: mit der Waffe stoßen. Mit Schild oder zweiter Axt hält die linke Hand auf Abstand, die rechte schlägt.
// Die Hellebarde braucht beide Hände: In der Abwehr schiebt sie weg, wer herankommt, schlagen geht dann nicht. Wo es eng ist, sticht sie nur nach vorn. Auch das lange Schwert braucht beide, es fängt Hiebe am leichtesten ab.
// Das lange Messer ist flink und kurz: gegen Harnische taugt es wenig, wer nichts ahnt, fällt mit einem Schnitt. Der Streithammer ist sein Gegenstück: langsam, aber gut gegen Eisen.
// Bogen und Rosenkranz sind die Schützenwaffen (schuetze): Mit ihnen lässt sich nicht decken, die rechte Maustaste setzt den Bogen ab und zielt mit dem Rosenkranz. Der Donnerkrug fliegt aus der Hand, solange sind die Waffen unten.
import * as T from '../lib/three.module.js';
import { Waffe, Stange } from './schlag.js';
import { Bogen } from './bogen.js'; import { Kranz } from './rosenkranz.js'; import { Wurf } from './krug.js'; import { Held } from './held.js';
const V = (...a) => new T.Vector3(...a);
// Schaden, Wucht (wirft zurück), Taumeln in Sekunden, Reichweite in Metern. mehr: so viele weitere trifft derselbe Schwung, mit diesem Teil der Wirkung. eisen: wie gut es durch einen Harnisch kommt. heim: so viel mehr, wenn der andere noch nichts ahnt
export const HIEB = { leicht: () => ({ schaden: 1, wucht: 1.9, taumel: .85, weit: 1.72 }), stark: l => ({ schaden: 1.4 + 1.7 * l, wucht: 3.2 + 1.6 * l, taumel: 1.7, weit: 1.92, stark: true }), stoss: () => ({ schaden: 0, wucht: 4.4, taumel: 1.35, weit: 1.58, stoss: true }) };
const kurz = () => ({ schaden: .75, wucht: 1.1, taumel: .6, weit: 1.66, eisen: .5, heim: 4.6 }), lang = () => ({ schaden: 1.2, wucht: 2.4, taumel: .95, weit: 2.35, mehr: 2, teil: .7, eisen: 1.35 }), schnitt = () => ({ schaden: .9, wucht: 1.5, taumel: .75, weit: 2.05, mehr: 1, teil: .6 });
export const HIEBE = { axt: HIEB,
  schwert: { leicht: schnitt, rueck: schnitt, stark: l => ({ schaden: 1.5 + 1.5 * l, wucht: 2.6 + 1.4 * l, taumel: 1.5, weit: 2.2, stark: true, mehr: 1, teil: .5 }), stoss: HIEB.stoss },
  messer: { leicht: kurz, rueck: kurz, stark: l => ({ schaden: 1.4 + 1.4 * l, wucht: 1.9 + .8 * l, taumel: 1.2, weit: 1.85, stark: true, gerade: true, eisen: .8, heim: 3 }), stoss: HIEB.stoss },
  langschwert: { leicht: lang, rueck: lang, stark: l => ({ schaden: 1.9 + 1.9 * l, wucht: 3.3 + 1.5 * l, taumel: 1.7, weit: 2.45, stark: true, mehr: 1, teil: .6, eisen: 1.35 }), stoss: () => ({ schaden: 0, wucht: 4.8, taumel: 1.4, weit: 1.75, stoss: true }) },
  hammer: { leicht: () => ({ schaden: 1.05, wucht: 2.7, taumel: 1.0, weit: 1.70, eisen: 2.5 }), stark: l => ({ schaden: 1.5 + 1.8 * l, wucht: 4.0 + 1.9 * l, taumel: 1.9, weit: 1.88, stark: true, eisen: 2.1 }), stoss: HIEB.stoss },
  schild: { stoss: () => ({ schaden: 0, wucht: 5.4, taumel: 1.6, weit: 1.75, eng: .55, stoss: true }) },
  hellebarde: { leicht: () => ({ eisen: 1.2, schaden: 1.05, wucht: 3.4, taumel: 1.2, weit: 2.65, mehr: 3, teil: .85, bogen: .30 }), stark: l => ({ eisen: 1.2, schaden: 2 + 2.1 * l, wucht: 3.8 + 1.6 * l, taumel: 1.9, weit: 2.75, stark: true }), stich: () => ({ schaden: 1.15, wucht: 2.4, taumel: .9, weit: 2.95, gerade: true }), stichTief: l => ({ schaden: 1.7 + 1.8 * l, wucht: 3.6 + 1.2 * l, taumel: 1.5, weit: 3.1, gerade: true, stark: true }), stoss: () => ({ schaden: 0, wucht: 5.0, taumel: 1.5, weit: 2.3, eng: .50, stoss: true }) } };
const PREIS = { axt: { leicht: 'leicht', stark: 'stark', stoss: 'stoss' }, schwert: { leicht: 'schwertLeicht', rueck: 'schwertLeicht', stark: 'schwertStark', stoss: 'stoss' }, messer: { leicht: 'messerLeicht', rueck: 'messerLeicht', stark: 'messerStark', stoss: 'stoss' }, langschwert: { leicht: 'langLeicht', rueck: 'langLeicht', stark: 'langStark', stoss: 'stoss' }, hammer: { leicht: 'hammerLeicht', stark: 'hammerStark', stoss: 'stoss' }, schild: { stoss: 'schildStoss' }, hellebarde: { leicht: 'schwung', stark: 'spalt', stich: 'stich', stichTief: 'stichTief', stoss: 'druecken' } };
export const PARADE = .28, VORAUS = .32; // So kurz nach dem Heben fängt die Deckung einen Hieb ganz ab; so lange merkt sich die Hand einen zu frühen Klick. Was alles Ausdauer kostet, steht in held.js
const PARADEN = { schwert: .36, hellebarde: .24, langschwert: .46, messer: .30 }, BLOCK = { schild: 'schildBlock', hellebarde: 'stangeBlock', langschwert: 'langBlock' }, BREIT = { schild: .08 }, ENG = 3; // ENG: Unter so vielen Metern zwischen den Wänden lässt sich die Hellebarde nicht schwingen
export const WAFFEN = ['axt', 'schwert', 'bogen', 'hellebarde', 'messer', 'langschwert', 'hammer', 'rosenkranz'], EINHAND = ['axt', 'schwert', 'messer', 'hammer'], beidhaendig = w => w === 'hellebarde' || w === 'langschwert';
export class Kampf {
  constructor(ich, kam, held = new Held()) { this.held = held; this.ich = ich; this.kam = kam; this.r = new Waffe(); this.l = new Waffe(true); this.beide = [this.r, this.l]; this.stange = new Stange(); this.alle = [...this.beide, this.stange]; this.bogen = new Bogen(held); this.rosenkranz = new Kranz(held); this.wurf = new Wurf(); this.kruege = 0; this.was = 'axt'; this.nah = 'axt'; this.aexte = 0; this.hat = { schwert: false, schild: false, hellebarde: false, messer: false, langschwert: false, hammer: false, rosenkranz: false }; this.links = 'schild'; this.platz = () => 9; this.steigt = false; this.ruhe = 9; this.matt = 9; this.bruch = 0; this.wunsch = 0; this.taste = false; this.deckt = false; this.zuletzt = this.l; this.seit = 9; this.fern = 0; this.meldung = null; }
  get kraft() { return this.held.kraft; } // Ausdauer von 0 bis 1
  set kraft(v) { this.held.kraft = v; }
  get zwei() { return this.l.da; }
  get schild() { return beidhaendig(this.was) ? this.stange : this.zwei ? this.l : this.r; } // womit gedeckt wird
  get laedt() { return this.alle.some(w => w.laedt); }
  get aktiv() { return this.alle.some(w => w.t >= 0); }
  get leer() { return this.beide.every(w => w.weg > .8 || !w.da); }
  get schuetze() { return this.was === 'bogen' ? this.bogen : this.was === 'rosenkranz' ? this.rosenkranz : null; }
  get mitBogen() { return this.was === 'bogen' && !this.wurf.an && this.leer && this.stange.weg > .8 && this.unten(this.rosenkranz); } // erst wenn das andere unten ist, kommt der Bogen hoch
  get mitStange() { return beidhaendig(this.was) && !this.wurf.an && this.leer && this.unten(this.bogen) && this.unten(this.rosenkranz); }
  get mitKranz() { return this.was === 'rosenkranz' && !this.wurf.an && this.leer && this.stange.weg > .8 && this.unten(this.bogen); }
  unten(w) { return w.weg > .8 || !w.da; }
  /* ---- Was er trägt ---- */
  besitzt(was) { return was === 'bogen' ? this.bogen.da : was === 'axt' ? this.aexte > 0 : !!this.hat[was]; }
  get waffen() { return WAFFEN.filter(w => this.besitzt(w)); }
  get linksWahl() { const l = []; if (this.hat.schild) l.push('schild'); if (this.aexte > (this.nah === 'axt' ? 1 : 0)) l.push('axt'); return l; }
  ordnen(sofort = false) { if (!this.besitzt(this.nah)) this.nah = EINHAND.find(w => this.besitzt(w)) || 'axt'; const w = this.linksWahl, r = this.besitzt(this.nah) ? this.nah : null, l = w.includes(this.links) ? this.links : w[0] || null; for (const [h, d] of [[this.r, r], [this.l, l]]) { h.da = !!d; if (d) h.soll = d; if (sofort && d) { h.ding = d; h.weg = 0; } } const S = this.stange; S.da = this.hat.hellebarde || this.hat.langschwert; if (beidhaendig(this.was)) S.soll = this.was; else if (!this.hat[S.soll]) S.soll = this.hat.hellebarde ? 'hellebarde' : 'langschwert'; this.rosenkranz.da = this.hat.rosenkranz; }
  waehle(was) { if (was === this.was || !this.besitzt(was)) return false; this.frei(); this.was = was; if (EINHAND.includes(was)) this.nah = was; this.ordnen(); return true; }
  weiter(n = 1) { const l = this.waffen; return l.length > 1 && this.waehle(l[(l.indexOf(this.was) + n + l.length) % l.length]); } // reihum die nächste Waffe
  wechsleLinks() { const w = this.linksWahl; if (w.length < 2 || !EINHAND.includes(this.was)) return null; this.l.abbrechen(); this.links = w[(w.indexOf(this.l.soll) + 1) % w.length]; this.ordnen(); return this.links; }
  nimm(sofort) { this.aexte++; if (this.was !== 'axt') this.frei(); this.was = this.nah = 'axt'; this.ordnen(sofort); }
  greife(ding) { this.hat[ding] = true; if (ding === 'schild') { this.links = 'schild'; this.ordnen(); } else { this.ordnen(); this.waehle(ding); } }
  lege(ding) { if (!this.besitzt(ding)) return false; this.frei(); if (ding === 'axt') this.aexte--; else if (ding === 'bogen') this.bogen.da = false; else this.hat[ding] = false; if (this.was === ding && !this.besitzt(ding)) { this.was = ''; const n = ['langschwert', 'schwert', 'axt', 'hammer', 'hellebarde', 'messer', 'bogen', 'rosenkranz'].find(w => this.besitzt(w)) || 'axt'; if (!this.waehle(n)) this.was = n; } this.ordnen(); return true; }
  /* ---- Werfen und nachladen ---- */
  wirf() { if (!this.kruege || this.wurf.an || this.steigt || this.bruch > 0) return false; this.kruege--; this.frei(); this.wurf.beginne(); return true; }
  nachladen() { return this.was === 'rosenkranz' && !this.wurf.an && this.rosenkranz.nachladen(); }
  /* ---- Schlagen und decken ---- */
  druck() { this.taste = true; if (this.wurf.an) return; const F = this.schuetze; if (F) { if (!F.druck()) this.wunsch = VORAUS; return; } if (!this.versuch()) this.wunsch = this.was === 'hellebarde' && this.deckt ? 0 : VORAUS; }
  /* Reicht die Ausdauer? Wenn nicht, sinkt der Arm, und er japst */
  reicht(k) { if (this.held.kann(k)) return true; this.wunsch = 0; if (this.matt > .8) { this.matt = 0; this.meldung = 'ermattet'; } return false; }
  schlaegt(w, art) { const k = PREIS[w.ding][art]; if (!w.frei || !this.reicht(k) || !w.druck(art)) return false; this.held.zahl(k); this.zuletzt = w; this.seit = 0; if (!this.taste) w.los(); return true; }
  versuch() {
    if (this.wurf.an) return false; if (this.was === 'rosenkranz') return !this.rosenkranz.laedt && this.rosenkranz.druck();
    if (this.was === 'bogen') return this.taste && (!this.bogen.bereit || !this.held.leer || this.reicht('bogen')) && this.bogen.druck();
    if (this.was === 'hellebarde') { if (this.deckt) return false; const eng = this.platz() < ENG; if (!this.schlaegt(this.stange, eng ? 'stich' : 'leicht')) return false; if (eng && !this.warEng) this.meldung = 'eng'; this.warEng = eng; return true; }
    if (this.was === 'langschwert') { const w = this.stange; if (w.ding !== 'langschwert') return false; if (this.deckt && w.decken) { if (!w.frei || !this.reicht('stoss') || !w.stossen()) return false; this.held.zahl('stoss'); this.vor(1.4); return true; } return this.folge(w); }
    const { r, l } = this, d = this.deckt && this.schild.decken; let w = r; if (d && !this.zwei) { if (!r.frei || !this.reicht('stoss') || !r.stossen()) return false; this.held.zahl('stoss'); this.vor(1.4); return true; }
    if (this.zwei && l.soll === 'axt' && !d) { w = this.zuletzt === r && this.seit < 1.6 ? l : r; const o = w === r ? l : r; if (!o.laesst || o.laedt) return false; }
    return this.folge(w); }
  /* Nach dem Hieb von rechts kommt mit den Klingen der nächste von links zurück */
  folge(w) { const kette = w.ding !== 'axt' && w.ding !== 'hammer' && this.zuletzt === w && this.seit < 1.5 && w.letzt === 'leicht', art = kette ? 'rueck' : 'leicht'; if (!this.schlaegt(w, art)) return false; w.letzt = art; return true; }
  los() { this.taste = false; const F = this.schuetze; if (F) { if (F === this.bogen) this.wunsch = 0; F.los(); return; } for (const w of this.alle) if (w.halten) { const s = w.laedt, a = w.art; w.los(); if (s && w.art !== a) { const p = PREIS[w.ding]; w.wucht *= .3 + .7 * this.held.gib(this.held.preis(p[w.art]) - this.held.preis(p[a])); /* der starke Schlag kostet noch einmal so viel; fehlt die Kraft, fällt er schwächer aus */ this.vor(w.art === 'stichTief' ? 2.4 : 1.9); } } }
  vor(v) { const d = this.ich.dreh; this.ich.vx -= Math.sin(d) * v; this.ich.vz -= Math.cos(d) * v; } // kleiner Schritt in den Hieb hinein
  schlagen() { this.druck(); this.los(); }
  decken(an) { this.deckt = an; this.rosenkranz.zielt = an && this.was === 'rosenkranz'; if (an) this.bogen.absetzen(); if (an && (!this.zwei || beidhaendig(this.was))) { for (const w of [this.r, this.stange]) w.abbrechen(); this.wunsch = 0; } }
  /* Ein Hieb kommt aus Richtung -r (r zeigt vom Gegner zu mir). Ergebnis: 'parade', 'block', 'bruch' oder nichts */
  abwehr(r) { if (this.schuetze || this.wurf.an) return null; const w = this.schild, d = this.ich.dreh; if (!w.deckt || Math.sin(d) * r.x + Math.cos(d) * r.z < (BREIT[w.ding] ?? .35)) return null; this.ruhe = 0; if (w.deckZeit < (PARADEN[w.ding] || PARADE)) { w.prall = .55; this.held.zahl('parade'); return 'parade'; } w.prall = 1; this.held.zahl(BLOCK[w.ding] || (this.zwei ? 'blockZwei' : 'block')); if (this.kraft > 0) return 'block'; this.bruch = 1.5; return 'bruch'; }
  frei() { this.wunsch = 0; this.taste = false; this.bogen.absetzen(); this.rosenkranz.absetzen(); for (const w of this.alle) { w.abbrechen(); w.halten = false; } }
  schritt(dt, zeit, tempo, wesen, treffer, echt = dt) { // treffer(waffe, was) sucht, was im Weg war
    this.seit += dt; this.ruhe += dt; this.bruch -= dt; this.fern -= dt; this.matt += dt; this.held.schritt(dt, tempo, this.schild.decken, this.laedt || this.bogen.spannt); if (this.wunsch > 0) { this.wunsch -= dt; if (this.versuch()) this.wunsch = 0; }
    const S = this.schild, fremd = !!this.schuetze || beidhaendig(this.was) || this.wurf.an, H = this.stange, lang = this.was === 'langschwert', vorL = S === H ? 'druecken' : PREIS[S.ding].stoss === 'schildStoss' ? 'schildStoss' : 'stossLinks'; for (const w of this.alle) { w.unten = this.steigt || (w === H ? !this.mitStange : fremd); w.decken = this.deckt && w === S && !this.schuetze && this.bruch <= 0 && w.da && w.ding === w.soll && !w.unten && !w.gebunden; w.matt = 1 - this.kraft; }
    if ((S === H ? !lang : this.zwei) && S.deckt && this.fern <= 0 && S.t < 0) for (const z of wesen) if (z.lebt && vorne(this.kam, z, S === H ? 1.75 : S.ding === 'schild' ? 1.25 : 1.18, S === H ? .62 : .80)) { if (this.held.kann(vorL) && S.stossen()) { this.held.zahl(vorL); this.fern = 1.15; } break; } // Schild, linke Axt oder Schaft schieben weg, wer zu nah kommt
    let hat = null; for (const w of this.alle) { const vor = w.t, t = w.schritt(dt, this.kam, this.ich.gang, tempo, zeit, x => treffer(x, HIEBE[x.ding][x.art](x.wucht || 0)), echt), s = w.bahnen.schub ?? (w.art === 'leicht' ? .29 : 9); hat ||= t; if (vor < s && w.t >= s && !w.laedt) this.vor(1.1); } // mit dem Hieb geht das Gewicht nach vorn
    this.bogen.schritt(dt, this.kam, this.ich.gang, tempo, zeit, this.mitBogen && !this.steigt, this.r); this.rosenkranz.schritt(dt, this.kam, this.ich.gang, tempo, zeit, this.mitKranz && !this.steigt, this.r); this.wurf.schritt(dt, this.kam, this.leer && this.stange.weg > .8 && this.unten(this.bogen) && this.unten(this.rosenkranz)); return hat; }
  bremse() { return this.was === 'bogen' ? 1 - .5 * Math.min(1, this.bogen.zug * 1.8) : this.was === 'rosenkranz' ? (this.rosenkranz.laedt ? .75 : 1 - .45 * this.rosenkranz.z) : this.bruch > 0 ? .5 : this.schild.decken ? .55 : this.laedt ? .72 : 1; }
  /* Für den Spielstand */
  packen() { return { ...Object.fromEntries(Object.entries(this.hat).map(([k, v]) => [k, +v])), links: this.links, nah: this.nah, kranz: this.rosenkranz.packen() /* auch wenn er irgendwo liegt */, kruege: this.kruege }; }
  auspacken(was, aexte, d = {}) { this.frei(); this.decken(false); this.bruch = 0; this.aexte = aexte; for (const k in this.hat) this.hat[k] = !!d[k]; this.rosenkranz.auspacken(d.kranz); this.rosenkranz.weg = 1; this.kruege = Math.max(0, d.kruege | 0); this.wurf.neu(); this.links = d.links === 'axt' ? 'axt' : 'schild'; this.nah = EINHAND.includes(d.nah) ? d.nah : 'axt'; this.was = this.besitzt(was) ? was : this.waffen[0] || 'axt'; if (EINHAND.includes(this.was)) this.nah = this.was; this.ordnen(); for (const w of this.alle) { w.ding = w.soll; w.weg = 1; w.t = -1; w.art = 'leicht'; w.fest = null; } }
}
/* Steht der Gegner höchstens weit Meter vor mir, in einem Kegel um die Blickrichtung? */
export function vorne(kam, z, weit, eng) { const e = kam.matrixWorld.elements, dx = z.P[0].x - e[12], dz = z.P[0].z - e[14], l = Math.hypot(dx, dz) || 1, b = Math.hypot(e[8], e[10]) || 1; return l < weit && (-e[8] * dx - e[10] * dz) / l / b > eng && Math.abs(z.P[0].y + .72 - e[13]) < .9; }
export const richtung = (kam, art, links) => (art === 'stich' || art === 'stichTief' ? V(0, -.06, -1) : V((links ? 1 : -1) * (art === 'stark' ? .05 : art === 'rueck' ? .02 : .10), art === 'stark' ? -.13 : -.05, -.99)).normalize().applyQuaternion(kam.quaternion);
