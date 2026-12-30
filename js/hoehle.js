// Die Höhlen unter dem Brunnen: Verlauf, Körper und Orte. Kein DOM: Das Werkzeug werkzeuge/hoehle.mjs macht daraus daten/hoehle.bin, das Spiel liest dort Boden, Abstände und Bild.
// u nach Osten, v nach Süden, beides in Metern vom Brunnen aus; y über dem Nullpunkt wie überall. Die Höhlen liegen so tief, dass sie mit der Burg nirgends in Berührung kommen.
import { klemm, sanft, misch, fbm, rausch, wuerfel } from './zufall.js';

export const BRUNNEN = { x: -11.10, z: 56.45 }, GRUND = -62, DECKEL = -20; // Unterhalb von DECKEL gilt nur noch, was hier steht
export const inHoehle = y => y < DECKEL;
export const welt = (u, v) => ({ x: BRUNNEN.x + u, z: BRUNNEN.z + v });

/* ---- Der Verlauf ---- [u, v, Boden, halbe Breite, Höhe]; Räume mit eigenem r sind breiter als die Gänge zu ihnen */
export const KNOTEN = {
  schacht: [0, 0, 0, 3.5, 4.4, 1], a1: [7.5, 3.6, -.3, 1.45, 2.7], a2: [14.5, 1.6, -.9, 1.35, 2.5], lager1: [22.5, 5.2, -1.4, 3.5, 3.6, 1], a3: [30, 12, -2.2, 1.4, 2.4], namen: [32.5, 20, -2.6, 1.75, 3.1], a4: [29.5, 28, -3.1, 1.3, 2.2],
  lager2: [22, 34.5, -3.7, 4.0, 3.8, 1], a5: [13.5, 40, -4.2, 1.4, 2.4], lager3: [4, 41, -4.8, 3.7, 3.4, 1], a6: [-5, 37.5, -5.4, 1.35, 2.4], halle: [-17.5, 31, -6.2, 7.6, 8.2, 1], halle2: [-22, 26, -6.0, 5.2, 6.4, 1],
  a7: [-29, 35, -7.1, 1.5, 2.6], a8: [-36, 42, -8.2, 1.3, 2.3], lager5: [-34.5, 52, -9.4, 4.0, 3.8, 1], a9: [-26, 59.5, -10.2, 1.45, 2.8], glatt: [-18.5, 61.5, -10.8, 1.5, 3.1],
  /* Sackgassen */
  b1: [-12.5, 18, -5.8, 1.3, 2.3], lager4: [-9, 12.5, -5.5, 2.8, 2.8, 1], c1: [17.5, -7, -1.2, 1.3, 2.2], c2: [26, -12, -1.9, 1.9, 2.6, 1], d1: [32, 40, -4.1, 1.3, 2.3], d2: [37, 49.5, -4.9, 2.6, 3.6, 1], e1: [-31.5, 17, -5.6, 1.35, 2.3], e2: [-37.5, 9, -5.0, 1.6, 2.6, 1] };
export const GAENGE = [['schacht', 'a1'], ['a1', 'a2'], ['a2', 'lager1'], ['lager1', 'a3'], ['a3', 'namen'], ['namen', 'a4'], ['a4', 'lager2'], ['lager2', 'a5'], ['a5', 'lager3'], ['lager3', 'a6'], ['a6', 'halle'], ['halle', 'halle2'], ['halle', 'a7'], ['a7', 'a8'], ['a8', 'lager5'], ['lager5', 'a9'], ['a9', 'glatt'],
  ['halle2', 'b1'], ['b1', 'lager4'], ['a2', 'c1'], ['c1', 'c2'], ['lager2', 'd1'], ['d1', 'd2'], ['halle2', 'e1'], ['e1', 'e2']];
/* Was behauen ist: ein Gang von glatt nach Osten und dahinter die Halle mit den Ketten. u0, u1, v, halbe Breite, Boden, Höhe */
export const STOLLEN = { u0: -19.5, u1: -4, v: 61.5, halb: 1.45, y0: -10.8, y1: -13.2, h: 3.3 }, KERKER = { u0: -4, u1: 20, v: 61.5, halb: 9.5, y: -13.2, h: 12, schlund: { u: 12.5, v: 61.5, ru: 5.6, rv: 6.6 } };
export const PLATZ = n => { const k = KNOTEN[n], w = welt(k[0], k[1]); return { ...w, y: GRUND + k[2], r: k[3], h: k[4] }; };

/* Säulen, Zapfen und Blöcke: [u, v, Halbmesser unten, Höhe, Art] Art 0 vom Boden, 1 von der Decke, 2 durchgehend */
export const ZAPFEN = (() => { const l = [[-14, 27.5, 1.05, 9, 2], [-21.5, 34.5, .85, 9, 2], [-19.5, 23, .7, 7, 2], [-24.5, 30.5, .5, 3.2, 0], [-12.2, 34.6, .55, 2.4, 0]], r = wuerfel(61);
  const streu = (n, zahl, rand, gross) => { const [u, v, , w] = KNOTEN[n]; for (let i = 0, k = 0; i < zahl && k < 200; k++) { const a = r.zw(0, 6.283), q = r.zw(rand, .96) * w, p = [u + Math.cos(a) * q, v + Math.sin(a) * q], oben = r() < .5, b = r.zw(.10, .30) * gross; if (GAENGE.some(([A, B]) => nahAn(p, KNOTEN[A], KNOTEN[B]) < (oben ? .3 : 1.0) + b) || l.some(z => Math.hypot(z[0] - p[0], z[1] - p[1]) < .7 + b)) continue; l.push([...p, b, b * r.zw(3.2, 6.5), +oben]); i++; } };
  streu('halle', 16, .35, 1.5); streu('halle2', 9, .4, 1.2); streu('d2', 9, .35, 1.1); streu('lager5', 6, .7, .9); streu('lager3', 5, .75, .8); streu('lager2', 5, .8, .8); streu('e2', 4, .5, .8); streu('c2', 3, .5, .7); return l; })();
function nahAn(p, a, b) { const x = b[0] - a[0], y = b[1] - a[1], t = klemm(((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y)); return Math.hypot(p[0] - a[0] - x * t, p[1] - a[1] - y * t); }

/* ---- Der Körper ---- Abstand zum Fels: in der Luft positiv, im Gestein negativ */
const G = GAENGE.map(([a, b]) => { const A = KNOTEN[a], B = KNOTEN[b], x = B[0] - A[0], y = B[1] - A[1]; return { A, B, x, y, l2: x * x + y * y, L: Math.hypot(x, y), ra: A[5] ? Math.min(1.5, A[3]) : A[3], rb: B[5] ? Math.min(1.5, B[3]) : B[3], ha: A[5] ? Math.min(2.7, A[4]) : A[4], hb: B[5] ? Math.min(2.7, B[4]) : B[4] }; }), R = Object.values(KNOTEN).filter(k => k[5]);
const weich = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k * .25; };
/* Gänge schlängeln sich: Die Mitte weicht quer aus, an den Enden nicht */
const biegung = (g, t) => Math.sin(t * Math.PI) * (.9 * Math.sin(g.A[0] * 1.7 + g.B[1] * .9 + t * 3.1)) * klemm(g.L / 9);
const quer = (g, u, v) => { const du = u - g.A[0], dv = v - g.A[1], t = klemm((du * g.x + dv * g.y) / g.l2), s = (du * -g.y + dv * g.x) / g.L - biegung(g, t), l = (du * g.x + dv * g.y) / g.L, vor = l < 0 ? -l : l > g.L ? l - g.L : 0; return { t, q: Math.hypot(s, vor) }; };
/* Bodenhöhe ohne Unebenheit: gewichtet nach Nähe */
export function flur(u, v) { let s = 0, w = 0; const nimm = (d, y) => { const g = Math.exp(-Math.max(d, -.6) * 1.9); s += g * y; w += g; }; for (const g of G) { const { t, q } = quer(g, u, v); if (q > 14) continue; nimm(q - misch(g.ra, g.rb, t), misch(g.A[2], g.B[2], sanft(0, 1, t))); } for (const k of R) nimm(Math.hypot(u - k[0], v - k[1]) - k[3], k[2]); { const S = STOLLEN, a = Math.max(S.u0 - u, u - S.u1, 0), b = Math.max(Math.abs(v - S.v) - S.halb, 0); if (a < 8 && b < 8) nimm(Math.hypot(a, b) - .4, misch(S.y0, S.y1, stufe(klemm((u - S.u0) / (S.u1 - S.u0))))); } return w ? s / w : -9; }
/* Der behauene Gang fällt in zwölf flachen Stufen */
const stufe = t => { const n = 12, x = klemm((t - .12) / .8) * n, i = Math.floor(x); return Math.min(1, (i + sanft(.82, 1, x - i)) / n); };
/* 0 im rohen Fels, 1 im behauenen Teil */
export const behauen = u => sanft(-20.4, -18.6, u);
const imBehauenen = (u, v) => u > STOLLEN.u0 - .4 && Math.abs(v - STOLLEN.v) < KERKER.halb + 2 && u < KERKER.u1 + 2 && v > 50;
export function boden(u, v) { if (imBehauenen(u, v)) { const S = STOLLEN, K = KERKER; if (u >= S.u1 - .02) return K.y + .025 * rausch(u * 1.3, 4, v * 1.3); return misch(S.y0, S.y1, stufe(klemm((u - S.u0) / (S.u1 - S.u0)))) + .02 * rausch(u * 1.7, 4, v * 1.7) + (1 - behauen(u)) * rauh(u, v); } return flur(u, v) + rauh(u, v); }
const rauh = (u, v) => .26 * fbm(u * .42, 3.3, v * .42, 3) + .07 * fbm(u * 1.9, 8.1, v * 1.9, 2);
const roehre = (q, y, b, f, h) => { const c = f + h * .40, r = y > c ? h * .60 : h * .62, k = Math.hypot(q / b, (y - c) / r); return (1 - k) * Math.min(b, r); };
/* hoch: y über GRUND */
export function luft(u, v, y) {
  let d = -9; for (const g of G) { const du = Math.max(Math.min(g.A[0], g.B[0]) - 5 - u, u - Math.max(g.A[0], g.B[0]) - 5), dv = Math.max(Math.min(g.A[1], g.B[1]) - 5 - v, v - Math.max(g.A[1], g.B[1]) - 5); if (du > 0 || dv > 0) continue; const { t, q } = quer(g, u, v), k = sanft(0, 1, t), e = 1 + .22 * Math.sin(t * g.L * .9 + g.A[0]); d = -weich(-d, -roehre(q, y, misch(g.ra, g.rb, k) * e, misch(g.A[2], g.B[2], k), misch(g.ha, g.hb, k)), .8); }
  for (const k of R) { const q = Math.hypot(u - k[0], v - k[1]); if (q < k[3] + 5) d = -weich(-d, -roehre(q, y, k[3], k[2], k[4]), 1.1); }
  { const q = Math.hypot(u, v); if (q < 5 && y > 2) d = -weich(-d, -(1.32 - q), .5); } // der Schacht
  if (d > -2.5) { const s = 1 - behauen(u) * (v > 50 ? 1 : 0); if (s > 0) { d += s * (.62 * fbm(u * .33, y * .42, v * .33, 3) + .20 * fbm(u * 1.15, y * 1.5, v * 1.15, 3) + .10 * Math.abs(rausch(u * .8, y * 2.6, v * .8)) - .03); } }
  if (imBehauenen(u, v)) { const S = STOLLEN, K = KERKER, b = Math.abs(v - S.v), f = boden(u, v), w = S.halb, hd = S.h - .55 * (b / w) ** 2; let g = Math.min(u - S.u0, S.u1 + .3 - u, w - b, f + hd - y); const kb = Math.min(u - K.u0, K.u1 - u, K.halb - b, K.y + K.h - .045 * b * b - y); g = Math.max(g, kb); g += .035 * rausch(u * 2.3, y * 2.3, v * 2.3) * 1.2; d = Math.max(d, g); }
  if (d < -1.2) return d; let f = boden(u, v); { const K = KERKER, s = K.schlund; if (imBehauenen(u, v)) { const k = Math.hypot((u - s.u) / s.ru, (v - s.v) / s.rv) + .07 * fbm(u * .7, 2, v * .7, 2); if (k < 1.5) { const tief = (k - 1) * 5.6; if (tief < 0) f = K.y - 30; d = Math.min(d, Math.max(y - f, Math.min(9, -tief))); return d; } } }
  for (const [zu, zv, r, h, art] of ZAPFEN) { const a = Math.abs(u - zu), b = Math.abs(v - zv); if (a > 2.6 || b > 2.6) continue; const q = Math.hypot(a, b), wel = 1 + .16 * Math.sin(y * 5 + zu * 3) + .25 * rausch(u * 1.6, y * 1.1, v * 1.6); if (art === 2) { const m = f + 2.6; d = Math.min(d, q - r * wel * (1 + .10 * (y - m) ** 2 * .6)); } else { const s = art ? decke(zu, zv) - y : y - f; if (s < h) d = Math.min(d, (q - r * wel * (1 - Math.max(0, s) / h) ** .8) * .92); } }
  return -weich(-d, -d, .001) < y - f ? d : -weich2(-d, -(y - f), .16); }
const weich2 = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.max(a, b) + h * h * k * .25; };
const DECKE = new Map(); function decke(u, v) { const n = u.toFixed(2) + ',' + v.toFixed(2); if (DECKE.has(n)) return DECKE.get(n); let y = flur(u, v) + 1; const l = ZAPFEN.splice(0); while (y < 6 && luft(u, v, y) > 0) y += .1; ZAPFEN.push(...l); DECKE.set(n, y + .15); return y + .15; }
export const bereit = () => { for (const [u, v, , , art] of ZAPFEN.slice()) if (art === 1) decke(u, v); };

/* ---- Was dort unten liegt ---- alles in u, v. stelle: was Kastl betrachtet, w: wohin es schaut; decken: [u, v, Richtung, 1: Wolle]; schild: [u, v, wohin er schaut] */
export const LAGER = {
  lager1: { stelle: [24.05, 3.70], w: 2.45, feuer: [22.0, 4.9], decke: [22.4, 7.15, .12] },
  lager2: { stelle: [20.35, 32.0], w: .75, feuer: [22.5, 33.9], decken: [[23.9, 31.6, 2.6, 1], [20.2, 35.0, 1.5], [24.0, 36.2, .3, 1]] },
  lager3: { stelle: [5.3, 39.1], w: 1.75, feuer: [4.1, 41.3], decken: [[6.0, 42.3, 2.9], [1.9, 40.1, 1.5]], schild: [2.75, 42.95, -1.45] },
  lager4: { stelle: [-9.35, 11.55], w: 1.2, decken: [[-7.7, 12.9, 1.35]] },
  halle: { feuer: [-17.3, 29.6], decken: [[-13.6, 31.4, 1.15], [-17.6, 32.6, .1, 1], [-21.6, 27.2, 1.9], [-23.4, 24.3, .7, 1], [-15.6, 34.9, 2.9]], schild: [-19.3, 31.4, .8] },
  lager5: { stelle: [-36.4, 50.9], w: .35, feuer: [-34.7, 52.0], decken: [[-36.0, 53.3, .75]], schild: [-32.75, 51.2, 3.05] },
};
/* Schrift im Fels: o in u, v und Höhe über dem Boden, w: Blickrichtung zur Wand. engel: Fuß des Reliefs an der Nordwand des Stollens; sein Schwert zeigt zur Kerkerhalle. buch: der Stein am Schlund */
export const STELLE = { spruch1: { o: [10.2, 2.8, 1.55], w: .88, breit: 1.25, hoch: .62 }, namen: { o: [32.6, 20.2, 1.42], w: .05, breit: 1.10, hoch: 1.65 }, spruch2: { o: [29.2, 27.8, 1.52], w: .72, breit: 1.35, hoch: .68 }, striche: { o: [26.2, -12.0, 1.35], w: -.35, breit: 1.9, hoch: 1.3 }, libera: { o: [-6.0, 61.4, 1.92], w: -Math.PI / 2, breit: 2.3, hoch: .46 }, engel: [-9.1, 60.05], buch: [5.75, 61.5] };
/* Wo die Verschollenen sind, vom Schacht aus gezählt. [u, v, Drehung (Blick zur Wand), Haltung, Lager] Sechzehn; der letzte ist der Älteste */
export const VERSCHOLLEN = [
  [19.75, 33.0, 0, 'kniet', 'lager2'], [24.6, 32.6, 0, 'steht', 'lager2'], [21.2, 36.6, 0, 'steht', 'lager2'], [25.2, 35.6, 0, 'kniet', 'lager2'],
  [6.6, 40.0, 0, 'steht', 'lager3'], [3.6, 38.6, 0, 'kniet', 'lager3'], [1.7, 41.6, 0, 'steht', 'lager3'], [5.0, 43.0, 0, 'kniet', 'lager3'],
  [-13.0, 32.3, 0, 'steht', 'halle'], [-17.6, 35.9, 0, 'kniet', 'halle'], [-23.6, 27.9, 0, 'steht', 'halle'], [-20.3, 24.5, 0, 'kniet', 'halle'],
  [-31.0, 36.0, 0, 'steht', 'gang'], [-36.6, 52.1, 0, 'steht', 'lager5'], [-34.9, 54.5, 0, 'kniet', 'lager5'], [-32.7, 53.4, 0, 'steht', 'lager5']];
/* Was im Weg steht: Kreise [u, v, Halbmesser] */
export const STEHT = [[24.05, 3.70, .34], [20.35, 32.0, .28], [5.3, 39.1, .32], [-9.35, 11.55, .34], [-36.4, 50.9, .30], [22.5, 33.9, .30], [4.1, 41.3, .28], [-17.3, 29.6, .42], [-34.7, 52.0, .28], [2.75, 42.95, .26], [-32.75, 51.2, .26], [5.75, 61.5, .55], [-9.6, 60.15, .32], [-9.0, 60.15, .34], [-8.3, 60.1, .22]];

/* ---- Was die Datei enthält ---- */
export const FELD = { s: .2, u0: -46, v0: -17, nu: 460, nv: 460 }; let H = null, A = null;
export function laden(puffer) { const n = new DataView(puffer).getUint32(0, true), k = JSON.parse(new TextDecoder().decode(new Uint8Array(puffer, 4, n))), at = o => 4 + n + o, z = FELD.nu * FELD.nv; if (k.boden !== undefined) { H = new Int16Array(puffer, at(k.boden), z); A = new Uint8Array(puffer, at(k.abstand), z); } return { ...k, teile: k.teile.map(t => ({ ...t, ort: new Uint16Array(puffer, at(t.o), t.n * 3), haut: new Uint8Array(puffer, at(t.h), t.n * 4), normal: new Int8Array(puffer, at(t.q), t.n * 4), netz: new Uint16Array(puffer, at(t.i), t.k) })) }; }
export const geladen = () => !!H;
const lies = (F, x, z) => { const a = klemm((x - BRUNNEN.x - FELD.u0) / FELD.s, 0, FELD.nu - 1.001), b = klemm((z - BRUNNEN.z - FELD.v0) / FELD.s, 0, FELD.nv - 1.001), i = a | 0, j = b | 0, s = a - i, t = b - j, q = j * FELD.nu + i; return (F[q] * (1 - s) + F[q + 1] * s) * (1 - t) + (F[q + FELD.nu] * (1 - s) + F[q + FELD.nu + 1] * s) * t; };
export const hoehe = (x, z) => H ? GRUND + lies(H, x, z) / 500 : GRUND;
/* Abstand zur Wand in Metern, höchstens 3; negativ: im Fels */
export const abstand = (x, z) => { if (!A) return 1; let d = lies(A, x, z) / 60 - 1.2; for (const [u, v, r] of STEHT) { const a = x - BRUNNEN.x - u, b = z - BRUNNEN.z - v; if (a > 1.5 || a < -1.5 || b > 1.5 || b < -1.5) continue; d = Math.min(d, Math.hypot(a, b) - r); } return d; };
/* In welchem Teil der Höhle ist man? */
export const wo = (x, z) => { const u = x - BRUNNEN.x, v = z - BRUNNEN.z; if (v > 50 && u > STOLLEN.u1 - .3) return 'kerker'; if (v > 55 && u > STOLLEN.u0 + .6) return 'stollen'; for (const n in KNOTEN) { const k = KNOTEN[n]; if (k[5] && Math.hypot(u - k[0], v - k[1]) < k[3] + .4) return n; } return 'gang'; };
