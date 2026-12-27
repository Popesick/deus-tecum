// Das Fallgitter im Haupttor: Eichenbalken mit Eisenspitzen. Es hängt im Gewölbe, stürzt hinter dem Fliehenden herab und bleibt unten.
import { GITTER, SEIL, hoehe } from './welt.js';
import * as P from './plan.js';
import { Netz, block, dreh } from './netz.js';
import { oeffnung } from './bau.js';
import { holm } from './treppen.js';
import { stab } from './laterne.js';
import { klemm } from './zufall.js';
const E = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], breit = P.TORE[P.GITTER.tor].breite;
/* Für sich allein gebaut: Ursprung unten in der Mitte, x quer zum Gang, z in die Burg hinein */
export function gitterBauen() {
  const W = { netze: {}, netz: n => W.netze[n] || (W.netze[n] = new Netz(2048)) }, H = P.GITTER.hoch, n = 10, w = (breit - .16) / (n - 1), S = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * w), y = [.62, 1.16, 1.70, 2.24, 2.78, 3.32, 3.86, 4.28];
  S.forEach((s, i) => { block(W.netz('holz'), { h: [.047, (H - .22) / 2, .040], A: E, c: [s, .22 + (H - .22) / 2, -.03], r: .010, ecke: .004, rau: .004, rf: 3, bruch: 2, bt: .02, zelle: .5, maser: 1, uvs: .62, moos: .08, ton: .30 + .10 * ((i * 7) % 4) / 3, id: .11 + i * .083, saat: 8600 + i });
    dreh(W.netz('laterne'), [s, .24, -.03], [[.052, .10], [.054, .02], [.046, -.02], [.026, -.13], [.004, -.225]], 8); });
  y.forEach((h, k) => { block(W.netz('holz'), { h: [breit / 2 - .02, .046, .032], A: E, c: [0, h, .042], r: .008, ecke: .004, rau: .004, rf: 3, bruch: 2, bt: .016, zelle: .5, maser: 0, uvs: .62, moos: .05, ton: .34 + .05 * (k % 3), id: .2 + k * .09, saat: 8640 + k });
    for (const s of S) dreh(W.netz('laterne'), [s, h, .074], [[.017, 0], [.015, .007], [.001, .012]], 6, { A: [1, 0, 0], B: [0, 0, 1], C: [0, 1, 0] }); });
  block(W.netz('laterne'), { h: [breit / 2 - .02, .030, .005], A: E, c: [0, .40, -.076], r: .002, bruch: 0, rau: .001 }); return W;
}
/* Führung: je zwei Pfosten links und rechts an der Wand, oben laufen sie als Rippen übers Gewölbe. Dazwischen ein dunkler Schlitz, in dem das Gitter hängt */
export function fuehrung(W) {
  const { x, z, y, u, q } = GITTER, T = P.TORE[P.GITTER.tor], B = oeffnung({ s: 0, y: 0, b: breit, h: T.hoch, stich: breit * .44 }).umriss.filter(p => p[1] > .01), ort = (s, h, n) => [x + q[0] * s + u[0] * n, y + h, z + q[1] * s + u[1] * n], U = [u[0], 0, u[1]];
  const R = B.map(([s, h]) => { const l = Math.hypot(s, h - 2.2) || 1; return [s - s / l * .035, h - (h > 2.6 ? (h - 2.2) / l * .035 : 0)]; }), L = [[R[0][0], -.05], ...R, [R[R.length - 1][0], -.05]];
  for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < .02) continue; const X = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], ax = [q[0] * X[0], X[1], q[1] * X[0]], qu = [q[0] * -X[1], X[0], q[1] * -X[1]], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    for (const n of [-.155, .155]) block(W.netz('holz'), { h: [d / 2 + (i > 1 && i < L.length - 1 ? .012 : 0), .055, .055], A: [ax, qu, U], c: ort(m[0], m[1], n), r: .010, ecke: .003, rau: .004, rf: 3, bruch: 1, bt: .015, zelle: W.grob ? 9 : .5, maser: 0, uvs: .62, moos: .12, ton: .28, id: .3 + n + (d > 1 ? i * .07 : .2) });
    block(W.netz('laterne'), { h: [d / 2 + .01, .012, .11], A: [ax, qu, U], c: ort(m[0], m[1], 0), r: .002, bruch: 0, rau: 0, zelle: 9, ton: 0 }); }
}

/* Die Haspel: zwei Pfosten an der Wand, dazwischen die Trommel, ein Kreuz aus vier Griffen und ein Zahnrad mit Sperrklinke. Von der Trommel läuft das Seil straff über eine Rolle zum Gitter hinauf. */
const amGang = (s, h, w) => { const [x, z] = GITTER.ort(s, w); return [x, SEIL.y + h, z]; }, SL = P.SEIL, WAND = breit / 2, RT = .098, VORN = SL.q + RT + .012, HANF = () => [.5, 1, 0, .4, 0, 1, 0, 0]; // VORN: Dort läuft das Seil von der Trommel ab
export function haspel(W) {
  const U = [GITTER.u[0], 0, GITTER.u[1]], N = [GITTER.q[0], 0, GITTER.q[1]], X = (a, h, w = SL.q) => amGang(SL.s + a, h, w), H = SL.trommel; for (const v of [-1, 1]) { holm(W, X(v * .43, -.06), X(v * .43, H + .30), N, .13, .15, .30); holm(W, X(v * .43, H + .16, SL.q), X(v * .43, H + .16, -WAND - .02), [0, 1, 0], .10, .10, .34); holm(W, X(v * .43, .10, SL.q + .02), X(v * .43, .10, -WAND - .02), [0, 1, 0], .10, .10, .28); }
  dreh(W.netz('holz'), X(-.36, H), [[.03, 0], [RT + .055, 0], [RT + .055, .035], [RT, .045], [RT, .675], [RT + .055, .685], [RT + .055, .72], [.03, .72]], 16, { A: [0, 1, 0], B: U, C: N, uvs: .8, id: .3 }); stab(W, X(-.64, H), X(.70, H), .021, 8);
  for (let k = 0; k < 4; k++) { const a = .35 + k * Math.PI / 2, e = [Math.sin(a) * .34, Math.cos(a) * .34]; stab(W, X(-.60, H), X(-.60, H + e[1], SL.q + e[0]), .017, 7, 'holz'); } dreh(W.netz('laterne'), X(-.625, H), [[.001, 0], [.05, 0], [.05, .05], [.001, .05]], 10, { A: [0, 1, 0], B: U, C: N });
  dreh(W.netz('laterne'), X(.50, H), [[.02, 0], [.125, 0], [.125, .022], [.02, .022]], 28, { A: [0, 1, 0], B: U, C: N, fn: (p, w) => { const l = Math.hypot(p[0], p[2]); if (l > .1) { const z = 1 - .16 * ((w / 6.28319 * 14) % 1); p[0] *= z; p[2] *= z; } return p; } }); stab(W, X(.511, H + .27, SL.q + .10), X(.511, H + .085, SL.q + .085), .011, 6); // Zahnrad und Klinke
  if (!W.grob) for (let i = 0; i < 17; i++) { let v = null; for (let k = 0; k <= 12; k++) { const a = k / 12 * 6.28319, q = X(-.23 + i * .026 + k * .0021, H + Math.sin(a) * (RT + .011), SL.q + Math.cos(a) * (RT + .011)); if (v) stab(W, v, q, .0125, 5, 'holz', HANF); v = q; } }
  { const o = X(0, SL.rolle, VORN - .06), h = [-WAND - .02, -.02]; for (const v of [-.05, .05]) stab(W, X(v, SL.rolle + .02, h[0]), X(v, SL.rolle, VORN), .012, 6); dreh(W.netz('holz'), X(-.026, SL.rolle, VORN - .062), [[.001, 0], [.062, 0], [.050, .026], [.062, .052], [.001, .052]], 14, { A: [0, 1, 0], B: U, C: N, uvs: 1, id: .6 }); stab(W, X(-.07, SL.rolle, VORN - .062), X(.07, SL.rolle, VORN - .062), .010, 6); }
}
/* Das Seil in drei Teilen, jeder mit dem Punkt, an dem er festgehalten wird: hinab zur Trommel (oben fest), hinüber zum Gitter (am Schlitz fest), und der Stumpf, der übrig bleibt */
export function seilBauen() {
  const auf = amGang(SL.s, SL.rolle, VORN), ab = amGang(SL.s, SL.trommel, VORN), quer0 = amGang(SL.s, SL.rolle + .062, VORN - .062), schlitz = amGang(.16, SL.rolle + .60, SL.q + .34), neu = () => { const W = { netze: {}, netz: n => W.netze[n] || (W.netze[n] = new Netz(512)) }; return W; };
  const zieh = (L, o, r = .0135) => { const W = neu(), M = L.map(p => p.map((v, i) => v - o[i])); for (let i = 1; i < M.length; i++) stab(W, M[i - 1], M[i], r, 7, 'holz', HANF); return W; }, stufen = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a.map((v, k) => v + (b[k] - v) * i / n));
  const c = Array.from({ length: 9 }, (_, i) => { const t = i / 8; return amGang(SL.s + .05 * t, SL.trommel + .30 * Math.sin(t * 2.5) - .10 * t * t, VORN + .17 * t); }); return { ab: { o: auf, W: zieh(stufen(auf, ab, 5), auf) }, quer: { o: schlitz, W: zieh([auf, quer0, ...stufen(quer0, schlitz, 3).slice(1)], schlitz) }, stumpf: { o: ab, W: zieh(c, ab, .0125) } };
}
/* Wie viel vom Seil noch zu sehen ist: Nach dem Schnitt schnellt es hinauf und verschwindet im Schlitz */
export const seilLage = () => { const t = SEIL.da ? 0 : SEIL.t; return { ab: 1 - klemm(t / .13), quer: 1 - klemm((t - .09) / .16), stumpf: SEIL.da ? 0 : 1 }; };
export const hebeGitter = () => { Object.assign(GITTER, { h: P.GITTER.offen, v: 0, los: false, bebt: 0 }); Object.assign(SEIL, { da: true, t: 0, gleich: 0 }); };
/* Das Seil ist durch: Das Gitter fällt */
export const kappeSeil = () => { if (!SEIL.da || GITTER.los) return false; Object.assign(SEIL, { da: false, t: 0, gleich: 0 }); loseGitter(); return true; };
export const loseGitter = () => { if (GITTER.los) return; GITTER.los = true; GITTER.v = -1.4; };
/* Ein Schritt. Ergebnis: 'schlaegt' in dem Augenblick, in dem es aufschlägt, sonst, ob es sich bewegt hat */
export function gitterSchritt(dt) { const G = GITTER, alt = G.h; if (!SEIL.da) SEIL.t += dt; G.bebt *= Math.exp(-dt * 9); if (!G.los || (G.h <= 0 && G.bebt < .02)) return false; if (G.h > 0) { G.v -= 9.8 * dt; G.h += G.v * dt; if (G.h <= 0) { G.h = 0; G.v = 0; G.bebt = 1; return 'schlaegt'; } } return G.h !== alt || G.bebt > .02; }
/* Lage als 4×4-Matrix; nach dem Aufschlag und unter den Stößen der Toten zittert es */
export function gitterLage(m, t) { const { x, z, y, u, q, h, bebt } = GITTER, a = bebt * .012 * Math.sin(t * 61), b = bebt * .016 * Math.sin(t * 47 + 1); return m.set(q[0], 0, u[0], x + u[0] * b, 0, 1, 0, y + h + Math.abs(a) * .5, q[1], 0, u[1], z + u[1] * b, 0, 0, 0, 1); }
