// Tote mit einer Waffe in der Hand: die Geharnischten in der Dürnitz und der Küchenmeister am Hackstock. Netz und Skelett kommen aus werkzeuge/menschen.mjs, Gang, Hunger und Sturz teilen sie mit den anderen Toten (js/zombie.js).
// Dem Harnisch schaden Hiebe kaum, er muss erst zu Boden. Der Küchenmeister wehrt mit dem Hackbeil ab, was von vorn kommt: Er ist nur hinten verwundbar, oder wenn er sich gerade verhauen hat.
import * as T from '../lib/three.module.js';
import { Zombie, V } from './zombie.js';
import { Mensch, menschenLaden } from './mensch.js';
import { wand } from './bewohner.js';
import { klemm, sanft } from './zufall.js';

const Q = () => new T.Quaternion(), OBEN = V(0, 1, 0), nah = (dt, k) => 1 - Math.exp(-dt * k), winkel = a => Math.atan2(Math.sin(a), Math.cos(a)), Z = Zombie.prototype;
/* Teile im Netz, die sich ausblenden lassen: der Federbusch, den nur einer trägt */
const BUSCH = 1 << 6, ROT = [.135, .018, .020], EISGRAU = [.10, .10, .11];
/* heil: so viel mehr Seelenheil gibt es für ihn. harnisch: so viel vom Schaden kommt durch, leichte und starke Hiebe. fest: so viel Stoß braucht es, bis er fällt. hieb: so viel härter als eine Hand trifft seine Waffe */
export const RECKEN = {
  ritter: { netz: 'ritter', name: 'Geharnischter', a: EISGRAU, b: [.045, .045, .055], muster: 0, haar3: [.05, .04, .03], pelz: EISGRAU, samt: ROT, haut: [0, .8], auge: 0, glanz: .4, gross: 1.02, leben: 6, heil: 2, eile: .74, aus: BUSCH, harnisch: [.12, .30], fest: 9.5, hieb: 1.25, klinge: [.125, .945], wL: [.12, .94] },
  wolfhart: { netz: 'ritter', name: 'Wolfhart', a: ROT, b: [.36, .33, .26], muster: 0, haar3: [.05, .04, .03], pelz: EISGRAU, samt: ROT, haut: [0, .8], auge: 0, glanz: 1.1, gross: 1.055, leben: 8, heil: 3, eile: .80, aus: 0, harnisch: [.10, .26], fest: 11, hieb: 1.35, klinge: [.125, .945], wL: [.12, .94] },
  koch: { netz: 'koch', name: 'Küchenmeister', a: [.105, .070, .042], b: [.030, .026, .024], muster: 0, haar3: [.085, .070, .055], pelz: EISGRAU, samt: ROT, haut: [4, .86], auge: 1, glanz: .8, gross: 1.12, leben: 16, heil: 4, eile: .84, aus: 0, hieb: 1.45, klinge: [.10, .38], wL: [.10, .38] },
};
/* Haltungen der Waffenhand, von der Brust aus in Blickrichtung (rechts ist minus x): r Ort des Griffs, s wohin die Klinge zeigt, beide: Die linke Hand liegt mit auf dem Knauf */
const H = (r, s, beide = 0) => ({ r: V(...r), s: V(...s).normalize(), beide });
const HALT = {
  ruht: H([-.055, -.245, .315], [.02, -1, .10], 1), traegt: H([-.330, -.400, .130], [-.10, -.46, .88]), droht: H([-.300, -.060, .270], [.12, .84, .46]), schwankt: H([-.460, -.120, .160], [-.62, .30, .55]),
  holt: H([-.270, .330, .040], [-.10, .66, -.74]), ueber: H([-.180, .330, .330], [.02, .96, .30]), haut: H([-.020, -.120, .520], [.16, -.34, .92]), aus: H([.050, -.260, .440], [.34, -.72, .60]),
  querH: H([-.480, .080, .040], [-.78, .42, -.46]), querU: H([-.330, .060, .400], [-.50, .28, .82]), querT: H([-.060, -.020, .520], [.34, .02, .94]), querA: H([.120, -.060, .400], [.92, -.06, .36]),
  hackH: H([-.215, .130, .330], [.05, .98, .22]), hackT: H([-.150, -.165, .430], [.06, .30, .95]), hackL: H([-.150, -.150, .430], [.06, .34, .94]), deckt: H([-.100, .100, .410], [.62, .74, .14]), beil: H([-.310, -.330, .220], [-.06, .30, .95]), beilD: H([-.300, .000, .290], [.10, .93, .34]),
};
/* Hiebe als Folge von Haltungen. Getroffen wird bei .60, wie bei allen Toten: So viel Zeit bleibt zum Abwehren */
const OBEN_H = [[0, 'droht'], [.36, 'holt'], [.49, 'holt'], [.545, 'ueber'], [.61, 'haut'], [.78, 'aus'], [1.02, 'aus'], [1.5, 'droht']], QUER = [[0, 'droht'], [.36, 'querH'], [.49, 'querH'], [.55, 'querU'], [.61, 'querT'], [.70, 'querA'], [1.0, 'querA'], [1.5, 'droht']];
export const HACKT = 1.35; // Takt am Hackstock

export class Recke extends Mensch {
  constructor(szene, haut, was) { const P = RECKEN[was]; super(szene, haut, P); this.sorte = P.netz; this.wer = was; this.u.uTM.value.set(P.muster, P.aus, P.haut[0], -P.haut[1]); this.bewaffnet = true; }
  get art() { return 'zombie'; }
  get reich() { return this.sorte === 'koch' ? 1.75 : 1.95; }
  get nahe() { return this.sorte === 'koch' ? 1.10 : 1.30; }
  get schwung() { return this.sorte === 'koch' ? .66 : .78; } // schweres Eisen: Er holt länger aus als die anderen
  get wende() { return this.sorte === 'koch' ? .50 : .72; }
  get wL() { return this.tracht.wL; }
  get offenVorn() { return this.offen > 0 || ['taumelt', 'gestuerzt', 'erhebt', 'wirft'].includes(this.zustand) || (this.zustand === 'schlaegt' && this.t * this.schwung > .66); } // hier hat der Küchenmeister sein Beil nicht oben
  gangart(v) { return this.tracht.netz === 'koch' ? { lahm: v > 0, breit: .165, vorn: v > 0 ? -.03 : .02, aus: v * .34, weit: .19, takt: .50, po: v * .22 } : { lahm: false, breit: .140, vorn: 0, aus: v * .24, weit: .18, takt: .54, po: v * .14 }; }
  vorbereiten() { super.vorbereiten(); const N = this.nr, K = this.K, A = this.arme[1], l = K[N.finger3aR].ort.clone().sub(K[N.handR].ort).normalize(), q = A.quer.clone().addScaledVector(l, -A.quer.dot(l)).normalize(); this.griff = { l, q, pal: V().crossVectors(q, l) }; this.w = { r: HALT.traegt.r.clone(), s: HALT.traegt.s.clone(), beide: 0 }; this.wanken = 0; this.deckt = 0; this.wurfzeit = 3; this.abgewehrtZahl = 0; this.meldet = null; this.wiegt = .035; this.neig = .05; }
  neu(...a) { this.fall = null; this.wanken = this.deckt = 0; this.wurfzeit = 3; this.abgewehrtZahl = 0; this.halb = false; this.klirrt = null; super.neu(...a); }

  /* ---- Haltung: der Leib wie bei allen Toten, dann die Waffenhand ---- */
  folge(l, t) { let i = 0; while (i < l.length - 2 && t > l[i + 1][0]) i++; const [a, A] = l[i], [b, B] = l[i + 1], u = klemm((t - a) / (b - a)), f = u * u * (3 - 2 * u), X = HALT[A], Y = HALT[B]; return { r: _r.lerpVectors(X.r, Y.r, f), s: _s.lerpVectors(X.s, Y.s, f), beide: X.beide + (Y.beide - X.beide) * f }; }
  halten() { const z = this.zustand, koch = this.sorte === 'koch';
    if (z === 'schlaegt') { const l = this.quer ? QUER : OBEN_H; return [this.folge(l, this.t * this.schwung), 30]; } if (this.deckt > 0) return [HALT.deckt, 24]; if (z === 'taumelt') return [HALT.schwankt, 9];
    if (z === 'steht' && this.lauert && !this.horcht) { if (this.tut === 'wacht') return [HALT.ruht, 5]; if (this.tut === 'hackt') { const t = this.hackZeit(), h = t < .62 ? sanft(.10, .62, t) : 1 - sanft(.62, .76, t); _r.lerpVectors(HALT.hackL.r, HALT.hackH.r, h); if (t >= .76) _r.copy(HALT.hackT.r); _s.lerpVectors(HALT.hackL.s, HALT.hackH.s, h); return [{ r: _r, s: _s, beide: 0 }, 30]; } }
    return [z === 'kommt' && this.droht ? koch ? HALT.beilD : HALT.droht : koch ? HALT.beil : HALT.traegt, 6]; }
  hackZeit() { return (this.zeit % HACKT) / HACKT; }
  rumpf(dt, q) {
    Z.rumpf.call(this, dt, q); const N = this.nr, w = this.w, [L, R] = this.arme, [H, k] = this.halten(), f = !dt || this.sprung ? 1 : nah(dt, k); this.sprung = false; w.r.lerp(H.r, f); w.s.lerp(H.s, f); if (w.s.lengthSq() < .01) w.s.copy(H.s); w.s.normalize(); w.beide += (H.beide - w.beide) * f;
    const gr = this.gross, B = V().copy(this.P[N.brust]), vorn = V(0, 0, 1).applyQuaternion(this.R[N.brust]), dreh = this.dreh + winkel(Math.atan2(vorn.x, vorn.z) - this.dreh) * .45, FQ = Q().setFromAxisAngle(OBEN, dreh), an = v => V().copy(v).applyQuaternion(FQ), g = an(V().copy(w.r).multiplyScalar(gr)).add(B), s = an(w.s).normalize(); g.y += this.fed.w.x * -.06;
    if (w.s.y < -.2) { const spitze = g.y + s.y * this.wL[1] * gr, bo = this.yo + .012; if (spitze < bo) g.y += Math.min(.25, bo - spitze); } // die Spitze ruht auf dem Boden, nicht darin
    this.P[N.oberarmR].copy(B); this.amSchaft(R, g, s, an(V(-.75, -.6, -.35)), an(V(.35, .2, .3))); this.anHand();
    if (w.beide > .02) this.mischen('L', w.beide, () => { this.P[N.oberarmL].copy(this.rel[N.schluesselL]).applyQuaternion(this.R[N.brust]).add(B); this.amSchaft(L, V().copy(this.wP).addScaledVector(this.wS, -.105 * gr), this.wS, an(V(.70, -.72, -.1)), an(V(-.35, .2, .3))); });
    else if (this.zustand === 'wirft') this.mischen('L', sanft(0, .18, this.t) * (1 - sanft(.95, 1.25, this.t)), () => { const t = this.t, h = sanft(.18, .50, t) * (1 - sanft(.56, .68, t)), v = sanft(.56, .70, t), /* vor der Schulter hoch, nicht zur Seite: Sonst zieht der Oberarm den Kittel mit */ p = an(V(.26 - .06 * v, -.20 + .56 * h + .10 * v, .24 - .06 * h + .36 * v).multiplyScalar(gr)).add(B), l = an(V(-.1, .75 * h + .1, .55 + .4 * v)).normalize(), quer = V().crossVectors(l, an(V(-.9, .2, .1))).normalize(); this.arm(L, p, l, quer, an(V(.30, -.92, -.1)), .75); });
  }
  /* Arm einer Seite neu stellen und nur zu einem Teil übernehmen, damit nichts springt */
  mischen(S, k, stelle) { const N = this.nr, l = ['schluessel', 'oberarm', 'unterarm', 'hand', ...[1, 2, 3, 4, 5].flatMap(f => [`finger${f}a`, `finger${f}b`])].map(n => N[n + S]), alt = l.map(i => this.R[this.K[i].elter].clone().invert().multiply(this.R[i])); stelle(); if (k > .98) return; const neu = l.map(i => this.R[this.K[i].elter].clone().invert().multiply(this.R[i])); l.forEach((i, j) => { const e = this.K[i].elter; this.R[i].copy(this.R[e]).multiply(alt[j].slerp(neu[j], k)); this.P[i].copy(this.rel[i]).applyQuaternion(this.R[e]).add(this.P[e]); }); }
  /* Die Waffe sitzt fest in der Faust: Ihre Lage folgt aus der Hand, auch wenn er stürzt */
  anHand() { const i = this.nr.handR, R = this.R[i], G = this.griff, gr = this.gross; this.wS.copy(G.q).applyQuaternion(R); this.wE.copy(G.l).applyQuaternion(R); this.wP.copy(G.pal).multiplyScalar(.030 * gr).addScaledVector(G.l, .082 * gr).applyQuaternion(R).add(this.P[i]); this.waffe(); }
  anhang(dt) { if (this.lebt) { this.fall = null; this.anHand(); if (this.zustand === 'gestuerzt') this.legtAb(dt); return; } super.anhang(dt); }
  /* Am Boden gibt das Handgelenk nach: Die Klinge sinkt, bis sie flach liegt. Finger gehen mit */
  legtAb(dt) { const N = this.nr, h = N.handR, s = this.wS, z = _r.set(s.x, 0, s.z); if (z.lengthSq() < .02) z.subVectors(this.P[N.brust], this.P[N.kopf]).setY(0).negate(); z.normalize(); z.y = klemm((this.yo + .02 - this.wP.y) / (this.wL[1] * this.gross), -.6, .3); z.normalize(); const q = Q().setFromUnitVectors(s, z), f = [1, 2, 3, 4, 5].flatMap(i => [N[`finger${i}aR`], N[`finger${i}bR`]]), inv = this.R[h].clone().invert(), alt = f.map(i => inv.clone().multiply(this.R[i])); this.R[h].premultiply(Q().slerp(q, dt ? nah(dt, 5) : 1)); f.forEach((i, j) => { this.R[i].copy(this.R[h]).multiply(alt[j]); const e = this.K[i].elter; this.P[i].copy(this.rel[i]).applyQuaternion(this.R[e]).add(this.P[e]); }); this.anHand(); }
  /* Punkt auf der Klinge, u von 0 am Griff bis 1 an der Spitze: für Funken und Klang */
  klinge(u = .6) { return this.wP.clone().addScaledVector(this.wS, this.tracht.klinge[0] + (this.tracht.klinge[1] - this.tracht.klinge[0]) * u); }

  /* ---- Verhalten ---- */
  treibt(dt, soll) {
    if (this.tut === 'wacht') { soll.vor = .02; soll.kiefer = 0; soll.L = soll.R = .3; return [0, 0]; }
    if (this.tut === 'hackt') { const t = this.hackZeit(), h = t < .62 ? sanft(.1, .62, t) : 1 - sanft(.62, .76, t); soll.vor = .34 - .10 * h; soll.L = .72; soll.eL = .55; soll.wL = -.10; soll.kralle = .5; soll.dreh = -.10 * h; soll.kiefer = .12; const war = this.hackWar ?? t; this.hackWar = t; if (war < .76 && t >= .76) this.meldet = 'hackt'; return [0, 0]; }
    return super.treibt(dt, soll); }
  schritt(dt, ich, kopf, biss) {
    if (!dt) return; this.front = this.dreh; this.wanken = Math.max(0, this.wanken - dt * 1.6); this.deckt -= dt; const o = this.o, ab = Math.hypot(ich.x - o.x, ich.z - o.z), war = this.zustand; this.droht = ab < 3.4;
    if (this.sorte === 'koch' && war === 'kommt' && (this.wurfzeit -= dt) < 0) { const zu = winkel(Math.atan2(ich.x - o.x, ich.z - o.z) - this.dreh); if (ab > 2.9 && ab < 8.5 && Math.abs(zu) < .5 && Math.abs(ich.y - this.yo) < 1 && this.raum && !wand({ x: o.x, y: this.yo, z: o.z }, ich)) { this.zustand = 'wirft'; this.t = 0; this.wirfts = false; } else this.wurfzeit = .5; }
    if (this.zustand === 'wirft') { this.dreh = winkel(this.dreh + klemm(winkel(Math.atan2(ich.x - o.x, ich.z - o.z) - this.dreh) * 4, -1.6, 1.6) * dt); if (!this.wirfts && this.t > .60) { this.wirfts = true; this.meldet = 'wirft'; } if (this.t > 1.3) { this.zustand = 'kommt'; this.t = 0; this.wurfzeit = 4 + Math.random() * 3.5; } }
    Z.schritt.call(this, dt, ich, kopf, biss); if (this.zustand === 'schlaegt' && war !== 'schlaegt') { this.quer = this.sorte === 'koch' ? Math.random() < .25 : Math.random() < .45; this.schlagarm = 1; } }
  stoesst(d, w) { const c = Math.cos(this.dreh), s = Math.sin(this.dreh), lx = d.x * c - d.z * s, lz = d.x * s + d.z * c; this.fed.v.x += lz * w * 1.6; this.fed.v.z -= lx * w * 1.8; this.fed.v.y += lx * w * 1.4; this.fedK.v.x += lz * w * 1.2; this.fedK.v.z -= lx * w * 1.2; this.wurf.addScaledVector(d, w * .22); }
  /* Ergebnis: 'prallt' (am Harnisch), 'pariert' (am Hackbeil) oder nichts, dann saß der Hieb */
  getroffen(tr, von, H) {
    if (this.zustand === 'gestuerzt') { this.amBoden(tr, von, this.sorte === 'koch' ? { ...H, schaden: H.schaden * .8 } : H); return; } const d = this.o.clone().sub(von).setY(0).normalize(), P = this.tracht;
    if (P.harnisch) { this.lauert = this.horcht = false; if (this.zustand === 'steht') { this.zustand = 'kommt'; this.t = 0; } this.leben -= tr ? H.schaden * P.harnisch[H.stark ? 1 : 0] * (H.eisen || 1) : 0; this.wanken += H.wucht * (H.stoss ? 1.25 : H.stark ? 1.25 : .45) * (this.offen > 0 ? 1.4 : 1); this.stoesst(d, H.wucht * (H.stoss ? 1.3 : .6)); if (this.leben <= 0) { this.fallen(tr, d, null, 1.1); return 'prallt'; } if (this.wanken >= P.fest) this.stuerzen(d); else if (H.stoss || H.stark) this.sack = Math.max(this.sack, .06); return tr ? 'prallt' : undefined; }
    const vorn = Math.abs(winkel(Math.atan2(-d.x, -d.z) - this.dreh)), wach = !this.lauert; if (H.stoss) { this.stoesst(d, H.wucht * .7); if (this.offenVorn && this.zustand !== 'taumelt') { this.zustand = 'taumelt'; this.t = 0; this.taumel = .9; } this.lauert = this.horcht = false; if (this.zustand === 'steht') this.zustand = 'kommt'; return; }
    if (wach && vorn < 1.35 && !this.offenVorn) { this.deckt = .42; this.abgewehrtZahl++; this.stoesst(d, H.wucht * .5); this.meldet = 'pariert'; return 'pariert'; }
    const hinten = vorn > 1.75; Z.getroffen.call(this, tr, von, { ...H, schaden: H.schaden * (hinten ? 1.6 : 1), wucht: H.wucht * .55, taumel: H.stark ? .8 : .35 }); if (!this.halb && this.lebt && this.leben < P.leben / 2) { this.halb = true; this.meldet = 'halb'; } }
  stuerzen(d) { this.wanken = 0; this.offen = 0; this.umwerfen(d, 1.25, 3.4); this.meldet = 'stuerzt'; }
  abgewehrt(r, parade) { if (this.tracht.harnisch) { this.wanken += parade ? 6.5 : 1.5; const d = V(-r.x, 0, -r.z).normalize(); if (this.wanken >= this.tracht.fest) { this.stuerzen(d); return; } } super.abgewehrt(r, parade); if (!parade) this.taumel = .35; }
  verletzt(r, s = 1) { this.getroffen(null, V(this.o.x - r.x, 0, this.o.z - r.z), { schaden: s, wucht: 2, taumel: .5, stoss: true }); }
}
const _r = V(), _s = V();
/* Drei Geharnischte und ein Küchenmeister kommen nach, sobald das Spiel läuft: js/bewohner.js besetzt damit die Plätze, die nach ihnen verlangen */
export async function reckenLaden(szene, haut, meute) { await menschenLaden(['ritter', 'koch']); const l = ['ritter', 'ritter', 'wolfhart', 'koch'].map(w => { const z = new Recke(szene, haut, w); z.wieder = false; meute.fort(z); z.darf = x => meute.darf(x); return z; }); meute.alle.push(...l); meute.bewohner.alle.push(...l); return l; }
