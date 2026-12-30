// Was Kastl abgelegt hat: Äxte, Bogen, Pfeile, Hammer, Rosenkranz, Donnerkrüge, Essen und Trinken. Alles bleibt, wo er es hinlegt, kommt in den Spielstand und lässt sich mit E wieder aufheben.
// Waffen und Rüstung, die in der Burg ihren festen Platz haben (FUNDE), legt js/main.js selbst um. Hier stehen nur Liste und Regeln, die Netze dazu baut js/liegt.js.
export const LIEGT = []; // { art: 'abgelegt', ding, zahl, x, boden, z, ab: [x, y, z, Drehung], da }. da: schon wieder eingesteckt
export const LEGBAR = ['axt', 'bogen', 'pfeil', 'hammer', 'rosenkranz', 'donnerkrug', 'brot', 'braten', 'bier', 'wein'];
const STAPELT = new Set(['brot', 'braten', 'bier', 'wein', 'donnerkrug', 'pfeil']), NAH = 1.6; // Gleiches kommt zu Gleichem, wenn es so nah liegt
/* So viele davon liegen irgendwo */
export const liegen = ding => LIEGT.reduce((n, l) => n + (l.ding === ding ? l.zahl : 0), 0);
/* Liegt hier schon derselbe Stapel? */
export const stapel = (ding, x, y, z) => STAPELT.has(ding) ? LIEGT.find(l => l.ding === ding && Math.hypot(l.x - x, l.z - z) < NAH && Math.abs(l.boden - y) < .3) : undefined;
export function hinlegen(ding, zahl, x, y, z, w) { const l = { art: 'abgelegt', ding, zahl, x, boden: y, z, ab: [x, y, z, w], da: false }; LIEGT.push(l); return l; }
/* Nimmt so viele davon weg. Ist der Stapel leer, verschwindet er */
export function nimmWeg(l, zahl = l.zahl) { l.zahl -= zahl; if (l.zahl > 0) return; l.da = true; const i = LIEGT.indexOf(l); if (i >= 0) LIEGT.splice(i, 1); }
export const packen = () => LIEGT.map(l => [l.ding, l.zahl, ...l.ab.map(v => Math.round(v * 100) / 100)]);
export function auspacken(d) { LIEGT.length = 0; for (const [ding, zahl, ...ab] of Array.isArray(d) ? d : []) if (LEGBAR.includes(ding) && zahl > 0 && ab.length === 4 && ab.every(Number.isFinite)) hinlegen(ding, zahl | 0, ...ab); }
