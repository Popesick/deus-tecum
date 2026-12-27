// Die Toten, die in der Burg geblieben sind: auf der Wiese, im Graben, im inneren Hof. Jeder hat seinen Platz und eine Beschäftigung (stehen, schlurfen, knien, sitzen, zur Brücke hinaufrecken).
// Es sind mehr Plätze als Leute: Besetzt werden immer die nächsten, und wer weit zurückbleibt, wird anderswo gebraucht. Wer erschlagen ist, bleibt es.
import { BEWOHNER as PLAN } from './plan.js';
import { hoehe, verdeckt } from './welt.js';
import { U } from './stoffe.js';
const zw = (a, b) => a + (b - a) * Math.random(), weit = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
/* Schaut der Spieler in diese Richtung, oder liegt sie ihm im Rücken? */
export const imBlick = (ich, o) => { const d = weit(ich, o); return d < 60 && (d < 1 || (-Math.sin(ich.dreh) * (o.x - ich.x) - Math.cos(ich.dreh) * (o.z - ich.z)) / d > .52); };
const sieht = (ich, o) => imBlick(ich, o) && verdeckt({ x: ich.x, y: ich.y, z: ich.z }, o) < .9;

export class Bewohner {
  constructor(meute, alle) { this.m = meute; this.alle = alle; this.takt = 0; this.posten = PLAN.posten.map(p => { const [x, y, h] = p.ort, o = { x, z: -y, y: hoehe(x, -y, h ?? 1e9) }, b = p.blick; return { ...p, ...PLAN.zonen[p.zone], ...(p.weckt ? { weckt: p.weckt } : {}), o, dreh: b ? Math.atan2(b[0] - x, -b[1] - o.z) : null, z: null, tot: false }; }); }
  get grenze() { return PLAN.viele[Math.min(3, Math.max(0, U.uGuete.value))]; }
  lass(p) { if (p.z) { this.m.fort(p.z); p.z.posten = null; } p.z = null; }
  /* Die nächsten freien Plätze besetzen, nie vor den Augen des Spielers: entweder hinter einer Mauer, im Rücken oder so weit weg, dass er im Dunst erst auftaucht */
  besetzen(ich) {
    for (const p of this.posten) if (p.z && (p.z.zustand === 'weg' || p.z.posten !== p)) { p.tot = true; p.z = null; } else if (p.z && !p.z.lebt) p.tot = true; else if (p.z && weit(ich, p.z.o) > PLAN.fort) this.lass(p);
    let da = this.posten.filter(p => p.z?.lebt).length; const frei = this.posten.filter(p => !p.tot && !p.z && !(p.erst && !p.erst(ich))).map(p => [p, weit(ich, p.o)]).filter(([, d]) => d < PLAN.sicht).sort((a, b) => a[1] - b[1]);
    for (const [p, d] of frei) { if (d < 7 || (d < 24 && sieht(ich, p.o))) continue;
      if (da >= this.grenze) { const w = this.posten.filter(q => q.z?.lebt && q.z.lauert).sort((a, b) => weit(ich, b.o) - weit(ich, a.o))[0]; if (!w || weit(ich, w.o) < d + 14 || sieht(ich, w.z.o)) return; this.lass(w); da--; }
      const z = this.alle.find(z => z.zustand === 'weg') || this.alle.filter(z => z.zustand === 'liegt' && z.t > 6 && !sieht(ich, z.o)).sort((a, b) => b.t - a.t)[0]; if (!z) return; this.setz(p, z); if (d >= 24 && sieht(ich, p.o)) z.taucht = 1; da++; } }
  setz(p, z) { p.z = z; z.neu(p.o.x, p.o.z, p.dreh ?? zw(-3.1, 3.1), p.o.y, p.tut); z.posten = p; z.start = null; z.pause = 1e9; z.lauert = true; z.wach = -1; z.fern = 0; return z; }
  wecken(z, nach = zw(.35, .9)) { if (z.lauert && z.wach < 0) z.wach = nach; }
  /* Lärm weckt die Nächsten: höchstens so viele, so weit weg */
  laerm(o, r, n = 2) { for (const z of this.alle.filter(z => z.lebt && z.lauert && weit(z.o, o) < r && Math.abs(z.yo - (o.y ?? z.yo)) < 4).sort((a, b) => weit(a.o, o) - weit(b.o, o)).slice(0, n)) this.wecken(z, zw(.6, 1.8)); }
  schritt(dt, ich) {
    if ((this.takt -= dt) < 0) { this.takt = .25; this.besetzen(ich); } const J = this.m.hatz.jagt;
    for (const z of this.alle) { const p = z.posten; if (!p || !z.lebt) continue; const d = weit(ich, z.o), dy = ich.y - z.yo;
      if (!z.lauert) { z.fern = d > 30 || (d > 16 && Math.abs(dy) > 3) ? z.fern + dt : 0; if (z.fern > 7 && z.zustand === 'kommt') { z.zustand = 'steht'; z.lauert = true; z.wach = -1; z.tut = 'schlurft'; z.heimat = { x: z.o.x, z: z.o.z }; z.hetzt = 0; } continue; } // verloren: Er bleibt, wo er ist, und schlurft umher
      z.reckt = z.tut === 'schaut' && dy > 2.2 && d < 13; // Er sieht jemanden über sich auf der Brücke
      if (z.wach >= 0) { z.horcht = z.wach < .8; if ((z.wach -= dt) < 0) { z.lauert = z.horcht = z.reckt = false; z.zustand = 'kommt'; z.t = 0; z.fern = 0; const e = J ? p.eilt : p.tempo; z.hetzt = e && Math.random() < e[2] ? zw(e[0], e[1]) : 0; z.spur = 0; } continue; }
      if (z.zustand !== 'steht') { z.lauert = false; continue; } // getroffen
      if (z.warte >= 9 || (d < p.weckt * (J ? 1.5 : 1) && Math.abs(dy) < 2.6 && (d < 2 || verdeckt({ x: z.o.x, y: z.yo, z: z.o.z }, ich) < .5))) { z.warte = 0; this.wecken(z, d < 3 ? .3 : undefined); } }
  }
  /* Ohnmacht: Wer noch lebt, steht wieder an seinem Platz */
  vonVorn() { for (const p of this.posten) if (p.z?.lebt) this.lass(p); this.takt = 0; }
}
