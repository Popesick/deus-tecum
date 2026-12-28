// Vollbild: Knopf oben rechts oder Taste V. Wo der Browser es nicht hergibt (iPhone, eingebettete Seiten), fehlt der Knopf.
const D = document, W = D.documentElement; let zuletzt = -1e9, escHaelt = false;
export const kann = !!(D.fullscreenEnabled || D.webkitFullscreenEnabled), voll = () => !!(D.fullscreenElement || D.webkitFullscreenElement);
/* Beim Wechsel lassen manche Browser die Maus los. Das ist dann kein Wunsch nach einer Pause */
export const geradeGewechselt = () => performance.now() - zuletzt < 1500;
/* Wo sich die Escape-Taste ausleihen lässt (Chrome, Edge), öffnet sie auch im Vollbild das Gepäck und beendet es erst, wenn man sie hält */
export const escFrei = () => escHaelt && voll();
export function umschalten() {
  if (!kann) return; zuletzt = performance.now(); const p = voll() ? (D.exitFullscreen || D.webkitExitFullscreen).call(D) : (W.requestFullscreen || W.webkitRequestFullscreen).call(W, { navigationUI: 'hide' });
  p?.catch?.(() => {}); }
export function einrichten(knopf, danach) {
  knopf.hidden = !kann; knopf.onclick = () => { umschalten(); danach(); };
  const neu = () => { zuletzt = performance.now(); const v = voll(); knopf.textContent = v ? 'Fenster' : 'Vollbild'; knopf.title = v ? 'Vollbild beenden (V)' : 'Bild auf den ganzen Schirm (V)'; escHaelt = false; if (v) navigator.keyboard?.lock?.(['Escape']).then(() => { escHaelt = true; }, () => {}); else navigator.keyboard?.unlock?.(); };
  for (const e of ['fullscreenchange', 'webkitfullscreenchange']) D.addEventListener(e, neu); neu(); }
