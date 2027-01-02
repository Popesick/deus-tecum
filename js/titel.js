// Titelbild mit Menü, dazu das Fenster für Optionen, Steuerung und Rückfragen. Die Optionen stehen auch im Spielmenü (js/menue.js), von dort öffnet sich auch die Steuerung.
import * as Vollbild from './vollbild.js';
const $ = i => document.getElementById(i), el = (art, a = {}, ...kinder) => { const e = document.createElement(art); for (const k in a) if (k in e) e[k] = a[k]; else e.setAttribute(k, a[k]); e.append(...kinder); return e; };
export const STUFENNAMEN = { auto: 'Auto', niedrig: 'Niedrig', mittel: 'Mittel', hoch: 'Hoch', ultra: 'Ultra' };
const FLUESSIG = 60, SPIELBAR = 33; // Bilder je Sekunde: Ab hier empfiehlt der Leistungstest eine Stufe ohne Vorbehalt, darunter gerade noch
/* Aus den Messwerten die beste Stufe: die höchste, die flüssig läuft, sonst die höchste spielbare, sonst Auto, das auch die Auflösung senkt */
export const empfehle = werte => { for (const g of [FLUESSIG, SPIELBAR]) { const l = werte.filter(w => w.fps >= g); if (l.length) return l.at(-1).stufe; } return 'auto'; };

const TASTEN = [
  ['Gehen', [['W A S D', 'gehen, auch mit den Pfeiltasten'], ['Maus', 'umsehen'], ['Umschalt', 'rennen, kostet Ausdauer']]],
  ['Kämpfen', [['Linke Maustaste', 'schlagen; gehalten: zum starken Schlag ausholen oder den Bogen spannen'], ['Rechte Maustaste', 'decken; dabei links klicken: wegstoßen'], ['Mausrad|Q', 'Waffe wechseln'], ['1|2|4|5', 'Axt, Bogen, Schwert, Hellebarde'], ['7|8', 'langes Messer, langes Schwert'], ['9|0', 'Streithammer, Rosenkranz'], ['R', 'Rosenkranz nachladen'], ['G', 'Donnerkrug werfen'], ['X', 'linke Hand: Schild oder zweite Axt']]],
  ['Handeln', [['E', 'nehmen, öffnen, steigen, lesen, reden, spielen'], ['3', 'essen, heilt'], ['6', 'Wein trinken, mit Folgen'], ['L', 'Laterne löschen oder anzünden, in den Höhlen']]],
  ['Nachsehen', [['I|Tab', 'Inventar'], ['K', 'Karte'], ['J', 'Aufträge'], ['C', 'Kastl: Werte und Fähigkeiten'], ['O|Esc', 'Optionen, dort auch speichern'], ['A|D', 'im Menü blättern'], ['U', 'Untertitel aus oder ein'], ['M', 'Ton aus oder ein'], ['V', 'Vollbild aus oder ein (zweimal Esc beendet es auch)'], ['F', 'Bildrate anzeigen']]],
  ['Vorspann', [['Klick|Leertaste', 'nächstes Bild; gehalten: überspringen']]],
], FINGER = [
  ['Mit den Fingern', [['Links ziehen', 'gehen; weit ziehen: rennen'], ['Rechts ziehen', 'umsehen'], ['Rechts tippen', 'schlagen; gehalten: ausholen oder den Bogen spannen'], ['Decken', 'Knopf unten rechts: decken; dabei tippen: wegstoßen'], ['Waffe', 'Knopf daneben: Waffe wechseln'], ['Menü', 'Knopf oben links: Inventar, Karte, Aufträge, Fähigkeiten, speichern']]],
  ['Vorspann', [['Tippen', 'nächstes Bild; gehalten: überspringen']]],
];

export class Titel {
  /* tun: { wecke, neu, fortsetzen, stand, ton, tonLaut, tonProbe, musik, untertitel, untertitelAn, stufe, setzeStufe, messe } */
  constructor(tun, tast) {
    this.tun = tun; this.tast = tast; this.da = this.wach = this.offen = false; this.misst = 0;
    $('start').addEventListener('click', () => this.geste()); $('neu').onclick = () => this.neu(); $('weiter').onclick = () => tun.fortsetzen(); $('zuoptionen').onclick = () => this.optionen(); $('zusteuerung').onclick = () => this.steuerung();
    addEventListener('keydown', e => this.taste(e), true); $('tafel').addEventListener('click', e => { if (e.target === $('tafel') && !this.fragt) this.zu(); });
    Vollbild.einrichten(v => { const s = $('vollbild'); if (s) s.setAttribute('aria-checked', v); }); }
  get auf() { return !$('start').classList.contains('weg'); }
  laedt(text, teil) { $('was').textContent = text; $('balken').firstChild.style.width = teil * 100 + '%'; }
  fehler(text) { $('was').textContent = text; $('lade').hidden = false; }
  bereit() { this.da = true; if (this.wach) { this.menue(); return; } $('was').textContent = this.tast ? 'Antippen' : 'Klicken oder eine Taste drücken'; $('lade').classList.add('bereit'); }
  /* Der erste Klick: Von da an darf der Browser Musik spielen */
  geste() { if (this.wach) return; this.wach = true; this.tun.wecke(); if (this.da) this.menue(); }
  menue() { const s = this.tun.stand(); $('lade').hidden = true; $('menue').hidden = false; $('weiter').disabled = !s; $('letzter').textContent = s ? s : ''; if (this.auf) (s ? $('weiter') : $('neu')).focus({ preventScroll: true }); }
  taste(e) {
    if (this.offen) { if (e.code === 'Escape') { e.preventDefault(); this.zu(); } if (e.code === 'Tab') { const l = [...$('tafel').querySelectorAll('button:not(:disabled),input,select')], i = l.indexOf(document.activeElement), n = e.shiftKey ? i - 1 : i + 1; if (i < 0 || n < 0 || n >= l.length) { e.preventDefault(); l.at(n < 0 && i >= 0 ? -1 : 0)?.focus(); } } if (e.code !== 'KeyV' && e.code !== 'KeyM') e.stopImmediatePropagation(); return; }
    if (!this.auf || !$('vorspann').hidden) return; if (!this.wach) { if (!/^(Escape|Tab|Shift|Control|Alt|Meta|F\d)/.test(e.code)) { e.preventDefault(); this.geste(); } return; }
    const r = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.code]; if (!r || $('menue').hidden) return; e.preventDefault(); const l = [...$('menue').children].filter(b => !b.disabled), i = l.indexOf(document.activeElement); l[(i + r + l.length) % l.length].focus(); }

  neu() { if (!this.tun.stand()) { this.tun.neu(); return; } this.frage('Spielstand wurde gefunden.', 'Wenn ein neues Spiel gestartet wird, wird der alte Spielstand überschrieben. Wirklich fortfahren?', () => this.frage('Wirklich sicher?', 'Der Spielstand ist weg. Ich sag nur!', () => this.tun.neu())); }

  /* ---- Das Fenster ---- */
  zeig(name, inhalt, knoepfe, art = '') { if (!this.offen) this.vorher = document.activeElement; this.offen = true; this.fragt = art.startsWith('frage'); this.fest = art.endsWith('fest'); $('tafel').className = art; $('tafelname').textContent = name; $('inhalt').replaceChildren(...inhalt); $('fuss').replaceChildren(...knoepfe); $('tafel').hidden = false; $('tafel').firstChild.scrollTop = 0; ($('fuss').querySelector('[data-zuerst]') || $('fuss').firstChild).focus({ preventScroll: true }); }
  zu() { if (!this.offen || this.fest) return; this.misst++; this.offen = false; $('tafel').hidden = true; $('inhalt').replaceChildren(); /* sonst gäbe es Kennungen doppelt, wenn das Spielmenü die Optionen zeigt */ this.vorher?.focus?.({ preventScroll: true }); }
  frage(name, text, ja) { this.zeig(name, [el('p', {}, text)], [el('button', { id: 'ja', onclick: () => { this.zu(); ja(); } }, 'Ja'), el('button', { id: 'nein', 'data-zuerst': '', onclick: () => this.zu() }, 'Nein')], 'frage'); }
  /* Die Grafikkarte ist weg: Hier hilft nur neu laden. sparsam stellt vorher die niedrige Grafik ein */
  aufgegeben(karte, sparsam) { const s = this.tun.stand(), neu = () => location.reload(); this.fest = false; this.zeig('Kein Bild mehr', [el('p', {}, 'Der Browser hat die Verbindung zur Grafikkarte verloren. Nach dem Neuladen geht es weiter' + (s ? `. Dein letzter Spielstand: ${s}.` : '.')), ...(sparsam ? [el('p', {}, 'Passiert das öfter, nimm die niedrige Grafik. Zurückstellen kannst du sie in den Optionen.')] : []), el('p', { className: 'klein' }, 'Grafikkarte: ' + karte)], [el('button', { id: 'neuladen', 'data-zuerst': '', onclick: neu }, 'Neu laden'), ...(sparsam ? [el('button', { id: 'sparsam', onclick: () => { sparsam(); neu(); } }, 'Mit niedriger Grafik neu laden')] : [])], 'frage fest'); }
  zurueck() { return el('button', { id: 'tafelzu', 'data-zuerst': '', onclick: () => this.zu() }, 'Zurück'); }

  steuerung() { this.zeig('Steuerung', (this.tast ? FINGER : TASTEN).map(([n, l]) => el('section', {}, el('h3', {}, n), el('dl', { className: 'tasten' }, ...l.flatMap(([t, w]) => [el('dt', {}, ...t.split('|').map(k => el('kbd', {}, k))), el('dd', {}, w)])))), [this.zurueck()], 'breit'); }

  schalter(id, name, an, tu) { return el('button', { id, className: 'schalter', role: 'switch', 'aria-checked': an, 'aria-label': name, onclick: e => tu(e.currentTarget) }, el('span', {}, 'Aus'), el('span', {}, 'Ein')); }
  regler(id, v, tu, fertig) { const o = el('output', { htmlFor: id }), zeigt = w => { o.textContent = Math.round(w * 100) + ' %'; }; zeigt(v); return el('div', { className: 'regler' }, el('input', { id, type: 'range', min: 0, max: 1, step: .05, value: v, oninput: e => { zeigt(+e.target.value); tu(+e.target.value); }, onchange: () => fertig?.() }), o); }
  /* Für das Titelbild als Fenster, im Spielmenü als Seite */
  optionen() { this.zeig('Optionen', this.einstellungen(), [this.zurueck()]); }
  einstellungen() {
    const T = this.tun, reihe = (name, id, ding) => el('div', { className: 'wahl' }, el(id ? 'label' : 'span', id ? { htmlFor: id } : {}, name), ding), menge = Object.entries(STUFENNAMEN).map(([k, n]) => el('option', { value: k }, n)), S = el('select', { id: 'stufe', onchange: e => T.setzeStufe(e.target.value) }, ...menge); S.value = T.stufe();
    return [
      reihe('Vollbild', null, Vollbild.kann ? this.schalter('vollbild', 'Vollbild', Vollbild.voll(), () => Vollbild.umschalten()) : el('span', { className: 'klein' }, 'bietet dieser Browser hier nicht an')),
      reihe('Lautstärke Musik', 'musikton', this.regler('musikton', T.musik.v, v => T.musik.laut(v))), reihe('Lautstärke Geräusche und Stimmen', 'ton', this.regler('ton', T.ton(), v => T.tonLaut(v), () => T.tonProbe())),
      reihe('Untertitel', null, this.schalter('untertitel', 'Untertitel', T.untertitel(), k => { const an = !T.untertitel(); T.untertitelAn(an); k.setAttribute('aria-checked', an); })),
      reihe('Grafikqualität', 'stufe', S), reihe('Leistungstest', null, el('button', { id: 'test', onclick: () => this.leistung() }, 'Starten')),
      el('p', { id: 'ergebnis', hidden: true, 'aria-live': 'polite' }), el('table', { id: 'messung', hidden: true })]; }

  /* Jede Stufe zeichnet ein paar Dutzend Bilder, so schnell es geht. Wird es zu langsam, sind die höheren Stufen gar nicht erst dran */
  async leistung() {
    const lauf = ++this.misst, E = $('ergebnis'), M = $('messung'), K = $('test'), noch = () => this.misst === lauf; K.disabled = $('stufe').disabled = true; E.hidden = M.hidden = false; M.replaceChildren(); const zeile = (n, t) => { let z = [...M.rows].find(z => z.dataset.stufe === n); if (!z) { z = el('tr', { 'data-stufe': n }, el('td', {}, STUFENNAMEN[n]), el('td')); M.append(z); } z.lastChild.textContent = t; return z; };
    E.textContent = 'Der Test läuft ein paar Sekunden.'; const werte = await this.tun.messe((n, fps) => noch() && zeile(n, fps ? `${Math.round(fps)} Bilder/s` : 'wird gemessen …'), noch); if (!noch()) return;
    for (const n of Object.keys(STUFENNAMEN)) if (n !== 'auto' && !werte.some(w => w.stufe === n)) zeile(n, 'zu langsam'); const b = empfehle(werte), w = werte.find(w => w.stufe === b); if (w) zeile(b, `${Math.round(w.fps)} Bilder/s`).className = 'gut'; K.disabled = $('stufe').disabled = false; K.textContent = 'Noch einmal'; this.werte = werte;
    E.replaceChildren(b === 'auto' ? 'Empfehlung: Auto. Dabei sinkt auch die Auflösung, bis es flüssig läuft. ' : w.fps >= FLUESSIG ? `Empfehlung: ${STUFENNAMEN[b]}. ` : `Empfehlung: ${STUFENNAMEN[b]}, spielbar, aber nicht ganz flüssig. Mit Auto sinkt dazu die Auflösung. `); if (this.tun.stufe() === b) E.append('Das ist schon eingestellt.'); else { const k = el('button', { id: 'uebernehmen', onclick: () => { this.tun.setzeStufe(b); $('stufe').value = b; k.replaceWith('Eingestellt.'); } }, `${STUFENNAMEN[b]} einstellen`); E.append(k); } }
}
