// Vollbild: in den Optionen oder mit Taste V. Wo der Browser es nicht hergibt (iPhone, eingebettete Seiten), fehlt der Schalter.
// Escape gehört dem Menü. Manche Browser beenden damit trotzdem das Vollbild, auf dem Steam Deck liegt die Start-Taste darauf. Dann geht das Menü auf oder zu, und das Vollbild kommt von selbst wieder: sofort oder mit der nächsten Taste. Wer es gleich darauf noch einmal beendet, meint es ernst.
const D = document, W = D.documentElement; let zuletzt = -1e9, escHaelt = false, gewollt = false, wartet = false, selbst = -1e9, wieder = -1e9, escSeit = 0, verloren = () => {};
export const kann = !!(D.fullscreenEnabled || D.webkitFullscreenEnabled), voll = () => !!(D.fullscreenElement || D.webkitFullscreenElement);
const jetzt = () => performance.now(), hole = () => (W.requestFullscreen || W.webkitRequestFullscreen).call(W, { navigationUI: 'hide' });
/* Beim Wechsel lassen manche Browser die Maus los. Das ist dann kein Wunsch nach einer Pause */
export const geradeGewechselt = () => jetzt() - zuletzt < 1500;
/* Wo sich die Escape-Taste ausleihen lässt (Chrome, Edge), öffnet sie auch im Vollbild das Menü und beendet es erst, wenn man sie hält */
export const escFrei = () => escHaelt && voll();
export function umschalten() {
  if (!kann || (voll() && jetzt() - wieder < 800)) return; /* eben erst von selbst wiedergekommen */ gewollt = !voll(); wartet = false; zuletzt = selbst = jetzt(); const p = gewollt ? hole() : (D.exitFullscreen || D.webkitExitFullscreen).call(D);
  p?.catch?.(() => {}); }
/* f: Ein Escape hat das Vollbild beendet, das Menü soll auf- oder zugehen */
export const beiVerlust = f => { verloren = f; };
/* Ins Vollbild darf eine Seite nur, wenn gerade jemand etwas gedrückt hat. Sonst wartet sie auf die nächste Taste */
const zurueck = () => { if (!wartet || voll() || navigator.userActivation?.isActive === false) return; try { hole()?.catch?.(() => {}); } catch { /* dann beim nächsten Mal */ } };
/* zeigt(v): Das Vollbild ist jetzt an oder aus */
export function einrichten(zeigt) {
  const neu = () => { const v = voll(), t = jetzt(), gehalten = escSeit && t - escSeit > 1100; zeigt(v); escHaelt = false;
    if (v) { if (wartet) { wartet = false; wieder = t; } gewollt = true; zuletzt = t; navigator.keyboard?.lock?.(['Escape']).then(() => { escHaelt = true; }, () => {}); return; }
    navigator.keyboard?.unlock?.(); if (!gewollt || t - selbst < 1000) { zuletzt = t; return; }
    if (gehalten || t - wieder < 4000) { gewollt = false; return; } wartet = true; verloren(); zurueck(); };
  for (const e of ['fullscreenchange', 'webkitfullscreenchange']) D.addEventListener(e, neu); neu();
  addEventListener('keydown', e => { if (e.code === 'Escape') escSeit ||= jetzt(); else if (e.code !== 'KeyV') zurueck(); }, true); addEventListener('keyup', e => { if (e.code === 'Escape') escSeit = 0; else zurueck(); }, true); addEventListener('blur', () => { escSeit = 0; }); for (const e of ['mousedown', 'pointerup', 'click']) addEventListener(e, zurueck, true); }
