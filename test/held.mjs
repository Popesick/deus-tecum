// Rechnet nach, was Kastl kann: node test/held.mjs (ohne Browser)
import { Held, KOSTET, bisNaechste, WARE } from '../js/held.js';
let falsch = 0; const ok = (n, g, w = '') => { console.log((g ? 'ok      ' : 'FALSCH  ') + n, w); if (!g) falsch++; };
const zaehl = k => { const h = new Held(); let n = 0; while (h.kann(k)) { h.zahl(k); n++; } return [n, h]; };
{ const [n, h] = zaehl('leicht'); ok('acht leichte Schläge brauchen die Ausdauer auf', n === 8 && h.ausdauer === 0 && h.leer, n); } ok('vier starke ebenso', zaehl('stark')[0] === 4, zaehl('stark')[0]);
const renn = (h, tempo = 4.6) => { let m = 0; const dt = 1 / 60; while (h.rennt && m < 999) { h.renne(tempo * dt); h.schritt(dt, tempo); m += tempo * dt; } return m; };
{ const h = new Held(), m = renn(h); ok('im Festgewand 250 m Sprint', Math.abs(m - 250) < 1, m.toFixed(1)); ok('nach der Erschöpfung nicht sofort wieder', !h.rennt); let t = 0; while (!h.rennt && t < 30) { h.schritt(1 / 60, 0); t += 1 / 60; } ok('nach ein paar Sekunden wieder', t > 2 && t < 5, t.toFixed(1) + ' s'); }
{ const h = new Held(() => ({ axt: 2, bogen: 1, pfeil: 8 })); h.nimm('brot'); const m = renn(h); ok('mit zwei Äxten, Bogen und Brot kürzer', m > 190 && m < 215, m.toFixed(0) + ' m bei ' + h.last.toFixed(1) + ' kg'); }
{ WARE.harnisch = { kg: 25 }; const h = new Held(() => ({ harnisch: 1 })); ok('ein Harnisch von 25 kg halbiert die Strecke', Math.abs(renn(h) - 125) < 1); WARE.harnisch.kg = 45; ok('überladen: kein Sprint, langsamer Gang', !new Held(() => ({ harnisch: 1 })).rennt && new Held(() => ({ harnisch: 1 })).schleppt < 1); delete WARE.harnisch; }
{ const h = new Held(); h.zahl('stark'); const a = h.heile(bisNaechste(1) - 1), b = h.heile(1); ok('Stufenaufstieg hebt Leben und Ausdauer', a === 0 && b === 1 && h.stufe === 2 && h.leben === 110 && h.max === 108 && h.ausdauer === 108 && h.heil === 0); ok('mehrere Stufen auf einmal', h.heile(100 + 140) === 2 && h.stufe === 4); h.heile(1e6); ok('höchstens Stufe 20', h.stufe === 20); }
{ const h = new Held(); h.nimm('brot', 2); h.heile(75); h.zahl('leicht'); const k = new Held(); k.auspacken(JSON.parse(JSON.stringify(h.packen()))); ok('packen und auspacken', JSON.stringify(k.packen()) === JSON.stringify(h.packen())); k.auspacken({}); ok('kaputter Stand: von vorn', k.stufe === 1 && k.gepaeck.brot === 0 && k.ausdauer === 100); }
ok('eine Parade gibt Kraft zurück', (() => { const h = new Held(); h.zahl('stark'); h.gib(KOSTET.parade); return h.ausdauer === 87; })());
console.log(falsch ? falsch + ' Fehler' : 'keine Fehler'); process.exit(falsch ? 1 : 0);
