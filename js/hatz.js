// Die Hatz: Im großen Hof warten viele. Erst stehen sie um das Feuer und lauschen, dann drehen sich alle Köpfe, und wer lebt, rennt über die Brücke. Drinnen hängt das Fallgitter an einem Seil: Wer es kappt, ist sie los.
// ruht → lauert (sie stehen da) → hatz (sie jagen) → gerettet (das Gitter ist unten, sie drängen dagegen)
import { HATZ } from './plan.js';
import { GITTER, SEIL, hoehe, imHof } from './welt.js';
import { hebeGitter } from './gitter.js';
import { fortschritt } from './meute.js';
import { U } from './stoffe.js';
import { klemm, sanft } from './zufall.js';
import { imBlick } from './bewohner.js';
const zw = (a, b) => a + (b - a) * Math.random(), weit = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), am = ([x, y]) => ({ x, z: -y, y: hoehe(x, -y) }), hin = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const eile = () => zw(...(Math.random() < .25 ? HATZ.flink : HATZ.tempo));
const BURG = { x: 24, z: 14 }; // dorthin schauen sie, solange die Musik spielt

export class Hatz {
  constructor(meute) { this.m = meute; this.neu(); }
  neu() { this.lage = 'ruht'; this.t = 0; this.takt = 0; this.nach = 0; this.posten = HATZ.posten.map(p => ({ ...p, z: null, war: false })); this.meldung = null; }
  get grenze() { return HATZ.viele[Math.min(3, Math.max(0, U.uGuete.value))]; }
  get jagt() { return this.lage === 'hatz'; }
  /* Einen freien holen: zuerst, wer nicht da ist, dann Leichen, die niemand sieht, in der Hatz auch Abgehängte */
  frei(ich) { const l = this.m.gaeste, G = l.filter(z => z.zustand === 'weg'); if (this.m.lebendG.length < this.grenze) { if (G.length) return G[0]; const T = l.filter(z => z.zustand === 'liegt' && z.t > 2.5 && (!imBlick(ich, z.o) || weit(ich, z.o) > 32)).sort((a, b) => b.t - a.t); if (T.length) return T[0]; }
    if (this.lage !== 'hatz') return null; return l.filter(z => z.lebt && !z.lauert && weit(ich, z.o) > 21 && !imBlick(ich, z.o)).sort((a, b) => weit(ich, b.o) - weit(ich, a.o))[0] || null; }
  setz(z, ort, dreh, lauert) { z.neu(ort.x, ort.z, dreh); z.start = null; z.pause = 1e9; z.ziel = null; z.lauert = lauert; z.wach = -1; z.hetzt = eile(); z.spur = zw(-3.4, 3.4); if (!lauert) { z.zustand = 'kommt'; z.t = 0; } return z; }
  wecken(z, nach) { if (z.wach < 0 && z.lauert) z.wach = nach; }
  /* Alle Köpfe drehen sich */
  los(ich) { if (this.lage === 'hatz') return; this.lage = 'hatz'; this.t = 0; this.nach = HATZ.nachschub; this.meldung = 'erwacht'; const W = this.m.alle[0]; W.wieder = false; if (W.zustand === 'weg' || (!imHof({ ...W.o, y: W.yo }) && weit(ich, W.o) > 20)) this.m.fort(W); for (const z of this.m.lebendG) { z.hetzt ||= eile(); z.spur ||= zw(-3.4, 3.4); } for (const p of this.posten) if (p.feuer && p.z?.lauert) this.wecken(p.z, .25 + weit(ich, p.z.o) * .035 + zw(0, .7)); }
  schritt(dt, ich) {
    this.t += dt; const M = this.m, L = this.lage; if (GITTER.los && GITTER.h > 0) { const g = GITTER.lage(ich.x, ich.z); if (g.s < .5 && g.s > -.5 && Math.abs(g.q) < 1.8 && Math.abs(ich.y - GITTER.y) < 1.6) [ich.x, ich.z] = GITTER.ort(.5, klemm(g.q, -1.4, 1.4)); } /* wer das Seil gekappt hat, läuft nicht mehr darunter */ if (GITTER.los && GITTER.h < 1.75 && L !== 'gerettet') { this.retten(ich); return; } if (L === 'ruht') { if (fortschritt(ich) >= HATZ.ab || imHof(ich)) { this.lage = 'lauert'; this.t = 0; this.rand = 0; } return; }
    for (const z of M.gaeste) if (z.lauert) { if (z.wach >= 0 && (z.wach -= dt) < 0) { z.lauert = false; z.zustand = 'kommt'; z.t = 0; z.wach = -1; } else z.horcht = z.wach >= 0 && z.wach < .9; }
    if ((this.takt -= dt) < 0 && L !== 'gerettet') { this.takt = .2; this.besetzen(ich); }
    if (L === 'lauert') { if (imHof(ich)) this.rand += dt; for (const p of this.posten) { const z = p.z; if (!z?.lauert) continue; if (z.zustand !== 'steht' || z.warte >= 9 || (Math.abs(ich.y - z.yo) < 3 && weit(ich, z.o) < HATZ.weckt)) { this.los(ich); if (z.zustand !== 'steht') z.lauert = false; else z.wach = .05; break; } } if (this.rand > HATZ.geduld) this.los(ich); return; }
    if (L === 'hatz') { for (const p of this.posten) if (p.z?.lauert && !p.feuer && weit(ich, p.z.o) < 19) this.wecken(p.z, zw(.05, .5)); this.nachschub(dt, ich); return; }
    if (this.lage === 'gerettet') this.draengen(dt);
  }
  /* Stellen am Weg besetzen, sobald der Spieler näher kommt, solange er sie noch nicht sieht oder sie weit genug weg sind */
  besetzen(ich) { for (const p of this.posten) { if (p.war) continue; const o = p.o ||= am(p.ort), d = weit(ich, o); if (d > (p.feuer ? 90 : 46) || d < 9 || (this.lage === 'hatz' && d < 24 && imBlick(ich, o))) { if (this.lage === 'hatz' && d < 9) p.war = true; continue; } if (!p.feuer && this.lage !== 'hatz' && this.m.lebendG.length > this.grenze - 5) continue; const z = this.frei(ich); if (!z) return; p.war = true; p.z = this.setz(z, o, hin(o, BURG) + zw(-.5, .5), true); if (d > 24 && imBlick(ich, o)) z.taucht = 1; } }
  /* Wer zu weit zurückfällt, kommt an anderer Stelle wieder: Der Druck lässt nicht nach */
  nachschub(dt, ich) { if ((this.nach -= dt) > 0) return; this.nach = HATZ.nachschub * zw(.7, 1.3); const z = this.frei(ich); if (!z) return; const l = HATZ.orte.map(am).filter(o => { const d = weit(ich, o); return d > 12 && d < 27 && !imBlick(ich, o) && !this.m.lebend.some(x => weit(x.o, o) < 1); }); if (!l.length) { if (z.lebt) return; this.nach = .5; return; } const o = l[Math.random() * l.length | 0]; this.setz(z, o, hin(o, ich), false); }
  /* Das Gitter ist unten: Wer darunter steht, wird erschlagen, wer draußen ist, drängt dagegen. Wer schon drinnen war, jagt weiter. */
  retten(ich) { const I = GITTER.lage(ich.x, ich.z); if (I.s < 0 && I.s > -.5) [ich.x, ich.z] = GITTER.ort(.5, klemm(I.q, -1.2, 1.2)); this.lage = 'gerettet'; this.t = 0; this.m.bewohner.laerm({ x: 14, z: 15, y: 5.3 }, 30, 2); /* der Schlag hallt durch den Burghof */ let n = 0; const draussen = []; for (const z of this.m.lebend) { const g = GITTER.lage(z.o.x, z.o.z); if (Math.abs(g.s) < .42 && Math.abs(g.q) < 1.8 && Math.abs(z.yo - GITTER.y) < 1.5) { this.erschlagen = z; z.leben = 0; z.fallen(null, { x: -GITTER.u[0], y: -.6, z: -GITTER.u[1] }, null, 1.5); } else if (g.s < 0 && (!z.posten || (!z.lauert && g.s > -14 && Math.abs(z.yo - GITTER.y) < 2.5))) draussen.push(z); } draussen.sort((a, b) => Math.hypot(a.o.x - GITTER.x, a.o.z - GITTER.z) - Math.hypot(b.o.x - GITTER.x, b.o.z - GITTER.z)); for (const z of draussen) { const reihe = n / 4 | 0, k = n % 4; n++; if (n > 8) { this.m.fort(z); continue; } z.lauert = false; if (z.zustand === 'steht') z.zustand = 'kommt'; const [x, zz] = GITTER.ort(-.50 - reihe * .72, (k - 1.5) * .72 + (reihe & 1 ? .3 : 0) * (k < 2 ? 1 : -1)); z.ziel = { x, z: zz, y: hoehe(x, zz, GITTER.y + 1), dreh: Math.atan2(GITTER.u[0], GITTER.u[1]) }; } GITTER.bebt = 1; }
  draengen(dt) { if ((this.nach -= dt) > 0) return; this.nach = zw(.5, 1.5); const l = this.m.lebend.filter(z => z.ziel && z.drueckt); if (!l.length) return; const z = l[Math.random() * l.length | 0]; z.fed.v.x += 2.4; GITTER.bebt = Math.max(GITTER.bebt, .35); this.meldung = 'ruettelt'; this.wo = z; }
  /* Ohnmacht: Wo man zu sich kommt, und alles steht wieder am Anfang der Hatz */
  vonVorn() { if (this.lage === 'gerettet') { for (const z of this.m.lebendG) if (!z.ziel) this.m.fort(z); return; } if (this.lage !== 'hatz') return; for (const z of this.m.alle) { z.lauert = false; this.m.fort(z); } hebeGitter(); this.neu(); this.lage = 'lauert'; this.rand = 0; }
  /* Aus einem Spielstand: Entweder alles steht noch bevor, oder das Gitter ist unten und ein paar drängen dagegen */
  auspacken(lage) { hebeGitter(); this.neu(); if (lage !== 'gerettet') return; this.lage = 'gerettet'; Object.assign(SEIL, { da: false, t: 9, gleich: 0 }); Object.assign(GITTER, { h: 0, v: 0, los: true, bebt: 0 }); this.m.alle[0].wieder = false; for (let n = 0; n < 6; n++) { const reihe = n / 4 | 0, k = n % 4, [x, z] = GITTER.ort(-.50 - reihe * .72, (k - 1.5) * .72 + (reihe & 1 ? .3 : 0) * (k < 2 ? 1 : -1)), dreh = Math.atan2(GITTER.u[0], GITTER.u[1]), Z = this.setz(this.m.gaeste[n], { x, z }, dreh, false); Z.ziel = { x, z, y: hoehe(x, z, GITTER.y + 1), dreh }; } }
  wacht() { const w = this.lage === 'hatz' ? HATZ.wacht : this.lage === 'gerettet' ? HATZ.innen : null; if (!w) return null; const a = am(w.ort), b = am(w.blick); return { ...a, dreh: Math.atan2(a.x - b.x, a.z - b.z), neig: 0 }; }
  /* Angst: wie nah und wie viele, 0 bis 1 */
  angst(ich) { if (this.lage !== 'hatz') return 0; let a = 0; for (const z of this.m.lebend) if (!z.lauert) a += .34 * sanft(9, 1.5, weit(ich, z.o)); return klemm(.25 + a); }
}
