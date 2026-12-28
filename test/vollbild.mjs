// Vollbild mit Knopf und Taste, Maus und Pause dabei: PW=<Ordner mit playwright-core> node test/vollbild.mjs
import { server, chrome, auf } from './schau.mjs';
const s = await server(), b = await chrome(), p = await auf(b, s.url + '?stufe=niedrig&px=.5&keller'); let falsch = 0; const ok = (n, w, z = '') => { console.log((w ? 'ok      ' : 'FALSCH  ') + n + '  ' + z); if (!w) falsch++; };
const lage = () => p.evaluate(() => ({ voll: !!document.fullscreenElement, maus: !!document.pointerLockElement, pause: PROBE.pause(), knopf: document.getElementById('vollbild').textContent, gepaeck: !document.getElementById('gepaeck').hidden, passt: Math.abs(document.getElementById('bild').width / document.getElementById('bild').height - innerWidth / innerHeight) < .01 })), warte = ms => p.waitForTimeout(ms), zeig = o => Object.entries(o).filter(([, v]) => v !== false).map(([k, v]) => v === true ? k : k + ' ' + v).join(', ');
let l = await lage(); ok('der Knopf ist da', l.knopf === 'Vollbild' && !l.voll && await p.isVisible('#vollbild'), zeig(l));
await p.click('#vollbild'); await warte(600); l = await lage(); ok('Knopf auf dem Titelbild: Vollbild, das Spiel beginnt davon nicht', l.voll && l.knopf === 'Fenster' && l.passt && !await p.evaluate(() => document.getElementById('start').classList.contains('weg')), zeig(l));
await p.click('#was'); await warte(900); l = await lage(); ok('losgehen im Vollbild', l.voll && !l.pause, zeig(l)); const maus = l.maus;
await p.keyboard.press('KeyV'); await warte(1700); l = await lage(); ok('V beendet es, das Spiel läuft weiter', !l.voll && !l.pause && l.maus === maus && l.passt, zeig(l));
await p.keyboard.press('KeyV'); await warte(1700); l = await lage(); ok('V schaltet es wieder ein', l.voll && !l.pause && l.maus === maus, zeig(l));
await p.keyboard.press('KeyI'); await warte(400); l = await lage(); ok('Gepäck im Vollbild', l.voll && l.pause && l.gepaeck && !l.maus, zeig(l));
await p.keyboard.press('KeyV'); await warte(500); l = await lage(); ok('V geht auch bei offenem Gepäck', !l.voll && l.pause && l.gepaeck, zeig(l)); await p.keyboard.press('KeyI'); await warte(500);
console.log(p.fehler.length ? 'FEHLER ' + p.fehler.slice(0, 3).join('\n') : 'keine Fehler'); await b.close(); s.zu(); process.exit(falsch || p.fehler.length ? 1 : 0);
