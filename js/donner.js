// Was der Rosenkranz und die Donnerkrüge anrichten: Kugeln, die sofort da sind, Mündungsfeuer und Pulverdampf, Krüge, die über den Boden kollern, bis die Lunte durch ist.
// Die Waffen selbst stehen in js/rosenkranz.js und js/krug.js, der große Knall in js/pulver.js.
import * as T from '../lib/three.module.js';
import { hoehe } from './welt.js';
import { wand } from './bewohner.js';
import { strahl, fels } from './pfeile.js'; import { DECKEL } from './hoehle.js';
import { KRANZ, KUGEL } from './rosenkranz.js';
import { DONNER, Kruege } from './krug.js';
import { Knall, Lunte } from './pulver.js';
import { KELLERSTAUB as STAUB } from './leben.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

export class Donner {
  /* spiel: { ich, kam, kampf, held, sprecher, werkstatt, pulver, netze, wesen(), meute(), klang(), funken(), tropfen(), wucht(...), uebt(w), melde(was, d), rat(was, text), wink(text) } */
  constructor(spiel) { Object.assign(this, spiel); this.fliegt = new Kruege(); this.bilder = []; this.lunten = []; this.feuer = []; this.gebet = 0; }
  /* krugNetz: ein Netz im Bild je Aufruf */
  laden(szene, krugNetz) { this.bilder = Array.from({ length: DONNER.zahl }, krugNetz); this.lunten = Array.from({ length: DONNER.zahl + 1 }, () => new Lunte(szene)); this.feuer = [0, 1, 2].map(() => new Knall(szene)); }
  neu() { this.fliegt.alle = []; this.gebet = 0; for (const l of [...this.lunten, ...this.feuer]) l.netz.visible = false; }
  schritt(dt) {
    const K = this.kampf.rosenkranz, W = this.kampf.wurf, I = this.ich, klang = this.klang(); if (K.da) { const sx = -Math.sin(I.dreh), sz = -Math.cos(I.dreh); /* auf Lebende richtet man so etwas nicht */ K.gesenkt = !!this.meute()?.menschen.some(m => { if (!m.sichtbar || m.leben <= 0) return false; const x = m.o.x - I.x, z = m.o.z - I.z, d = Math.hypot(x, z); return d < 5.5 && Math.abs(m.yo - I.y) < 1.5 && (x * sx + z * sz) > .8 * d; }); } if (K.schuss) { const s = K.schuss; K.schuss = null; this.schiesst(s); } if (K.gestopft) { K.gestopft = false; klang?.ladet?.(); } if (K.fertig) klang?.ruestet('messer'); if (K.klickt) { K.klickt = false; klang?.schnappt?.(); this.wink('Kein Pulver mehr. Meister Jörg hat ein Fass voll'); }
    if (W.zuendet) klang?.lunte(W.lunte(), DONNER.brennt); if (W.wirft) { const vor = V(0, 0, -1).applyQuaternion(this.kam.quaternion), p = V().setFromMatrixPosition(W.k), v = vor.clone().multiplyScalar(DONNER.v).add(V(I.vx * .6, 1.9, I.vz * .6)); if (p.distanceTo(this.kam.position) > .5) p.lerp(this.kam.position, .25); this.fliegt.los(p, v, DONNER.brennt - .40); klang?.saust?.(); this.wucht(0, -.35, .2, -.25, .9); this.melde('krug'); } else if (I.aus >= 0 && W.an) W.neu();
    this.fliegt.schritt(dt, (p, v) => klang?.kollert?.(p, v), k => { const boden = hoehe(k.p.x, k.p.z, k.p.y + .4), o = V(k.p.x, Math.max(k.p.y, boden + .35), k.p.z); this.pulver.sprengt(o, 'krug', DONNER.knall, null, null, boden); const d = Math.hypot(k.p.x - I.x, k.p.z - I.z); this.wucht(0, .5 * Math.max(0, 1 - d / 14), .2, .3 * Math.max(0, 1 - d / 14), -.4); this.uebtKrug?.(); }); }
  /* Ein Lauf geht los */
  schiesst({ nr }) {
    const { kam, held, ich: I } = this, K = this.kampf.rosenkranz, klang = this.klang(), auge = kam.position, M = K.muendung(), w = Math.random() * 6.283, r = Math.sqrt(Math.random()) * K.streu, d = V(Math.cos(w) * r, Math.sin(w) * r, -1).normalize().applyQuaternion(kam.quaternion), vor = V(0, 0, -1).applyQuaternion(kam.quaternion);
    const W = auge.y < DECKEL ? fels(auge, d, KRANZ.weit) : strahl(this.netze, auge, d, KRANZ.weit), weit = Math.min(KRANZ.weit, W ? W.t : KRANZ.weit); let best = null; for (const z of this.wesen()) { if (!z.lebt || V().subVectors(z.P[z.nr.bauch], auge).dot(d) < -.6) continue; const t = z.treffen(auge, d, weit + .05, .11, .1); if (t && (!best || t.w < best[1].w)) best = [z, t]; }
    (this.feuer.find(f => !f.netz.visible) || this.feuer.reduce((a, b) => a.u.uT.value > b.u.uT.value ? a : b)).los(M, .15, vor); this.pulver.blitz = Math.max(this.pulver.blitz, .55); this.funken()?.los(M, vor.clone().multiplyScalar(1.5)); klang?.schuss(M); this.meute()?.bewohner.laerm(I, KRANZ.laerm, 5); const f = 1 - .3 * K.z; this.wucht(.03, 2.3 * f, (Math.random() - .5) * .8, .5 * f, -2.3 * f);
    if (best) { const [z, t] = best, H = KUGEL(); H.schaden *= held.haerte('rosenkranz'); z.vomSpieler = true; z.womit = 'kugel'; z.kopfschuss = /kopf|hals|kiefer|auge/.test(z.K[t.k].name); const eisen = z.getroffen(t, auge, H); this.uebt('rosenkranz'); const tr = this.tropfen(); tr?.los(t.p, vor.clone().add(V(0, .3, 0)), 1.7, 1.9); tr?.los(t.p, vor.clone().negate().add(V(0, .5, 0)), 1.2, 1.2); if (eisen) { klang?.prallt(t.p, eisen, true); this.funken()?.los(t.p, vor.clone().negate().add(V(0, .4, 0))); } else klang?.hieb(t.p, true, true, !z.lebt); }
    else if (W) { const p = auge.clone().addScaledVector(d, W.t - .04); this.funken()?.los(p, d.clone().multiplyScalar(-.6).add(V(0, .6, 0))); this.tropfen()?.los(p, d.clone().multiplyScalar(-1).add(V(0, .3, 0)), 1.1, 3, STAUB); klang?.bogen('stein', p); }
    this.melde('kugel'); if (this.werkstatt.geschossen()) return; const S = this.sprecher; if (nr === 1) { if (!S.hat('K5_BUM_01')) S.sag('K5_BUM_01', { vor: .25 }); else this.zaehlt('K5_BUM_01', .35); } else if (nr === 3) { if (!S.hat('K5_BUM_02')) S.sag('K5_BUM_02', { vor: .2 }); else this.zaehlt('K5_BUM_02', .35); } else if (nr === KRANZ.laeufe) { if (!S.hat('K5_BUM_03')) S.sag('K5_BUM_03', { vor: .35 }); else this.zaehlt('K5_BUM_03', .6); this.rat('laden', 'R lädt den Rosenkranz nach'); } }
  /* Das Gebet darf sich wiederholen, aber nicht bei jedem Schuss */
  zaehlt(id, wie) { if (Math.random() < wie) this.sprecher.zufall('gebet', [id], 7); }
  /* Vor jedem Bild: Krüge, Funken, Mündungsfeuer */
  stellen(dt) { const W = this.kampf.wurf, M = this.m ||= new T.Matrix4(); let l = 0; const p = this.p ||= V(); this.bilder.forEach((N, i) => { const k = this.fliegt.alle[i]; for (const n of N) { if (n.userData.an !== !!k) n.userData.an = n.visible = !!k; if (k) { this.fliegt.lage(k, M); n.matrix.copy(M); n.matrixWorld.copy(M); } } if (k) this.lunten[l++]?.setz(this.fliegt.lunte(k, p)); }); if (W.da_ && W.haelt && W.t > .22) this.lunten[l++]?.setz(W.lunte(p)); for (; l < this.lunten.length; l++) this.lunten[l].netz.visible = false; for (const f of this.feuer) f.schritt(dt); }
}
