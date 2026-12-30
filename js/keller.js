// Was sich im Keller tun lässt: Kastl sperrt mit dem Schlüssel der Herzogin auf, das größte Fass rollt zur Seite, im vergessenen Gang warten Faden und Springteufel, und die Pulverknechte (js/pulver.js) haben etwas auf dem Rücken.
// Hier stehen die Regeln und die Lage der beweglichen Stücke. Gebaut sind sie in js/kellerbau.js, gesprochen wird in js/geschichte.js.
import * as T from '../lib/three.module.js';
import { KELLERTUER, FASSTOR, BLINDTUER, hoehe } from './welt.js';
import { RAUM, NORD, KE, imRaum, imKeller } from './raeume.js';
import { zur } from './ebene.js';
import { tuerblatt } from './treppen.js';
import { tuerSchritt, tuerLage } from './tuer.js';
import { grossfass, pulverfass, springteufel, faden, klappe } from './kellerbau.js';
import { Pulver } from './pulver.js';
import { U } from './stoffe.js';
import { klemm, sanft } from './zufall.js';

const weit = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), ort = (raum, s, q, h = 0) => { const r = RAUM[raum], p = r.l.p(s, q); return { x: p[0], y: r.y + h, z: -p[1] }; };
/* Der Faden: quer durch den Gang, schienbeinhoch. laerm: so weit wecken die Schellen die Toten */
export const FADEN = { raum: 'stollen', s: -2.35, h: .24, laerm: 16, ort: ort('stollen', -2.35, -8.55, .24) };
/* Der Springteufel: Kasten in der Wand, davor eine lose Platte im Boden */
export const TEUFEL = { raum: 'stollen2', s: 3.7, h: 1.36, platte: .42, schaden: .07, aus: .72, ort: ort('stollen2', 3.7, -.70, 1.36) };
/* Die Laterne am Gürtel, ein Geschenk der Herzogin: Sie leuchtet nur im Keller. Zwischen all dem Papier hält er sie auf Abstand */
export const LATERNE = { hell: 3.5, archiv: 1.4, h: 1.02 }; const PAPIER = new Set(['archiv', 'akten']);
/* Von hier aus hört man, wie hinter der vernagelten Tür gehämmert wird. Und die vier Gänge, die im Kreis führen */
const HOERT = new Set(['stollen2', 'irr1', 'eiskeller']), RING = new Set(['irr1', 'irr2', 'irr3', 'irr4']);
export const ROLLT = 2.7; // so viele Sekunden braucht das Fass
const PROBE = ort('vorrat', -12.05, -8.72, .8), ENDE = ort('stollen2', 11.35, 0, 1.2), WACHT = { ...ort('gewoelbe', -24.65, -4.6), dreh: 0 }; { const p = ort('gewoelbe', -24.65, -7); WACHT.dreh = Math.atan2(WACHT.x - p.x, WACHT.z - p.z); }

export class Keller {
  /* spiel: { ich, meute(), klang(), tropfen(), sagt(ids, o), melde(was, d), hinweis(text), trifft(k, r), rempelt(k, r), neuesLicht(x, z, r), merkt(), schluessel() } */
  constructor(spiel) { Object.assign(this, spiel); this.pulver = new Pulver(spiel); this.neu(); this.blatt = []; this.fass = []; this.faden = []; this.feder = []; this.kopf = []; this.klappe = []; this.blind = []; this.war = ''; this.schlag = 1; }
  neu() { this.gekostet = false; this.riss = 0; /* Faden: 0 gespannt, 1 durchgeschnitten, 2 gerissen */ this.sprang = -1; /* Springteufel: Sekunden seit er heraus ist */ this.rollt = -1; this.amEnde = false; this.fragt = 0; this.runde = []; this.imKreis = false; /* einmal im Kreis gelaufen */ Object.assign(KELLERTUER, { zu: true, auf: 0, soll: 0, warte: 0 }); Object.assign(FASSTOR, { weg: 0, schiebt: false }); Object.assign(BLINDTUER, { auf: 0, soll: 0, warte: 0 }); this.staunt = false; /* vor der Mauer hinter der Tür */ this.pulver?.neu(); }

  /* ---- Bauen ---- teil(Netz, zone) baut ein Netz ins Bild und gibt seine Teile zurück */
  laden(szene, teil) {
    this.blatt = teil(tuerblatt(KELLERTUER.breit, KELLERTUER.h - .02)); const F = FASSTOR; this.fass = teil(grossfass(F.s[1] - F.s[0], F.r)); this.faden = teil(faden()); const t = springteufel(); this.feder = teil(t.feder); this.kopf = teil(t.kopf); this.klappe = teil(klappe()); this.blind = teil(tuerblatt(BLINDTUER.breit, BLINDTUER.h - .04)); for (const l of [this.blind, this.fass, this.faden, this.feder, this.kopf, this.klappe]) for (const m of l) m.userData.grube = true;
    const r = RAUM.stollen, a = r.l.p(FADEN.s, r.q[0]), u = r.l.n, l = r.q[1] - r.q[0]; this.lege(this.faden, new T.Matrix4().set(u[0] * l, 0, -r.l.u[0], a[0], 0, 1, 0, r.y + FADEN.h, -u[1] * l, 0, r.l.u[1], -a[1], 0, 0, 0, 1)); this.pulver.laden(szene, N => { const n = teil(N); for (const m of n) Object.assign(m.userData, { grube: true, lose: true }); return n; }, pulverfass); }
  lege(l, m) { for (const n of l) { n.matrix.copy(m); n.matrixWorld.copy(m); } }
  zeig(l, an) { for (const m of l) if (m.userData.an !== an) m.userData.an = m.visible = an; }
  /* Vor jedem Bild. sicht: Ist der Keller gerade zu sehen? */
  stellen(dt, sicht) {
    { const I = this.ich, u = U.uIch.value, c = Math.cos(I.dreh), s = Math.sin(I.dreh), an = !KELLERTUER.zu && imKeller(I.x, -I.z, I.y + .1), soll = an ? (PAPIER.has(imRaum(I.x, -I.z, I.y + .3)?.n) ? LATERNE.archiv : LATERNE.hell) * sanft(5.3, 4.1, I.y) : 0, t = U.uZeit.value; this.hell = (this.hell ?? soll) + (soll - (this.hell ?? soll)) * (dt ? 1 - Math.exp(-dt * 2.2) : 1); u.set(I.x - c * .20 - s * .24, I.y + LATERNE.h, I.z + s * .20 - c * .24, this.hell < .01 ? 0 : this.hell * (1 + .05 * Math.sin(t * 9.7) * Math.sin(t * 4.3) + .03 * Math.sin(t * 21))); }
    this.zeig(this.fass, sicht); this.zeig(this.blind, sicht); this.zeig(this.faden, sicht && !this.riss); this.zeig(this.klappe, sicht); const t = this.sprang, raus = sicht && t >= 0; this.zeig(this.feder, raus); this.zeig(this.kopf, raus); this.pulver.stellen(dt, sicht);
    const M = this.m ||= new T.Matrix4(), k = KELLERTUER, F = FASSTOR, X = BLINDTUER; if (X.auf !== this.blindWar) { this.blindWar = X.auf; tuerLage(M, X); this.lege(this.blind, M); if (weit(this.ich, X) < 14 && (!X.auf || X.auf === X.soll || Math.abs(X.auf - (this.blindLicht ?? 0)) > .12)) { this.blindLicht = X.auf; this.neuesLicht(X.x, X.z, 7); } } const neu = `${k.auf}|${F.weg}`; if (neu !== this.war) { this.war = neu; tuerLage(M, k); this.lege(this.blatt, M); const o = F.ort(), w = -(F.q() - F.von) / F.r, c = Math.cos(w), s = Math.sin(w), U = [NORD.u[0], -NORD.u[1]]; /* Achse längs s, es rollt nach q */ const N = [NORD.n[0], -NORD.n[1]]; M.set(U[0], -N[0] * s, N[0] * c, o.x, 0, c, s, o.y, U[1], -N[1] * s, N[1] * c, o.z, 0, 0, 0, 1); this.lege(this.fass, M);
      this.alt = (this.alt ?? 9); if (this.alt > .16 || k.auf === k.soll && !F.schiebt) { this.alt = 0; if (weit(this.ich, k) < 14) this.neuesLicht(k.x, k.z, 7); if (weit(this.ich, o) < 14) this.neuesLicht(o.x, o.z, 9); } } this.alt = (this.alt ?? 9) + dt;
    if (!sicht) return; /* Der Teufel: Er schießt heraus, die Feder schwingt nach und lässt ihn nicken; die Klappe hängt danach herunter */
    const l = RAUM.stollen2.l, u = [l.u[0], -l.u[1]], n = [l.n[0], -l.n[1]], P = TEUFEL.ort, auf = t < 0 ? 0 : sanft(0, .10, t) * (1.95 + .35 * Math.exp(-t * 3) * Math.cos(t * 13)), kl = l.p(TEUFEL.s, -.55), kc = Math.cos(auf), ks = Math.sin(auf); M.set(u[0], n[0] * ks, n[0] * kc, kl[0], 0, kc, -ks, RAUM.stollen2.y + 1.12, u[1], n[1] * ks, n[1] * kc, -kl[1], 0, 0, 0, 1); this.lege(this.klappe, M); if (t < 0) return;
    const L = TEUFEL.aus * (sanft(0, .09, t) + .55 * Math.exp(-t * 2.6) * Math.sin(t * 19) * sanft(.05, .12, t)), fall = .30 * sanft(.1, 1.2, t) + .16 * Math.exp(-t * 1.1) * Math.sin(t * 9), schw = .22 * Math.exp(-t * .8) * Math.sin(t * 6.5), z = new T.Vector3(n[0], -fall, n[1]).addScaledVector(new T.Vector3(u[0], 0, u[1]), schw).normalize(), x = new T.Vector3(0, 1, 0).cross(z).normalize(), y = z.clone().cross(x), len = Math.max(.05, L), mm = (e, p) => M.set(x.x, y.x, z.x * e, p.x, x.y, y.y, z.y * e, p.y, x.z, y.z, z.z * e, p.z, 0, 0, 0, 1); this.lege(this.feder, mm(len, P)); this.lege(this.kopf, mm(1, new T.Vector3(P.x, P.y, P.z).addScaledVector(z, len + .04))); }

  /* ---- Was geschieht ---- */
  schritt(dt) {
    if (!dt) return; const I = this.ich, F = FASSTOR, k = KELLERTUER; tuerSchritt(dt, [], k); this.pulver.schritt(dt);
    /* Die Tür vor der Mauer geht zu ihm auf: Wer im Weg steht, macht einen Schritt zurück. Steht sie offen, schaut er erst einmal */
    { const X = BLINDTUER; if (X.soll) { tuerSchritt(dt, [I], X); if (X.klemmt) { I.vx += (X.n[0] * 1.3 - I.vx) * Math.min(1, dt * 9); I.vz += (X.n[1] * 1.3 - I.vz) * Math.min(1, dt * 9); } if (!this.staunt && X.auf > .8) { this.staunt = true; this.melde('mauer'); this.merkt(); } } } const r = imRaum(I.x, -I.z, I.y + .3), wo = r?.n;
    if (this.rollt >= 0) { this.rollt += dt; const v = klemm(this.rollt / ROLLT); F.weg = v * v * (3 - 2 * v); F.schiebt = v < 1; if (v >= 1) { this.rollt = -1; F.weg = 1; this.klang()?.fassHaelt(F.ort()); this.melde('fass'); this.merkt(); } }
    if (wo === 'stollen' && I.aus < 0) { const g = zur(I.x, -I.z, NORD); if (!this.riss && this.vorS !== undefined && (this.vorS - FADEN.s) * (g.s - FADEN.s) <= 0) { this.riss = 2; this.klang()?.schellen(FADEN.ort); this.meute()?.bewohner.laerm({ ...FADEN.ort, y: KE }, FADEN.laerm, 3); this.melde('faden', { riss: true }); this.merkt(); } this.vorS = g.s; } else this.vorS = undefined;
    if (wo === 'stollen2' && I.aus < 0) { const g = zur(I.x, -I.z, RAUM.stollen2.l); if (this.sprang < 0 && Math.abs(g.s - TEUFEL.s) < TEUFEL.platte) { this.sprang = 0; this.klang()?.teufel(TEUFEL.ort); const d = RAUM.stollen2.l; this.rempelt(TEUFEL.schaden, new T.Vector3(d.n[0], 0, -d.n[1])); this.melde('teufel'); this.merkt(); } }
    if (RING.has(wo) && this.runde.at(-1) !== wo) { this.runde.push(wo); if (this.runde.length > 5) this.runde.shift(); this.imKreis ||= this.runde.length === 5 && this.runde[4] === this.runde[0] && new Set(this.runde).size === 4; }
    if (HOERT.has(wo) && I.aus < 0) {
      /* Hinter der vernagelten Tür hämmert jemand. Kommt man heran, wird es kurz still */
      const d = Math.abs(ENDE.x - I.x) + Math.abs(ENDE.z - I.z); if (d < 2.4) { if (!this.amEnde) { this.amEnde = true; this.merkt(); } } if ((this.schlag -= dt) < 0 && this.fragt <= 0) { this.reihe = (this.reihe || 0) + 1; this.schlag = this.reihe % 4 ? .62 + Math.random() * .12 : 2.2 + Math.random() * 2.5; this.klang()?.haemmert(ENDE); } } if (this.fragt > 0) this.fragt -= dt; if (this.sprang >= 0) this.sprang += dt; }

  /* ---- Was man mit E tun kann ---- */
  anlass() {
    const I = this.ich; if (I.aus >= 0) return null; const vor = (p, d, eng) => { const dx = p.x - I.x, dz = p.z - I.z, l = Math.hypot(dx, dz) || 1; return l < d && Math.abs(p.y - I.y - 1) < 1.8 && (l < .5 || (-Math.sin(I.dreh) * dx - Math.cos(I.dreh) * dz) / l > eng); };
    const k = KELLERTUER; if (k.zu && Math.abs(I.y - k.y) < 1 && vor({ x: k.mitte[0], y: k.y + 1, z: k.mitte[1] }, 1.7, .5)) return this.schluessel?.() ? { text: 'Kellertür aufschließen', tu: () => this.oeffne() } : { text: '*Abgeschlossen' }; if (!imKeller(I.x, -I.z, I.y + .1)) return null; const F = FASSTOR, g = zur(I.x, -I.z, NORD);
    if (!F.weg && this.rollt < 0 && g.s > F.s[0] - 1.1 && g.s < F.s[1] + .5 && Math.abs(g.q - F.von) < F.r + 1.8 && vor({ ...F.ort(), y: KE + 1 }, 3.5, .35)) return { text: 'Fass wegrollen', tu: () => { this.rollt = 0; F.schiebt = true; this.klang()?.fassRollt(F.ort(), ROLLT); } };
    { const X = BLINDTUER; if (!X.soll && vor({ x: X.mitte[0], y: X.y + 1, z: X.mitte[1] }, 1.9, .5)) return { text: 'Tür öffnen', tu: () => { X.soll = 1; X.warte = .35; this.klang()?.schloss(X); } }; }
    if (!this.gekostet && vor(PROBE, 1.6, .55)) return { text: 'Wein kosten', tu: () => { this.gekostet = true; this.klang()?.trinken(); this.melde('kostet'); } };
    if (!this.riss && imRaum(I.x, -I.z, I.y + .3)?.n === 'stollen' && vor({ ...FADEN.ort, y: KE + 1 }, 1.7, .4)) return { text: 'Faden durchschneiden', tu: () => { this.riss = 1; this.klang()?.faden(FADEN.ort); this.melde('faden', { riss: false }); this.merkt(); } };
    if (this.fragt <= 0 && vor(ENDE, 1.8, .4)) return { text: 'Anklopfen', tu: () => { this.fragt = 5; this.schlag = 1.4; this.klang()?.handlung('klopfen', I); this.hinweis('Vernagelt. Dahinter hämmert jemand. Hier geht es in der nächsten Fassung weiter.'); } }; return null; }

  get wartet() { return WACHT; } // hier wacht er auf, und hier beginnt, wer nur den Keller spielen will
  oeffne() { const k = KELLERTUER; if (!k.zu) return; k.zu = false; k.warte = .5; k.soll = 1; this.klang()?.schloss(k); this.merkt(); }
  /* Wer im Keller zu Boden geht, wacht oben im Gewölbe wieder auf */
  wacht() { const I = this.ich; if (!imKeller(I.x, -I.z, I.y + .1)) return null; return { x: WACHT.x, z: WACHT.z, y: hoehe(WACHT.x, WACHT.z, WACHT.y + .5), dreh: WACHT.dreh, neig: 0 }; }
  vonVorn() { this.pulver.neu(); }
  packen() { return { tuer: +!KELLERTUER.zu, fass: +(FASSTOR.weg > .5 || this.rollt >= 0), riss: this.riss, teufel: +(this.sprang >= 0), gekostet: +this.gekostet, blind: BLINDTUER.soll, ende: +this.amEnde }; }
  auspacken(d = {}) { this.neu(); if (d.tuer) Object.assign(KELLERTUER, { zu: false, auf: 1, soll: 1 }); if (d.fass) FASSTOR.weg = 1; this.riss = d.riss | 0; this.sprang = d.teufel ? 99 : -1; this.gekostet = !!d.gekostet; if (d.blind) { Object.assign(BLINDTUER, { auf: 1, soll: 1 }); this.staunt = true; } this.blindWar = undefined; this.amEnde = !!d.ende; this.vorS = undefined; this.alt = 9; this.war = ''; }
}
