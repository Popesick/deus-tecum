// Zwei kleine Handlungen zu Beginn: die Leiter am Tor hinaufsteigen (und durch die Dachbodentür wieder zurück) und die Axt aus dem Pfosten ziehen.
import { LEITER, AEXTE, FUNDE, SEIL, amSeil, gelaende, hoehe } from './welt.js';
import { LIEGT } from './abgelegt.js';
import { klemm, sanft, misch } from './zufall.js';

export const STEIG = { t: -1, hoch: true, von: null, dunkel: 0, sprosse: 0 }; const SPROSSE = .31, TAKT = .27;
const N = LEITER.n, wand = [LEITER.fuss[0] - N[0] * LEITER.weit, LEITER.fuss[1] - N[1] * LEITER.weit], zurWand = Math.atan2(N[0], N[1]);
const schaut = (o, dx, dz) => { const d = Math.hypot(dx, dz) || 1; return (-Math.sin(o.dreh) * dx - Math.cos(o.dreh) * dz) / d; };
/* Was hier zu tun wäre: 'seil', 'hinauf', 'hinunter', 'axt', ein Fundstück, 'abgelegt' oder nichts. griff: das Stück, das gerade zu greifen ist */
export let griff = null;
export function anlass(o) {
  if (STEIG.t >= 0) return ''; if (amSeil(o) && !SEIL.gleich && (Math.hypot(SEIL.x - o.x, SEIL.z - o.z) < .8 || schaut(o, SEIL.x - o.x, SEIL.z - o.z) > .05)) return 'seil'; const f = LEITER.fuss, z = LEITER.ziel; let d = Math.hypot(o.x - f[0], o.z - f[1]); if (d < 1.7 && o.y < 7 && schaut(o, -N[0], -N[1]) > .15) return 'hinauf';
  griff = AEXTE.find(A => !A.da && Math.abs(o.y - A.boden) < 1 && (d = Math.hypot(o.x - A.x, o.z - A.z)) < 1.8 && (d < .6 || schaut(o, A.x - o.x, A.z - o.z) > .45)); if (griff) return 'axt';
  griff = null; let best = -9; for (const L of [FUNDE, LIEGT]) for (const A of L) { if (A.da || Math.abs(o.y - A.boden) > 1 || (d = Math.hypot(o.x - A.x, o.z - A.z)) > 1.7) continue; const b = d < .5 ? 1 : schaut(o, A.x - o.x, A.z - o.z); if (b > .35 && b - d * .35 > best) { best = b - d * .35; griff = A; } } if (griff) return griff.art;
  if (o.y > 8 && Math.hypot(o.x - z.x, o.z - z.z) < 1.2 && schaut(o, Math.sin(z.dreh), Math.cos(z.dreh)) > .4) return 'hinunter'; return ''; }
export function steigen(o, hoch) { Object.assign(STEIG, { t: 0, hoch, von: { x: o.x, z: o.z, y: o.y, dreh: o.dreh, neig: o.neig }, sprosse: 0 }); o.vx = o.vz = 0; }
const setz = (o, x, z, y, dreh) => Object.assign(o, { x, z, y, dreh, neig: 0, vx: 0, vz: 0 });
/* Ein Schritt der Bewegung; tritt() meldet jede Sprosse. Ergebnis: Steigt gerade jemand? */
export function steigSchritt(dt, o, tritt) {
  if (STEIG.t < 0) return false; const S = STEIG, alt = S.t; S.t += dt; const t = S.t;
  if (!S.hoch) { S.dunkel = sanft(0, .5, t) * (1 - sanft(1.0, 1.9, t)); if (alt < .75 && t >= .75) setz(o, LEITER.fuss[0] + N[0] * .9, LEITER.fuss[1] + N[1] * .9, gelaende(LEITER.fuss[0], LEITER.fuss[1]), zurWand + Math.PI); if (t > 1.9) { S.t = -1; S.dunkel = 0; } return true; }
  const y0 = gelaende(...LEITER.fuss), oben = LEITER.oben - 2.05, n = Math.round((oben - y0) / SPROSSE), T0 = .75, T1 = T0 + n * TAKT, SCHWARZ = T1 + .25;
  if (t < SCHWARZ) { const k = klemm((t - T0) / TAKT, 0, n), i = Math.floor(k), f = k - i, y = y0 + Math.min(n, i + sanft(.12, .88, f)) * SPROSSE, q = LEITER.weit * (1 - (y - y0) / (LEITER.oben - y0)) + .55, an = sanft(0, T0, t); if (i > S.sprosse) { S.sprosse = i; tritt?.(i); }
    let dr = zurWand - S.von.dreh; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); const seit = Math.sin(k * Math.PI) * .035 * klemm(k); if (t < T0 + .6) { o.dreh = S.von.dreh + dr * an; o.neig = misch(S.von.neig, .34, an); } else if (t > T1 - .9) o.neig += (0 - o.neig) * Math.min(1, dt * 4);
    o.x = misch(S.von.x, wand[0] + N[0] * q, an) - N[1] * seit; o.z = misch(S.von.z, wand[1] + N[1] * q, an) + N[0] * seit; o.y = misch(S.von.y, y, an); S.dunkel = sanft(T1 - .75, SCHWARZ, t); return true; }
  if (alt < SCHWARZ) { const z = LEITER.ziel; setz(o, z.x, z.z, hoehe(z.x, z.z, 11), z.dreh); } S.dunkel = 1 - sanft(SCHWARZ + .35, SCHWARZ + 1.6, t); if (t > SCHWARZ + 1.6) { S.t = -1; S.dunkel = 0; } return t < SCHWARZ + .7;
}
