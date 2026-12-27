// Haltung und Bewegung einer Waffe: Atmen, Gehen, Nachziehen hinter der Maus, Rennen, dazu Schlag, Aufladen, starker Schlag, Deckung und Stoß.
// Alles ist für die rechte Hand beschrieben, die linke rechnet genauso und wird am Ende gespiegelt.
import * as T from '../lib/three.module.js';
import { klemm, sanft } from './zufall.js';
import { GELENK, ARM } from './hand.js';
const E = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'YXZ'));
// Lage aus Klingenrichtung und Richtung der führenden Schneide (Knöchelseite), beides im Kamera-Raum: +x rechts, +y oben, -z nach vorn
const K = (kl, vor) => { const y = new T.Vector3(...kl).normalize(), z = new T.Vector3(...vor).multiplyScalar(-1); z.addScaledVector(y, -z.dot(y)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(y, z), y, z)); }, V = (...a) => new T.Vector3(...a);
export const RUHE = { o: V(.178, -.132, -.385), q: E(.20, -1.05, .62) }, RUHEL = { o: V(.225, -.190, -.375), q: E(.36, -.90, .06) }, RENN = { o: V(.20, -.25, -.36), q: E(.30, -.30, 1.02) };
const ELLBOGEN = V(.33, -.44, .06), ARMR = V(...ARM), GEL = V(...GELENK), EINS = V(1, 1, 1);
// Handlage im Hieb: die Knöchel zeigen vom Ellbogen weg, um "roll" zur Bewegungsrichtung hin verdreht. So bleibt das Handgelenk in seinen Grenzen.
const H = (o, kl, vor, roll = .35) => { const d = o.clone().sub(ELLBOGEN).normalize().multiplyScalar(1 - roll).addScaledVector(V(...vor).normalize(), roll); return K(kl, d.toArray()); };
const P = (t, o, kl, vor, roll) => [t, V(...o), H(V(...o), kl, vor, roll)];
// Oben gehalten zum Aufladen, und quer vor dem Körper zur Deckung
const [, LO, LQ] = P(0, [.215, .030, -.36], [-.10, .92, .36], [-.30, .05, -.95]), [, DO, DQ] = P(0, [.165, -.115, -.42], [-.90, .40, -.20], [-.10, .45, -.90], .6);
/* Bahnen: Zeit, Ort, Lage. Ohne Ort heißt: von dort, wo die Hand gerade ist, oder zurück in die Grundhaltung */
const BAHN = {
  leicht: { treff: .395, ende: 1.0, frei: .74, zisch: .30, weich: [2, 2, 3, 1, 4, 4, 5, 5], p: [
    [0],
    P(.17, [.25, -.07, -.38], [.02, .95, .30], [-.35, .2, -.9]),       // ausholen: hoch und nach hinten
    P(.27, [.27, -.03, -.36], [.26, .84, .48], [-.40, -.1, -.9]),
    P(.34, [.19, -.04, -.47], [-.12, .82, -.56], [-.50, -.45, -.74]),  // Hieb schräg herunter
    P(.395, [.075, -.135, -.55], [-.46, .32, -.83], [-.60, -.78, -.2]),  // Treffer
    P(.48, [-.04, -.225, -.50], [-.84, -.16, -.52], [-.30, -.90, .3], .25), // durchziehen
    P(.60, [-.03, -.275, -.45], [-.88, -.26, -.40], [-.25, -.85, .45], .2),
    P(.80, [.11, -.28, -.38], [-.74, .52, -.42], [-.45, -.5, -.6], .3), // zurück
    [1.0]] },
  stark: { treff: .205, ende: 1.12, frei: .86, zisch: .10, weich: [2, 3, 1, 4, 4, 5, 5], p: [
    [0],
    P(.085, [.225, .055, -.33], [.02, .84, .54], [-.20, .1, -.97]),     // noch ein Stück weiter zurück
    P(.150, [.150, .045, -.48], [-.10, .82, -.56], [-.10, -.45, -.88]),
    P(.205, [.055, -.095, -.60], [-.20, .22, -.95], [-.08, -.97, -.2]), // von oben mitten hinein
    P(.300, [.010, -.265, -.52], [-.26, -.46, -.85], [-.05, -.90, .4], .25),
    P(.520, [.015, -.300, -.47], [-.34, -.42, -.84], [-.05, -.88, .45], .2),
    P(.820, [.115, -.285, -.38], [-.62, .60, -.50], [-.40, -.5, -.7], .3),
    [1.12]] },
  // Die Klinge sitzt im Körper: noch ein Stück hinein, halten, dann mit einem Ruck wieder heraus
  steckt: { treff: 9, ende: .58, frei: .31, zisch: 9, weich: [2, 1, 4, 5, 5], p: [
    [0],
    P(.045, [.066, -.152, -.585], [-.46, .26, -.85], [-.58, -.80, -.1]),
    P(.150, [.058, -.172, -.585], [-.50, .20, -.84], [-.56, -.82, -.05]),
    P(.235, [.092, -.120, -.455], [-.44, .62, -.60], [-.40, -.30, -.85]),
    P(.360, [.155, -.165, -.390], [-.20, .88, -.20], [-.30, 0, -.95]),
    [.58]] },
  stecktTief: { treff: 9, ende: .74, frei: .44, zisch: 9, weich: [2, 1, 4, 5, 5], p: [
    [0],
    P(.055, [.045, -.155, -.632], [-.22, .04, -.97], [-.06, -.99, 0]),
    P(.215, [.036, -.200, -.622], [-.24, -.05, -.97], [-.05, -.99, .05]),
    P(.315, [.098, -.128, -.450], [-.30, .56, -.76], [-.20, -.45, -.85]),
    P(.470, [.155, -.165, -.390], [-.20, .88, -.20], [-.30, 0, -.95]),
    [.74]] },
  stoss: { treff: .085, ende: .46, frei: .34, zisch: .02, weich: [2, 1, 5], p: [
    [0], P(.085, [.120, -.070, -.60], [-.93, .30, -.22], [-.05, .35, -.93], .6), P(.17, [.120, -.080, -.585], [-.93, .30, -.22], [-.05, .35, -.93], .6), [.46]] },
};
const SITZ = { steckt: .15, stecktTief: .215 }, SCHNEIDE = V(0, .43, -.112), _p = V(), _e = V(); // so lange hält der Körper die Klinge fest; Punkt knapp hinter der Schneide
const BINDET = { leicht: .6, stark: .6, stoss: 0, steckt: .22, stecktTief: .32 }, FOLGT = { leicht: .5, stark: .5, stoss: .5, steckt: .10, stecktTief: .20 }; // so lange ist diese Hand für die Deckung nicht zu haben, und so lange muss die andere warten
export const lageAus = K;
// Unterarm: beugt sich im Handgelenk zum Ellbogen hin, höchstens etwa 70 Grad. Ergebnis: der Winkel
export function unterarm(o, q, ellbogen, aus) { const d = ellbogen.clone().sub(GEL.clone().applyQuaternion(q).add(o)).normalize().applyQuaternion(q.clone().invert()), b = new T.Quaternion().setFromUnitVectors(ARMR, d), w = 2 * Math.acos(klemm(Math.abs(b.w))); if (w > 1.2) b.slerp(new T.Quaternion(), 1 - 1.2 / w); aus.makeRotationFromQuaternion(b).setPosition(GEL.clone().sub(GEL.clone().applyQuaternion(b))).premultiply(new T.Matrix4().compose(o, q, EINS)); return w; }
const WEICH = [, f => f, f => 1 - (1 - f) ** 2, f => f * f, f => 1 - (1 - f) ** 1.6, f => f * f * (3 - 2 * f)], OBEN = .262;
export const TREFFER = BAHN.leicht.treff, LADEZEIT = .75, AB_STARK = .34;
export class Waffe {
  constructor(links = false) {
    this.links = links; this.ruhe = links ? RUHEL : RUHE; this.t = -1; this.art = 'leicht'; this.lagX = this.lagY = this.vX = this.vY = 0; this.renn = 0; this.halt = 0; this.stoss = 0; this.getroffen = false; this.m = new T.Matrix4(); this.ma = new T.Matrix4(); this.o = V(); this.q = new T.Quaternion(); this.weg = 0; this.unten = false; this.da = false;
    this.halten = false; this.lade = 0; this.decken = false; this.deck = 0; this.deckZeit = 0; this.prall = 0; this.matt = 0; this.nr = 0; this.zisch = 0; this.ab = { o: V(), q: new T.Quaternion() }; this.g = { o: V(), q: new T.Quaternion() }; this.jetzt = { o: this.ruhe.o.clone(), q: this.ruhe.q.clone() }; }
  get frei() { return this.da && this.weg < .3 && (this.t < 0 || this.t > BAHN[this.art].frei); }
  get laedt() { return this.halten && this.t >= OBEN && this.art === 'leicht' && !this.getroffen; }
  get deckt() { return this.deck > .5 && !this.gebunden; }
  get gebunden() { return this.t >= 0 && this.art !== 'stoss' && this.t < BINDET[this.art]; }
  get laesst() { return this.t < 0 || this.t >= FOLGT[this.art]; } // darf die andere Hand schon schlagen?
  beginn(art) { this.art = art; this.t = 0; this.getroffen = false; this.gezischt = false; this.halt = 0; this.nr++; this.ab.o.copy(this.jetzt.o); this.ab.q.copy(this.jetzt.q); return true; }
  // Taste gedrückt: Der Schlag beginnt sofort. Wer sie weiter hält, bleibt oben stehen und lädt auf; los() lässt ihn fallen.
  druck() { if (!this.frei) return false; this.halten = true; this.lade = 0; return this.beginn('leicht'); }
  los() { const l = this.laedt; this.halten = false; if (l && this.lade >= AB_STARK) { this.wucht = this.lade; this.beginn('stark'); } }
  schlagen() { if (!this.druck()) return false; this.los(); return true; }
  stossen() { return this.frei && this.beginn('stoss'); }
  abbrechen() { if (this.laedt || (this.t >= 0 && this.t < OBEN && this.art === 'leicht')) { this.halten = false; this.t = -1; this.lade = 0; } }
  maus(dx, dy) { this.vX += (this.links ? -dx : dx) * .0016; this.vY += dy * .0016; }
  bahn(t) { const B = BAHN[this.art], p = B.p; let i = 0; while (i < p.length - 2 && t > p[i + 1][0]) i++; const [a, oa = this.ab.o, qa = this.ab.q] = p[i], [b, ob = this.g.o, qb = this.g.q] = p[i + 1], f = WEICH[B.weich[i]](klemm((t - a) / (b - a))); this.o.lerpVectors(oa, ob, f); this.q.slerpQuaternions(qa, qb, f); }
  schritt(dt, kam, gang, tempo, zeit, treff, echt = dt) { // treff(waffe) wird im Augenblick des Treffers gefragt, ob etwas im Weg war. echt: Zeit der Maus, auch wenn die Welt beim Treffer stockt
    let hat = null; const B = BAHN[this.art]; if (this.t >= 0) { if (this.laedt) { this.t = OBEN; this.lade = Math.min(1, this.lade + dt / LADEZEIT); } else if (this.halt > 0) this.halt -= dt; else { this.t += dt * (this.art === 'leicht' && this.t > .3 && this.t < .42 ? .92 : 1); if (this.t > OBEN && !this.halten) this.lade *= Math.exp(-dt * 14); }
      if (!this.gezischt && this.t >= B.zisch) { this.gezischt = true; this.zisch++; } if (!this.getroffen && this.t >= B.treff) { this.getroffen = true; hat = treff(this); if (hat) { const s = this.art === 'stark'; this.stoss = s ? 1.8 : 1; if (hat === 'steckt') { this.sitz = 0; this.beginn(s ? 'stecktTief' : 'steckt'); this.nr--; this.getroffen = true; } else if (hat !== 'durch') this.halt = s ? .085 : this.art === 'stoss' ? .03 : .055; } } if (this.t >= B.ende) { this.t = -1; this.lade = 0; this.art = 'leicht'; } }
    this.vX *= Math.exp(-echt * 16); this.vY *= Math.exp(-echt * 16); const k = 1 - Math.exp(-echt * 9); this.lagX += (klemm(this.vX * 2.4, -.16, .16) - this.lagX) * k; this.lagY += (klemm(this.vY * 2.4, -.13, .13) - this.lagY) * k; this.stoss *= Math.exp(-dt * 11); this.prall *= Math.exp(-dt * 8);
    this.deckZeit = this.decken ? this.deckZeit + dt : 0; this.deck += ((this.decken ? 1 : 0) - this.deck) * (1 - Math.exp(-dt * (this.decken ? 17 : 9))); if (Math.abs(this.deck) < 1e-4) this.deck = 0;
    const geh = klemm(tempo / 2.3), rn = this.decken || this.t >= 0 ? 0 : sanft(2.9, 4.3, tempo); this.renn += (rn - this.renn) * (1 - Math.exp(-dt * 7)); const schlag = this.t >= 0, g0 = this.g;
    g0.o.copy(this.ruhe.o).lerp(RENN.o, this.renn).lerp(DO, this.deck); g0.q.copy(this.ruhe.q).slerp(RENN.q, this.renn).slerp(DQ, this.deck); if (schlag) this.bahn(this.t); else { this.o.copy(g0.o); this.q.copy(g0.q); }
    if (schlag && this.art === 'leicht' && this.lade > 0) { const w = sanft(0, .4, this.lade), z = sanft(.5, 1, this.lade); this.o.lerp(LO, w); this.q.slerp(LQ, w); this.o.x += z * .0016 * Math.sin(zeit * 47); this.o.y += z * .0016 * Math.sin(zeit * 39 + 1); } // voll aufgeladen zittert der Arm
    this.jetzt.o.copy(this.o); this.jetzt.q.copy(this.q); this.o.y -= this.matt * .05 * this.deck;
    this.weg += ((this.unten || !this.da ? 1 : 0) - this.weg) * (1 - Math.exp(-dt * (this.unten ? 9 : 5))); this.o.y -= this.weg * .42; this.o.z += this.weg * .08 + this.prall * .075; this.o.y -= this.prall * .02; // Hände frei: Die Waffe verschwindet nach unten
    const w = gang + (this.links ? 1.2 : 0), g = geh * (schlag ? .35 : 1 - .5 * this.deck) * (1 + this.renn * .9), at = Math.sin(zeit * 1.5 + (this.links ? .7 : 0)) * .0032 * (1 - geh * .6); // Achterschlag im Gehen, Atmen im Stehen
    this.o.x += Math.sin(w) * .011 * g + this.lagX * .22; this.o.y += -Math.abs(Math.cos(w)) * .012 * g + .006 * g + at + this.lagY * .18; this.o.z += Math.cos(w * 2) * .004 * g + this.stoss * .035;
    this.q.premultiply(E(this.lagY * .9 + Math.sin(w * 2) * .010 * g + at * 1.2 + this.stoss * .10 + this.prall * .22, this.lagX * 1.2 + Math.sin(w) * .012 * g, -this.lagX * .7 + Math.sin(w + .6) * .020 * g));
    if (this.fest && SITZ[this.art] && schlag) { // Die Schneide sitzt in der Wunde und geht mit ihr mit, bis die Axt herausgerissen wird
      this.sitz = Math.min(1, this.sitz + echt / .035); const g = this.sitz * (1 - sanft(SITZ[this.art], SITZ[this.art] + .07, this.t)); this.fest.z.stelleAm(this.fest.k, this.fest.r, _p).applyMatrix4(kam.matrixWorldInverse); if (this.links) _p.x *= -1; _e.copy(SCHNEIDE).applyQuaternion(this.q).add(this.o); if (_p.z < -.3) { _p.multiplyScalar(klemm(_e.z / _p.z, .4, 1.3)).sub(_e).setZ(0); if (_p.length() > .20) _p.setLength(.20); this.o.addScaledVector(_p, g); } } else this.fest = null;
    this.beuge = unterarm(this.o, this.q, ELLBOGEN, this.ma); this.m.compose(this.o, this.q, EINS); if (this.links) for (const M of [this.m, this.ma]) for (const i of [1, 2, 4, 8, 12]) M.elements[i] *= -1; this.m.premultiply(kam.matrixWorld); this.ma.premultiply(kam.matrixWorld); return hat; }
}
/* Gegenstück für die linke Hand: dasselbe Netz, an der Mitte gespiegelt */
export function spiegeln(N) { for (let v = 0; v < N.v; v++) { N.o[v * 3] *= -1; N.n[v * 4] *= -1; } for (let i = 0; i < N.k; i += 3) { const t = N.i[i + 1]; N.i[i + 1] = N.i[i + 2]; N.i[i + 2] = t; } return N; }
