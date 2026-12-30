// Die sechzehn Männer, die vor Kastl in den Brunnen gestiegen sind. Netz und Gang teilen sie mit den Toten der Burg (js/zombie.js), aber sie stöhnen nicht, tragen den Staub des Steins und stehen mit dem Gesicht zur Wand.
// Sie gehen auf das Licht los, nicht auf den Mann: Trifft einer, ist die Laterne aus. Ohne Licht finden sie ihn nur, wenn er rennt.
import { Zombie } from './zombie.js';
import { TEIL } from './tracht.js';
import { VERSCHOLLEN, BRUNNEN, abstand } from './hoehle.js';
import { klemm } from './zufall.js';

const winkel = a => Math.atan2(Math.sin(a), Math.cos(a)), AUS = TEIL.kette | TEIL.pfeil | TEIL.strick | TEIL.kranz | TEIL.barett;
/* wach: So nah muss das Licht sein. sieht: So weit folgen sie ihm. hoert: So weit hören sie im Dunkeln einen, der rennt. nah: Streift man sie im Dunkeln, greifen sie auch zu */
export const SINNE = { wach: 3.6, sieht: 13, hoert: 5.5, nah: .75, horcht: 1.5, sucht: 7 };
/* Kleider, vom jüngsten Lager zum ältesten: a und b sind Farben unter dem Staub */
const TUCH = [[[.060, .052, .070], [.085, .062, .040]], [[.105, .040, .030], [.060, .055, .050]], [[.050, .070, .050], [.090, .070, .045]], [[.115, .085, .045], [.050, .042, .038]], [[.070, .055, .040], [.105, .090, .070]], [[.095, .090, .080], [.065, .045, .032]]];
const tracht = i => { const [a, b] = TUCH[(i * 5 + 2) % 6]; return { muster: 4, a, b, aus: AUS, haar: [1.5, 2.6, 1.1, 2.2, 3.0][i % 5], haut: [1.12, 1.22, 1.05, 1.18][i % 4], gross: [.96, 1.01, .985, .94, 1.0, .97][i % 6], hieb: .5, /* halb so schlimm wie ein Toter der Burg: Er schlägt nach dem Licht */ eile: [1.0, .9, 1.12, .95, 1.06][i % 5], leben: i === 15 ? 5 : 3 }; };

export class Verschollener extends Zombie {
  constructor(szene, D, tex, i) { super(szene, D, tex, tracht(i)); this.nummer = i; this.aelteste = i === 15; this.wieder = false; this.stumm = true; this.stell(); }
  /* An seinen Platz: Blick zur nächsten Wand */
  stell(tot = false) { const [u, v, , haltung] = VERSCHOLLEN[this.nummer], x = BRUNNEN.x + u, z = BRUNNEN.z + v; let best = 9, w = 0; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832; for (let r = .3; r < 3; r += .1) if (abstand(x + Math.sin(a) * r, z + Math.cos(a) * r) < 0) { if (r < best) { best = r; w = a; } break; } }
    this.erloest = tot; if (tot) { this.zustand = 'weg'; this.t = 0; this.pause = 1e9; this.u.uWeg.value = 0; return; } this.neu(x, z, w, -61 + 1e-3, haltung === 'kniet' ? 'kniet' : 'steht'); this.lauert = true; this.ahnt = 0; this.sucht = 0; this.zu = 0; this.pause = 1e9; }
  get reich() { return 1.35; }
  treibt(dt, soll) { if (this.tut === 'steht') { /* die Stirn fast am Fels, die Hände daran */ const s = Math.sin(this.zeit * .5 + this.lage0), c = Math.sin(this.zeit * .31 + this.lage0 * 2); soll.vor = .16 + .03 * s; soll.L = 1.05 + .06 * c; soll.R = .95 + .07 * s; soll.eL = .75; soll.eR = .85; soll.wL = soll.wR = .02; soll.kralle = .10 + .06 * c; soll.kiefer = .03; return [0, 0]; }
    if (this.tut === 'kniet') { super.treibt(dt, soll); soll.kiefer = .02; soll.kralle = .15; return [0, 0]; } return super.treibt(dt, soll); }
  weckt(sofort = false) { if (!this.lebt || !this.lauert) return; this.lauert = this.horcht = false; this.zustand = 'steht'; this.warte = sofort ? 2 : .4; this.t = 0; this.ahnt = 0; }
  /* Ein Schuss oder Knall: Wer ihn ohne Fels dazwischen hört, geht darauf zu; um die Ecke horcht er nur auf */
  hoert(o, r) { if (!this.lebt || !this.lauert || Math.hypot(o.x - this.o.x, o.z - this.o.z) > r) return; if (this.weg.gerade(this.o, o, this.yo)) { this.weckt(true); this.sucht = -3; } else this.ahnt = Math.max(this.ahnt, .7); }
  /* licht: { an, x, z, eilt } Kastls Laterne und ob er rennt */
  schritt(dt, ich, kopf, biss, licht) {
    if (!dt) return; const o = this.o, d = Math.hypot(ich.x - o.x, ich.z - o.z), frei = d < SINNE.sieht && Math.abs(ich.y - this.yo) < 2.5; if (this.lebt && ich.aus < 0) {
      if (this.lauert && this.tut !== 'schlurft') { const s = licht.an ? klemm((SINNE.wach - d) / 1.6) : d < SINNE.nah ? .8 : licht.eilt && d < 3.5 ? .7 : 0; this.ahnt = klemm(this.ahnt + dt * (s > 0 ? (.35 + s) / SINNE.horcht : -.25)); this.horcht = this.ahnt > .45; if (this.ahnt >= 1) this.weckt(); }
      else if (!licht.an && (this.zustand === 'kommt' || this.zustand === 'steht') && !this.lauert) { /* Er hat das Licht verloren: ein paar unsichere Schritte, dann bleibt er stehen */ if (d < SINNE.nah || (licht.eilt && d < SINNE.hoert)) this.sucht = 0; else if ((this.sucht += dt) > .9) { this.lauert = true; this.horcht = false; this.tut = 'schlurft'; this.heimat = { x: o.x, z: o.z }; this.bei = null; this.rast = .3 + Math.random(); this.zustand = 'steht'; this.zu = 0; } }
      else if (this.lauert && this.tut === 'schlurft') { if ((licht.an && frei && d < SINNE.sieht * .8) || (licht.eilt && d < SINNE.hoert) || d < SINNE.nah) { this.zu += dt; if (this.zu > .35) { this.weckt(true); this.sucht = 0; } } else this.zu = 0; } else this.sucht = 0; }
    super.schritt(dt, ich, kopf, biss); if (this.zustand === 'liegt' && !this.erloest) { this.erloest = true; this.frisch = true; } this.h.kiefer *= .6; } /* der Mund bleibt fast zu */
  getroffen(...a) { this.weckt(true); this.lauert = this.horcht = false; super.getroffen(...a); }
}
