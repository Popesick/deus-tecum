// Was in der Dürnitz und in der Küche geschieht: Auf der Empore spielen drei Tote zum Tanz und locken damit die anderen, der große Leuchter hängt an einem Seil, das sich kappen lässt, der Küchenmeister wirft mit Kesseln. Und wer den Saal gesäubert hat, darf sich kurz auf seinen Platz setzen.
// Hier stehen die Regeln und die Lage der beweglichen Stücke. Gebaut sind sie in js/saalbau.js, wer eine Waffe trägt, steht in js/recken.js, gesprochen wird in js/geschichte.js.
import * as T from '../lib/three.module.js';
import { LATERNEN, hoehe, geht } from './welt.js';
import { RAUM, EMPORE, LEUCHTER, imRaum } from './raeume.js';
import { leuchter, seilstueck, seilhaufen, kessel, rohr, trommel, schlegel, NABE } from './saalbau.js';
import { STAUB } from './leben.js';
import { U } from './stoffe.js';
import { klemm, sanft, misch } from './zufall.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), weit = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), winkel = a => Math.atan2(Math.sin(a), Math.cos(a)), R = RAUM.duernitz, ort = (s, q, h = 0) => { const p = R.l.p(s, q); return V(p[0], R.y + h, -p[1]); }, zw = (a, b) => a + (b - a) * Math.random();
/* weit: Halbmesser, in dem der Leuchter trifft; tote: so viel Leben kostet es; laerm: so weit hört man ihn */
export const FAELLT = { weit: 1.75, kern: .95, tote: 15, laerm: 16, tief: LEUCHTER.h - .13 };
/* Der Kessel fliegt so schnell (Meter je Sekunde) und wiegt so viel im Vergleich zu einem Hieb */
export const WURF = { tempo: 7.2, hieb: .8 }; const SUPPE = [.120, .070, .016], TOEPFE = 3;
/* Musik: Sekunden, bis sie anfangen, und wie oft einer aufsteht, solange sie spielen */
export const SPIEL = { nach: 3.2, lockt: [6.5, 9.5], still: 25, geduld: 2.4 };
/* Kastls Platz auf der Sitzliste: Moosburg, ganz hinten neben der Tür */
export const PLATZ = { ort: ort(11.15, -6.91), davor: ort(11.15, -6.28), dauer: 5.2, dreh: 0 }; { const p = ort(11.15, -7.65); PLATZ.dreh = Math.atan2(PLATZ.ort.x - p.x, PLATZ.ort.z - p.z); }
const HAUS = V(R.l.u[0], 0, -R.l.u[1]) /* von der Empore in den Saal */, RINGORT = ort(LEUCHTER.seil.ringS, LEUCHTER.seil.q, LEUCHTER.seil.ring), HAKEN = ort(LEUCHTER.seil.s, LEUCHTER.seil.q, LEUCHTER.seil.haken), ROLLE = ort(LEUCHTER.s, LEUCHTER.q, LEUCHTER.rolle), MITTE = ort(LEUCHTER.s, LEUCHTER.q);
export const SEILORT = HAKEN;
/* Kürzester Abstand zweier Strecken, abgetastet: genau genug für einen Pfeil und ein Seil */
const abstandZu = (a, b, p, q) => { let d = 9; const x = V(), y = V(), u = V().subVectors(q, p), l = u.lengthSq(); for (let i = 0; i <= 12; i++) { x.lerpVectors(a, b, i / 12); y.copy(p).addScaledVector(u, klemm(V().subVectors(x, p).dot(u) / l)); d = Math.min(d, x.distanceTo(y)); } return d; };

export class Saal {
  /* spiel: { ich, meute(), pfeile(), klang(), tropfen(), funken(), neuesLicht(x, z, r), merkt(), melde(was, d), trifft(kraft, richtung), getroffen(richtung, wer), schlaegt() → Sekunden, bis die Klinge da ist, wucht(...), ruht() } */
  constructor(spiel) { Object.assign(this, spiel); this.lampe = LATERNEN.find(l => l.innen?.art === 'saal'); this.hell = this.lampe?.i || 0; this.teile = {}; this.toepfe = []; this.neu(); }
  neu() { this.L = { seil: true, gleich: 0, t: -1, y: 0, v: 0, unten: false }; if (this.lampe) this.lampe.i = this.hell; this.musik = { an: false, seit: 0, fort: 0, lockt: 5, sturz: 3 }; this.sass = false; this.sitz = null; this.senkt = 0; this.kochWach = false; for (const t of this.toepfe) t.da = false; }
  get leute() { const M = this.meute(); return M ? this.leute_ ||= M.bewohner.posten.filter(p => p.tut === 'spielt') : []; }
  get andere() { const M = this.meute(); return M ? this.andere_ ||= M.bewohner.posten.filter(p => p.raum === 'duernitz' && p.tut !== 'spielt') : []; }
  /* Spielt dieser hier gerade? */
  spielt(p) { const z = p.z; return !!z && !p.tot && z.lebt && z.lauert && z.zustand === 'steht' && z.wach < 0 && z.tut === 'spielt'; }
  get sauber() { return this.andere.length > 0 && this.andere.every(p => p.tot) && this.leute.every(p => p.tot); }

  /* ---- Bauen ---- teil(Netz) baut ein Netz ins Bild und gibt seine Teile zurück */
  laden(szene, teil) {
    const t = N => { const n = teil(N); for (const m of n) m.userData.lose = true; return n; }, an = leuchter(true), aus = leuchter(false); this.teile = { an: t(an.W), flammen: t(an.F), aus: t(aus.W), ab: t(seilstueck()), quer: t(seilstueck()), haengt: t(seilstueck()), haufen: t(seilhaufen()) };
    this.toepfe = Array.from({ length: TOEPFE }, () => ({ netze: t(kessel()), da: false, frei: false, p: V(), v: V(), q: new T.Quaternion(), w: V(), t: 0, liegt: false })); this.geraet = [t(rohr('schalmei')), t(trommel()), t(rohr('pfeife'))]; this.schlegel = [t(schlegel()), t(schlegel())]; }
  lege(l, m) { for (const n of l) { n.matrix.copy(m); n.matrixWorld.copy(m); } }
  zeig(l, an) { for (const m of l) if (m.userData.an !== an) m.userData.an = m.visible = an; }
  /* Seil von a nach b */
  spanne(l, a, b) { const y = V().subVectors(b, a), n = y.length(); this.zeig(l, n > .02); if (n <= .02) return; const Y = y.clone().divideScalar(n), X = V(0, 0, 1).cross(Y); if (X.lengthSq() < .01) X.set(1, 0, 0).cross(Y); X.normalize(); const Z = X.clone().cross(Y); this.lege(l, M4.set(X.x, y.x, Z.x, a.x, X.y, y.y, Z.y, a.y, X.z, y.z, Z.z, a.z, 0, 0, 0, 1)); }
  /* Ein Ding, dessen y-Achse von a nach b zeigt */
  richte(l, a, b, quer = HAUS) { const Y = V().subVectors(b, a).normalize(), X = V().crossVectors(Y, quer).normalize(), Z = V().crossVectors(X, Y); this.lege(l, M4.set(X.x, Y.x, Z.x, a.x, X.y, Y.y, Z.y, a.y, X.z, Y.z, Z.z, a.z, 0, 0, 0, 1)); }

  /* Vor jedem Bild. sicht: Ist der Saal gerade zu sehen? */
  stellen(dt, sicht) {
    const B = this.teile, L = this.L, t = U.uZeit.value; if (!B.an) return; const an = sicht && !L.unten; this.zeig(B.an, an); this.zeig(B.flammen, an); this.zeig(B.aus, sicht && L.unten); this.zeig(B.haufen, sicht && L.unten && L.t > .95);
    if (sicht) { const y = LEUCHTER.h - L.y, k = L.unten ? .115 + .10 * Math.exp(-L.nach * 5) * Math.cos(L.nach * 17) : .007 * Math.sin(t * .83), w = L.unten ? .4 : t * .21, c = Math.cos(w), s = Math.sin(w), Q = new T.Quaternion().setFromAxisAngle(V(c, 0, s), k), o = MITTE.clone(); o.y += y + (L.unten ? .02 : 0); M4.compose(o, Q, EINS); this.lege(L.unten ? B.aus : B.an, M4); if (!L.unten) this.lege(B.flammen, M4); else { M4.makeTranslation(MITTE.x + .2, MITTE.y, MITTE.z - .1); this.lege(B.haufen, M4); }
      const nabe = V(0, NABE, 0).applyQuaternion(Q).add(o), f = L.seil ? 0 : L.t; this.spanne(B.ab, HAKEN.clone().lerp(RINGORT, klemm(f / .13)), RINGORT); this.spanne(B.quer, RINGORT.clone().lerp(ROLLE, klemm((f - .1) / .45)), ROLLE); if (L.unten) this.zeig(B.haengt, false); else this.spanne(B.haengt, nabe, ROLLE); } else for (const k of ['ab', 'quer', 'haengt']) this.zeig(B[k], false);
    /* Die Kessel: Bevor er wirft, hängt einer in seiner Linken */
    for (const o of this.toepfe) { this.zeig(o.netze, sicht && o.da); if (sicht && o.da) this.lege(o.netze, M4.compose(o.p, o.q, EINS)); }
    /* Instrumente: am Mund und auf den Knien; wer aufsteht oder fällt, lässt sie liegen */
    let sch = false; for (const [i, p] of this.leute.entries()) { const l = this.geraet[i], z = p.z, da = sicht && !!this.geraet[i]; this.zeig(l, da); if (!da) continue; const sp = this.spielt(p); if (sp) { p.liegt = null; const N = z.nr, g = z.gross; if (p.spiel === 'trommel') { sch = true; const c = V().copy(z.P[N.becken]).addScaledVector(V(Math.sin(z.dreh), 0, Math.cos(z.dreh)), .31 * g); c.y = z.yo + .58 * g; const kipp = V(Math.sin(z.dreh) * .22, 1, Math.cos(z.dreh) * .22).normalize(), auf = c.clone().addScaledVector(kipp, 1); this.richte(l, c, auf); const o = c.clone().addScaledVector(kipp, .205); for (const [j, S] of ['L', 'R'].entries()) { const h = z.P[N['hand' + S]].clone().add(V(0, -.05, 0)), quer = V(Math.cos(z.dreh), 0, -Math.sin(z.dreh)).multiplyScalar(j ? -.05 : .05); this.richte(this.schlegel[j], h, o.clone().add(quer).addScaledVector(kipp, .012 + .16 * (z.hebt?.[j] || 0))); } }
        else if (z.rohr) this.richte(l, z.rohr.m, V().addVectors(z.rohr.m, z.rohr.d)); }
      else if (!p.liegt) { const k = p.spiel === 'trommel', a = V(p.o.x, p.o.y, p.o.z).addScaledVector(HAUS, .36), quer = V(-HAUS.z, 0, HAUS.x); p.liegt = k ? [a.clone().add(V(0, .17, 0)), a.clone().add(V(0, .17, 0)).add(quer)] : [a.clone().add(V(0, .03, 0)), a.clone().add(V(0, .03, 0)).addScaledVector(quer, .9).addScaledVector(HAUS, .3)]; this.richte(l, ...p.liegt, V(0, 1, 0)); } else this.richte(l, ...p.liegt, V(0, 1, 0)); }
    for (const s of this.schlegel) this.zeig(s, sch); }

  /* ---- Was geschieht ---- */
  schritt(dt) { if (!dt) return; const I = this.ich, M = this.meute(), raum = imRaum(I.x, -I.z, I.y + .3)?.n || null; this.leuchtet(dt); this.fliegt(dt); this.sitzt(dt); if (!M) return; this.spielen(dt, M, raum); this.kocht(dt, M); }

  /* Der Leuchter */
  kappen(wie = 'hand') { const L = this.L; if (!L.seil) return false; Object.assign(L, { seil: false, gleich: 0, t: 0, y: 0, v: 0, nach: 0 }); this.klang()?.seil({ x: HAKEN.x, y: HAKEN.y - 1.2, z: HAKEN.z }); this.merkt(); this.melde('gekappt', { wie }); return true; }
  leuchtet(dt) {
    const L = this.L; if (L.gleich > 0 && (L.gleich -= dt) <= 0) this.kappen(); if (L.seil) { for (const a of this.pfeile()?.alle || []) if (a.zu === 'flug' && Math.abs(a.p.x - RINGORT.x) < 6 && Math.abs(a.p.z - RINGORT.z) < 6) { const e = a.p.clone().addScaledVector(a.v, dt); if (Math.min(abstandZu(a.p, e, HAKEN, RINGORT), abstandZu(a.p, e, RINGORT, ROLLE), abstandZu(a.p, e, ROLLE, V(MITTE.x, MITTE.y + LEUCHTER.h + NABE, MITTE.z))) < .10) { this.kappen('pfeil'); break; } } return; }
    if (L.t >= 0) L.t += dt; if (L.unten) { L.nach += dt; return; } if (L.t < .06) return; L.v += 9.3 * dt; L.y += L.v * dt; if (this.lampe) this.lampe.i = this.hell * (1 - .55 * klemm(L.y / FAELLT.tief)); if (L.y >= FAELLT.tief) { L.y = FAELLT.tief; L.unten = true; L.nach = 0; this.schlaegtAuf(); } }
  schlaegtAuf() { const I = this.ich, M = this.meute(), o = MITTE; if (this.lampe) this.lampe.i = 0; const kraft = d => sanft(FAELLT.weit, FAELLT.kern, d); let tote = 0, liegt = 0;
    for (const z of M?.lebend || []) { const d = weit(z.o, o), k = kraft(d); if (k <= 0 || Math.abs(z.yo - o.y) > 1) continue; z.leben -= FAELLT.tote * (.35 + .65 * k); z.vomSpieler = true; z.womit = 'leuchter'; z.lauert = z.horcht = false; const r = V(z.o.x - o.x, 0, z.o.z - o.z); if (r.lengthSq() < .01) r.set(1, 0, 0); r.normalize(); if (z.leben <= 0) { z.fallen(null, r, null, .8); tote++; } else { z.umwerfen(r, 1.1, 3.6); liegt++; } }
    const d = Math.hypot(I.x - o.x, I.z - o.z), k = Math.abs(I.y - o.y) < 1 ? kraft(d) : 0, nah = sanft(14, 2, d); if (k > 0 && I.aus < 0) { const r = V(I.x - o.x, 0, I.z - o.z); if (r.lengthSq() < 1e-4) r.set(1, 0, 0); this.trifft(.35 + .4 * k, r.normalize()); } this.wucht(.05 * nah, -1.3 * nah, .2 * nah, .4 * nah, 1.2 * nah);
    const t = this.tropfen?.(), f = this.funken?.(); if (t) for (const [x, z] of [[.8, .2], [-.7, .5], [.1, -.8]]) t.los(V(o.x + x * .6, o.y + .12, o.z + z * .6), V(x, .5, z), 1.7, 5, STAUB); f?.los(V(o.x, o.y + .2, o.z), V(0, 1, 0)); this.klang()?.leuchterFaellt(V(o.x, o.y + .3, o.z), nah); M?.bewohner.laerm({ x: o.x, z: o.z, y: o.y }, FAELLT.laerm, 4, true); this.neuesLicht(o.x, o.z, 9); this.melde('leuchter', { tote, liegt, weit: d }); this.merkt(); }
  /* Fährt der Hieb durchs Seil? auge und d wie in main.js */
  imWeg(auge, d) { if (!this.L.seil || this.L.gleich || Math.abs(auge.y - 1.6 - R.y) > .6) return false; const v = V(HAKEN.x - auge.x, 0, HAKEN.z - auge.z), l = v.length(), f = d.clone().setY(0).normalize(); return l < 1.9 && f.dot(v) / l > .86 && this.kappen(); }

  /* Die Musik: Sie spielen, solange noch einer von ihnen sitzt. Davon steht einer nach dem anderen von der Tafel auf */
  spielen(dt, M, raum) {
    const S = this.musik, B = M.bewohner, hier = raum === 'duernitz', da = this.leute.filter(p => this.spielt(p)), E = R.y + EMPORE.h;
    for (const p of this.leute) { const z = p.z; if (!z || p.tot || !z.lebt) continue; if (z.yo > E - .3) { z.bruestung = this.kante(z); const i = this.leute.indexOf(p); if (z.tut === 'spielt') z.hebt = p.spiel === 'trommel' && S.an ? this.klang()?.trommelt() || TROMMELT(U.uZeit.value) : null; z.ruhig0 = !S.an; } else z.bruestung = null; }
    if (!S.an) { S.seit = hier ? S.seit + dt : 0; if (da.length && hier && (S.seit > SPIEL.nach || this.andere.some(p => p.z?.lebt && !p.z.lauert))) { S.an = true; S.fort = 0; S.lockt = 5; this.melde('musik', { wie: da.length }); } }
    else { S.fort = hier ? 0 : S.fort + dt; if (!da.length || S.fort > SPIEL.still) { S.an = false; S.seit = -2; } }
    this.klang()?.saalmusik(S.an ? this.leute.map(p => this.spielt(p) ? p.z.P[p.z.nr.kopf] : null) : null, this.ich);
    if (S.an && hier && (S.lockt -= dt) < 0) { S.lockt = zw(...SPIEL.lockt); const l = this.andere.filter(p => p.z?.lebt && p.z.lauert && p.z.wach < 0 && p.z.tut !== 'wacht').sort((a, b) => weit(a.z.o, this.ich) - weit(b.z.o, this.ich)); if (l.length) { B.wecken(l[Math.random() * Math.min(3, l.length) | 0].z, .8); this.melde('lockt', {}); } }
    /* Wer mit dem Rücken auf der Tafel landet, steht nicht mehr auf */
    for (const p of this.leute) { const z = p.z; if (z && !p.tot && z.zustand === 'gestuerzt' && !z.sturz && z.yo < E - 1 && z.pkt[0].p.y > z.yo + .62 && z.pkt[1].p.y > z.yo + .62) { z.leben = 0; z.zustand = 'liegt'; z.vomSpieler = true; z.womit = 'sturz'; } }
    /* Wer oben gestört wurde, kommt an die Brüstung und kippt darüber. Und wenn unten keiner mehr sitzt, hält es auch die anderen nicht */
    const letzte = hier && this.andere.every(p => p.tot || (p.z && !p.z.lebt)); if (letzte) S.sturz -= dt; else S.sturz = 3;
    for (const p of this.leute) { const z = p.z; if (!z || p.tot || !z.lebt || z.yo < E - .3) continue; if (!z.lauert && z.zustand === 'kommt') { z.oben = (z.oben || 0) + dt; if (z.oben > SPIEL.geduld && hier) this.hinab(z); } else if (letzte && S.sturz < 0 && z.lauert) { S.sturz = zw(1.6, 2.6); B.wecken(z, .3); z.oben = SPIEL.geduld - 1.5; } } }
  kante(z) { const l = R.l, a = (z.o.x - l.p(0, 0)[0]) * l.u[0] + (-z.o.z - l.p(0, 0)[1]) * l.u[1], d = EMPORE.s[1] - .02 - a; return { n: HAUS, x: z.o.x + HAUS.x * d, z: z.o.z + HAUS.z * d, oben: R.y + EMPORE.h + EMPORE.rand }; }
  hinab(z) { z.oben = 0; z.umwerfen(HAUS.clone(), 1.2, 2.4, { ...this.kante(z), t: 0 }); this.klang()?.stoss(z.P[0]); this.melde('stuerztHerab', { weit: weit(z.o, this.ich) }); }

  /* Die mit den Waffen: was sie zu melden haben, und der fliegende Kessel */
  kocht(dt, M) { const I = this.ich; for (const z of M.bewohner.alle) { if (!z.bewaffnet) continue; const m = z.meldet; z.meldet = null; if (z.wer === 'koch' && z.lebt) { if (!z.lauert && !this.kochWach && z.da) { this.kochWach = true; this.melde('koch', { wie: 'wach' }); } if (z.zustand === 'wirft' && !z.wirfts && z.t > .14) this.haelt(z); }
      if (!m) continue; if (m === 'hackt') { if (weit(z.o, I) < 22 && Math.abs(z.yo - I.y) < 2.5) this.klang()?.hackt(z.klinge(.6)); } else if (m === 'wirft') this.wirf(z); else if (m === 'halb') this.melde('koch', { wie: 'halb' }); else if (m === 'stuerzt') this.melde('gerissen', { wer: z.wer }); } }
  freierTopf() { return this.toepfe.find(o => !o.da) || this.toepfe.filter(o => o.liegt).sort((a, b) => b.t - a.t)[0] || null; }
  haelt(z) { let o = z.topf; if (!o || o.z !== z || o.frei) { o = this.freierTopf(); if (!o) return; Object.assign(o, { da: true, frei: false, liegt: false, z, t: 0 }); z.topf = o; } const h = z.nr.handL; o.p.copy(V(0, 0, .0).applyQuaternion(z.R[h]).add(z.P[h])); o.p.y -= .05; o.q.setFromAxisAngle(OBEN, z.dreh + 1.57); }
  wirf(z) { const o = z.topf, I = this.ich; if (!o || o.frei) return; z.topf = null; const ziel = V(I.x, I.y + 1.15, I.z), d = Math.hypot(ziel.x - o.p.x, ziel.z - o.p.z), t = klemm(d / WURF.tempo, .42, 1.15); ziel.x += I.vx * t * .55; ziel.z += I.vz * t * .55; /* er hält vor, aber nicht genug: Wer zur Seite geht, dem fliegt er vorbei */ o.v.subVectors(ziel, o.p).divideScalar(t); o.v.y += 4.9 * t; o.w.set(-o.v.z, 0, o.v.x).normalize().multiplyScalar(-5.5); Object.assign(o, { frei: true, t: 0, liegt: false, traf: false }); this.klang()?.topf('fliegt', o.p); this.melde('topf', { wie: 'fliegt' }); }
  suppe(p, r, k = 1) { const t = this.tropfen?.(); if (!t) return; t.los(p, r.clone().multiplyScalar(.7).add(V(0, .8, 0)), 1.7 * k, 2.4, SUPPE); t.los(p, r.clone().multiplyScalar(-.4).add(V(.3, .9, -.2)), 1.3 * k, 2.0, SUPPE); }
  fliegt(dt) { const I = this.ich; for (const o of this.toepfe) { if (!o.da || !o.frei) { if (o.da && !o.frei && (!o.z?.lebt || o.z.zustand !== 'wirft')) { o.frei = true; o.v.set(0, 0, 0); o.w.set(1, 0, 0); o.traf = true; } continue; } o.t += dt; if (o.liegt) { if (o.t > 40) o.da = false; continue; }
      o.v.y -= 9.8 * dt; const v = V(o.p.x + o.v.x * dt, o.p.y + o.v.y * dt, o.p.z + o.v.z * dt), wl = o.w.length(); if (wl > .01) o.q.premultiply(new T.Quaternion().setFromAxisAngle(o.w.clone().divideScalar(wl), wl * dt)); const m = V(0, -.18, 0).applyQuaternion(o.q).add(v);
      if (!o.traf && I.aus < 0 && Math.hypot(m.x - I.x, m.z - I.z) < .46 && m.y > I.y + .1 && m.y < I.y + 1.95) { o.traf = true; const r = V(o.v.x, 0, o.v.z).normalize(); this.suppe(m, r.clone().negate()); this.klang()?.topf('trifft', m); this.getroffen(r, { tracht: { hieb: WURF.hieb } }); this.melde('topf', { wie: 'trifft' }); o.v.multiplyScalar(-.18); o.v.y = .6; continue; }
      const bo = hoehe(m.x, m.z, o.p.y + .3); if (!geht(m.x, m.z, klemm(m.y, bo + .3, bo + 1.9), .08)) { if (!o.traf) { this.suppe(m, V(o.v.x, 0, o.v.z).normalize().negate(), .9); this.klang()?.topf('trifft', m); } o.traf = true; o.v.x *= -.22; o.v.z *= -.22; o.p.y = v.y; if (o.p.y > bo + .18) continue; } else o.p.copy(v);
      if (o.p.y < bo + .17) { o.p.y = bo + .17; if (o.v.y < -1.4) { const erst = !o.traf; o.traf = true; o.v.y *= -.24; o.v.x *= .35; o.v.z *= .35; o.w.multiplyScalar(.4); if (erst) this.suppe(V(m.x, bo + .1, m.z), V(o.v.x, 0, o.v.z).normalize(), 1.1); this.klang()?.topf(erst ? 'platscht' : 'rollt', m); } else { const Y = V(0, 1, 0).applyQuaternion(o.q), h = V(Y.x, .06, Y.z); if (h.lengthSq() < .02) h.set(1, .06, 0); h.normalize(); o.q.premultiply(new T.Quaternion().setFromUnitVectors(Y, h)); o.p.y = bo + .148; o.liegt = true; o.t = 0; } } } }

  /* Kurz hinsetzen */
  sitzt(dt) { const S = this.sitz, I = this.ich; if (!S) return; const war = S.t; S.t += dt; I.vx = I.vz = 0; const k = sanft(0, .95, S.t) * (1 - sanft(PLATZ.dauer - 1, PLATZ.dauer, S.t)); this.senkt = k; I.x = misch(S.x, PLATZ.ort.x, k); I.z = misch(S.z, PLATZ.ort.z, k); if (S.t < 1.1) { I.dreh += winkel(PLATZ.dreh - I.dreh) * (1 - Math.exp(-dt * 5)); I.neig += (-.10 - I.neig) * (1 - Math.exp(-dt * 4)); } if (war < .85 && S.t >= .85) { this.ruht?.(); this.klang()?.setztSich(); this.melde('sitzt'); } if (S.t >= PLATZ.dauer || I.aus >= 0) { I.x = S.x; I.z = S.z; this.sitz = null; this.senkt = 0; this.merkt(); } }

  /* ---- Was man mit E tun kann ---- */
  anlass() { const I = this.ich; if (I.aus >= 0 || this.sitz) return null; const vor = (p, d, eng) => { const dx = p.x - I.x, dz = p.z - I.z, l = Math.hypot(dx, dz) || 1; return l < d && Math.abs(I.y - R.y) < 1 && (l < .5 || (-Math.sin(I.dreh) * dx - Math.cos(I.dreh) * dz) / l > eng); };
    if (this.L.seil && !this.L.gleich && vor(HAKEN, 1.75, .6)) return { text: 'Seil kappen', tu: () => { this.L.gleich = this.schlaegt() || .05; } };
    if (!this.sass && vor(PLATZ.ort, 1.35, .3) && this.sauber) return { text: 'Kurz hinsetzen', tu: () => { this.sass = true; this.sitz = { t: 0, x: I.x, z: I.z }; } }; return null; }

  packen() { return { leuchter: +!this.L.seil, sass: +this.sass, koch: +this.kochWach }; }
  /* alt: Spielstand von früher, als es hier noch keine Harnische gab. War der Saal da schon gesäubert, bleibt er es */
  auspacken(d, sauber = []) { this.neu(); if (d) { this.sass = !!d.sass; this.kochWach = !!d.koch; if (d.leuchter) { Object.assign(this.L, { seil: false, unten: true, y: FAELLT.tief, t: 99, nach: 99 }); if (this.lampe) this.lampe.i = 0; } } else for (const p of this.meute()?.bewohner.posten || []) if ((p.sorte || p.tut === 'spielt') && sauber.includes(p.raum === 'kueche' ? 'Küche' : 'Dürnitz')) p.tot = true; this.neuesLicht(MITTE.x, MITTE.z, 9); }
  vonVorn() { this.sitz = null; this.senkt = 0; this.musik.an = false; this.musik.seit = -1; for (const t of this.toepfe) t.da = false; }
}
const M4 = new T.Matrix4(), EINS = V(1, 1, 1), OBEN = V(0, 1, 0);
/* Wie hoch die beiden Schlägel gerade sind, solange kein Ton läuft, der es besser weiß */
export const TROMMELT = t => { const f = (t % .94) / .94, h = a => klemm(Math.abs(((f - a + 1.5) % 1) - .5) * 5); return [h(.5), h(0)]; };
