// Was der Büchsenmeister und das Fest hinterlassen haben: das vernagelte Tor mit der Leiter daneben, der Krater in der Auffahrt, Girlanden und Banner.
import * as P from './plan.js';
import { gelaende, FUNDE } from './welt.js';
import { WEHR, BRUNN, wehrboden } from './boeden.js';
import { rahmen, balken, bretter } from './bauteile.js';
import { ebene, holm } from './treppen.js';
import { dreh, block, flaeche } from './netz.js';
import { eck } from './bau.js';
import { stab } from './laterne.js';
import { blatt } from './blatt.js';
import { fuehrung, haspel } from './gitter.js';
import { misch, klemm, wuerfel } from './zufall.js';

const TOR = P.TORE[0], torwand = () => { const [a, b] = TOR.tunnel, u = [b[1] - a[1], b[0] - a[0]]; return rahmen([b[0], 0, -b[1]], [-u[0], -u[1]]); }; // s quer zur Einfahrt, n nach draußen
const leiterwand = () => rahmen([P.LEITER.wand[0], 0, -P.LEITER.wand[1]], P.LEITER.u);

/* Zwei Torflügel aus Bohlen, davor kreuz und quer vernagelte Bretter */
function tor(W) {
  const F = torwand(), b = TOR.breite / 2, y0 = TOR.yb, k = TOR.hoch - b, bogen = s => k + Math.sqrt(Math.max(0, b * b - s * s)), R = wuerfel(61), n = 16, w = 2 * b / n;
  for (let i = 0; i < n; i++) { const s = -b + (i + .5) * w; balken(W, F, s, y0 - .1, s, y0 + bogen(Math.min(Math.abs(s) + w * .4, b - .01)) + .05, w - .006, .07, -.42 + R.pm(.004), { r: .006, ton: .28, krumm: .002, bruch: 1, moos: .05, ohne: 0, zelle: .5 }); }
  for (const h of [.55, 1.75, 2.85]) for (const v of [-1, 1]) { const l = Math.min(b, h < k ? b : Math.sqrt(b * b - (h - k) ** 2)) - .08; block(W.netz('laterne'), { h: [l / 2 - .03, .045, .006], A: F.A, c: F.p(v * (l / 2 + .02), y0 + h, -.412), r: .003, bruch: 0, rau: .001 }); for (let i = 0; i < 6; i++) dreh(W.netz('laterne'), F.p(v * (.08 + (l - .12) * i / 5), y0 + h, -.408), [[.016, 0], [.014, .006], [.001, .012]], 6, { A: F.U, B: F.N, C: [0, 1, 0] }); }
  // Die Bretter reichen über die Öffnung bis auf die Mauer; jedes hat an beiden Enden Nägel, eines hängt nur noch an einem
  const bretter = [[-1.98, .42, 1.95, .60], [-1.92, 1.02, 2.02, .88], [-2.02, 1.30, 1.90, 1.62], [-1.95, 2.02, 1.98, 1.84], [-1.96, 2.30, 1.92, 2.72], [-1.88, .20, 1.96, 2.62], [-2.0, 2.42, 1.92, .36], [-1.75, 3.20, 1.80, 3.02], [-.95, 3.72, 1.20, 3.60]];
  bretter.forEach(([s0, u, s1, v], i) => { const q = .045 + (i > 4 && i < 7 ? .045 : 0) + (i === 6 ? .04 : 0) + R() * .004; balken(W, F, s0, y0 + u, s1, y0 + v, R.zw(.17, .25), .038, q, { r: .005, ton: .72, krumm: .02, bruch: 3, moos: 0, ohne: 0, zelle: .3 }); for (const [t, d] of [[.035, .04], [.045, -.05], [.96, .045], [.97, -.04]]) dreh(W.netz('laterne'), F.p(misch(s0, s1, t), y0 + misch(u, v, t) + d, q - .003), [[.013, 0], [.012, .006], [.001, .010]], 6, { A: F.U, B: F.N, C: [0, 1, 0] }); });
  balken(W, F, .55, y0 + 2.55, 1.25, y0 + .75, .20, .035, .13, { r: .005, ton: .8, krumm: .01, bruch: 3, moos: 0, ohne: 0 });
  // Schräge Stützen gegen das Tor
  for (const s of [-.85, .7]) { const p = F.p(s, 0, 1.75), g = gelaende(p[0], p[2]); holm(W, [p[0], g - .05, p[2]], F.p(s + .1, y0 + 1.72, .10), F.U, .15, .15, .35); }
}

/* Die Leiter des Büchsenmeisters und die Luke darüber */
function leiter(W) {
  const F = leiterwand(), L = P.LEITER, p = F.p(0, 0, L.fuss), y0 = gelaende(p[0], p[2]), y1 = L.oben, f = t => [misch(y0 - .04, y1 + .42, t), misch(L.fuss, .07, t)], R = wuerfel(5);
  for (const v of [-1, 1]) { const [a, b] = f(0), [c, d] = f(1); holm(W, F.p(v * .27, a, b), F.p(v * .215, c, d), F.U, .062, .075, .6); } const n = Math.round((y1 - y0) / .31); for (let i = 1; i <= n; i++) { const [y, q] = f(i * .31 / (y1 + .46 - y0)); if (y > y1 + .3) break; const r = .30 + R.pm(.012); stab(W, F.p(-r, y + R.pm(.008), q), F.p(r, y + R.pm(.008), q), .019, 7, 'holz'); }
  const l = -.55, r = .55, u = y1 - 1.12; eck(W.netz('holz'), [F.p(l, u, .012), F.p(r, u, .012), F.p(r, y1 - .06, .012), F.p(l, y1 - .06, .012)], F.N, [[0, 0], [1, 0], [1, 1], [0, 1]], [0, 0, 0, .5, 0, 0, 0, 0]); // dunkle Öffnung
  balken(W, F, l - .08, u - .06, l - .08, y1, .15, .10, .07, { ohne: 0 }); balken(W, F, r + .08, u - .06, r + .08, y1, .15, .10, .07, { ohne: 0 }); balken(W, F, l - .2, u - .10, r + .2, u - .10, .13, .16, .13, { ohne: 0 }); balken(W, F, l - .2, y1 + .02, r + .2, y1 + .02, .15, .12, .09, { ohne: 0 });
  const w = 2.2, a = F.p(l - .02, 0, .05), G = rahmen([a[0], 0, a[2]], [F.U[0] * Math.cos(w) + F.N[0] * Math.sin(w), F.U[2] * Math.cos(w) + F.N[2] * Math.sin(w)]); for (let i = 0; i < 5; i++) balken(W, G, .10 + i * .20, u + .02, .10 + i * .20, y1 - .08, .19, .03, .015, { ohne: 0, ton: .45, r: .004 }); // aufgeklappter Laden
}

/* Wagenrad, halb liegend */
function rad(W, c, X, Y, r) {
  const Z = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]], q = (w, R, z = 0) => [0, 1, 2].map(i => c[i] + (X[i] * Math.cos(w) + Y[i] * Math.sin(w)) * R + Z[i] * z); for (let i = 0; i < 12; i++) { if (i === 4) continue; const a = i / 12 * 6.2832, b = (i + 1) / 12 * 6.2832; holm(W, q(a, r), q(b, r), Z, .075, .09, .3); if (i % 5 !== 2) holm(W, q((a + b) / 2, .09), q((a + b) / 2, r - .02), Z, .045, .05, .4); }
  dreh(W.netz('holz'), q(0, 0, -.16), [[.001, 0], [.07, 0], [.10, .06], [.115, .16], [.10, .26], [.07, .32], [.001, .32]], 10, { A: X, B: Z, C: Y, uvs: 1, id: .4 });
}
/* Sprengkrater: die Mulde selbst liegt im Gelände (welt.js), hier kommt der Schutt dazu */
function krater(W) {
  const K = P.KRATER, R = wuerfel(1475), Z = -K.y, dir = () => { const a = R() * 6.2832, c = R.pm(.8), s = Math.sqrt(1 - c * c); return [s * Math.cos(a), c, s * Math.sin(a)]; }, lage = () => { const X = dir(); let Y = dir(); const d = X[0] * Y[0] + X[1] * Y[1] + X[2] * Y[2]; Y = Y.map((v, i) => v - X[i] * d); const l = Math.hypot(...Y); Y = Y.map(v => v / l); return [X, Y, [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]]]; };
  const stein = (x, z, g, drauf = 0) => { const ziegel = R() < .45, h = ziegel ? [.16 * g, .075 * g, .08 * g] : [g * R.zw(.12, .24), g * R.zw(.09, .17), g * R.zw(.10, .2)]; block(W.netz('stein'), { h, A: lage(), c: [x, gelaende(x, z) + Math.min(...h) * .6 + drauf, z], r: .02, ecke: .03, bruch: 4, bt: .06, rau: .014, rf: 7, zelle: .09, uvs: .9, moos: 0, ton: ziegel ? .12 : R(), id: R() }); };
  for (let i = 0; i < 95; i++) { const w = R() * 6.2832, r = K.r * (.35 + 1.25 * R() ** .7); stein(K.x + Math.cos(w) * r, Z + Math.sin(w) * r, R.zw(.35, 1.15)); }
  for (let i = 0; i < 70; i++) { const s = R(), q = R.pm(1), x = K.x + 2.0 + s * 2.4 + q * .3, z = Z + 1.6 * q + .6; stein(x, z, R.zw(.7, 1.9), (1 - Math.abs(q)) * (1 - Math.abs(s * 2 - 1)) * R() * 1.1); } // Haufen dahinter: Der Rückweg ist zu
  for (const [a, b, l, t] of [[-1.5, 1.4, 1.5, .4], [1.4, -1.5, 1.9, .15], [2.4, .2, 2.2, .7], [.6, 1.9, 1.3, .1], [2.9, 1.2, 1.7, .5]]) { const x = K.x + a, z = Z + b, y = gelaende(x, z), w = R() * 6.2832, c = Math.cos(t); holm(W, [x, y - .05, z], [x + Math.cos(w) * l * c, y + .08 + Math.sin(t) * l, z + Math.sin(w) * l * c], [0, 1, .1], .13, .12, .03); }
  rad(W, [K.x - 1.55, gelaende(K.x - 1.55, Z - .9) + .36, Z - .9], [.80, .52, .30], [-.42, .84, -.34], .56);
}

/* Tannengirlande zwischen zwei Punkten, mit Durchhang: dicht gebundene Zweige, die alle in eine Richtung liegen */
function girlande(W, a, b, hang, R, dick = .09) {
  const N = W.netz('tanne'), l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.ceil(l / .0125), T = [(b[0] - a[0]) / l, 0, (b[2] - a[2]) / l], S = [-T[2], 0, T[0]], p = t => [misch(a[0], b[0], t), misch(a[1], b[1], t) - hang * 4 * t * (1 - t), misch(a[2], b[2], t)];
  for (let i = 0; i < n; i++) { const t = (i + R()) / n, c = p(t), w = i * 2.4 + R(), o = [S[0] * Math.cos(w), Math.sin(w), S[2] * Math.cos(w)], v = R.zw(.9, 1.7), m = Math.hypot(1, v), e = [0, 1, 2].map(k => (o[k] + T[k] * v) / m), q = [e[1] * o[2] - e[2] * o[1], e[2] * o[0] - e[0] * o[2], e[0] * o[1] - e[1] * o[0]], ql = Math.hypot(...q), L = dick * R.zw(1.05, 1.7); blatt(N, c, e, q.map(k => k / ql), L, L * .62, [0, 0, 1, 1], { kn: R.zw(.1, .3), n0: o.map((k, j) => k + e[j] * .2), wind: .12, ton: R.zw(.2, .9), id: R() }); }
}
/* Schleife aus zwei Bändern, weiß und blau */
function schleife(W, F, s, y, n, R, l = .42) {
  for (const [v, blau] of [[-1, 0], [1, 1]]) { const id = R(), lang = l * R.zw(.8, 1.2), dr = R.pm(.5); flaeche(W.netz('schmuck'), 2, 7, (a, t) => { const w = (a - .5) * .052, c = Math.cos(dr * 3 * t + v * .5), u = v * (.02 + .11 * Math.sin(t * 1.7)); return F.p(s + u + w * c, y - lang * t, n + .02 + .03 * Math.sin(t * 5 + id * 6) + w * Math.sin(dr * 3 * t + v * .5)); }, { uv: (a, t) => [a, t * lang], z: (a, t) => [t, 1, 0, id, 0, blau, .3, t * .8] });
    flaeche(W.netz('schmuck'), 2, 8, (a, t) => { const w = t * 6.2832; return F.p(s + v * (.075 - .075 * Math.cos(w)), y + .045 * Math.sin(w) + .01, n + .035 + (a - .5) * .05); }, { uv: (a, t) => [a, t * .3], z: () => [0, .8, 0, id, 0, blau, .3, .05] }); }
}
/* Banner mit Rauten an einer Stange; hängt vor der Wand und hat unten zwei Zipfel */
function banner(W, F, s, y, b, h, R) {
  stab(W, F.p(s - b / 2 - .14, y + .03, .17), F.p(s + b / 2 + .14, y + .03, .17), .022, 8, 'holz'); for (const v of [-1, 1]) stab(W, F.p(s + v * b * .38, y + .03, 0), F.p(s + v * b * .38, y + .03, .18), .012, 6); const id = R(), k = R() * 6;
  flaeche(W.netz('schmuck'), 14, 22, (a, t) => { const x = (a - .5) * b, l = h * (1 - .13 * (1 - Math.abs(2 * a - 1)) * klemm(t * 3 - 2)); return F.p(s + x * (1 - .05 * t), y - l * t, .16 - .05 * t + (.018 + .030 * t) * Math.sin(a * 13 + k + t * 1.2) + .02 * Math.sin(a * 5 - k)); }, { uv: (a, t) => [a * b, t * h], z: (a, t) => [a, .7 + .3 * t, 0, id, t, klemm(h / 4), .5, t] });
}
const balkenSchraeg = (W, p, q, U) => holm(W, p, q, U, .026, .026, .4);
function fest(W) {
  const R = wuerfel(1514), G = P.WEHRGANG; WEHR.forEach((l, i) => { const F = ebene(l), n = Math.round(l.L / G.joch), j = l.L / n, q = G.tief + .11, y = s => wehrboden(i, s) + G.hoch + .24; for (let k = 0; k < n; k++) { const s0 = klemm(k * j, .1, l.L - .1), s1 = klemm((k + 1) * j, .1, l.L - .1); girlande(W, F.p(s0, y(s0), q), F.p(s1, y(s1), q), .26 + R.pm(.05), R); if (k) schleife(W, F, s0, y(s0) - .02, q + .03, R); } });
  { const l = WEHR[0], y0 = wehrboden(0, 0), a = l.p(.028, 1.68), F = rahmen([a[0], 0, -a[1]], [-l.n[0], l.n[1]]), d = (s0, s1) => balken(W, F, s0, y0, s1, y0 + 1.72, .13, .09, .06, { ohne: 0 }); bretter(W, F, .42, y0 + .04, .84, 1.66, .035, { brett: .168, ton: .6 }); d(.36, .36); d(1.32, 1.32); balken(W, F, .22, y0 + 1.77, 1.46, y0 + 1.77, .14, .11, .08, { ohne: 0 }); for (const h of [.35, 1.35]) block(W.netz('laterne'), { h: [.36, .028, .006], A: F.A, c: F.p(.80, y0 + h, .040), r: .003, bruch: 0, rau: .001 }); } // Tür in den Dachboden des Torwarthauses, durch die man vom Tor her kommt
  const T = torwand(), y0 = TOR.yb + TOR.hoch + .42; girlande(W, T.p(-2.15, y0 + .2, .10), T.p(0, y0 + .35, .14), .30, R, .15); girlande(W, T.p(0, y0 + .35, .14), T.p(1.95, y0 + .2, .10), .30, R, .15); for (const s of [-2.1, 0, 1.92]) schleife(W, T, s, y0 + (s ? .2 : .35), .14, R, .6);
  for (const f of FUNDE) if (f.art === 'essen') { const { h, tief, lang } = P.BRETT, D = [f.U, [0, 1, 0], f.N]; block(W.netz('holz'), { h: [lang / 2, .014, tief / 2], A: D, c: f.ort(0, h, tief / 2 + .035), r: .003, rau: .001, bruch: 1, ton: .5, moos: 0 }); for (const s of [-1, 1]) { block(W.netz('holz'), { h: [.018, .09, .016], A: D, c: f.ort(s * lang * .34, h - .10, .05), r: .003, bruch: 0, ton: .4, moos: 0 }); balkenSchraeg(W, f.ort(s * lang * .34, h - .18, .05), f.ort(s * lang * .34, h - .015, tief - .02), f.U); }
    flaeche(W.netz('schmuck'), 10, 6, (a, t) => { const x = (a - .5) * lang * .8, v = t * (tief + .16), k = v < tief ? 0 : v - tief; return f.ort(x, h + .0165 + (k ? -k : 0) + .002 * Math.sin(a * 17), Math.min(v, tief) + .04 + (k ? .006 + .012 * Math.sin(a * 14) * k * 6 : 0)); }, { uv: (a, t) => [a, t * .4], z: (a, t) => [t, 1, 0, .3, 0, 0, .3, 0] }); }
  /* Die Speisenliste, mit zwei Nägeln an die Mauer geheftet: 323 Ochsen */
  { const f = FUNDE[P.ZETTEL[0].fund], e = (a, h, n) => f.ort(a + .03, h, n), z = () => [.45, 1, 0, 0, 0, .5, 0, 0]; flaeche(W.netz('schmuck'), 3, 8, (a, t) => e((a - .5) * .24, 1.78 - .40 * t, .012 + .035 * t * t), { uv: (a, t) => [a, t], z: () => [0, 1, 0, 0, 0, 0, 0, 0] }); for (const a of [-.1, .1]) dreh(W.netz('laterne'), e(a, 1.765, .012), [[.007, 0], [.006, .006], [.001, .009]], 6, { A: [f.U, f.N, [0, 1, 0]] }); }
  for (const [o, u, s, y, b, h] of P.BANNER) banner(W, rahmen([o[0], 0, -o[1]], u), s, y, b, h, R);
}
/* Der Schöpfeimer vor dem Brunnenhaus: Dauben, zwei Reifen, ein Bügel und das aufgerollte Seil daneben. Trocken bis auf den Boden */
function eimer(W) { const E = P.EIMER, p = BRUNN.p(E.s, E.q), y = gelaende(p[0], -p[1]), o = [p[0], y, -p[1]], r = E.r, h = E.h; dreh(W.netz('holz'), o, [[r * .82, 0], [r, h], [r * .92, h], [r * .74, .05], [.001, .05]], 18, { uvs: .62, id: .3, z: (a, t) => [.16, 1, 0, Math.floor(t * 14) * .13 % 1, 0, .3, 0, 0] }); for (const t of [.16, .78]) dreh(W.netz('laterne'), [o[0], y + h * t, o[2]], [[r * (.82 + .18 * t) + .002, 0], [r * (.82 + .18 * t) + .007, .002], [r * (.82 + .18 * t) + .008, .026], [r * (.82 + .18 * t) + .003, .028]], 18); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI, b = (i + 1) / 10 * Math.PI, k = w => [o[0] + Math.cos(w) * r * .97, y + h - .03 + Math.sin(w) * r * .95, o[2] + Math.sin(w) * r * .35]; stab(W, k(a), k(b), .006, 5); } }
export function schauplatz(W) { if (W.grob) return; tor(W); leiter(W); krater(W); fest(W); fuehrung(W); haspel(W); eimer(W); }
