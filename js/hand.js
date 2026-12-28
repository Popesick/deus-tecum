// Kastls rechte Hand mit der Axt: bloße Haut, Leinenmanschette, Samtärmel vom Festgewand. Modellraum in Metern: Stiel längs +y (Axtblatt oben), Handrücken nach +x, Knöchel nach vorn (-z), Unterarm nach hinten.
import { Netz, flaeche, dreh, block } from './netz.js';
import { haut, weich, ei } from './form.js';
import { rausch, klemm, sanft, misch } from './zufall.js';
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], plus = (a, b, f = 1) => a.map((v, i) => v + b[i] * f), minus = (a, b) => a.map((v, i) => v - b[i]), punkt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const HAUT = .1, LEINEN = .3, SAMT = .5, GOLD = .7, NAGEL = .84, ESCHE = 1, STAHL = .1, KLINGE = .7;

export const GELENK = [.0335, -.004, .074], ARM = norm([.13, -.40, .90]);
const Q1 = norm(kreuz(ARM, [1, 0, 0])), Q2 = norm(kreuz(Q1, ARM)), amArm = (l, w, r, breit = 1) => [0, 1, 2].map(k => GELENK[k] + ARM[k] * l + Q2[k] * Math.cos(w) * r * .92 + Q1[k] * Math.sin(w) * r * breit); // w = 0 zeigt zum Handrücken

/* Finger als Punktfolge Knöchel, Mittelgelenk, Endgelenk, Kuppe; dahinter die Halbmesser */
const FINGER = [[.0325, 1, 0], [.0112, 1.06, -.0015], [-.0105, 1.0, -.0005], [-.0308, .86, .003]].map(([y, g, z], i) => ({ p: [[.0350, y * 1.03, -.004 + z], [.0045 * g, y + (1 - i) * .0004, -.0385 * g + z], [-.0205, y * .97, -.0265 * g + z], [-.0262, y * .95, -.0085 + z]], r: [.0104, .0092, .0084, .0076].map(v => v * [1, 1.02, .98, .88][i]) }));
const DAUMEN = { p: [[.0265, .0170, .0640], [-.0040, .0420, .0400], [-.0345, .0420, .0165], [-.0455, .0315, -.0085]], r: [.0128, .0112, .0100, .0086] };
/* Leere Hand: Die Finger hängen locker, der kleine ist am stärksten gebeugt, der Daumen liegt daneben */
const LOCKER = FINGER.map(({ p: [K], r }, i) => { const p = [K], w = [.40, .50, .60, .74][i]; let a = w; for (const [l, d] of [[.0455, .50], [.0275, .38], [.0190, 0]]) { const q = p.at(-1), g = [1, 1.05, 1, .84][i]; p.push([q[0] - Math.sin(a) * l * g, q[1] + (1.4 - i) * .0012, q[2] - Math.cos(a) * l * g]); a += d; } return { p, r }; });
const LOCKER_D = { p: [[.0265, .0170, .0640], [.0040, .0420, .0400], [-.0085, .0475, .0105], [-.0150, .0445, -.0165]], r: DAUMEN.r };

const abstandBei = (FINGER, DAUMEN) => (x, y, z) => {
  const kap = (a, b, ra, rb) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2]; let t = (px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz); t = t < 0 ? 0 : t > 1 ? 1 : t; const dx = px - ux * t, dy = py - uy * t, dz = pz - uz * t; return Math.sqrt(dx * dx + dy * dy + dz * dz) - ra - (rb - ra) * t; }, kugel = (c, r) => Math.sqrt((x - c[0]) ** 2 + (y - c[1]) ** 2 + (z - c[2]) ** 2) - r;
  let d = 9, f = 9; for (let i = 0; i < 4; i++) { const { p, r } = FINGER[i], [K, M, D, T] = p, w = [.0325, .014 - i * .0088, .066]; d = weich(d, kap(w, K, .0118, .0108), .012); // Mittelhand
    f = Math.min(f, weich(weich(weich(kap(K, M, r[0], r[1]), kap(M, D, r[1], r[2]), .003), kap(D, T, r[2], r[3]), .003), kugel(M, r[1] * 1.10), .004)); }
  d = weich(d, ei(x, y, z, [.0215, -.0235, .040], [.0125, .0150, .027]), .012); d = weich(d, ei(x, y, z, [.0165, .0215, .047], [.0140, .0150, .025]), .012);
  { const { p, r } = DAUMEN, t = weich(weich(kap(p[0], p[1], r[0], r[1]), kap(p[1], p[2], r[1], r[2]), .004), weich(kap(p[2], p[3], r[2], r[3]), kugel(p[2], r[2] * 1.08), .003), .004); d = weich(d, t, .015); }
  { const a = [x - GELENK[0], y - GELENK[1], z - GELENK[2]], l = punkt(a, ARM), u = punkt(a, Q2), v = punkt(a, Q1), b = l < .03 ? 1 + (.03 - l) * 2 : 1, g = Math.max((Math.sqrt((u / .0195) ** 2 + (v / (.0268 * b)) ** 2) - 1) * .0195, l - .075, -.016 - l); d = weich(d, g, .022); d = weich(d, kugel([GELENK[0] + ARM[0] * .018 + Q2[0] * .012 + Q1[0] * -.016, GELENK[1] + ARM[1] * .018 + Q2[1] * .012 + Q1[1] * -.016, GELENK[2] + ARM[2] * .018 + Q2[2] * .012 + Q1[2] * -.016], .0085), .010); } // Handgelenk mit Ellenknöchel
  for (let i = 0; i < 4; i++) { const K = FINGER[i].p[0]; d = weich(d, kap([.0445, .004 - i * .0045, .062], [K[0] + .0088, K[1], K[2] + .006], .0016, .0026), .009); f = weich(f, kugel([K[0] + .0035, K[1], K[2] - .0015], .0092), .007); } // Sehnen und Knöchel
  return weich(d, f, .0065);
};

/* faust: um einen Griff geschlossen; sonst hängt sie leer herab */
export function handBauen(faust = true) {
  const F = faust ? FINGER : LOCKER, D = faust ? DAUMEN : LOCKER_D, GLIED = [...F, D], abstand = abstandBei(F, D);
  const G = new Netz(16384), A = new Netz(16384);
  const gelenke = GLIED.flatMap(g => [g.p[1], g.p[2]]);
  haut(G, abstand, [-.060, -.048, faust ? -.058 : -.108], [.064, .062, .118], .0021, (p, n) => { let falte = 0; for (const q of gelenke) { const a = minus(p, q), l = Math.hypot(...a); falte = Math.max(falte, sanft(.0165, .0085, l) * sanft(-.2, .7, punkt(n, norm([q[0] + .002, 0, q[2]])))); } let rot = falte; for (const { p: [K] } of F) rot = Math.max(rot, .8 * sanft(.020, .006, Math.hypot(p[0] - K[0] - .008, p[1] - K[1], p[2] - K[2]))); for (const g of GLIED) rot = Math.max(rot, .7 * sanft(.016, .005, Math.hypot(...minus(p, g.p[3])))); const innen = faust ? sanft(.030, .018, Math.hypot(p[0], p[2])) * sanft(.3, -.4, punkt(n, norm([p[0], 0, p[2]]))) : .55 * sanft(.012, -.004, p[0]) * sanft(-.03, .01, p[2]); return [p[1] * 9 + p[0] * 4, p[2] * 9 - p[0] * 6, falte, 1 - .75 * innen, rot, .5, 0, .5, HAUT, 0]; });
  // Nägel: gewölbte Plättchen auf der Rückseite der letzten Glieder
  for (const { p, r } of GLIED) { const ax = norm(minus(p[3], p[2])), ra = faust ? [p[3][0], 0, p[3][2]] : p === D.p ? [.2, .9, -.3] : [Math.cos(1.2), 0, -Math.sin(1.2)], aus = norm(minus(ra, ax.map(v => v * punkt(ra, ax)))), q = norm(kreuz(ax, aus)), R = r[3] * 1.0; flaeche(G, 6, 10, (s, t) => { const w = (t - .5) * 1.75 * (1 - .18 * Math.abs(2 * s - 1) ** 4), l = (s - .30) * R * 1.75; return [0, 1, 2].map(k => p[3][k] + ax[k] * l + (aus[k] * Math.cos(w) + q[k] * Math.sin(w)) * (R + .0006 - .0009 * (2 * t - 1) ** 4 - .0010 * s ** 4)); }, { uv: (s, t) => [t, s], z: s => [s, 1, 0, .5, 0, .5, NAGEL, 0] }); }
  // Hemd: gefältelte Leinenrüsche über dem Handgelenk
  const falten = (w, k) => Math.sin(w * 15 + 1.3 * Math.sin(w * 2 + k)) + .35 * Math.sin(w * 31 + k * 5); for (const [l0, l1, r0, r1, k] of [[-.002, .036, .0405, .0300, 0], [.008, .040, .0425, .0325, 2]]) flaeche(A, 10, 150, (s, t) => { const w = t * 6.28319, a = 1 - klemm(s), f = falten(w, k); return amArm(misch(l0, l1, s) + .0016 * a * f + .003 * Math.sin(w * 2 + k), w, misch(r0, r1, sanft(0, 1, s)) + .0026 * a * f, 1.14); }, { um: true, uv: (s, t) => [t * .22, s * .036], z: (s, t) => [1 - s, klemm(.75 + .30 * falten(t * 6.28319, k) - .25 * s), 0, k * .3, 0, .5, LEINEN, 0] });
  // Ärmel: Samt mit Granatapfelmuster, am Ellbogen weiter, mit Querfalten; goldene Borte am Saum
  const weit = l => misch(.0385, .0490, sanft(.02, .10, l)) + .020 * sanft(.08, .30, l) + .012 * sanft(.3, .55, l), falt = (l, w) => { const k = sanft(.03, .10, l); return k * (.0026 * Math.sin(l * 105 + 2.2 * Math.sin(w + .8) + 1.1 * Math.sin(w * 2.3)) * (.5 + .5 * Math.sin(w * 1.5 + l * 9)) + .0046 * rausch(l * 17, Math.cos(w) * 1.6, Math.sin(w) * 1.6 + 4)); };
  flaeche(A, 130, 84, (s, t) => { const l = .026 + s * .54, w = t * 6.28319; return amArm(l, w, weit(l) + falt(l, w), 1.12); }, { um: true, uv: (s, t) => [t * 4, (.026 + s * .54) / .118], z: (s, t) => { const l = .026 + s * .54, w = t * 6.28319; return [0, klemm(.72 + falt(l, w) * 90), 0, .3, s, .5, SAMT, 0]; } });
  flaeche(A, 1, 84, (s, t) => amArm(.0262 + .004 * s, t * 6.28319, misch(.0340, .0385, 1 - s), 1.12), { z: () => [0, .3, 0, .3, 0, .5, SAMT, 0] }); // Umschlag nach innen
  for (const [l, r, d] of [[.0300, .0398, .0062], [.0425, .0412, .0022]]) flaeche(A, 12, 96, (s, t) => { const w = t * 6.28319, a = s * 3.14159; return amArm(l - Math.cos(a) * d, w, r + .0012 * Math.sin(a) + .0004 * Math.sin(w * 60) * Math.sin(a), 1.12); }, { um: true, uv: (s, t) => [t * .26, (s - .5) * d * 2], z: () => [.4, 1, 0, .4, 0, .5, GOLD, 0] });
  for (let i = 0; i < 11; i++) { const l = .058 + i * .021, w = 1.02 + .04 * Math.sin(i), p = amArm(l, w, weit(l) + falt(l, w) + .0022, 1.12), n = norm(minus(p, amArm(l, 0, 0))), a = norm(kreuz(ARM, n)); dreh(A, p, [[.0001, -.0030], [.0030, -.0028], [.0044, -.0008], [.0046, .0008], [.0036, .0030], [.0016, .0042], [.0001, .0045]], 12, { A: a, B: n, C: kreuz(a, n), uvs: 1, z: s => [s, .5 + .5 * s, 0, .4, 0, .5, GOLD, 0] }); } // Knopfreihe
  return { haut: G, armgewand: A };
}

/* Derselbe Arm in der leichten Rüstung: Rüsche, darunter der gesteppte Ärmel vom Wams, darüber das Kettenhemd bis kurz vor das Handgelenk */
export function aermelGeruestet() {
  const A = new Netz(12288), K = new Netz(16384), RING = .0090, rueck = l => misch(.0365, .0560, sanft(.02, .16, l)) + .016 * sanft(.16, .5, l), falte = w => Math.sin(w * 15 + 1.3 * Math.sin(w * 2)) + .35 * Math.sin(w * 31);
  flaeche(A, 10, 150, (s, t) => { const w = t * 6.28319, a = 1 - klemm(s), f = falte(w); return amArm(misch(.002, .036, s) + .0013 * a * f, w, misch(.0380, .0300, sanft(0, 1, s)) + .0020 * a * f, 1.14); }, { um: true, uv: (s, t) => [t * .22, s * .036], z: (s, t) => [1 - s, klemm(.75 + .30 * falte(t * 6.28319) - .25 * s), 0, 0, 0, .5, LEINEN, 0] });
  const N = 22, stepp = t => 1 - Math.abs(((t * N) % 1) * 2 - 1) ** 4; flaeche(A, 40, 220, (s, t) => { const l = .022 + s * .20; return amArm(l, t * 6.28319, rueck(l) - .0045 + .0036 * stepp(t) * sanft(0, .05, s), 1.12); }, { um: true, uv: (s, t) => [t * .26, s * .20], z: (s, t) => [.2, .30 + .70 * stepp(t), 0, .5, 0, .5, LEINEN, 0] }); flaeche(A, 8, 96, (s, t) => { const a = s * 3.14159; return amArm(.0255 - Math.cos(a) * .0052, t * 6.28319, rueck(.0255) + .0022 * Math.sin(a), 1.12); }, { um: true, uv: (s, t) => [t * .26, s * .012], z: () => [.4, .9, 0, .4, 0, .5, .965, 0] });
  flaeche(K, 120, 90, (s, t) => { const l = .088 + s * .48, w = t * 6.28319, k = sanft(0, .10, s); return amArm(l - (s < .02 ? .0045 * Math.abs(Math.sin(w * 13)) : 0), w, rueck(l) + .0085 + k * (.0030 * Math.sin(l * 70 + 2 * Math.sin(w + .5)) * (.5 + .5 * Math.sin(w * 2 + l * 11)) + .0045 * rausch(l * 14, Math.cos(w) * 1.4, Math.sin(w) * 1.4 + 2)), 1.12); }, { um: true, uv: (s, t) => [Math.round(.40 / RING) * t, s * .48 / RING], z: (s, t) => [.35, .72 + .28 * sanft(0, .03, s), 0, .4, 0, .5, .52, 0] }); flaeche(K, 2, 90, (s, t) => amArm(.0875 + .004 * s, t * 6.28319, misch(rueck(.088) + .0085, rueck(.09) - .001, 1 - s), 1.12), { uv: (s, t) => [Math.round(.40 / RING) * t, s], z: () => [.2, .35, 0, .4, 0, .5, .52, 0] });
  return { armwams: A, armkette: K }; }

/* Einhändige Bartaxt mit Eschenstiel */
export const axtBauen = () => { const S = new Netz(4096), G = new Netz(4096); axt(S, G); return { stahl: S, gewand: G }; };
function axt(S, G) {
  const U = -.150, O = .500, KY = .452, bieg = y => .010 * Math.sin((y + .15) * 5.2) - .004, quer = y => [.0118 * (1 + .10 * sanft(-.08, -.14, y)), .0158 * (1 + .42 * sanft(-.095, -.145, y) - .06 * sanft(.1, .4, y))];
  flaeche(G, 90, 20, (s, t) => { const y = misch(U, O, s), [a, b] = quer(y), k = s < .012 ? Math.sqrt(klemm(s / .012, .02, 1)) : 1, w = t * 6.28319, q = v => Math.sign(v) * Math.abs(v) ** .82; return [q(Math.cos(w)) * a * k, y, bieg(y) - bieg(0) + q(Math.sin(w)) * b * k]; }, { um: true, uv: (s, t) => [t * .085, misch(U, O, s)], z: (s, t) => [0, 1 - .5 * sanft(.055, .0, Math.abs(misch(U, O, s))), 0, .5, 0, .5, ESCHE, 0] }); flaeche(G, 1, 20, (s, t) => { const [a, b] = quer(O), w = t * 6.28319; return [Math.cos(w) * a * s, O, bieg(O) - bieg(0) + Math.sin(w) * b * s]; }, { uv: (s, t) => [Math.cos(t * 6.28) * s * .012, Math.sin(t * 6.28) * s * .012], z: () => [1, .8, 0, .5, 0, .5, ESCHE, 0] });
  const Z0 = bieg(KY) - bieg(0), z = (k = 0, a = 1) => [k, a, 0, .4, 0, .5, KLINGE, 0];
  dreh(S, [0, KY, Z0], [[.0128, -.0300], [.0158, -.0300], [.0172, -.0270], [.0176, 0], [.0172, .0290], [.0158, .0320], [.0128, .0320]], 26, { A: [.92, 0, 0], C: [0, 0, 1.24], uvs: 9, z: s => z(s < .12 || s > .88 ? .8 : .1, .9) });
  block(S, { h: [.0125, .0235, .0135], c: [0, KY + .001, Z0 + .0285], r: .004, ecke: .0008, rau: .0004, rf: 60, bruch: 0, zelle: .006, uvs: 9, moos: 0, ton: .5, id: .3, sonder: STAHL });
  const oben = s => .0270 + .006 * s + .034 * s ** 3, unten = s => -.0250 - .004 * s - .072 * sanft(.18, 1, s) ** 1.25 - .010 * s ** 4, dick = s => misch(.0112, .0021, Math.min(1, s * 1.12) ** .62), SCH = [[.32, .0016], [.71, .0022], [.86, .0012], [.12, .0011]];
  const tief = (s, t) => { let e = .128 - .030 * Math.abs(2 * t - 1) ** 2.2; for (const [m, d] of SCH) e -= s > .97 ? d * Math.exp(-(((t - m) / .012) ** 2)) : 0; return .010 + s * e; };
  for (const v of [-1, 1]) { flaeche(S, 26, 40, (s, t) => { const q = s * .87, y = misch(unten(q), oben(q), t); return [v * dick(q) * (1 - .10 * Math.abs(2 * t - 1) ** 6), KY + y, Z0 - tief(q, t)]; }, { um: v < 0, uv: (s, t) => [s * .55 + .2, t * 1.1 + v], z: (s, t) => z(.12 + .5 * sanft(.045, 0, Math.min(t, 1 - t)), .75 + .25 * sanft(0, .25, s)) }); // Wange
    flaeche(S, 4, 90, (s, t) => { const q = .87 + .13 * s, y = misch(unten(q), oben(q), t); return [v * misch(dick(.87), .00015, klemm(s)) * (1 - .10 * Math.abs(2 * t - 1) ** 6), KY + y, Z0 - tief(q, t)]; }, { um: v < 0, uv: (s, t) => [s * .10 + .7, t * 1.1 + v], z: () => z(.95) }); } // geschliffene Schneide
  for (const v of [0, 1]) flaeche(S, 26, 4, (s, t) => { const q = klemm(s), x = misch(-1, 1, t) * (q > .87 ? misch(dick(.87), .00015, (q - .87) / .13) : dick(q)) * .90, y = (v ? oben : unten)(q); return [x, KY + y + (v ? 1 : -1) * .0012 * (1 - (2 * t - 1) ** 2), Z0 - tief(q, v)]; }, { um: !v, uv: (s, t) => [s * .5, t * .05], z: () => z(.75) });
}
