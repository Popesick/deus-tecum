// Wer gerade spricht und wer noch warten muss. Kein Bild, kein Ton: zeigt(zeile) meldet, was als Untertitel stehen soll, null heißt nichts.
// Regeln aus dem Dialogbuch: Feste Szenen kommen einmal und gehen vor. Zufällige Sprüche liegen mindestens 20 Sekunden auseinander, beim Erschlagen kommt höchstens bei jedem Dritten einer, und nichts wiederholt sich, bevor die Gruppe durch ist.
import { WORTE } from './worte.js'; import { STIMMEN } from './stimmen.js';
export const ABSTAND = 20, JEDER = 3, ATEM = .3; // Sekunden zwischen zwei Sprüchen; Erschlagene je Spruch; Pause zwischen zwei Zeilen
export const dauer = text => Math.max(1.7, .9 + .062 * text.length); // so lange steht eine Zeile
const zeile = (id, setz = {}) => { const w = WORTE[id], [wer, text] = typeof w === 'string' ? ['Kastl', w] : w; return { id, laut: setz.wen ? `${id}_${setz.wen.toUpperCase()}` : id, /* so heißt die Aufnahme dazu */ wer, text: text.replace(/\{(\w+)\}/g, (_, n) => setz[n] ?? '') }; };

export class Sprecher {
  constructor(zeigt = () => {}) { this.zeigt = zeigt; this.neu(); }
  neu() { this.reihe = []; this.war = new Set(); this.beutel = {}; this.stille = 99; this.spruch = 99; this.tote = JEDER; this.jetzt = null; this.zeigt(null); }
  get redet() { return !!this.jetzt || this.reihe.length > 0; }
  hat(id) { return this.war.has(id); }
  /* Feste Szene: Kennungen in der Reihenfolge, Zahlen dazwischen sind Pausen in Sekunden. Was schon zu hören war, entfällt.
     solange: Trifft das nicht mehr zu, bricht die Szene ab, und der Rest kommt beim nächsten Mal. oft: darf sich wiederholen. Ergebnis: Gab es noch etwas zu sagen? */
  sag(ids, { solange = null, oft = false, setz = {}, vor = 0 } = {}) {
    const neu = []; let pause = vor; for (const id of [ids].flat()) { if (typeof id === 'number') { pause += id; continue; } if (!oft && (this.war.has(id) || this.jetzt?.id === id || this.reihe.some(r => r.id === id))) continue; neu.push({ ...zeile(id, setz), pause: pause + ATEM, solange, oft }); pause = 0; }
    if (!neu.length) return false; if (this.jetzt?.zufall) this.ende(); this.reihe.push(...neu); return true; }
  /* Unterbricht alles, was gerade läuft */
  sofort(id, setz) { this.reihe = []; this.ende(); this.los({ ...zeile(id, setz), oft: true }); }
  /* Ein Spruch aus einer Gruppe, wenn seit dem letzten genug Zeit vergangen ist */
  zufall(gruppe, ids, abstand = ABSTAND) { if (this.redet || this.spruch < abstand || this.stille < 3) return false; const alt = this.beutel[gruppe] || []; let frei = ids.filter(i => !alt.includes(i)); if (!frei.length) { frei = ids.length > 1 ? ids.filter(i => i !== alt.at(-1)) : ids; this.beutel[gruppe] = alt.filter(i => !ids.includes(i)); } const id = frei[Math.random() * frei.length | 0]; (this.beutel[gruppe] ||= []).push(id); this.los({ ...zeile(id), zufall: true, oft: true }); return true; }
  /* Einer liegt: Höchstens bei jedem Dritten fällt Kastl etwas ein */
  erlegt(gruppe, ids) { if (++this.tote < JEDER) return false; if (!this.zufall(gruppe, ids)) return false; this.tote = 0; return true; }
  los(z) { this.jetzt = { ...z, t: 0, bis: STIMMEN[z.laut] ? STIMMEN[z.laut] + .3 : dauer(z.text) }; /* mit Stimme steht die Zeile, solange gesprochen wird */ if (!z.zufall && !z.oft) this.war.add(z.id); this.zeigt(this.jetzt); }
  ende() { if (!this.jetzt) return; if (this.jetzt.zufall) this.spruch = 0; this.jetzt = null; this.stille = 0; this.zeigt(null); }
  schweig() { this.reihe = []; this.ende(); }
  schritt(dt) {
    if (this.jetzt) { if ((this.jetzt.t += dt) >= this.jetzt.bis) this.ende(); return; } this.stille += dt; this.spruch += dt; const n = this.reihe[0]; if (!n) return;
    if (n.solange && !n.solange()) { this.reihe = this.reihe.filter(r => r.solange !== n.solange); return; } if ((n.pause -= dt) <= 0) this.los(this.reihe.shift()); }
  packen() { return { war: [...this.war], beutel: this.beutel }; }
  auspacken(d) { this.neu(); for (const id of d?.war || []) if (WORTE[id]) this.war.add(id); for (const g in d?.beutel || {}) this.beutel[g] = [...d.beutel[g]]; }
}
