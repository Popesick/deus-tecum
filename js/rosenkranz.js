// Der Rosenkranz: sechs Läufe um eine Stange, Meister Jörgs Lebenswerk. Jeder Klick feuert einen Lauf ab, danach dreht sich der Kranz um ein Sechstel weiter. Die rechte Maustaste zielt, R lädt nach, einen Lauf nach dem anderen.
// Hier stehen das Netz und die Haltung beider Hände. Was ein Schuss anrichtet, entscheidet js/main.js.
// Modellraum: Griff im Ursprung, die Läufe zeigen nach -z, oben ist +y. An der Seite hängt eine Gebetsschnur.
import * as T from '../lib/three.module.js';
import { Netz, flaeche, dreh, block } from './netz.js';
import { klemm, sanft, misch } from './zufall.js';
import { unterarm, lageAus } from './schlag.js'; import { SCHAFT } from './hand.js'; import { WIRKT } from './held.js';
const V = (...a) => new T.Vector3(...a), E = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'YXZ')), EINS = V(1, 1, 1);
/* laeufe: so viele Schuss hintereinander. takt: Sekunden, bis der nächste Lauf oben steht. laden: Sekunden je Lauf. lose: so viele Ladungen trägt er bei sich, am Anfang und höchstens. weit: Reichweite in Metern. laerm: so weit hört man es. streu: Streuung, aus der Hüfte und gezielt */
export const KRANZ = { laeufe: 6, takt: .52, laden: 1.35, lose: 12, voll: 24, weit: 42, laerm: 24, streu: [.020, .005] };
export const KUGEL = () => ({ schaden: 5, wucht: 5.2, taumel: 1.7, kopf: 2, eisen: 3, stark: true });
const STAHL = .1, MESSING = .3, LEINEN = .3, EISEN = .93, LEDER = .965, ESCHE = 1, ACHSE = [0, .062, -.047], LAUF = .405, RING = .026, ROHR = .0128;

const st = (art, k = 0, a = 1, id = .4) => () => [k, a, 0, id, 0, .5, art, 0], VORN = { A: [1, 0, 0], B: [0, 0, -1], C: [0, 1, 0] };
/* Rundstab von p nach q */
const rohr = (N, p, q, r, z, n = 8, r2 = r) => { const d = [0, 1, 2].map(i => q[i] - p[i]), l = Math.hypot(...d), B = d.map(v => v / l), h = Math.abs(B[1]) < .9 ? [0, 1, 0] : [1, 0, 0], k = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], A0 = k(h, B), m = Math.hypot(...A0), A = A0.map(v => v / m); dreh(N, p, [[.0001, 0], [r, 0], [r2, l], [.0001, l]], n, { A, B, C: k(A, B), uvs: 1, z }); };

/* Der Kranz: dreht sich um die Achse durch den Ursprung */
function kranzNetz() {
  const S = new Netz(8192); for (let i = 0; i < 6; i++) { const w = i * Math.PI / 3 + Math.PI / 2, o = [Math.cos(w) * RING, Math.sin(w) * RING, 0], r = ROHR, L = LAUF; dreh(S, o, [[.0001, 0], [r * 1.12, 0], [r * 1.12, .030], [r * .98, .036], [r * .90, L - .034], [r * 1.10, L - .028], [r * 1.16, L - .010], [r * 1.02, L], [r * .60, L], [r * .56, L - .012], [r * .54, L - .07], [.0001, L - .07]], 14, { ...VORN, uvs: 5, z: s => [s > .60 && s < .72 ? .55 : .05, s > .86 ? .1 : 1, 0, .25 + .06 * i, 0, .5, STAHL, 0] }); dreh(S, [o[0] * 1.45, o[1] * 1.45, -.017], [[.0036, 0], [.0048, .002], [.0040, .006], [.0001, .006]], 8, { A: [-Math.sin(w), Math.cos(w), 0], B: [Math.cos(w), Math.sin(w), 0], C: [0, 0, 1], z: st(MESSING, .4) }); } // Zündpfanne
  const kleeblatt = (q, w) => { const f = 1 + .13 * Math.abs(Math.cos(3 * (w - Math.PI / 2))) ** 1.4 - .10; return [q[0] * f, q[1] * f, q[2]]; }; for (const [z, d, k] of [[.040, .013, .2], [.205, .010, .5], [LAUF - .058, .014, .3]]) dreh(S, [0, 0, -z], [[.020, 0], [.0405, .0004], [.0425, .002], [.0425, d - .002], [.0405, d - .0004], [.020, d]], 48, { ...VORN, fn: kleeblatt, uvs: 5, z: s => [k + .4 * Math.exp(-((s - .5) ** 2) * 30), .95, 0, .6, 0, .5, MESSING, 0] }); // Messingbänder
  rohr(S, [0, 0, .006], [0, 0, -(LAUF + .010)], .0072, st(STAHL, .4), 10); dreh(S, [0, 0, -(LAUF + .006)], [[.0072, 0], [.0125, .004], [.0130, .010], [.0085, .017], [.0001, .020]], 14, { ...VORN, z: st(MESSING, .5) }); return S; }

/* Das Gestell: Stoßboden, Griff, Vorderschaft, Hahn und Abzug. S Eisen und Messing, G Holz und Leder */
function gestell() {
  const S = new Netz(8192), G = new Netz(8192), [, ay, az] = ACHSE; dreh(G, [0, ay, az + .046], [[.0001, 0], [.018, .000], [.036, .004], [.0445, .012], [.0455, .020], [.0440, .026], [.0440, .036], [.0460, .040], [.0460, .045], [.0001, .045]], 32, { ...VORN, uvs: 5, z: s => [s > .3 ? .5 : .1, .9, 0, .5, 0, .5, EISEN, 0] }); dreh(S, [0, ay, az + .026], [[.0440, 0], [.0466, .002], [.0466, .010], [.0440, .012]], 36, { ...VORN, uvs: 5, z: st(MESSING, .4) }); dreh(S, [0, ay, az + .046], [[.0001, .0035], [.0085, .0030], [.0105, 0], [.0105, -.004]], 20, { A: [1, 0, 0], B: [0, 0, 1], C: [0, 1, 0], z: st(MESSING, .5) });
  for (let i = 0; i < 6; i++) { const w = i * Math.PI / 3 + .52; dreh(S, [Math.cos(w) * .029, ay + Math.sin(w) * .029, az + .043], [[.0042, 0], [.0050, .0015], [.0038, .0042], [.0001, .0046]], 9, { A: [1, 0, 0], B: [0, 0, 1], C: [0, 1, 0], z: st(STAHL, .7) }); }
  /* Griff: Nussbaum, unten nach hinten geschwungen, mit eisernem Knauf */
  const gq = t => { const y = misch(.050, -.112, t); return [0, y, -.024 + .010 * t + .050 * t * t]; }; flaeche(G, 48, 20, (s, t) => { const [, y, z] = gq(klemm(s)), w = t * 6.28319, rx = .0148 + .0030 * sanft(.55, 1, s) + .002 * sanft(.18, 0, s) - .0008 * Math.sin(s * 9), rz = .0190 + .0045 * sanft(.60, 1, s) + .004 * sanft(.2, 0, s); return [Math.cos(w) * rx, y, z + Math.sin(w) * rz]; }, { um: true, uv: (s, t) => [t * .1, s * .165], z: (s, t) => { const karo = s > .22 && s < .74 && Math.abs(Math.cos(t * 6.28319)) > .45 ? .28 * Math.abs(Math.sin(s * 70 + t * 40) * Math.sin(s * 70 - t * 40)) : 0; return [0, .95 - karo, 0, .75, 0, .5, ESCHE, 0]; } });
  dreh(S, gq(1), [[.0180, -.006], [.0215, -.002], [.0220, .006], [.0170, .013], [.0070, .017], [.0001, .0175]], 20, { A: [.92, 0, 0], B: [0, -.86, .51], C: [0, .60, 1.02], z: s => [s < .3 ? .7 : .2, 1, 0, .4, 0, .5, STAHL, 0] });
  /* Vorderschaft: unter dem Kranz entlang, vorn hält ihn ein Reif, in dem sich die Läufe drehen */
  flaeche(G, 60, 16, (s, t) => { const z = misch(-.040, -.372, klemm(s)), w = t * 6.28319, e = sanft(0, .03, s) * sanft(1, .965, s), r = (.0142 + .0022 * Math.sin(s * 3.1416) - .0012 * Math.exp(-(((s - .22) / .02) ** 2)) - .0012 * Math.exp(-(((s - .84) / .02) ** 2))) * (.25 + .75 * Math.sqrt(e)); return [Math.cos(w) * r * 1.12, .0015 + Math.sin(w) * r, z]; }, { um: false, uv: (s, t) => [t * .1, s * .34], z: s => [0, 1 - .3 * Math.exp(-(((s - .22) / .03) ** 2)), 0, .72, 0, .5, ESCHE, 0] });
  for (const z of [-.112, -.318]) { dreh(S, [0, .0015, z], [[.0150, -.006], [.0180, -.005], [.0185, 0], [.0180, .005], [.0150, .006]], 20, { ...VORN, A: [1.10, 0, 0], z: st(MESSING, .4) }); } dreh(S, [0, ay, -.344], [[.0425, 0], [.0465, 0], [.0475, .003], [.0475, .008], [.0465, .011], [.0425, .011]], 40, { ...VORN, uvs: 5, z: st(STAHL, .5) }); block(S, { h: [.006, .008, .0055], c: [0, .0165, -.3495], r: .002, ecke: .0004, rau: .0003, rf: 40, bruch: 0, zelle: .02, uvs: 5, moos: 0, ton: .5, id: .3, sonder: STAHL }); block(S, { h: [.0075, .010, .010], c: [0, .020, -.052], r: .002, ecke: .0004, rau: .0003, rf: 40, bruch: 0, zelle: .02, uvs: 5, moos: 0, ton: .5, id: .3, sonder: STAHL });
  /* Hahn mit der Lunte darin, dazu der Abzug */
  const h = [[.006, .104, -.020], [.008, .124, -.008], [.007, .139, .010], [.004, .146, .026], [.002, .137, .036]]; for (let i = 0; i < 4; i++) rohr(S, h[i], h[i + 1], .0046 - .0006 * i, st(STAHL, .35), 8, .0040 - .0006 * i); dreh(S, h[0], [[.0070, -.004], [.0084, -.003], [.0084, .003], [.0070, .004], [.0001, .0045]], 14, { A: [0, 1, 0], B: [1, 0, 0], C: [0, 0, 1], z: st(MESSING, .4) }); for (let i = 0; i < 5; i++) { const a = i / 5, b = (i + 1) / 5, p = t => [.002 - .030 * t, .137 - .030 * t * t - .02 * t, .036 + .014 * Math.sin(t * 5)]; rohr(G, p(a), p(b), .0030, st(LEINEN, 0, .8), 6); }
  const a = [[0, .020, -.052], [0, -.004, -.060], [0, -.024, -.056]]; for (let i = 0; i < 2; i++) rohr(S, a[i], a[i + 1], .0034, st(STAHL, .5), 8, .0028); return { stahl: S, gewand: G }; }

/* Die Gebetsschnur: zwei Stränge kleiner Perlen, unten drei große und ein Kreuz. Hängt vom Ursprung nach unten */
function schnur() {
  const G = new Netz(8192), S = new Netz(1024), perle = (p, r, d = .35) => dreh(G, [p[0], p[1] - r, p[2]], [0, .15, .5, .85, 1].map(t => [Math.max(.0001, Math.sin(t * Math.PI) * r), (1 - Math.cos(t * Math.PI)) * r]), 8, { uvs: 1, z: () => [0, 1, 0, d, 0, .5, LEDER, 0] }); const bogen = (t, v) => [v * .020 * Math.max(0, Math.sin(t * 3.1416)) ** .8, -.112 * t, v * .004 * Math.sin(t * 6.3)];
  for (const v of [-1, 1]) for (let i = 1; i < 11; i++) perle(bogen(i / 11, v), .0046, .2 + .3 * (i % 3) / 3); for (const v of [-1, 1]) for (let i = 0; i < 6; i++) rohr(G, bogen(i / 6, v), bogen((i + 1) / 6, v), .0009, st(LEINEN, 0, .7), 4); perle([0, -.114, 0], .0066); for (const y of [-.128, -.137, -.146]) perle([0, y, 0], .0044, .5); rohr(G, [0, -.112, 0], [0, -.158, 0], .0009, st(LEINEN, 0, .7), 4);
  for (const [h, c] of [[[.0026, .0165, .0018], [0, -.172, 0]], [[.0105, .0026, .0018], [0, -.166, 0]]]) block(S, { h, c, r: .0006, ecke: .0003, rau: .0002, rf: 40, bruch: 0, zelle: .02, uvs: 5, moos: 0, ton: .5, id: .3, sonder: MESSING }); return { stahl: S, gewand: G }; }
/* Alle Teile: { kranz, gestell, schnur }, je { stahl, gewand } */
export const rosenkranzBauen = () => ({ kranz: { stahl: kranzNetz() }, gestell: gestell(), schnur: schnur() });
/* Lage des Kranzes und der Schnur im Modellraum, für ein Stück, das irgendwo liegt */
export const KRANZORT = ACHSE, SCHNURORT = [-.044, .060, -.022];

const ROLLT = .25; // so weit kommt die linke Hand von der Seite unter den Schaft
const ELL_R = V(.36, -.46, .04), ELL_L = V(.38, -.50, -.02), HUEFTE = [V(.118, -.205, -.375), E(.055, .085, -.05)], ZIEL = [V(.012, -.150, -.345), E(.045, .012, 0)], LADEN = [V(.060, -.225, -.330), E(.62, .34, .30)], RENNT = [V(.15, -.27, -.32), E(-.42, .62, .18)];
export class Kranz {
  constructor(held = null) { this.held = held; this.da = false; this.weg = 1; this.neu(); for (const k of ['b', 'k', 'p', 'hl', 'al', 'hr', 'ar']) this[k] = new T.Matrix4(); }
  neu() { this.geladen = KRANZ.laeufe; this.pulver = KRANZ.lose; this.heiss = 0; /* bis der nächste Lauf oben steht */ this.lade = 0; this.laedt = false; this.zielt = false; this.z = 0; this.ruck = 0; this.dreht = this.soll = 0; this.schuss = null; this.klickt = false; this.lad = 0; this.renn = 0; /* von außen: Vor ihm steht ein lebender Mensch */ this.gesenkt = false; this.pend = { x: 0, z: 0, vx: 0, vz: 0 }; this.fort = 0; }
  get flink() { return !!this.held?.darf('pulvermeister'); }
  get jeLauf() { return KRANZ.laden * (this.flink ? WIRKT.flink.legt : 1); }
  get bereit() { return this.da && this.weg < .25 && this.heiss <= 0 && this.lad < .35; }
  get streu() { return misch(...KRANZ.streu, this.z) * (this.held?.darf('ruhigehand') ? .45 : 1); }
  /* Ergebnis: Hat er angenommen? Ist er leer, wird nachgeladen; lädt er gerade, hört er damit auf */
  druck() { if (!this.da || this.weg >= .25) return false; if (!this.geladen) { if (this.laedt) return false; this.klickt = !this.lade_(); return true; } if (this.laedt) { this.laedt = false; return false; } if (!this.bereit) return false; this.geladen--; this.heiss = KRANZ.takt; this.ruck = 1; this.schuss = { nr: KRANZ.laeufe - this.geladen }; this.soll += Math.PI / 3; return true; }
  los() {}
  absetzen() { this.zielt = false; }
  lade_() { if (this.laedt || !this.da || this.geladen >= KRANZ.laeufe || this.pulver < 1) return false; this.laedt = true; this.lade = this.jeLauf + .25; return true; }
  nachladen() { return this.lade_(); }
  schritt(dt, kam, gang, tempo, zeit, an, w) { // w: die rechte Waffenhand, von ihr kommt das Nachziehen hinter der Maus
    const nah = r => 1 - Math.exp(-dt * r); this.heiss = Math.max(0, this.heiss - dt); this.fertig = false; if (this.laedt) { if (!an || this.pulver < 1) this.laedt = false; else if ((this.lade -= dt) <= 0) { this.geladen++; this.pulver--; this.soll += Math.PI / 3; this.lade = this.jeLauf; this.gestopft = true; if (this.geladen >= KRANZ.laeufe || this.pulver < 1) { this.laedt = false; this.fertig = true; } } }
    this.weg += ((an && this.da ? 0 : 1) - this.weg) * nah(an ? 6 : 10); this.z += ((this.zielt && !this.laedt ? 1 : 0) - this.z) * nah(9); this.lad += ((this.laedt ? 1 : 0) - this.lad) * nah(this.laedt ? 7 : 9); this.renn += (((tempo > 4.2 || this.gesenkt) && !this.zielt && !this.laedt && this.heiss <= 0 ? 1 : 0) - this.renn) * nah(7); this.ruck *= Math.exp(-dt * 8.5); this.dreht += (this.soll - this.dreht) * nah(this.heiss > KRANZ.takt - .10 ? 0 : 15);
    const f = this.z, l = this.lad, g = klemm(tempo / 2.3) * (1 - .7 * f), rk = this.ruck * (1 - .35 * f), o = HUEFTE[0].clone().lerp(ZIEL[0], f).lerp(LADEN[0], l).lerp(RENNT[0], this.renn), q = HUEFTE[1].clone().slerp(ZIEL[1], f).slerp(LADEN[1], l).slerp(RENNT[1], this.renn); o.x += Math.sin(gang) * .010 * g + w.lagX * .13; o.y += -Math.abs(Math.cos(gang)) * .011 * g + .005 * g + Math.sin(zeit * 1.4) * .0026 * (1 - .6 * f) + w.lagY * .11 - this.weg * .50 + .030 * rk; o.z += .085 * rk; const stopft = l * Math.sin(Math.PI * klemm(1 - this.lade / this.jeLauf)); o.y -= .012 * stopft;
    q.premultiply(E(w.lagY * .5 + .34 * rk - .5 * this.weg, w.lagX * .7 - .03 * rk, Math.sin(gang + .5) * .012 * g)); const B = this.b.compose(o, q, EINS), dir = v => v.applyQuaternion(q); this.k.makeRotationZ(-this.dreht).setPosition(...ACHSE).premultiply(B);
    /* Rechte Hand am Griff. Die linke trägt vorn den Schaft, den Handrücken nach unten, die Finger rechts und den Daumen links an den Läufen; beim Laden holt sie Pulver und Kugel */
    const or = V(0, -.028, -.012).applyMatrix4(B), qr = lageAus(dir(V(0, .955, -.30)).toArray(), dir(V(-.12, -.25, -.96)).toArray()); this.hr.compose(or, qr, EINS); unterarm(or, qr, ELL_R, this.ar);
    const sp = v => V(-v.x, v.y, v.z), vorn = V(0, .0015, misch(-.225, -.375, stopft)).applyMatrix4(B), holt = l * (1 - stopft), ql = lageAus(sp(dir(V(0, 0, -1))).toArray(), sp(dir(V(Math.cos(ROLLT), Math.sin(ROLLT), 0))).toArray()), ol = sp(vorn).sub(V(SCHAFT[0], 0, SCHAFT[1]).applyQuaternion(ql)).lerp(V(.20, -.42, -.26), holt * .85); ql.slerp(E(.6, -.4, .5), holt * .5); this.hl.compose(ol, ql, EINS); unterarm(ol, ql, ELL_L, this.al); for (const M of [this.hl, this.al]) for (const i of [1, 2, 4, 8, 12]) M.elements[i] *= -1;
    /* Die Schnur pendelt */
    const P = this.pend, n = Math.max(1, Math.ceil(dt * 90)); for (let i = 0; i < n && dt; i++) { const e = dt / n; P.vx += (-P.x * 60 - P.vx * 2.4 + w.lagX * 26 + Math.sin(gang) * 5 * g) * e; P.vz += (-P.z * 60 - P.vz * 2.4 + rk * 30 + Math.cos(gang * 2) * 3 * g) * e; P.x += P.vx * e; P.z += P.vz * e; }
    for (const M of [this.b, this.k, this.hl, this.al, this.hr, this.ar]) M.premultiply(kam.matrixWorld); const ha = V(...SCHNURORT).applyMatrix4(this.b), k = kam.matrixWorld.elements, dreh = Math.atan2(k[8], k[10]); this.p.compose(ha, new T.Quaternion().setFromEuler(new T.Euler(klemm(P.z, -.9, .9), dreh, klemm(P.x, -.9, .9), 'YXZ')), EINS); }
  /* Wo die Mündung gerade ist */
  muendung(aus = V()) { return aus.set(0, ACHSE[1] + RING, ACHSE[2] - LAUF).applyMatrix4(this.b); }
  packen() { return { geladen: this.geladen, pulver: this.pulver }; }
  auspacken(d) { this.neu(); if (!d) return; this.geladen = klemm(d.geladen | 0, 0, KRANZ.laeufe); this.pulver = klemm(d.pulver | 0, 0, KRANZ.voll); }
}
