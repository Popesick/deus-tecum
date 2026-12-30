// Die Toten, die in der Burg geblieben sind: auf der Wiese, im Graben, im inneren Hof, in den Räumen. Jeder hat seinen Platz und eine Beschäftigung (stehen, schlurfen, knien, an der Tafel sitzen, zur Brücke hinaufrecken).
// Es sind mehr Plätze als Leute: Besetzt werden immer die nächsten, und wer weit zurückbleibt, wird anderswo gebraucht. Wer erschlagen ist, bleibt es.
import { BEWOHNER as PLAN } from './plan.js';
import { hoehe, verdeckt, abstand, drinnen, RIEGEL, KELLERTUER } from './welt.js';
import { LEUTE, NACHBARN, imRaum } from './raeume.js';
import { U } from './stoffe.js';
const zw = (a, b) => a + (b - a) * Math.random(), weit = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
/* Schaut der Spieler in diese Richtung, oder liegt sie ihm im Rücken? */
export const imBlick = (ich, o) => { const d = weit(ich, o); return d < 60 && (d < 1 || (-Math.sin(ich.dreh) * (o.x - ich.x) - Math.cos(ich.dreh) * (o.z - ich.z)) / d > .52); };
/* In den Räumen zählt jede Wand: Steht zwischen zwei Augen etwas, das höher ist als ein Tisch? */
export const wand = (a, b) => { if (Math.abs(a.y - b.y) > 2.6) return true; const l = weit(a, b), n = Math.ceil(l / .35); for (let i = 1; i < n; i++) { const t = i / n; if (abstand(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t, a.y + (b.y - a.y) * t + 1.5) < -.06) return true; } return false; };
const zu = (a, b, haus) => haus ? wand(a, b) : verdeckt(a, b) >= .9, sieht = (ich, o, haus) => imBlick(ich, o) && !zu({ x: ich.x, y: ich.y, z: ich.z }, o, haus);
const raumVon = (o, y, alt) => imRaum(o.x, -o.z, y + .3)?.n || (alt && drinnen(o.x, o.z, y + .5) ? alt : null); // auf einer Türschwelle bleibt man noch im alten Raum

export class Bewohner {
  constructor(meute, alle) { this.m = meute; this.alle = alle; this.takt = 0; this.raum = null; this.netz = NACHBARN(false, false); this.offen = ''; this.posten = [...PLAN.posten, ...LEUTE].map(p => { const [x, y, h] = p.ort, o = { x, z: -y, y: hoehe(x, -y, h ?? 1e9) }, b = p.blick; return { ...p, ...PLAN.zonen[p.zone], ...(p.weckt ? { weckt: p.weckt } : {}), o, dreh: b ? Math.atan2(b[0] - x, -b[1] - o.z) : null, z: null, tot: false }; }); }
  kennung(p) { return `${p.raum || p.zone}:${p.ort.slice(0, 2).map(v => v.toFixed(1))}`; }
  packen() { return this.posten.filter(p => p.tot || (p.z && !p.z.lebt)).map(p => this.kennung(p)); }
  auspacken(tot) { const T = new Set(tot); for (const p of this.posten) { this.lass(p); p.leer = 0; p.tot = T.has(this.kennung(p)) || (!!p.frueher && T.has(this.kennung({ ...p, ort: p.frueher }))); } this.takt = 0; this.raum = null; this.offen = null; }
  /* Wer eine Waffe trägt oder oben spielt, kommt zu den anderen hinzu: Sie gehören zum Saal, wie voll er auch ist */
  eigen(p) { return !!p.sorte || p.tut === 'spielt'; }
  get grenze() { return PLAN.viele[Math.min(3, Math.max(0, U.uGuete.value))]; }
  lass(p) { if (p.z) { this.m.fort(p.z); p.z.posten = null; } p.z = null; }
  /* Wie weit ist es zu jemandem? Draußen in gerader Linie, im Haus zählt jede Tür 8 m, und wer im anderen Raum ist, ist weit weg */
  fern(ich, o, raum) { const a = this.raum, W = this.netz.weit, d = weit(ich, o); if (a === raum) return a ? d + 3 * Math.abs(ich.y - o.y) : d; if (a && raum) return (W[a][raum] ?? 9) * 8 + .4 * d; const [innen, aussen] = a ? [a, o] : [raum, ich]; return Math.min(...this.netz.hinaus.map(t => (W[t.raum][innen] ?? 9) * 8 + weit(aussen, t) + 2 * Math.abs((aussen.y ?? t.y) - t.y))); }
  /* Reihenfolge beim Besetzen. Wer gleich in die Dürnitz tritt, soll dort viele an der Tafel sitzen sehen */
  rang(ich, o, raum, tafel) { const d = this.fern(ich, o, raum); return tafel && d < 15 && (!this.raum || this.raum === 'flur') ? d - 9 : d; }
  /* Räume kommen erst in Frage, wenn man höchstens zwei Türen davon entfernt ist */
  offenFuer(ich, p) { const a = this.raum, W = this.netz.weit; if (!p.raum || p.bleibt) return true; if (a) return (W[a][p.raum] ?? 9) < 3; return this.netz.hinaus.some(t => (W[t.raum][p.raum] ?? 9) < 2 && weit(ich, t) < 17 && Math.abs(ich.y - t.y) < 3); }
  /* Die nächsten freien Plätze besetzen, nie vor den Augen des Spielers: entweder hinter einer Mauer, im Rücken oder so weit weg, dass er im Dunst erst auftaucht */
  besetzen(ich) { this.raum = raumVon(ich, ich.y, this.raum); { const o = `${+!RIEGEL.zu}${+!KELLERTUER.zu}`; if (this.offen !== o) { this.offen = o; this.netz = NACHBARN(!RIEGEL.zu, !KELLERTUER.zu); } } const fern = o => this.fern(ich, o, o.raum), wo = z => ({ x: z.o.x, y: z.yo, z: z.o.z, raum: z.raum });
    for (const p of this.posten) if (p.z?.lebt) p.z.raum = p.z.lauert && p.raum ? p.raum : raumVon(p.z.o, p.z.yo, p.z.raum);
    for (const p of this.posten) if (p.z && (p.z.zustand === 'weg' || p.z.posten !== p)) { p.tot = true; p.z = null; } else if (p.z && !p.z.lebt) p.tot = true; else if (p.z && !p.bleibt && fern(wo(p.z)) > PLAN.fort) this.lass(p);
    /* Zu ebener Erde sollen die Spielleute schon dasitzen, bevor man hereinkommt */ const vorzug = p => p.tut === 'spielt' && ich.y < p.o.y && ich.y > p.o.y - 3.5 ? 12 : 0;
    let da = this.posten.filter(p => p.z?.lebt && !this.eigen(p)).length; const frei = this.posten.filter(p => !p.tot && !p.z && this.offenFuer(ich, p)).map(p => [p, this.rang(ich, p.o, p.raum || null, p.auf) - vorzug(p)]).filter(([p, d]) => p.bleibt || d < PLAN.sicht).sort((a, b) => !!b[0].bleibt - !!a[0].bleibt || a[1] - b[1]); // bleibt: einer der Allerletzten (js/geschichte.js), der hat seinen Platz immer
    /* Wer den Platz einnehmen kann: jemand, der gerade nirgends gebraucht wird, oder einer, der schon lange liegt. Für einen Harnisch oder das Hackbeil kommt nicht jeder in Frage */
    const wer = (p, haus) => { const l = this.alle.filter(z => (z.wer || null) === (p.sorte || null)); return l.find(z => z.zustand === 'weg') || l.filter(z => z.zustand === 'liegt' && z.t > 6 && !sieht(ich, { x: z.o.x, y: z.yo, z: z.o.z }, !!z.raum || haus)).sort((a, b) => b.t - a.t)[0]; };
    for (const [p, d] of frei) { const haus = !!(p.raum || this.raum), hier = (p.raum || null) === this.raum; if (p.sorte && !wer(p, haus)) continue; if ((hier && weit(ich, p.o) < (haus ? 4 : 7)) || ((haus || d < 24) && sieht(ich, p.o, haus))) continue;
      if ((!this.eigen(p) && da >= this.grenze) || !wer(p, haus)) { /* kein Platz mehr oder kein Körper frei: Der Fernste macht Platz, auch ein Spielmann, wenn man ihn nicht mehr hört */ const w = this.posten.filter(q => q.z?.lebt && q.z.lauert && !q.bleibt && !q.sorte && !(q.tut === 'spielt' && this.raum === q.raum)).map(q => [q, this.rang(ich, wo(q.z), q.z.raum, q.auf) - vorzug(q)]).sort((a, b) => b[1] - a[1])[0]; if (!w || (!p.bleibt && w[1] < d + (haus ? 3 : 14)) || sieht(ich, wo(w[0].z), haus)) { if (this.eigen(p)) continue; return; } this.lass(w[0]); if (!this.eigen(w[0])) da--; }
      const z = wer(p, haus); if (!z) return; this.setz(p, z); if (d >= 24 && !haus && sieht(ich, p.o)) z.taucht = 1; if (!this.eigen(p)) da++; } }
  setz(p, z) { p.z = z; z.neu(p.o.x, p.o.z, p.dreh ?? zw(-3.1, 3.1), p.o.y, p.tut); z.spiel = p.spiel || null; z.raum = p.raum || null; z.folgt = false; z.platz = p.auf ? { x: p.o.x, z: p.o.z, ax: p.auf[0], az: -p.auf[1] } : null; z.posten = p; z.start = null; z.pause = 1e9; z.lauert = true; z.wach = -1; z.fern = 0; return z; }
  wecken(z, nach = zw(.35, .9)) { if (z.lauert && z.wach < 0) z.wach = nach; }
  /* Die Gesellschaft an der Tafel starrt einen an. Wer sich zu lange in der Dürnitz oder der Hofstube aufhält, vor dem steht einer nach dem anderen auf */
  tafel(dt, ich) { const l = this.raum ? this.alle.filter(z => z.lebt && z.lauert && z.platz && z.wach < 0 && z.raum === this.raum) : []; if (!l.length) { this.geduld = zw(5, 8); return; } if ((this.geduld -= dt) > 0) return; this.geduld = zw(4.5, 9); this.wecken(l.sort((a, b) => weit(a.o, ich) - weit(b.o, ich))[Math.random() * Math.min(3, l.length) | 0], .9); }
  /* Lärm weckt die Nächsten: höchstens so viele, so weit weg. In den Räumen bleibt er hinter der Tür */
  laerm(o, r, n = 2, haus = false) { if (this.m.unten) { for (const z of this.m.tiefe) z.hoert(o, r); return; } for (const z of this.alle.filter(z => z.lebt && z.lauert && z.tut !== 'wacht' && z.tut !== 'spielt' /* die Ehrenwache rührt sich erst, wenn man vor ihr steht, und die Spielleute hören nur sich selbst */ && (!haus || z.raum === this.raum) && weit(z.o, o) < r && Math.abs(z.yo - (o.y ?? z.yo)) < 4).sort((a, b) => weit(a.o, o) - weit(b.o, o)).slice(0, n)) this.wecken(z, zw(.6, 1.8)); }
  schritt(dt, ich) {
    if ((this.takt -= dt) < 0) { this.takt = .25; this.besetzen(ich); } this.tafel(dt, ich); const J = this.m.hatz.jagt; if (this.raum && Math.hypot(ich.vx, ich.vz) > 3.4 && (this.stampft = (this.stampft || 0) - dt) < 0) { this.stampft = .8; this.laerm(ich, 6.5, 2, true); } /* wer drinnen rennt, ist nicht zu überhören */
    for (const z of this.alle) { const p = z.posten; if (!p || !z.lebt) continue; const d = weit(ich, z.o), dy = ich.y - z.yo, haus = !!(z.raum || this.raum);
      if (!z.lauert) { z.fern = d > 30 || (d > 16 && Math.abs(dy) > 3) || (haus && z.raum !== this.raum && this.fern(ich, { x: z.o.x, y: z.yo, z: z.o.z }, z.raum) > 27) ? z.fern + dt : 0; if (z.fern > 7 && z.zustand === 'kommt') { z.zustand = 'steht'; z.lauert = true; z.wach = -1; z.tut = 'schlurft'; z.heimat = { x: z.o.x, z: z.o.z }; z.hetzt = 0; } continue; } // verloren: Er bleibt, wo er ist, und schlurft umher
      z.reckt = z.tut === 'schaut' && dy > 2.2 && d < 13; // Er sieht jemanden über sich auf der Brücke
      if (z.raum) { if ((z.blinzelt = (z.blinzelt ?? 0) - dt) < 0) { z.blinzelt = zw(.3, .7); z.folgt = d < 9.5 && !wand({ x: ich.x, y: ich.y, z: ich.z }, { x: z.o.x, y: z.yo, z: z.o.z }); } } // Sie rühren sich nicht, aber ihre Köpfe drehen sich mit
      if (z.wach >= 0) { z.horcht = z.wach < .8; if ((z.wach -= dt) < 0) { z.lauert = z.horcht = z.reckt = false; z.zustand = 'kommt'; z.t = 0; z.fern = 0; const e = J ? p.eilt : p.tempo; z.hetzt = e && Math.random() < e[2] ? zw(e[0], e[1]) : 0; z.spur = 0; } continue; }
      if (z.zustand !== 'steht') { z.lauert = false; continue; } // getroffen
      if ((z.warte >= 9 && z.tut !== 'spielt') || (d < p.weckt * (J ? 1.5 : 1) && Math.abs(dy) < 2.6 && (haus ? !wand({ x: z.o.x, y: z.yo, z: z.o.z }, { x: ich.x, y: ich.y, z: ich.z }) : d < 2 || verdeckt({ x: z.o.x, y: z.yo, z: z.o.z }, ich) < .5))) { z.warte = 0; this.wecken(z, d < 3 ? .3 : undefined); } }
  }
  /* Ohnmacht: Wer noch lebt, steht wieder an seinem Platz */
  vonVorn() { for (const p of this.posten) if (p.z?.lebt) this.lass(p); this.takt = 0; }
}
