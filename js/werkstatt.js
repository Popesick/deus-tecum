// Meister Jörg und seine Büchsenwerkstatt: Erst sind da drei Bretter vor der Tür, dann ein Lauf, der auf Kastl zeigt, dann ein Streit und am Ende ein Rosenkranz mit sechs Läufen.
// Hier stehen der Ablauf, die Wege des Meisters und die Lage der beweglichen Stücke. Gebaut sind sie in js/werkbau.js und js/waffen.js, die Texte stehen in js/worte.js. Wie weit die Geschichte ist, sagt allein, welche Sätze schon gefallen sind.
import * as T from '../lib/three.module.js';
import { WERKTUER, geht, hoehe } from './welt.js';
import { RAUM, KE, imRaum } from './raeume.js';
import { zur } from './ebene.js';
import { tuerblatt } from './treppen.js';
import { tuerSchritt, tuerLage } from './tuer.js';
import { wand } from './bewohner.js';
import { person, PERSONEN, menschenLaden } from './mensch.js';
import { nagelbrett, tuerschein, decktuch, buechse } from './werkbau.js';
import { Knall } from './pulver.js'; import { KRANZORT } from './rosenkranz.js'; import { liegen } from './abgelegt.js';
import { KELLERSTAUB as STAUB } from './leben.js';
import { klemm, sanft, misch } from './zufall.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), weit = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), winkel = a => Math.atan2(Math.sin(a), Math.cos(a)), hin = (a, b) => Math.atan2(b.x - a.x, b.z - a.z), EINS = V(1, 1, 1), bis = (g, a, b) => Array.from({ length: b - a + 1 }, (_, i) => `${g}_${String(a + i).padStart(2, '0')}`);
const ort = (raum, s, q, h = 0) => { const r = RAUM[raum], p = r.l.p(s, q); return V(p[0], r.y + h, -p[1]); }, W = (s, q, h) => ort('werkstatt', s, q, h), P = (s, q, h) => ort('probe', s, q, h);
const L = RAUM.werkstatt.l, US = V(L.u[0], 0, -L.u[1]), UQ = V(L.n[0], 0, -L.n[1]), OBEN = V(0, 1, 0);

/* Wo Jörg stehen, sitzen und gehen kann, und welche Stellen miteinander verbunden sind */
const STELLEN = { schanze: W(11.0, 5.78), vorbank: W(11.35, 6.18), ecke: W(12.95, 6.2), tuer: W(14.7, 5.7), stand: P(16.75, 5.7), tisch: P(18.35, 5.45), abseits: P(17.25, 6.55), quer: W(13.0, 7.55), werkbank: W(11.7, 7.92) };
const WEGE = { schanze: ['vorbank', 'ecke'], vorbank: ['schanze', 'ecke'], ecke: ['schanze', 'vorbank', 'tuer', 'quer'], tuer: ['ecke', 'stand', 'quer'], stand: ['tuer', 'tisch', 'abseits'], tisch: ['stand', 'abseits'], abseits: ['stand', 'tisch'], quer: ['ecke', 'tuer', 'werkbank'], werkbank: ['quer'] };
const weg = (a, b) => { const von = { [a]: null }, r = [a]; for (const n of r) for (const m of WEGE[n]) if (von[m] === undefined) { von[m] = n; r.push(m); } const l = []; for (let n = b; n; n = von[n]) l.unshift(n); return l; };
/* Die Bank hinter der Schanze: zwei Plätze, der Blick geht zur Tür */
export const BANK = { er: W(11.35, 6.70), ich: W(10.55, 6.70), davor: W(10.55, 6.16), dreh: 0 }; { const p = W(11.1, 4); BANK.dreh = Math.atan2(BANK.ich.x - p.x, BANK.ich.z - p.z); }
/* linie: So weit darf man, bevor er schießt (q in der Werkstatt). laden: Sekunden, bis er wieder schießen kann. schaden: was es Kastl kostet, wenn er nicht hört. tote: wie viel Leben ein Schuss einen Toten kostet */
export const BUECHSE = { linie: 4.25, laden: 6, schaden: .14, tote: 6 };
/* Was es hier zu holen gibt. pulver: so viele Schüsse trägt Kastl höchstens lose bei sich; kruege: so viele Donnerkrüge, neu: Sekunden, bis Jörg neue gestopft hat */
export const VORRAT = { pulver: 24, kruege: 3, neu: 150 };
const HOERT = new Set(['stollen2', 'irr1', 'eiskeller']), TUERORT = V(WERKTUER.mitte[0], KE + 1.2, WERKTUER.mitte[1]), AMBOSS = W(9.05, 7.35, .8), TUCH = P(17.55, 4.55, .8), FASS = W(14.5, 2.95, 1), TRUHE = W(14.95, 8.6, .5), HAMMER = W(13.75, 8.62, .86);
const STREIT = [...bis('K5_JOE', 1, 13), .2, 'K5_JOE_14', 'K5_JOE_15', 'K5_JOE_16', 1.3, 'K5_JOE_17', .7, 'K5_JOE_18', 2.6, 'K5_JOE_19', 1.3, 'K5_JOE_20'];
/* Die Bretter: Höhe links und rechts, wo sie am Ende liegen (s und q im Gang, Winkel) */
const BRETTER = [[.55, .74, 10.75, -.42, 1.32], [1.20, 1.02, 10.95, .38, 1.80], [1.60, 1.64, 10.35, .40, 1.45]];

export class Werkstatt {
  /* spiel: { ich, kampf, sprecher, keller, meute(), klang(), tropfen(), funken(), neuesLicht(x, z, r), merkt(), melde(was, d), wink(text), trifft(kraft, richtung), rempelt(schaden, richtung), gibt(was, zahl), sauber() } */
  constructor(spiel) { Object.assign(this, spiel); this.teile = {}; this.neu(); }
  neu() { Object.assign(WERKTUER, { auf: 0, soll: 0, warte: 0, klemmt: false, bretter: 3 }); this.brett = [-1, -1, -1]; this.geklopft = false; this.still = 0; this.schlag = 1; this.reihe = 0; this.sitz = null; this.senkt = 0; this.sturz = -1; this.lehnt = 0; this.tuch = 0; this.lade = 0; this.offen = []; this.krugzeit = 0; this.schuesse = 0; this.wo = 'schanze'; this.war = ''; this.mahnte = false; this.brachte = false; if (this.joerg) this.stellAuf(); }
  /* In der Türlaibung ist man in keinem Raum: Dann zählt die Werkstatt */
  raumVon(I) { const r = imRaum(I.x, -I.z, I.y + .3)?.n; return r || (Math.abs(I.y - KE) < 1 && weit(I, TUERORT) < 1.6 ? 'stollen2' : r); }
  hat(id) { const S = this.sprecher; return S.hat(id) && S.jetzt?.id !== id; } // gesagt und verklungen
  /* zu, zielt, sitzt, probe, schuss, frei */
  /* Hat er es schon bekommen, auch wenn es gerade irgendwo liegt? */
  hatte(ding) { return !!this.kampf.hat[ding] || liegen(ding) > 0; }
  get lage() { if (!WERKTUER.soll) return 'zu'; if (this.hat('K5_ROS_11')) return 'frei'; if (this.hatte('rosenkranz')) return 'schuss'; if (this.hat('K5_JOE_24') && !this.sitz) return 'probe'; return this.sprecher.hat('K5_JOE_17') ? 'sitzt' : 'zielt'; }

  /* ---- Bauen ---- teil(Netz) baut ein Netz ins Bild und gibt seine Teile zurück */
  laden(szene, teil) {
    const t = N => { const n = teil(N); for (const m of n) m.userData.grube = true; return n; }, X = WERKTUER; this.teile = { tuer: t(tuerblatt(X.breit, X.h - .02)), schein: t(tuerschein(X.b, X.h)), bretter: BRETTER.map((_, i) => t(nagelbrett(1.42, i))), tuch: t(decktuch(false)), haufen: t(decktuch(true)), buechse: t(buechse()) }; for (const k of ['tuch', 'haufen', 'buechse']) for (const m of this.teile[k] || []) m.userData.lose = true;
    const M = new T.Matrix4(), d = V(X.d[0], 0, X.d[1]), n = V(X.n[0], 0, X.n[1]), t0 = V(X.mitte[0], KE, X.mitte[1]).addScaledVector(n, .5 + .02); this.lege(this.teile.schein, M.makeBasis(d, OBEN, n).setPosition(t0)); this.lege(this.teile.tuch, M.makeBasis(US, OBEN, UQ).setPosition(TUCH)); this.lege(this.teile.haufen, M.makeBasis(US, OBEN, UQ).setPosition(P(16.98, 4.52, .8))); this.knall = new Knall(szene); }
  /* Was hier liegt, bis Kastl es bekommt: { kranz, gestell, schnur, hammer }, je eine Liste von Netzen. Der Rosenkranz liegt auf der Seite, der Griff zeigt zu Kastl */
  waffen({ kranz, gestell, schnur, hammer }) { for (const m of [...kranz, ...gestell, ...schnur, ...hammer]) Object.assign(m.userData, { grube: true, lose: true }); const X = OBEN.clone().negate(), Y = UQ.clone().negate(), B = new T.Matrix4().makeBasis(X, Y, V().crossVectors(X, Y)).setPosition(TUCH.clone().add(V(.02, .052, 0)).addScaledVector(UQ, -.04).addScaledVector(US, .20)), M = new T.Matrix4(); this.lege(gestell, B); this.lege(kranz, M.makeTranslation(...KRANZORT).premultiply(B)); const Z = OBEN.clone(), A = Y.clone().multiplyScalar(.93).addScaledVector(US, -.36).normalize(); this.lege(schnur, M.makeBasis(V().crossVectors(A, Z), A, Z).setPosition(TUCH.clone().add(V(0, .008, 0)).addScaledVector(US, .30).addScaledVector(UQ, .03)));
    const a = US.clone().multiplyScalar(.98).addScaledVector(UQ, .2).normalize(), x = OBEN.clone(); this.lege(hammer, M.makeBasis(x, a, V().crossVectors(x, a)).setPosition(HAMMER.clone().add(V(0, .024, 0)))); Object.assign(this.teile, { rosenkranz: [...kranz, ...gestell, ...schnur], hammer }); }
  async leute(szene, haut) { await menschenLaden(['joerg']); const m = person(szene, haut, PERSONEN.joerg); m.wer = 'joerg'; m.leben0 = m.leben; m.eigen = true; /* gehört nicht zum Hof */ m.sichtbar = false; this.meute().menschen.push(m); this.joerg = m; this.stellAuf(); return m; }
  lege(l, m) { for (const n of l || []) { n.matrix.copy(m); n.matrixWorld.copy(m); } }
  zeig(l, an) { for (const m of l || []) if (m.userData.an !== an) m.userData.an = m.visible = an; }

  /* Ihn dorthin stellen, wo er gerade hingehört: beim Laden, und wenn niemand hinsieht */
  get ziel() { const l = this.lage; return l === 'zu' || l === 'zielt' ? 'schanze' : l === 'sitzt' ? 'vorbank' : l === 'probe' ? 'tisch' : l === 'schuss' ? 'abseits' : 'werkbank'; }
  stellAuf() { const m = this.joerg, z = this.ziel, o = STELLEN[z], sitzt = this.lage === 'sitzt'; this.wo = z; m.neu(sitzt ? BANK.er.x : o.x, sitzt ? BANK.er.z : o.z, z === 'werkbank' ? hin(o, W(11.7, 9)) : z === 'tisch' ? hin(o, TUCH) : hin(o, TUERORT), KE + .3, sitzt ? 'sitzt' : null); m.leben = m.leben0; m.bewaffnet = z === 'schanze'; m.H = m.bewaffnet ? 'zielt' : 'wache'; this.lehnt = m.bewaffnet ? 0 : 1; m.hin = m.schau = null; m.zittert = 0; m.sprung = true; }

  /* ---- Vor jedem Bild ---- sicht: Ist der Keller gerade zu sehen? */
  stellen(dt, sicht) {
    const B = this.teile, X = WERKTUER, M = this.m ||= new T.Matrix4(); if (!B.tuer) return; const hier = sicht && weit(this.ich, TUERORT) < 26; this.zeig(B.tuer, sicht); this.zeig(B.schein, hier && !X.auf); const kranz = this.hatte('rosenkranz'); this.zeig(B.tuch, hier && !this.tuch && !kranz); this.zeig(B.haufen, hier && (!!this.tuch || kranz)); this.zeig(B.rosenkranz, hier && !!this.tuch && !kranz); this.zeig(B.hammer, hier && !this.hatte('hammer'));
    if (X.auf !== this.tuerWar) { this.tuerWar = X.auf; tuerLage(M, X); this.lege(B.tuer, M); if (weit(this.ich, X) < 16 && (!X.auf || X.auf === X.soll || Math.abs(X.auf - (this.tuerLicht ?? 0)) > .12)) { this.tuerLicht = X.auf; this.neuesLicht(X.x, X.z, 8); } }
    const G = RAUM.stollen2.l, a = V(G.u[0], 0, -G.u[1]), quer = V(G.n[0], 0, -G.n[1]); /* Bretter: Ein Ruck reißt das eine Ende los, dann kippt es herunter und bleibt liegen */
    for (const [i, [h0, h1, s, q, w]] of BRETTER.entries()) { const l = B.bretter[i], t = this.brett[i]; this.zeig(l, hier); if (!hier || l.t === t) continue; l.t = t; const an = ort('stollen2', 11.43, 0, (h0 + h1) / 2), kipp = Math.atan2(h1 - h0, 1.42), x0 = quer.clone().multiplyScalar(Math.cos(kipp)).addScaledVector(OBEN, Math.sin(kipp)), z0 = a.clone().negate(), B0 = new T.Matrix4().makeBasis(x0, V().crossVectors(z0, x0), z0); if (t < 0) { this.lege(l, B0.setPosition(an)); continue; }
      const q0 = new T.Quaternion().setFromRotationMatrix(B0), x1 = quer.clone().multiplyScalar(Math.cos(w)).addScaledVector(a, Math.sin(w)), q1 = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x1, V().crossVectors(OBEN, x1), OBEN)), f = klemm(t / .75), los = sanft(0, .25, f), u = klemm((f - .12) / .88), fall = u * u, p = an.clone().lerp(ort('stollen2', s, q, 0), sanft(0, 1, u)); p.y = misch(an.y, KE + .02 + .012 * i, fall) + .10 * los * (1 - f); this.lege(l, M.compose(p, q0.slerp(q1, sanft(.05, .95, f)), EINS)); }
    /* Seine Büchse: in den Händen, oder sie lehnt von hinten an der Schanze, den Kolben auf dem Boden und den Lauf an der Oberkante */
    const m = this.joerg; this.zeig(B.buechse, hier && !!m?.da); if (hier && m) { const Y = m.wS.clone().normalize(), X1 = OBEN.clone().multiplyScalar(-1).addScaledVector(Y, Y.y).normalize(), g = m.wP.clone().addScaledVector(Y, -(1 - m.w.tr) * m.gross), H = this.m2 ||= new T.Matrix4(); H.makeBasis(X1, Y, V().crossVectors(X1, Y)); if (this.lehnt < 1) this.hand = { p: g, q: new T.Quaternion().setFromRotationMatrix(H) }; if (!this.lehnt) this.lege(B.buechse, M.copy(H).setPosition(g)); else { const y = V(0, .933, 0).addScaledVector(UQ, -.36).normalize(), x = UQ.clone().addScaledVector(y, -UQ.dot(y)).normalize(), Q = new T.Quaternion().setFromRotationMatrix(H.makeBasis(x, y, V().crossVectors(x, y))), p = W(10.35, 4.826, .430), h = this.hand || { p, q: Q }, k = sanft(0, 1, this.lehnt); this.lege(B.buechse, M.compose(h.p.clone().lerp(p, k), h.q.clone().slerp(Q, k), EINS)); } }
    this.knall?.schritt(dt); }

  /* ---- Was geschieht ---- */
  schritt(dt) {
    if (!dt) return; const I = this.ich, X = WERKTUER, S = this.sprecher, raum = this.raumVon(I), drin = raum === 'werkstatt' || raum === 'probe'; tuerSchritt(dt, X.auf > .5 ? [] : [I], X); for (let i = 0; i < 3; i++) if (this.brett[i] >= 0 && this.brett[i] < 1) { const w = this.brett[i]; this.brett[i] = Math.min(1, w + dt); if (w < .72 && this.brett[i] >= .72) this.klang()?.fassHaelt(ort('stollen2', 10.9, 0)); }
    this.still = Math.max(0, this.still - dt); this.lade = Math.max(0, this.lade - dt); this.krugzeit = Math.max(0, this.krugzeit - dt); this.setztSich(dt); this.stuerzt(dt); const lage = this.lage; if (lage !== this.war) { this.war = lage; this.merkt(); }
    /* Was er verspricht, gibt er auch, sobald der Satz verklungen ist */
    this.offen = this.offen.filter(o => { if (!this.hat(o.nach)) return true; this.gibt(o.was, o.zahl); return false; });
    /* Hinter der vernagelten Tür hämmert jemand, und später an der Werkbank auch wieder */
    if (I.aus < 0 && !S.redet && !this.still && (lage === 'zu' ? HOERT.has(raum) : lage === 'frei' && (drin || HOERT.has(raum)) && this.wo === 'werkbank' && !this.beiIhm) && (this.schlag -= dt) < 0) { this.reihe++; this.schlag = this.reihe % 4 ? .62 + Math.random() * .12 : (lage === 'zu' ? 2.2 : 5) + Math.random() * 2.5; this.klang()?.haemmert(lage === 'zu' ? TUERORT : W(11.9, 8.5, .9)); }
    const m = this.joerg; if (!m) return; const nah = drin || raum === 'stollen2'; m.sichtbar = nah && X.auf > .02; if (!nah || lage === 'zu') { if (this.wo !== this.ziel || lage === 'zu') { if (this.wo !== this.ziel) this.stellAuf(); } if (!m.sichtbar) return; }
    this.auge ||= V(); this.auge.set(I.x, I.y + 1.6 - .47 * this.senkt, I.z); const d = weit(I, m.o), hoert = () => { const r = this.raumVon(I); return I.aus < 0 && (r === 'werkstatt' || r === 'probe' || (r === 'stollen2' && weit(I, TUERORT) < 4.5)); };
    this.jetzt(dt, lage, raum, d, hoert); this.gehen(dt, m, d); this.wehrt(dt, m, raum); m.schritt(dt); }
  jetzt(dt, lage, raum, d, hoert) {
    const S = this.sprecher, I = this.ich, m = this.joerg, ruhig = this.friede(); if (lage === 'zielt') { m.bewaffnet = true; m.H = this.hat('K5_JOE_07') || S.jetzt?.id === 'K5_JOE_07' ? 'gesenkt' : 'zielt'; const q = raum === 'werkstatt' ? zur(I.x, -I.z, L).q : 0; if (WERKTUER.auf > .45 && ruhig && !S.redet && hoert()) S.sag(STREIT, { vor: .25, solange: hoert });
      if (q > BUECHSE.linie && I.aus < 0 && !this.lade && (raum === 'werkstatt')) this.warnt(); return; }
    if (lage === 'sitzt') { if (!S.redet && ruhig && !this.hat('K5_JOE_20') && hoert()) S.sag(STREIT, { vor: .4, solange: hoert }); }
    else if (lage === 'probe') { if (raum === 'probe' && this.wo === 'tisch' && !S.redet && !this.hat('K5_ROS_08')) { if (!S.hat('K5_JOE_25')) this.klang()?.schellen(TUCH); S.sag(['K5_JOE_25', .1, 'K5_JOE_26', 1.0, ...bis('K5_ROS', 1, 8)], { vor: .5, solange: hoert }); } if (!this.tuch && S.hat('K5_ROS_01')) { this.tuch = 1; this.klang()?.setztSich(); } }
    else if (lage === 'frei') { if (raum === 'werkstatt' && !S.redet && ruhig && !S.hat('N_WST_05') && this.wo === 'werkbank') S.sag('N_WST_05', { vor: .8, solange: hoert }); } }
  /* Ist niemand hinter Kastl her? */
  friede() { const M = this.meute(), I = this.ich; return I.aus < 0 && !M.lebend.some(z => !z.lauert && Math.abs(z.yo - I.y) < 2 && weit(z.o, I) < 9 && !wand({ x: z.o.x, y: z.yo, z: z.o.z }, { x: I.x, y: I.y, z: I.z })); }
  /* Der Schuss über seinen Kopf. Wer danach noch einmal über die Schanze will, dem tut es weh */
  warnt() { const I = this.ich, m = this.joerg, S = this.sprecher, z = V(I.x, I.y + 2.3, I.z); this.lade = BUECHSE.laden; this.feuer(m, z); const r = V(I.x - m.o.x, 0, I.z - m.o.z).normalize(), t = this.tropfen(); if (t) for (let i = 0; i < 3; i++) t.los(V(I.x + r.x * .5, KE + 2.6, I.z + r.z * .5), V(.3 * (i - 1), -1, .2), 1.4, 5, STAUB); this.rempelt(this.mahnte ? BUECHSE.schaden : 0, r); this.mahnte = true; S.sag('N_WST_03', { oft: true, vor: .2 }); }
  feuer(m, ziel) { const a = m.wP.clone().addScaledVector(m.wS, .8 * m.gross), d = V().subVectors(ziel, a).normalize(); this.knall?.los(a.clone().addScaledVector(d, .12), .22, d); this.keller.pulver.blitz = Math.max(this.keller.pulver.blitz, .45); this.funken()?.los(a, d.clone().multiplyScalar(2)); this.klang()?.schuss(a); m.fed.v.x -= 3; this.meute().bewohner.laerm({ x: a.x, y: KE, z: a.z }, 14, 3, true); return d; }
  /* Folgt Kastl jemand herein, schießt der Meister */
  wehrt(dt, m, raum) { const M = this.meute(), S = this.sprecher; if ((this.wahl = (this.wahl ?? 0) - dt) < 0) { this.wahl = .3; let best = null, bd = 9; for (const z of M.lebend) { if (z.lauert || Math.abs(z.yo - KE) > 1) continue; const r = imRaum(z.o.x, -z.o.z, z.yo + .3)?.n; if (r !== 'werkstatt' && r !== 'probe') continue; const d = weit(z.o, m.o); if (d < bd && !wand({ x: z.o.x, y: z.yo, z: z.o.z }, { x: m.o.x, y: m.yo, z: m.o.z })) { bd = d; best = z; } } this.feind = best; }
    const z = this.feind; if (!z?.lebt || m.sitz > .02 || this.lage === 'zu') { if (this.greiftWar) { this.greiftWar = false; if (this.lage !== 'zielt') m.bewaffnet = false; } return; } if (!this.brachte) { this.brachte = true; S.sag('N_WST_06', { oft: true, vor: .1 }); }
    this.greiftWar = true; m.bewaffnet = true; m.H = 'zielt'; m.hin = null; m.front = winkel(m.front + klemm(winkel(hin(m.o, z.o) - m.front) * 6, -4, 4) * dt); m.schau = z.P[z.nr.kopf]; this.lehnt = Math.max(0, this.lehnt - dt * 3); if (this.lade > BUECHSE.laden - 3 || this.lehnt || Math.abs(winkel(hin(m.o, z.o) - m.front)) > .25) return; this.lade = BUECHSE.laden; const d = this.feuer(m, z.P[1]), a = m.wP.clone(), tr = z.treffen(a, d, 12, .5, .2); z.vomSpieler = false; z.getroffen(tr, m.o, { schaden: BUECHSE.tote, wucht: 4, taumel: 1.4, stark: true, kopf: 1.5 }); }
  /* Wege: von Stelle zu Stelle, hinsetzen, aufstehen, sich umdrehen */
  gehen(dt, m, d) {
    const z = this.ziel, lage = this.lage, I = this.ich, S = this.sprecher, redet = S.jetzt?.wer === 'Jörg', sitzt = lage === 'sitzt' || this.sitz; if (lage !== 'zielt' && !this.greiftWar) { m.bewaffnet = false; this.lehnt = Math.min(1, this.lehnt + dt / .8); } this.beiIhm = lage === 'frei' && (d < 2.7 || redet);
    let w = m.front; m.hin = null; const soll = lage === 'sitzt' && this.wo === 'vorbank' && weit(m.o, STELLEN.vorbank) < .75 ? 1 : 0; if (soll || m.sitz > 0) { /* auf der Bank: erst rückwärts heran, dann hinunter */ m.tut = soll ? 'sitzt' : null; w = hin(BANK.er, W(11.1, 3)); const gedreht = Math.abs(winkel(w - m.front)) < .5; if (gedreht || !soll) m.sitz = klemm(m.sitz + (soll ? dt / 1.15 : -dt / 1.0)); const k = sanft(0, .8, m.sitz), a = STELLEN.vorbank; m.o.x = misch(a.x, BANK.er.x, k); m.o.z = misch(a.z, BANK.er.z, k); }
    else if (this.wo !== z || weit(m.o, STELLEN[z]) > .12) { const l = weg(this.wo, z), n = l[1] && weit(m.o, STELLEN[this.wo]) < .35 ? l[1] : l[1] && this.unterwegs ? this.unterwegs : l[0], Z = STELLEN[n]; this.unterwegs = n; w = hin(m.o, Z); const vorn = Math.sin(w) * (I.x - m.o.x) + Math.cos(w) * (I.z - m.o.z); this.steht = d < .85 && vorn > .15 ? (this.steht || 0) + dt : 0; if (weit(m.o, Z) < (n === z ? .1 : .3)) { this.wo = n; this.unterwegs = null; } else if (Math.abs(winkel(w - m.front)) < 1.1 && !(this.steht && this.steht < 2)) { m.hin = Z; m.eil = 1.05; } }
    else w = lage === 'frei' ? (this.beiIhm ? hin(m.o, I) : hin(m.o, W(11.9, 9))) : lage === 'probe' ? (S.hat('K5_ROS_01') && d < 4 ? hin(m.o, I) : hin(m.o, TUCH)) : lage === 'schuss' ? (redet || d < 1.6 ? hin(m.o, I) : hin(m.o, P(24, 5.7))) : hin(m.o, I);
    if (!this.greiftWar) m.front = winkel(m.front + klemm(winkel(w - m.front) * 4, -2.6, 2.6) * dt); const gebeugt = lage === 'sitzt' && !S.hat('K5_JOE_21'); m.haende = lage === 'sitzt' ? 'schoss' : lage === 'frei' && !this.beiIhm && this.wo === z ? 'rechen' : lage === 'probe' && S.hat('K5_ROS_01') ? 'brust' : 'haengt'; m.kopfNeig += ((gebeugt ? .5 : lage === 'frei' && !this.beiIhm ? .35 : 0) - m.kopfNeig) * (1 - Math.exp(-dt * 2)); m.schau = gebeugt || (lage === 'frei' && !this.beiIhm) || m.hin ? null : lage === 'probe' && !S.hat('K5_ROS_01') ? TUCH : this.auge; m.lehnt = gebeugt ? .22 : .02; }

  /* ---- Kastl setzt sich dazu, und beim ersten Schuss setzt es ihn hin ---- */
  setztSich(dt) { const S = this.sitz, I = this.ich; if (!S) return; const war = S.t; S.t += dt; I.vx = I.vz = 0; if (S.auf === undefined && S.t > 1.4 && !this.sprecher.redet) S.auf = S.t; const k = sanft(0, .95, S.t) * (S.auf === undefined ? 1 : 1 - sanft(.1, 1.0, S.t - S.auf)); this.senkt = k; I.x = misch(S.x, BANK.ich.x, k); I.z = misch(S.z, BANK.ich.z, k); if (S.t < 1.2) { I.dreh += winkel(BANK.dreh - I.dreh) * (1 - Math.exp(-dt * 5)); I.neig += (-.12 - I.neig) * (1 - Math.exp(-dt * 4)); } if (war < .85 && S.t >= .85) { this.klang()?.setztSich(); this.sprecher.sag(['K5_JOE_21', 1.0, 'K5_JOE_22', .4, 'K5_JOE_23', .5, 'K5_JOE_24'], { vor: 1.2 }); }
    if (I.aus >= 0 || (S.auf !== undefined && S.t - S.auf > 1.05)) { I.x = S.x; I.z = S.z; this.sitz = null; this.senkt = 0; this.merkt(); } }
  get liegt() { return this.sturz >= 0; }
  stuerzt(dt) { if (this.sturz < 0) return; const I = this.ich, war = this.sturz; this.sturz += dt; const t = this.sturz, S = this.sprecher; I.vx *= Math.exp(-dt * 6); I.vz *= Math.exp(-dt * 6); if (war < .3 && t >= .3) this.klang()?.stoss({ x: I.x, y: I.y + .2, z: I.z }); if (t < .5) I.neig += (.42 - I.neig) * (1 - Math.exp(-dt * 9)); if (this.halt === undefined && t > 1.6 && !S.redet) this.halt = t; const auf = this.halt === undefined ? 0 : sanft(0, 1.1, t - this.halt); this.senkt = 2.15 * sanft(0, .32, t) * (1 - auf); if (auf >= 1 || I.aus >= 0) { this.sturz = -1; this.senkt = 0; this.halt = undefined; } }
  /* Kastl hat mit dem Rosenkranz geschossen. Beim ersten Mal wirft es ihn um */
  geschossen() { this.schuesse++; const S = this.sprecher; if (S.hat('K5_ROS_11') || this.liegt) return false; this.sturz = 0; this.halt = undefined; S.schweig(); const m = this.joerg; S.sag(['K5_ROS_11', ...(m && weit(m.o, this.ich) < 11 ? [.4, 'K5_ROS_12'] : [])], { vor: .7 }); return true; }

  /* ---- Was man mit E tun kann ---- */
  anlass() {
    const I = this.ich, S = this.sprecher, X = WERKTUER, K = this.klang(), m = this.joerg; if (I.aus >= 0 || Math.abs(I.y - KE) > 1.2 || this.sitz || this.liegt) return null; const vor = (p, d, eng) => { const dx = p.x - I.x, dz = p.z - I.z, l = Math.hypot(dx, dz) || 1; return l < d && (l < .5 || (-Math.sin(I.dreh) * dx - Math.cos(I.dreh) * dz) / l > eng); };
    if (!X.soll) { if (!vor(TUERORT, 2.2, .4)) return null; if (!this.geklopft) return { text: 'Anklopfen', tu: () => { this.geklopft = true; this.still = 9; K?.handlung('klopfen', I); S.sag([1.1, 'N_WST_01', .5, 'N_WST_02']); this.merkt(); } }; if (S.redet && !S.hat('N_WST_02')) return null;
      if (X.bretter) return this.brett.some(t => t >= 0 && t < .55) ? null : { text: 'Brett abreißen', tu: () => { const i = [2, 1, 0].find(i => this.brett[i] < 0); this.brett[i] = 0; X.bretter = i; this.still = 12; K?.balken({ mitte: X.mitte, y: KE }); this.funken()?.los(ort('stollen2', 11.35, i & 1 ? .6 : -.6, BRETTER[i][0]), V(0, .4, 0)); if (i === 2) S.sag('N_WST_04', { vor: .5 }); this.merkt(); } };
      return { text: 'Tür öffnen', tu: () => { X.soll = 1; X.warte = .3; K?.schloss({ mitte: X.mitte, y: X.y }); this.merkt(); } }; }
    if (!m) return null; const lage = this.lage, beiM = vor(m.o, 2.3, .55);
    if (lage === 'sitzt') return this.hat('K5_JOE_20') && !S.redet && vor(BANK.ich, 2.2, .1) ? { text: 'Zu ihm setzen', tu: () => { this.sitz = { t: 0, x: I.x, z: I.z }; } } : null;
    if (lage === 'probe') return this.hat('K5_ROS_08') && vor(TUCH, 1.9, .45) ? { text: 'Den Rosenkranz nehmen', tu: () => { this.gibt('rosenkranz'); S.sag(['K5_ROS_09', .3, 'K5_ROS_10'], { vor: .3 }); this.merkt(); } } : null;
    if (lage !== 'frei') return null;
    if (this.kampf.hat.rosenkranz && this.kampf.rosenkranz.pulver < VORRAT.pulver && vor(FASS, 1.7, .4)) return { text: 'Pulver und Kugeln nachfüllen', tu: () => this.gibt('pulver', VORRAT.pulver) };
    if (S.hat('K5_WER_06') && this.kampf.kruege < VORRAT.kruege && vor(TRUHE, 1.7, .4)) return this.krugzeit > 0 ? { text: '*Jörg stopft noch neue Donnerkrüge' } : { text: 'Donnerkrüge nehmen', tu: () => { this.krugzeit = VORRAT.neu; this.gibt('krug', VORRAT.kruege); } };
    if (beiM && !S.redet && !this.feind) { const g = this.gespraech(); return { text: 'Mit Meister Jörg reden', tu: () => { const da = () => I.aus < 0 && weit(m.o, I) < 8; if (S.sag(g.ids, { oft: !!g.oft, solange: da }) && g.gibt) this.offen = [...this.offen.filter(o => o.was !== g.gibt.was), g.gibt]; } }; } return null; }
  /* Was er zu sagen hat, eins nach dem anderen */
  gespraech() { const S = this.sprecher, neu = id => !S.hat(id); if (this.sauber() && neu('K5_SCH_04')) return { ids: ['K5_SCH_01', .5, 'K5_SCH_02', 'K5_SCH_03', .4, 'K5_SCH_04'], gibt: { nach: 'K5_SCH_02', was: 'seil' } }; if (neu('K5_WER_10') || !this.hatte('hammer')) return { ids: ['K5_WER_10', 'K5_WER_11'], oft: !neu('K5_WER_10'), gibt: { nach: 'K5_WER_10', was: 'hammer' } }; if (neu('K5_WER_06')) return { ids: bis('K5_WER', 4, 6), gibt: { nach: 'K5_WER_06', was: 'krug', zahl: VORRAT.kruege } }; if (this.schuesse >= 6 && neu('K5_WER_03')) return { ids: bis('K5_WER', 1, 3) }; if (S.hat('K5_WER_03') && neu('K5_WER_14')) return { ids: ['K5_WER_14'] }; return { ids: ['N_WST_07'], oft: true }; }

  vonVorn() { this.sitz = null; this.senkt = 0; this.sturz = -1; this.halt = undefined; this.lade = 0; this.feind = null; this.brachte = false; }
  packen() { return { klopft: +this.geklopft, bretter: WERKTUER.bretter, auf: WERKTUER.soll, tuch: this.tuch, schuesse: this.schuesse, mahnte: +this.mahnte, offen: this.offen }; }
  auspacken(d = {}) { this.neu(); this.geklopft = !!d.klopft; const b = d.auf ? 0 : d.bretter ?? 3; Object.assign(WERKTUER, { bretter: b, auf: d.auf ? 1 : 0, soll: d.auf ? 1 : 0 }); for (let i = 0; i < 3; i++) this.brett[i] = i >= b ? 1 : -1; this.tuch = d.tuch | 0; this.schuesse = d.schuesse | 0; this.mahnte = !!d.mahnte; this.offen = Array.isArray(d.offen) ? d.offen : []; this.tuerWar = undefined; if (this.joerg) this.stellAuf(); }
}
