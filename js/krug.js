// Der Donnerkrug: ein Tontopf voll Pulver und Nägel. Anzünden, werfen, wegschauen, in dieser Reihenfolge. Hier stehen das Netz, der Wurf aus der rechten Hand und der Flug. Was der Knall anrichtet, rechnet js/pulver.js.
// Modellraum: Der Krug steht im Ursprung auf y = 0, die Hand umfasst ihn in Höhe seiner Mitte.
import * as T from '../lib/three.module.js';
import { Netz, flaeche, dreh } from './netz.js';
import { hoehe, geht } from './welt.js';
import { klemm, sanft } from './zufall.js';
import { unterarm, lageAus } from './schlag.js';
const V = (...a) => new T.Vector3(...a), EINS = V(1, 1, 1), LEINEN = .3, LEDER = .965;
/* zahl: So viele passen an den Gürtel. brennt: Sekunden vom Anzünden bis zum Knall. v: Meter je Sekunde beim Loslassen. knall: wie KNALL in js/pulver.js */
export const DONNER = { zahl: 3, brennt: 2.35, v: 10.5, knall: { weit: 3.5, kern: 1.2, schaden: .62, tief: .30, tote: 7.5, stoss: 6, laerm: 20 } };
const LUNTE = [.012, .158, .004];
export function krugBauen() {
  const G = new Netz(4096), z = (k, a, d) => [k, a, 0, d, 0, .5, LEDER, 0]; dreh(G, [0, 0, 0], [[.0001, .002], [.030, 0], [.036, .004], [.052, .034], [.057, .060], [.052, .088], [.036, .108], [.0265, .116], [.0265, .124], [.0310, .128], [.0310, .134], [.0001, .136]], 28, { uvs: 1, fn: (q, w, s) => [q[0] * (1 + .012 * Math.sin(w * 2 + 1)), q[1], q[2] * (1 + .012 * Math.sin(w * 2 + 1))], z: s => z(.3 * Math.exp(-(((s * 40) % 1 - .5) ** 2) * 18), .95, .85) });
  /* Leinen über der Öffnung, mit Schnur festgebunden, daraus schaut die Lunte */
  flaeche(G, 10, 28, (s, t) => { const w = t * 6.28319, r = s < .5 ? s * 2 * .034 : .034 + (s - .5) * .010 + .0022 * Math.sin(w * 9) * (s - .5) * 2, y = s < .5 ? .1385 + .002 * Math.cos(s * 5) : .1385 - (s - .5) * .044; return [Math.cos(w) * r, y, Math.sin(w) * r]; }, { um: false, uv: (s, t) => [t * .2, s * .06], z: s => [0, .9 - .3 * Math.max(0, s - .5), 0, .8, 0, .5, LEINEN, 0] }); dreh(G, [0, .124, 0], [[.030, -.004], [.0365, -.003], [.0375, 0], [.0365, .003], [.030, .004]], 24, { uvs: 1, z: () => [.3, .8, 0, .2, 0, .5, LEINEN, 0] });
  dreh(G, [0, .136, 0], [[.0001, 0], [.0036, 0], [.0032, .024], [.0001, .025]], 7, { A: [1, 0, 0], B: [.42, .90, .14], C: [-.1, -.1, 1], uvs: 1, z: () => [0, .7, 0, .35, 0, .5, LEINEN, 0] }); return G; }

/* Der Wurf: Die rechte Hand kommt mit dem brennenden Krug herauf, holt neben dem Kopf aus und wirft */
const WEG = [[0, .20, -.62, -.30], [.34, .215, -.175, -.40], [.50, .235, -.055, -.33], [.64, .110, -.060, -.60], [.76, .050, -.200, -.58], [1.05, .14, -.66, -.38]], LOS = .62, ENDE = 1.0, ELL = V(.36, -.46, .06);
export class Wurf {
  constructor() { this.neu(); for (const k of ['k', 'hl', 'al', 'hr', 'ar']) this[k] = new T.Matrix4(); }
  neu() { this.t = -1; this.zuendet = this.wirft = false; }
  get an() { return this.t >= 0; } // Solange sind die Waffen unten
  get haelt() { return this.t >= 0 && this.t < LOS; }
  get weg() { return this.da_ ? 0 : 1; }
  beginne() { if (this.an) return false; this.t = 0; this.da_ = false; return true; }
  /* frei: Sind die Hände leer? */
  schritt(dt, kam, frei) { this.zuendet = this.wirft = false; if (this.t < 0) { this.da_ = false; return; } if (!this.da_) { if (!frei) return; this.da_ = true; } const war = this.t, t = this.t += dt; if (war < .22 && t >= .22) this.zuendet = true; if (war < LOS && t >= LOS) this.wirft = true; if (t >= ENDE) { this.t = -1; this.da_ = false; return; }
    let i = 0; while (i < WEG.length - 2 && t > WEG[i + 1][0]) i++; const [t0, ...a] = WEG[i], [t1, ...b] = WEG[i + 1], u = klemm((t - t0) / (t1 - t0)), f = i === 2 ? u * u : u * u * (3 - 2 * u), o = V(...a).lerp(V(...b), f), kipp = i < 2 ? .35 * sanft(.2, .5, t) : .35 - 1.25 * sanft(.50, .68, t), auf = V(-.10, Math.cos(kipp), Math.sin(kipp)).normalize(), q = lageAus(auf.toArray(), o.clone().sub(ELL).normalize().toArray());
    this.hr.compose(o, q, EINS); unterarm(o, q, ELL, this.ar); this.k.compose(o.clone().addScaledVector(auf, -.062).add(V(-.030, 0, -.018).applyQuaternion(q)), q, EINS); this.hl.makeTranslation(0, -9, 0); this.al.copy(this.hl); for (const M of [this.k, this.hr, this.ar, this.hl, this.al]) M.premultiply(kam.matrixWorld); }
  lunte(aus = V()) { return aus.set(...LUNTE).applyMatrix4(this.k); }
}

/* Krüge in der Luft und am Boden, bis sie hochgehen */
export class Kruege {
  constructor() { this.alle = []; }
  los(p, v, bis) { this.alle.push({ p: p.clone(), v: v.clone(), t: bis, w: 0, dw: 9, a: V(v.z, 0, -v.x).normalize(), liegt: false, klang: 0 }); }
  /* boden(p): er schlägt auf; knallt(k): die Lunte ist durch */
  schritt(dt, boden, knallt) { for (const k of this.alle) { let rest = dt; k.klang -= dt; while (rest > 0) { const e = Math.min(rest, 1 / 90); rest -= e; k.v.y -= 9.8 * e; const x = k.p.x + k.v.x * e, z = k.p.z + k.v.z * e, y = k.p.y + k.v.y * e, wand = (x, z) => !geht(x, z, k.p.y - .2, .05); if (wand(x, z)) { const vx = Math.hypot(k.v.x, k.v.z); if (wand(x, k.p.z)) k.v.x *= -.15; else k.p.x = x; if (wand(k.p.x, z)) k.v.z *= -.15; else k.p.z = z; if (vx > 2 && k.klang < 0) { boden(k.p, vx); k.klang = .15; } } else { k.p.x = x; k.p.z = z; }
        const g = hoehe(k.p.x, k.p.z, k.p.y + .35) + .055; if (y < g) { if (k.v.y < -1.6 && k.klang < 0) { boden(k.p, -k.v.y); k.klang = .12; } k.p.y = g; k.v.y = Math.abs(k.v.y) < 1 ? 0 : -k.v.y * .28; const b = Math.exp(-e * (k.v.y ? 2.5 : 3.4)); k.v.x *= b; k.v.z *= b; } else k.p.y = y; k.dw = Math.hypot(k.v.x, k.v.z) / .055 * .7; k.w += k.dw * e; } if ((k.t -= dt) <= 0) knallt(k); } this.alle = this.alle.filter(k => k.t > 0); }
  /* Lage fürs Bild: Er dreht sich um seine Mitte */
  lage(k, m) { const q = new T.Quaternion().setFromAxisAngle(k.a, k.w), o = V(0, -.06, 0).applyQuaternion(q).add(k.p); return m.compose(o, q, EINS); }
  lunte(k, aus = V()) { return aus.set(LUNTE[0], LUNTE[1] - .06, LUNTE[2]).applyAxisAngle(k.a, k.w).add(k.p); }
}
