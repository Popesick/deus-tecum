// So sieht aus, was Kastl abgelegt hat (js/abgelegt.js): jedes Stück flach auf dem Boden oder aufrecht hingestellt, von einem Stapel bis zu fünf.
// Gebaut wird ein Stück erst, wenn er es zum ersten Mal ablegt. Was wieder eingesteckt ist, wartet auf das nächste Mal.
import * as T from '../lib/three.module.js';
import { LIEGT } from './abgelegt.js';
import { axtBauen } from './hand.js'; import { hammerBauen, pfeilbuendel, speise } from './waffen.js'; import { bogenBauen, koecher } from './bogen.js'; import { krugBauen } from './krug.js'; import { rosenkranzBauen, KRANZORT } from './rosenkranz.js';
const V = (...a) => new T.Vector3(...a), HOCH = V(0, 1, 0), lage = (X, Y, o) => new T.Matrix4().makeBasis(X, Y, V().crossVectors(X, Y)).setPosition(...o);
/* Flach hingelegt: Das Stück ist längs +y gebaut, seine schmale Seite zeigt nach oben. mitte: Wo längs ist seine Mitte? hoch: So dick ist es zur Hälfte */
const flach = (mitte, hoch, x = 0, w = 0) => { const Y = V(-Math.sin(w), 0, -Math.cos(w)); return lage(HOCH, Y, [x - Y.x * mitte, hoch, -Y.z * mitte]); }, steht = (x = 0, z = 0, w = 0) => new T.Matrix4().makeRotationY(w).setPosition(x, 0, z), nur = gewand => ({ gewand });
/* Der Rosenkranz auf der Seite, daneben ausgebreitet die Perlenschnur */
const kranz = () => { const K = rosenkranzBauen(), B = lage(V(0, -1, 0), V(1, 0, 0), [-.04, .052, .20]), A = V(.8, 0, .6); return [[K.gestell, B], [K.kranz, new T.Matrix4().makeTranslation(...KRANZORT).premultiply(B)], [K.schnur, lage(V().crossVectors(A, HOCH), A, [-.075, .008, .10])]]; };
/* Je Stück: [Netze, Lage] mit dem Boden als y = 0 und vorn als -z */
const STUECK = { axt: () => [[axtBauen(), flach(.17, .018)]], hammer: () => [[hammerBauen(), flach(.17, .024)]], bogen: () => [[nur(bogenBauen()), flach(0, .018)], [nur(koecher()), flach(.26, .054, .24, .22)]], rosenkranz: kranz, donnerkrug: () => [[nur(krugBauen()), steht()]], pfeil: () => [[nur(pfeilbuendel()), steht()]], wenige: () => [[nur(pfeilbuendel(4)), steht()]], ...Object.fromEntries(['brot', 'braten', 'bier', 'wein'].map((k, i) => [k, () => [[speise(k, 11 + i), steht()]]])) };
/* Wo in einem Stapel die nächsten stehen */
const PLATZ = [[0, 0], [.27, .10], [-.06, .29], [-.28, .02], [.10, -.27]], ENG = { donnerkrug: .55 };

export class Liegt {
  /* baut(Netze) setzt sie ins Bild und gibt sie als Liste zurück, noch einmal(m) dasselbe Netz ein zweites Mal. liste: Hier stehen alle Fundstücke, die zu sehen sein können */
  constructor({ baut, nochmal, liste }) { Object.assign(this, { baut, nochmal, liste }); this.vorlage = {}; this.frei = {}; }
  stueck(k) { const f = this.frei[k] ||= []; if (f.length) return f.pop(); const alt = this.vorlage[k], s = alt ? alt.map(m => { const n = this.nochmal(m); n.userData.lage = m.userData.lage; return n; }) : STUECK[k]().flatMap(([N, M]) => this.baut(N).map(m => { m.userData.lage = M; return m; })); for (const m of s) Object.assign(m.userData, { grube: true, lose: true, an: false }); this.vorlage[k] ||= s; return s; }
  /* Alles so hinstellen, wie es in der Liste steht */
  stellen() {
    for (const [l, S] of this.steht ||= new Map()) if (l.da || !LIEGT.includes(l) || S.zahl !== l.zahl) { for (const [k, s] of S.teile) { for (const m of s) { m.userData.an = m.visible = false; m.userData.fund = null; this.liste.splice(this.liste.indexOf(m), 1); } this.frei[k].push(s); } this.steht.delete(l); }
    for (const l of LIEGT) { if (this.steht.has(l)) continue; const k = l.ding === 'pfeil' && l.zahl < 8 ? 'wenige' : l.ding, n = l.ding === 'pfeil' ? 1 : Math.min(l.zahl, PLATZ.length), W = new T.Matrix4().makeRotationY(l.ab[3]).setPosition(l.x, l.boden, l.z), teile = [], e = ENG[k] || 1; for (let i = 0; i < n; i++) { const s = this.stueck(k), P = steht(PLATZ[i][0] * e, PLATZ[i][1] * e, i * 2.4).premultiply(W); for (const m of s) { m.matrix.multiplyMatrices(P, m.userData.lage); m.matrixWorld.copy(m.matrix); m.userData.fund = l; this.liste.push(m); } teile.push([k, s]); } this.steht.set(l, { zahl: l.zahl, teile }); } }
}
