// Die Toten der Burg: der Wächter unten in der Gasse, die Hochzeitsgäste, die nach und nach auf den Wehrgang kommen und im großen Hof jagen, und die Bewohner, die überall sonst sind. Wer wann auftritt, steht in WELLEN, HATZ und BEWOHNER (plan.js).
// Hier steht auch, was sie miteinander zu tun haben: Abstand halten, nicht alle zugleich schlagen, eine gemeinsame Schattenkarte.
import * as T from '../lib/three.module.js';
import { geht, hoehe, ZOMBIEORT } from './welt.js';
import { WEHR, zur, wehrboden } from './boeden.js';
import { WELLEN, NACHSCHUB } from './plan.js';
import { PLATZ } from './licht.js';
import { Zombie, TAKT } from './zombie.js'; import { Weg } from './weg.js'; import { vermessen } from './hausnetz.js';
import { TRACHTEN, BEWOHNERTRACHT } from './tracht.js'; import { Hatz } from './hatz.js'; import { Bewohner } from './bewohner.js'; import { Soeller } from './soeller.js';
import { U } from './stoffe.js';
const FELD = 512, LAUF = WEHR.map((l, i) => WEHR.slice(0, i).reduce((a, w) => a + w.L, 0)), NAH = .60;
/* Wie weit ist jemand auf dem Wehrgang gekommen? In Metern vom Tor her, unten -1 */
export const fortschritt = o => { if (o.y < 6.5) return -1; for (const [i, l] of WEHR.entries()) { const g = zur(o.x, -o.z, l); if (g.s > -.8 && g.s < l.L + .5 && g.q > -.6 && g.q < 2) return LAUF[i] + Math.max(0, g.s); } return -1; };
const platz = ([i, s, q = .8]) => { const l = WEHR[i], p = l.p(s, q); return { x: p[0], z: -p[1], y: wehrboden(i, s) }; };

export class Meute {
  constructor(szene, D, tex) {
    const neu = t => { const z = new Zombie(szene, D, tex, t); z.wieder = false; this.fort(z); return z; }, B = BEWOHNERTRACHT.map(neu); /* alle: der Wächter, die Gäste (Wehrgang und Hatz) und die Bewohner */ this.gaeste = TRACHTEN.map(neu); this.alle = [new Zombie(szene, D, tex), ...this.gaeste, ...B]; for (const z of this.alle) z.darf = x => this.darf(x);
    this.menschen = []; /* der Hof auf dem Söller, kommt nach (js/soeller.js) */ this.war = new Set(); this.schlag = 0; this.ruhe = 0; this.an = true; this.warten = []; vermessen(); this.hatz = new Hatz(this); this.bewohner = new Bewohner(this, B); this.soeller = new Soeller(this);
    const t = new T.DepthTexture(FELD * 2, FELD * 2, T.UnsignedIntType); t.compareFunction = T.LessEqualCompare; t.magFilter = t.minFilter = T.LinearFilter; this.karte = new T.WebGLRenderTarget(FELD * 2, FELD * 2, { depthTexture: t, format: T.RedFormat, type: T.UnsignedByteType }); this.karte.scissorTest = true; U.tWes.value = t;
    this.sSzene = new T.Scene(); this.sSzene.matrixAutoUpdate = false; this.sNetz = new T.Mesh(this.alle[0].netze[1].geometry, this.alle[0].tief); this.sNetz.matrixAutoUpdate = false; this.sNetz.frustumCulled = false; this.sSzene.add(this.sNetz); this.lKam = new T.PerspectiveCamera(60, 1, .1, 14);
  }
  fort(z) { z.zustand = 'weg'; z.t = 0; z.pause = 1e9; z.u.uWeg.value = 0; }
  get wesen() { return this.menschen.length ? [...this.alle, ...this.menschen] : this.alle; } // Tote und Lebende
  get netze() { return this.wesen.flatMap(z => z.netze); }
  get da() { return this.alle.filter(z => z.da); }
  get lebend() { return this.alle.filter(z => z.lebt); }
  get lebendG() { return this.alle.filter(z => z.lebt && !z.posten); } // ohne die Bewohner
  /* Nie mehr als zwei schlagen zugleich, in der Hatz drei, und nie zwei im selben Augenblick */
  darf(z) { if (z.gegner) return this.soeller.darf(z); if (z.posten?.fass && !z.posten.fass.weg) return false; /* wer ein Pulverfass trägt, beißt nicht: js/pulver.js */ const J = this.hatz.jagt; if (this.schlag > 0 || this.alle.filter(x => x !== z && !x.gegner && x.zustand === 'schlaegt').length > (J ? 2 : 1)) return false; this.schlag = J ? .32 : .45; return true; }
  stelle(o, dreh, zustand = 'steht') { const z = this.gaeste.filter(x => !x.lebt).sort((a, b) => (b.zustand === 'weg') - (a.zustand === 'weg') || b.t - a.t)[0]; if (!z) return null; z.neu(o.x, o.z, dreh, o.y); z.zustand = zustand; z.pause = 1e9; return z; } // ist keiner frei, steht der auf, der am längsten liegt
  /* Auftritte: Ist der Spieler weit genug oder hat er eine Axt genommen, kommen die Nächsten. Wer noch keinen Platz hat, wartet. */
  wo(w) { return w.gang ? platz(w.gang) : { x: w.ort[0], z: -w.ort[1], y: hoehe(w.ort[0], -w.ort[1], w.ort[2] ?? 1e9) }; }
  wellen(ich, aexte, dt) { if (this.hatz.jagt || this.hatz.lage === 'gerettet') { this.warten = []; return; } const f = fortschritt(ich), hier = this.lebendG.filter(z => !z.lauert).length; for (const w of WELLEN) if (!this.war.has(w) && (w.axt ? aexte >= w.axt : f >= w.ab)) { this.war.add(w); this.warten.push(...w.wer); }
    if (this.war.size === WELLEN.length && f >= 0 && !this.warten.length && hier < 2) { if ((this.ruhe += dt) > NACHSCHUB.alle) { this.ruhe = 0; const l = NACHSCHUB.orte.filter(w => { const o = this.wo(w); return Math.hypot(o.x - ich.x, o.z - ich.z) > 14; }).sort(() => Math.random() - .5); this.warten.push(...l.slice(0, 2).map(w => ({ ...w, gleich: true }))); } } else this.ruhe = 0;
    for (let i = 0; i < this.warten.length; i++) { const w = this.warten[i], o = this.wo(w); if (this.lebendG.filter(z => !z.lauert).length > 4 || Math.hypot(o.x - ich.x, o.z - ich.z) < 5) continue; const z = this.stelle(o, w.dreh ?? Math.atan2(ich.x - o.x, ich.z - o.z)); if (!z) break; z.start = { ...o, dreh: z.dreh }; if (w.gleich) { z.zustand = 'kommt'; z.t = 0; } this.warten.splice(i--, 1); } }
  vonVorn() { this.hatz.vonVorn(); this.bewohner.vonVorn(); this.soeller.vonVorn(); if (this.hatz.lage === 'gerettet') return; this.alle[0].wieder = true; this.alle[0].neu(ZOMBIEORT.x, ZOMBIEORT.z, 2.2); for (const z of this.gaeste) if (z.lebt && z.start && !z.lauert) z.neu(z.start.x, z.start.z, z.start.dreh, z.start.y); } // nach einer Ohnmacht steht jeder, der noch lebt, wieder an seinem Platz
  /* Spielstand: welche Gruppen schon kamen, wer davon noch lebt, wer in der Burg erschlagen ist */
  packen() { const w = this.gaeste.filter(z => z.lebt && z.start && !z.lauert && !z.ziel).map(z => ({ ort: [z.start.x, -z.start.z, z.start.y + .5], dreh: z.start.dreh })); return { war: WELLEN.flatMap((x, i) => this.war.has(x) ? [i] : []), warten: [...this.warten, ...w], hatz: this.hatz.lage, tot: this.bewohner.packen(), soeller: this.soeller.packen() }; }
  auspacken(d, ich) { for (const p of this.bewohner.posten) this.bewohner.lass(p); for (const z of this.alle) { z.gegner = null; z.lauert = false; this.fort(z); } this.war = new Set((d.war || []).map(i => WELLEN[i])); this.warten = [...(d.warten || [])]; this.ruhe = this.schlag = 0; this.bewohner.auspacken(d.tot || []); this.hatz.auspacken(d.hatz); this.soeller.auspacken(d.soeller || {}); if (this.hatz.lage !== 'gerettet') { this.alle[0].wieder = true; this.alle[0].neu(ZOMBIEORT.x, ZOMBIEORT.z, 2.2); } }
  schritt(dt, ich, kopf, biss, aexte = 0) {
    if (!dt) return; Weg.uhr += dt; TAKT.t += dt; this.schlag -= dt; if (this.an) { this.wellen(ich, aexte, dt); this.hatz.schritt(dt, ich); this.bewohner.schritt(dt, ich); this.soeller.schritt(dt, ich, kopf); } const sBiss = this.sBiss ||= (r, z) => this.soeller.biss(z, r); for (const z of this.alle) z.gegner ? z.schritt(dt, z.gegner.als, z.gegner.kopf, sBiss) : z.schritt(dt, ich, kopf, biss);
    const L = this.lebend; for (let i = 0; i < L.length; i++) for (let k = i + 1; k < L.length; k++) { const a = L[i], b = L[k], dx = b.o.x - a.o.x, dz = b.o.z - a.o.z, d = Math.hypot(dx, dz), ENG = a.hetzt && b.hetzt && !a.ziel && !b.ziel ? 1.05 : NAH; if (d > ENG || d < 1e-4 || Math.abs(a.yo - b.yo) > 1.2 || a.sitz > .1 || b.sitz > .1) continue; const m = Math.max(0, NAH - d) * .5 * Math.min(1, dt * 14) + (ENG - Math.max(d, NAH)) * .5 * Math.min(1, dt * 4), vor = Math.hypot(a.o.x - ich.x, a.o.z - ich.z) < Math.hypot(b.o.x - ich.x, b.o.z - ich.z) ? .25 : .75; for (const [z, v] of [[a, -2 * vor], [b, 2 * (1 - vor)]]) { const X = z.o.x + dx / d * m * v, Z = z.o.z + dz / d * m * v; if (geht(X, Z, z.yo + .3, .26)) { z.o.x = X; z.o.z = Z; } } } } // der Hintere weicht mehr
  bereit() { for (const z of this.wesen) if (z.da && z.sichtbar !== false) z.bereit(); }
  zeigen(kam) { for (const z of this.alle) z.zeigen(kam); if (!this.menschen.length) return; const nah = [...this.menschen].sort((a, b) => a.kugel.center.distanceTo(kam.position) - b.kugel.center.distanceTo(kam.position)), n = U.uGuete.value < 2 ? 1 : U.uGuete.value < 3 ? 2 : 4; nah.forEach((z, i) => z.zeigen(kam, i < n)); }
  /* Schatten: Die vier Nächsten bekommen ein Feld, jeweils aus Sicht des Feuers, das sie am hellsten trifft */
  schatten(R, kam) {
    const n = U.uGuete.value < 1 ? 2 : 4, l = this.wesen.filter(z => z.da && z.sichtbar !== false).map(z => [z, z.kugel.center.distanceTo(kam.position)]).filter(([, d]) => d < 26).sort((a, b) => a[1] - b[1]).slice(0, n), S = FELD, k = this.lKam, K = this.karte; U.uWesL.value.set(-2, -2, -2, -2); if (!this.leer) { this.leer = true; R.setRenderTarget(K); K.viewport.set(0, 0, S * 2, S * 2); K.scissor.copy(K.viewport); R.clear(); R.setRenderTarget(null); } // auch ohne Tote in der Nähe muss die Karte da sein
    l.forEach(([z], i) => { const m = z.kugel.center; let best = -1, bw = .10; PLATZ.forEach(({ l, an }, j) => { if (!l) return; const d = Math.hypot(l.p[0] - m.x, l.p[1] - m.y, l.p[2] - m.z), w = d < l.r ? an * l.i / (d * d + 1) * (1 - (d / l.r) ** 4) : 0; if (w > bw) { bw = w; best = j; } }); if (best < 0) return; U.uWesL.value.setComponent(i, best); k.position.set(...PLATZ[best].l.p); const d = k.position.distanceTo(m); k.fov = Math.min(125, 2 * Math.asin(Math.min(.95, 1.25 / d)) * 57.2958); k.near = Math.max(.12, d - 1.45); k.updateProjectionMatrix(); k.lookAt(m); k.updateMatrixWorld();
      const x = i & 1, y = i >> 1; this.sNetz.material = z.tief; this.sNetz.geometry = z.netze[U.uGuete.value < 2 ? 2 : 1].geometry; K.viewport.set(x * S, y * S, S, S); K.scissor.copy(K.viewport); R.setRenderTarget(K); R.clear(); R.render(this.sSzene, k); U.mWesL.value[i].set(.25, 0, 0, x * .5 + .25, 0, .25, 0, y * .5 + .25, 0, 0, .5, .5, 0, 0, 0, 1).multiply(k.projectionMatrix).multiply(k.matrixWorldInverse); }); if (l.length) R.setRenderTarget(null); }
}
