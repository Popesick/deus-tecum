// Das Fallgitter im Haupttor: Eichenbalken mit Eisenspitzen. Es hängt im Gewölbe, stürzt hinter dem Fliehenden herab und bleibt unten.
import { GITTER, hoehe } from './welt.js';
import * as P from './plan.js';
import { Netz, block, dreh } from './netz.js';
import { oeffnung } from './bau.js';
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

export const hebeGitter = () => { Object.assign(GITTER, { h: P.GITTER.offen, v: 0, los: false, bebt: 0 }); };
export const loseGitter = () => { if (GITTER.los) return; GITTER.los = true; GITTER.v = -1.4; };
/* Ein Schritt. Ergebnis: 'schlaegt' in dem Augenblick, in dem es aufschlägt, sonst, ob es sich bewegt hat */
export function gitterSchritt(dt) { const G = GITTER, alt = G.h; G.bebt *= Math.exp(-dt * 9); if (!G.los || (G.h <= 0 && G.bebt < .02)) return false; if (G.h > 0) { G.v -= 9.8 * dt; G.h += G.v * dt; if (G.h <= 0) { G.h = 0; G.v = 0; G.bebt = 1; return 'schlaegt'; } } return G.h !== alt || G.bebt > .02; }
/* Lage als 4×4-Matrix; nach dem Aufschlag und unter den Stößen der Toten zittert es */
export function gitterLage(m, t) { const { x, z, y, u, q, h, bebt } = GITTER, a = bebt * .012 * Math.sin(t * 61), b = bebt * .016 * Math.sin(t * 47 + 1); return m.set(q[0], 0, u[0], x + u[0] * b, 0, 1, 0, y + h + Math.abs(a) * .5, q[1], 0, u[1], z + u[1] * b, 0, 0, 0, 1); }
