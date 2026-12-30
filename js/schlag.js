// Haltung und Bewegung einer Waffe: Atmen, Gehen, Nachziehen hinter der Maus, Rennen, dazu Schlag, Aufladen, starker Schlag, Deckung und Stoß.
// Alles ist für die rechte Hand beschrieben, die linke rechnet genauso und wird am Ende gespiegelt.
import * as T from '../lib/three.module.js';
import { klemm, sanft } from './zufall.js';
import { GELENK, ARM } from './hand.js';
const E = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'YXZ'));
// Lage aus Klingenrichtung und Richtung der führenden Schneide (Knöchelseite), beides im Kamera-Raum: +x rechts, +y oben, -z nach vorn
const K = (kl, vor) => { const y = new T.Vector3(...kl).normalize(), z = new T.Vector3(...vor).multiplyScalar(-1); z.addScaledVector(y, -z.dot(y)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(y, z), y, z)); }, V = (...a) => new T.Vector3(...a);
const ELLBOGEN = V(.33, -.44, .06);
// Locker gehalten: Die Knöchel zeigen vom Ellbogen weg, um "roll" Grad um den Griff gedreht. So liegt der Unterarm hinter der Hand, und das Handgelenk hat nichts zu halten
const LOCKER = (o, kl, roll = 0) => ({ o: V(...o), q: K(kl, V(...o).sub(ELLBOGEN).normalize().applyAxisAngle(V(...kl).normalize(), roll / 57.3).toArray()) });
export const RUHE = LOCKER([.188, -.168, -.415], [-.33, .87, -.37], 12), RUHE_S = LOCKER([.186, -.164, -.420], [-.34, .87, -.36], 8), RUHEL = LOCKER([.230, -.205, -.400], [-.20, .91, -.37], 10), RENN = { o: V(.20, -.25, -.36), q: E(.30, -.30, 1.02) };
const ARMR = V(...ARM), GEL = V(...GELENK), EINS = V(1, 1, 1);
// Handlage im Hieb: die Knöchel zeigen vom Ellbogen weg, um "roll" zur Bewegungsrichtung hin verdreht. So bleibt das Handgelenk in seinen Grenzen.
const H = (o, kl, vor, roll = .35) => { const d = o.clone().sub(ELLBOGEN).normalize().multiplyScalar(1 - roll).addScaledVector(V(...vor).normalize(), roll); return K(kl, d.toArray()); };
const P = (t, o, kl, vor, roll) => [t, V(...o), H(V(...o), kl, vor, roll)], F = (t, o, kl, vor) => [t, V(...o), K(kl, vor)]; // F: Lage genau so wie angegeben
// Oben gehalten zum Aufladen, und quer vor dem Körper zur Deckung
const [, LO, LQ] = P(0, [.215, .030, -.36], [-.10, .92, .36], [-.30, .05, -.95]), [, DO, DQ] = P(0, [.165, -.115, -.42], [-.90, .40, -.20], [-.10, .45, -.90], .6);
/* Bahnen: Zeit, Ort, Lage. Ohne Ort heißt: von dort, wo die Hand gerade ist, oder zurück in die Grundhaltung */
const BAHN = {
  leicht: { treff: .395, ende: 1.0, frei: .74, zisch: .30, weich: [2, 2, 3, 1, 4, 4, 5, 5], p: [
    [0],
    P(.17, [.25, -.07, -.38], [.02, .95, .30], [-.35, .2, -.9]),       // ausholen: hoch und nach hinten
    P(.27, [.27, -.03, -.36], [.26, .84, .48], [-.40, -.1, -.9]),
    P(.34, [.19, -.04, -.47], [-.12, .82, -.56], [-.50, -.45, -.74]),  // Hieb schräg herunter
    P(.395, [.075, -.135, -.55], [-.46, .32, -.83], [-.60, -.78, -.2]),  // Treffer
    P(.48, [-.04, -.225, -.50], [-.84, -.16, -.52], [-.30, -.90, .3], .25), // durchziehen
    P(.60, [-.03, -.275, -.45], [-.88, -.26, -.40], [-.25, -.85, .45], .2),
    P(.80, [.11, -.28, -.38], [-.74, .52, -.42], [-.45, -.5, -.6], .3), // zurück
    [1.0]] },
  stark: { treff: .205, ende: 1.12, frei: .86, zisch: .10, weich: [2, 3, 1, 4, 4, 5, 5], p: [
    [0],
    P(.085, [.225, .055, -.33], [.02, .84, .54], [-.20, .1, -.97]),     // noch ein Stück weiter zurück
    P(.150, [.150, .045, -.48], [-.10, .82, -.56], [-.10, -.45, -.88]),
    P(.205, [.055, -.095, -.60], [-.20, .22, -.95], [-.08, -.97, -.2]), // von oben mitten hinein
    P(.300, [.010, -.265, -.52], [-.26, -.46, -.85], [-.05, -.90, .4], .25),
    P(.520, [.015, -.300, -.47], [-.34, -.42, -.84], [-.05, -.88, .45], .2),
    P(.820, [.115, -.285, -.38], [-.62, .60, -.50], [-.40, -.5, -.7], .3),
    [1.12]] },
  // Die Klinge sitzt im Körper: noch ein Stück hinein, halten, dann mit einem Ruck wieder heraus
  steckt: { treff: 9, ende: .58, frei: .31, zisch: 9, weich: [2, 1, 4, 5, 5], p: [
    [0],
    P(.045, [.066, -.152, -.585], [-.46, .26, -.85], [-.58, -.80, -.1]),
    P(.150, [.058, -.172, -.585], [-.50, .20, -.84], [-.56, -.82, -.05]),
    P(.235, [.092, -.120, -.455], [-.44, .62, -.60], [-.40, -.30, -.85]),
    P(.360, [.155, -.165, -.390], [-.20, .88, -.20], [-.30, 0, -.95]),
    [.58]] },
  stecktTief: { treff: 9, ende: .74, frei: .44, zisch: 9, weich: [2, 1, 4, 5, 5], p: [
    [0],
    P(.055, [.045, -.155, -.632], [-.22, .04, -.97], [-.06, -.99, 0]),
    P(.215, [.036, -.200, -.622], [-.24, -.05, -.97], [-.05, -.99, .05]),
    P(.315, [.098, -.128, -.450], [-.30, .56, -.76], [-.20, -.45, -.85]),
    P(.470, [.155, -.165, -.390], [-.20, .88, -.20], [-.30, 0, -.95]),
    [.74]] },
  stoss: { treff: .085, ende: .46, frei: .34, zisch: .02, weich: [2, 1, 5], p: [
    [0], P(.085, [.120, -.070, -.60], [-.93, .30, -.22], [-.05, .35, -.93], .6), P(.17, [.120, -.080, -.585], [-.93, .30, -.22], [-.05, .35, -.93], .6), [.46]] },
};
/* Schwert: leichter und schneller als die Axt, es bleibt nicht stecken. Nach dem Hieb von rechts kommt der nächste von links zurück */
const BAHN_S = {
  leicht: { treff: .335, ende: .84, frei: .52, zisch: .25, oben: .205, schub: .24, weich: [2, 2, 3, 1, 4, 4, 5], p: [
    [0],
    P(.13, [.25, -.06, -.38], [.10, .93, .34], [-.35, .2, -.9]),
    P(.215, [.265, -.03, -.36], [.30, .84, .44], [-.40, -.1, -.9]),
    P(.275, [.17, -.05, -.48], [-.16, .80, -.58], [-.55, -.42, -.72]),
    P(.335, [.06, -.135, -.56], [-.56, .30, -.77], [-.62, -.76, -.2]),
    P(.420, [-.08, -.205, -.50], [-.93, -.10, -.35], [-.30, -.90, .3], .25),
    P(.560, [-.06, -.250, -.45], [-.93, -.08, -.36], [-.25, -.85, .45], .2),
    [.84]] },
  rueck: { treff: .275, ende: .80, frei: .54, zisch: .18, oben: .135, schub: .18, weich: [2, 3, 1, 4, 4, 5], p: [
    [0],
    P(.135, [-.10, -.085, -.42], [-.82, .54, -.16], [.35, .35, -.87], .5),
    P(.215, [-.03, -.080, -.53], [-.56, .50, -.66], [.70, -.20, -.68], .35),
    P(.275, [.075, -.120, -.57], [.06, .34, -.94], [.90, -.30, -.10], .30),
    P(.365, [.195, -.165, -.50], [.74, .12, -.66], [.70, -.45, .55], .25),
    P(.520, [.235, -.205, -.42], [.78, .16, -.60], [.55, -.50, .30], .3),
    [.80]] },
  stark: { treff: .185, ende: 1.0, frei: .72, zisch: .09, weich: [2, 3, 1, 4, 4, 5, 5], p: [
    [0],
    P(.075, [.225, .055, -.33], [.02, .84, .54], [-.20, .1, -.97]),
    P(.135, [.150, .045, -.48], [-.10, .82, -.56], [-.10, -.45, -.88]),
    P(.185, [.055, -.095, -.60], [-.20, .22, -.95], [-.08, -.97, -.2]),
    P(.270, [.010, -.265, -.52], [-.26, -.46, -.85], [-.05, -.90, .4], .25),
    P(.440, [.015, -.300, -.47], [-.34, -.42, -.84], [-.05, -.88, .45], .2),
    P(.700, [.115, -.285, -.38], [-.62, .60, -.50], [-.40, -.5, -.7], .3),
    [1.0]] },
  stoss: { treff: .085, ende: .46, frei: .34, zisch: .02, weich: BAHN.stoss.weich, p: BAHN.stoss.p },
};
/* Schild am linken Arm: Handrücken und Tafel zeigen nach vorn. Beim Stoß fährt der ganze Unterarm vor */
const TAFEL = [[0, 1, 0], [-1, 0, 0]], BAHN_T = { stoss: { treff: .095, ende: .50, frei: .36, zisch: .02, weich: [2, 1, 5], p: [[0], F(.095, [.070, -.150, -.64], [.02, .99, -.14], [-1, 0, .06]), F(.18, [.070, -.155, -.62], [.02, .99, -.12], [-1, 0, .06]), [.50]] } };
/* Hellebarde: Gezählt wird die hintere, rechte Hand. Letztes Feld: wie weit vorn am Schaft die linke greift */
const S_ = (t, o, kl, vor, ab) => [...F(t, o, kl, vor), ab], BAHN_H = {
  leicht: { treff: .470, ende: 1.36, frei: 1.02, zisch: .33, oben: .285, schub: .34, weich: [5, 2, 3, 1, 1, 4, 5, 5], p: [ // Schwung von rechts nach links, auf Brusthöhe
    [0],
    S_(.200, [.275, -.235, -.200], [.62, .50, -.60], [-.62, -.10, -.78], .32),
    S_(.290, [.285, -.235, -.180], [.84, .38, -.38], [-.42, -.10, -.90], .32),
    S_(.385, [.235, -.245, -.230], [.52, .16, -.84], [-.85, -.10, -.52], .32),
    S_(.470, [.150, -.250, -.270], [-.04, .03, -1], [-1, -.12, .04], .32),
    S_(.555, [.060, -.255, -.270], [-.62, -.02, -.78], [-.78, -.12, .62], .30),
    S_(.700, [.030, -.275, -.250], [-.86, .06, -.50], [-.50, -.12, .86], .30),
    S_(1.02, [.150, -.330, -.220], [-.55, .56, -.62], [-.45, -.60, -.55], .32),
    [1.36]] },
  stark: { treff: .270, ende: 1.42, frei: 1.12, zisch: .13, weich: [2, 3, 1, 4, 4, 5, 5], p: [ // von oben gespalten
    [0],
    S_(.095, [.235, -.330, -.300], [.06, .97, .22], [0, .24, -.97], .27),
    S_(.190, [.180, -.290, -.300], [-.03, .80, -.60], [0, -.60, -.80], .29),
    S_(.270, [.125, -.260, -.300], [-.06, .02, -1], [0, -1, -.02], .30),
    S_(.370, [.110, -.270, -.280], [-.08, -.34, -.94], [0, -.94, .34], .30),
    S_(.640, [.115, -.280, -.260], [-.10, -.30, -.95], [0, -.95, .30], .30),
    S_(1.10, [.180, -.330, -.230], [-.20, .40, -.89], [-.20, -.88, -.40], .32),
    [1.42]] },
  stich: { treff: .300, ende: .94, frei: .66, zisch: .22, oben: .200, schub: .22, weich: [5, 3, 1, 4, 5], p: [ // gerade nach vorn, geht auch im engsten Gang. Der Schaft gleitet durch die vordere Hand
    [0],
    S_(.205, [.215, -.265, -.020], [-.13, .10, -.99], [-.10, -.99, -.10], .36),
    S_(.300, [.150, -.215, -.410], [-.06, .03, -1], [-.10, -.99, -.03], .17),
    S_(.370, [.150, -.215, -.420], [-.06, .03, -1], [-.10, -.99, -.03], .17),
    S_(.620, [.205, -.275, -.160], [-.14, .16, -.98], [-.10, -.98, -.16], .32),
    [.94]] },
  stichTief: { treff: .150, ende: 1.02, frei: .74, zisch: .06, weich: [3, 1, 4, 5], p: [
    [0],
    S_(.150, [.140, -.200, -.470], [-.05, .02, -1], [-.10, -.99, -.02], .14),
    S_(.270, [.140, -.200, -.480], [-.05, .02, -1], [-.10, -.99, -.02], .14),
    S_(.600, [.205, -.275, -.160], [-.14, .16, -.98], [-.10, -.98, -.16], .32),
    [1.02]] },
  stoss: { treff: .120, ende: .58, frei: .42, zisch: .03, weich: [2, 1, 5], p: [ // mit dem Schaft quer vor der Brust
    [0], S_(.120, [.235, -.150, -.600], [-.88, .46, -.08], [-.10, -.02, -1], .52), S_(.210, [.235, -.155, -.585], [-.88, .46, -.08], [-.10, -.02, -1], .52), [.58]] },
};
/* Langes Messer: dieselben Wege wie mit dem Schwert, nur viel flinker. Der starke Hieb ist ein Stich */
const flink = (B, f) => ({ ...B, ...Object.fromEntries(['treff', 'ende', 'frei', 'zisch', 'oben', 'schub'].filter(k => B[k] !== undefined).map(k => [k, B[k] * f])), p: B.p.map(([t, ...r]) => [t * f, ...r]) }), BAHN_M = { leicht: flink(BAHN_S.leicht, .74), rueck: flink(BAHN_S.rueck, .74), stoss: BAHN_S.stoss,
  stark: { treff: .125, ende: .74, frei: .50, zisch: .05, weich: [2, 1, 4, 5], p: [
    [0],
    P(.125, [.070, -.125, -.640], [-.10, .10, -.99], [-.30, -.80, -.10], .30),
    P(.225, [.066, -.130, -.632], [-.10, .08, -.99], [-.30, -.80, -.10], .30),
    P(.440, [.165, -.190, -.440], [-.26, .52, -.81], [-.30, -.40, -.60], .25),
    [.74]] } };
/* Streithammer: die Wege der Axt, nur schwerfälliger. Er bleibt nicht stecken */
const BAHN_K = { leicht: flink(BAHN.leicht, 1.12), stark: flink(BAHN.stark, 1.10), stoss: BAHN.stoss };
/* Langes Schwert, zwei Hände: Gezählt wird die rechte vorn an der Parierstange, die linke greift dahinter am Knauf (letztes Feld, darum negativ) */
const LG = -.125, BAHN_L = {
  leicht: { treff: .350, ende: 1.02, frei: .66, zisch: .25, oben: .215, schub: .25, weich: [5, 2, 3, 1, 4, 4, 5], p: [ // Zornhau: von rechts oben schräg herunter
    [0],
    S_(.145, [.215, -.075, -.330], [.22, .93, .30], [-.40, .30, -.86], LG),
    S_(.220, [.225, -.050, -.310], [.34, .80, .50], [-.50, .05, -.86], LG),
    S_(.285, [.150, -.085, -.420], [.02, .72, -.69], [-.62, -.44, -.66], LG),
    S_(.350, [.060, -.165, -.480], [-.40, .16, -.90], [-.72, -.66, -.10], LG),
    S_(.450, [-.020, -.215, -.450], [-.80, -.18, -.58], [-.50, -.72, .48], LG),
    S_(.640, [.000, -.240, -.410], [-.84, -.02, -.54], [-.44, -.80, .40], LG),
    [1.02]] },
  rueck: { treff: .310, ende: .98, frei: .66, zisch: .21, oben: .165, schub: .21, weich: [2, 3, 1, 4, 4, 5], p: [ // von links zurück, auf Brusthöhe
    [0],
    S_(.165, [-.050, -.170, -.370], [-.84, .50, -.20], [.10, .55, -.83], LG),
    S_(.245, [.010, -.170, -.450], [-.54, .36, -.76], [.70, .10, -.70], LG),
    S_(.310, [.085, -.190, -.480], [.06, .16, -.98], [.98, -.10, .05], LG),
    S_(.410, [.170, -.225, -.420], [.70, .04, -.70], [.70, -.16, .68], LG),
    S_(.600, [.200, -.250, -.350], [.80, .14, -.58], [.58, -.20, .78], LG),
    [.98]] },
  stark: { treff: .225, ende: 1.18, frei: .88, zisch: .11, weich: [2, 3, 1, 4, 4, 5, 5], p: [ // Scheitelhau
    [0],
    S_(.085, [.120, .015, -.330], [.06, .80, .60], [0, .60, -.80], LG),
    S_(.160, [.095, -.010, -.420], [0, .84, -.54], [0, -.54, -.84], LG),
    S_(.225, [.055, -.120, -.510], [-.04, .16, -.98], [0, -.98, -.16], LG),
    S_(.320, [.045, -.230, -.470], [-.06, -.36, -.93], [0, -.90, .42], LG),
    S_(.540, [.050, -.250, -.430], [-.08, -.32, -.94], [0, -.92, .38], LG),
    S_(.880, [.120, -.300, -.340], [-.20, .46, -.86], [-.20, -.84, -.46], LG),
    [1.18]] },
  stoss: { treff: .095, ende: .50, frei: .36, zisch: .02, weich: [2, 1, 5], p: [ // mit der Parierstange voran
    [0], S_(.095, [.050, -.105, -.625], [.60, .78, -.18], [-.30, .10, -.95], LG), S_(.180, [.050, -.110, -.610], [.60, .78, -.18], [-.30, .10, -.95], LG), [.50]] },
};
const SITZ = { steckt: .15, stecktTief: .215 }, SCHNEIDE = V(0, .43, -.112), _p = V(), _e = V(); // so lange hält der Körper die Klinge fest; Punkt knapp hinter der Schneide
const lad = (o, kl, vor) => ({ o: V(...o), q: K(kl, vor) }), OHNE = {};
const SATZ = {
  axt: { bahn: BAHN, r: RUHE, l: RUHEL, renn: RENN, deck: { o: DO, q: DQ }, lade: { o: LO, q: LQ }, ell: ELLBOGEN },
  schwert: { bahn: BAHN_S, r: RUHE_S, l: RUHEL, renn: RENN, deck: { o: DO, q: DQ }, lade: { o: LO, q: LQ }, ell: ELLBOGEN },
  messer: { bahn: BAHN_M, r: LOCKER([.188, -.172, -.425], [-.33, .85, -.42], 8), l: RUHEL, renn: RENN, deck: { o: DO, q: DQ }, lade: LOCKER([.222, -.090, -.320], [-.10, .97, -.12], 10), ell: ELLBOGEN },
  langschwert: { bahn: BAHN_L, /* so weit vorn, dass beide Hände im Bild sind */ r: { ...lad([.105, -.136, -.520], [-.26, .80, -.54], [-.30, -.55, -.78]), ab: LG }, renn: { ...lad([.170, -.160, -.420], [.10, .93, .35], [-.22, .16, -.96]), ab: LG }, deck: { ...lad([.045, -.118, -.520], [.44, .83, -.34], [-.50, .20, -.84]), ab: LG }, lade: { ...lad([.170, .010, -.310], [.16, .74, .65], [-.10, .65, -.75]), ab: LG }, ell: V(.38, -.40, .10) },
  hammer: { bahn: BAHN_K, r: RUHE, l: RUHEL, renn: RENN, deck: { o: DO, q: DQ }, lade: { o: LO, q: LQ }, ell: ELLBOGEN },
  schild: { bahn: BAHN_T, r: lad([.255, -.285, -.40], [.10, .97, -.22], [-.90, .10, -.42]), l: lad([.262, -.305, -.40], [.10, .97, -.22], [-.90, .10, -.42]), renn: lad([.27, -.33, -.37], [.25, .95, -.15], [-.75, .15, -.64]), deck: lad([.075, -.205, -.46], ...TAFEL), ell: V(.44, -.34, -.16), biegt: .10 }, // der Schild ist am Unterarm festgeschnallt
  hellebarde: { bahn: BAHN_H, r: { ...lad([.205, -.250, -.420], [-.35, .64, -.685], [-.30, -.76, -.58]), ab: .24 }, renn: { ...lad([.225, -.265, -.410], [-.52, .74, -.42], [-.45, -.60, -.66]), ab: .26 }, deck: { ...lad([.255, -.205, -.470], [-.88, .46, -.08], [-.10, -.02, -1]), ab: .54 }, lade: { ...lad([.240, -.370, -.350], [.10, .99, .04], [0, .04, -1]), ab: .26 }, ladeTief: { ...lad([.220, -.275, .010], [-.14, .11, -.98], [-.10, -.98, -.11]), ab: .37 }, ell: V(.40, -.34, .16) },
}, WIRD = { leicht: 'stark', rueck: 'stark', stich: 'stichTief' }; // was aus dem gehaltenen Hieb wird
const BINDET = { leicht: .6, stark: .6, stoss: 0, steckt: .22, stecktTief: .32, rueck: .42, stich: .4, stichTief: .4 }, FOLGT = { rueck: .4, stich: .5, stichTief: .5, leicht: .5, stark: .5, stoss: .5, steckt: .10, stecktTief: .20 }; // so lange ist diese Hand für die Deckung nicht zu haben, und so lange muss die andere warten
export const lageAus = K;
// Unterarm: beugt sich im Handgelenk zum Ellbogen hin, aber nur so weit, wie es bequem geht: etwa 42 Grad, zur Elle hin gut 60, denn im Hieb liegt die Klinge fast in einer Linie mit dem Arm. Den Rest holt der Ellbogen. Ergebnis: der Winkel, den es ohne diese Grenze bräuchte
export const BEUGT = .74, ELLE = .36; const ZUR_ELLE = V(0, -1, 0).addScaledVector(ARMR, ARMR.y).normalize(), _t = V();
export function unterarm(o, q, ellbogen, aus, bis = BEUGT) { const d = ellbogen.clone().sub(GEL.clone().applyQuaternion(q).add(o)).normalize().applyQuaternion(q.clone().invert()), b = new T.Quaternion().setFromUnitVectors(ARMR, d), w = 2 * Math.acos(klemm(Math.abs(b.w))); bis += ELLE * (bis < BEUGT ? 0 : Math.max(0, _t.copy(d).addScaledVector(ARMR, -d.dot(ARMR)).normalize().dot(ZUR_ELLE)) ** 2); if (w > bis) b.slerp(new T.Quaternion(), 1 - bis / w); aus.makeRotationFromQuaternion(b).setPosition(GEL.clone().sub(GEL.clone().applyQuaternion(b))).premultiply(new T.Matrix4().compose(o, q, EINS)); return w; }
const WEICH = [, f => f, f => 1 - (1 - f) ** 2, f => f * f, f => 1 - (1 - f) ** 1.6, f => f * f * (3 - 2 * f)], OBEN = .262;
export const TREFFER = BAHN.leicht.treff, LADEZEIT = .75, AB_STARK = .34;
export class Waffe {
  constructor(links = false, ding = 'axt') {
    this.links = links; this.ding = this.soll = ding; this.gw = this.satz.r.ab || 0; this.t = -1; this.art = 'leicht'; this.lagX = this.lagY = this.vX = this.vY = 0; this.renn = 0; this.halt = 0; this.stoss = 0; this.getroffen = false; this.m = new T.Matrix4(); this.ma = new T.Matrix4(); this.o = V(); this.q = new T.Quaternion(); this.weg = 0; this.unten = false; this.da = false;
    this.halten = false; this.lade = 0; this.decken = false; this.deck = 0; this.deckZeit = 0; this.prall = 0; this.matt = 0; this.nr = 0; this.zisch = 0; this.ab = { o: V(), q: new T.Quaternion() }; this.g = { o: V(), q: new T.Quaternion(), gw: 0 }; this.war = false; this.jetzt = { o: this.ruhe.o.clone(), q: this.ruhe.q.clone() }; }
  get satz() { return SATZ[this.ding]; }
  get ruhe() { return this.links ? this.satz.l : this.satz.r; }
  get bahnen() { return this.satz.bahn[this.art] || OHNE; }
  get frei() { return this.da && this.weg < .3 && this.ding === this.soll && (this.t < 0 || this.t > this.bahnen.frei); }
  get oben() { return this.bahnen.oben ?? OBEN; } // hier hält der gehobene Arm inne, solange die Taste unten ist
  get laedt() { return this.halten && this.t >= this.oben && !!WIRD[this.art] && !this.getroffen; }
  get deckt() { return this.deck > .5 && !this.gebunden; }
  get gebunden() { return this.t >= 0 && this.art !== 'stoss' && this.t < BINDET[this.art]; }
  get laesst() { return this.t < 0 || this.t >= FOLGT[this.art]; } // darf die andere Hand schon schlagen?
  beginn(art) { this.ab.gw = this.gw; this.art = art; this.t = 0; this.getroffen = false; this.gezischt = false; this.halt = 0; this.nr++; this.ab.o.copy(this.jetzt.o); this.ab.q.copy(this.jetzt.q); return true; }
  // Taste gedrückt: Der Schlag beginnt sofort. Wer sie weiter hält, bleibt oben stehen und lädt auf; los() lässt ihn fallen.
  druck(art = 'leicht') { if (!this.frei) return false; this.halten = true; this.lade = 0; return this.beginn(art); }
  los() { const l = this.laedt; this.halten = false; if (l && this.lade >= AB_STARK) { this.wucht = this.lade; this.beginn(WIRD[this.art]); } }
  schlagen() { if (!this.druck()) return false; this.los(); return true; }
  stossen() { return this.frei && this.beginn('stoss'); }
  abbrechen() { if (this.laedt || (this.t >= 0 && this.t < this.oben && WIRD[this.art])) { this.halten = false; this.t = -1; this.lade = 0; } }
  maus(dx, dy) { this.vX += (this.links ? -dx : dx) * .0016; this.vY += dy * .0016; }
  bahn(t) { const B = this.bahnen, p = B.p; let i = 0; while (i < p.length - 2 && t > p[i + 1][0]) i++; const [a, oa = this.ab.o, qa = this.ab.q, wa = this.ab.gw] = p[i], [b, ob = this.g.o, qb = this.g.q, wb = this.g.gw] = p[i + 1], f = WEICH[B.weich[i]](klemm((t - a) / (b - a))); this.o.lerpVectors(oa, ob, f); this.q.slerpQuaternions(qa, qb, f); this.gw = wa + (wb - wa) * f; }
  schritt(dt, kam, gang, tempo, zeit, treff, echt = dt) { // treff(waffe) wird im Augenblick des Treffers gefragt, ob etwas im Weg war. echt: Zeit der Maus, auch wenn die Welt beim Treffer stockt
    let hat = null; const B = this.bahnen, S = this.satz, OB = this.oben, axt = this.ding === 'axt'; if (this.t >= 0) { if (this.laedt) { this.t = OB; this.lade = Math.min(1, this.lade + dt / LADEZEIT); } else if (this.halt > 0) this.halt -= dt; else { this.t += dt * (this.art === 'leicht' && axt && this.t > .3 && this.t < .42 ? .92 : 1); if (this.t > OB && !this.halten) this.lade *= Math.exp(-dt * 14); }
      if (!this.gezischt && this.t >= B.zisch) { this.gezischt = true; this.zisch++; } if (!this.getroffen && this.t >= B.treff) { this.getroffen = true; hat = treff(this); if (hat) { const s = this.art === 'stark' || this.art === 'stichTief'; this.stoss = s ? 1.8 : 1; if (hat === 'steckt') { this.sitz = 0; this.beginn(s ? 'stecktTief' : 'steckt'); this.nr--; this.getroffen = true; } else if (hat !== 'durch') this.halt = s ? .085 : this.art === 'stoss' ? .03 : axt ? .055 : .035; } } if (this.t >= B.ende) { this.t = -1; this.lade = 0; this.art = 'leicht'; } }
    this.vX *= Math.exp(-echt * 16); this.vY *= Math.exp(-echt * 16); const k = 1 - Math.exp(-echt * 9); this.lagX += (klemm(this.vX * 2.4, -.16, .16) - this.lagX) * k; this.lagY += (klemm(this.vY * 2.4, -.13, .13) - this.lagY) * k; this.stoss *= Math.exp(-dt * 11); this.prall *= Math.exp(-dt * 8);
    this.deckZeit = this.decken ? this.deckZeit + dt : 0; this.deck += ((this.decken ? 1 : 0) - this.deck) * (1 - Math.exp(-dt * (this.decken ? 17 : 9))); if (Math.abs(this.deck) < 1e-4) this.deck = 0;
    const geh = klemm(tempo / 2.3), rn = this.decken || this.t >= 0 ? 0 : sanft(2.9, 4.3, tempo); this.renn += (rn - this.renn) * (1 - Math.exp(-dt * 7)); const schlag = this.t >= 0, g0 = this.g;
    const R0 = this.ruhe; g0.o.copy(R0.o).lerp(S.renn.o, this.renn).lerp(S.deck.o, this.deck); g0.q.copy(R0.q).slerp(S.renn.q, this.renn).slerp(S.deck.q, this.deck); if (R0.ab) { g0.gw = R0.ab + (S.renn.ab - R0.ab) * this.renn; g0.gw += (S.deck.ab - g0.gw) * this.deck; this.gw = g0.gw; } if (schlag) this.bahn(this.t); else { this.o.copy(g0.o); this.q.copy(g0.q); }
    if (schlag && WIRD[this.art] && this.lade > 0) { const w = sanft(0, .4, this.lade), z = sanft(.5, 1, this.lade), L = this.art === 'stich' ? S.ladeTief : S.lade; this.o.lerp(L.o, w); this.q.slerp(L.q, w); if (L.ab) this.gw += (L.ab - this.gw) * w; this.o.x += z * .0016 * Math.sin(zeit * 47); this.o.y += z * .0016 * Math.sin(zeit * 39 + 1); } // voll aufgeladen zittert der Arm
    this.jetzt.o.copy(this.o); this.jetzt.q.copy(this.q); this.o.y -= this.matt * .05 * this.deck;
    const tausch = this.soll && this.ding !== this.soll; this.weg += ((this.unten || !this.da || tausch ? 1 : 0) - this.weg) * (1 - Math.exp(-dt * (this.unten || tausch ? 9 : 5))); if (tausch && (this.weg > .8 || !this.war)) { this.ding = this.soll; this.t = -1; this.art = 'leicht'; this.weg = Math.max(this.weg, .8); } this.war = this.da; this.o.y -= this.weg * .42; this.o.z += this.weg * .08 + this.prall * .075; this.o.y -= this.prall * .02; // Hände frei oder Griff zu etwas anderem: Die Waffe verschwindet nach unten
    const w = gang + (this.links ? 1.2 : 0), g = geh * (schlag ? .35 : 1 - .5 * this.deck) * (1 + this.renn * .9), at = Math.sin(zeit * 1.5 + (this.links ? .7 : 0)) * .0032 * (1 - geh * .6); // Achterschlag im Gehen, Atmen im Stehen
    this.o.x += Math.sin(w) * .011 * g + this.lagX * .22; this.o.y += -Math.abs(Math.cos(w)) * .012 * g + .006 * g + at + this.lagY * .18; this.o.z += Math.cos(w * 2) * .004 * g + this.stoss * .035;
    this.q.premultiply(E(this.lagY * .9 + Math.sin(w * 2) * .010 * g + at * 1.2 + this.stoss * .10 + this.prall * .22, this.lagX * 1.2 + Math.sin(w) * .012 * g, -this.lagX * .7 + Math.sin(w + .6) * .020 * g));
    if (this.fest && SITZ[this.art] && schlag) { // Die Schneide sitzt in der Wunde und geht mit ihr mit, bis die Axt herausgerissen wird
      this.sitz = Math.min(1, this.sitz + echt / .035); const g = this.sitz * (1 - sanft(SITZ[this.art], SITZ[this.art] + .07, this.t)); this.fest.z.stelleAm(this.fest.k, this.fest.r, _p).applyMatrix4(kam.matrixWorldInverse); if (this.links) _p.x *= -1; _e.copy(SCHNEIDE).applyQuaternion(this.q).add(this.o); if (_p.z < -.3) { _p.multiplyScalar(klemm(_e.z / _p.z, .4, 1.3)).sub(_e).setZ(0); if (_p.length() > .20) _p.setLength(.20); this.o.addScaledVector(_p, g); } } else this.fest = null;
    this.stelle(kam); return hat; }
  stelle(kam) { this.beuge = unterarm(this.o, this.q, this.satz.ell, this.ma, this.satz.biegt); this.m.compose(this.o, this.q, EINS); if (this.links) for (const M of [this.m, this.ma]) for (const i of [1, 2, 4, 8, 12]) M.elements[i] *= -1; this.m.premultiply(kam.matrixWorld); this.ma.premultiply(kam.matrixWorld); }
}
/* Hellebarde und langes Schwert führen beide Hände. Bewegt wird der Schaft, die Hände folgen ihm: die rechte zuerst, die linke um gw weiter vorn, beim Schwert dahinter */
const ELL_L = V(.40, -.50, .04), auf = (o, k, v, aus) => { const y = k, z = v.clone().multiplyScalar(-1); z.addScaledVector(y, -z.dot(y)).normalize(); return aus.setFromRotationMatrix(_M.makeBasis(_x.crossVectors(y, z), y, z)); }, _M = new T.Matrix4(), _x = V();
export class Stange extends Waffe {
  constructor(ding = 'hellebarde') { super(false, ding); this.weg = 1; for (const k of ['hl', 'al', 'hr', 'ar']) this[k] = new T.Matrix4(); }
  stelle(kam) {
    this.m.compose(this.o, this.q, EINS).premultiply(kam.matrixWorld); const k = V(0, 1, 0).applyQuaternion(this.q), quer = this.deck * (this.t < 0 || this.art === 'stoss' ? 1 : 0), q = new T.Quaternion();
    auf(this.o, k, this.o.clone().sub(this.satz.ell), q); if (quer) q.slerp(auf(this.o, k, V(.15, .25, -.95), new T.Quaternion()), quer); unterarm(this.o, q, this.satz.ell, this.ar); this.hr.compose(this.o, q, EINS);
    const ol = this.o.clone().addScaledVector(k, this.gw); ol.x *= -1; k.x *= -1; const ql = auf(ol, k, ol.clone().sub(ELL_L), new T.Quaternion()); /* die Knöchel zeigen vom Ellbogen weg, so knickt das Gelenk am wenigsten */ if (quer) ql.slerp(auf(ol, k, V(.15, .25, -.95), new T.Quaternion()), quer); unterarm(ol, ql, ELL_L, this.al); this.hl.compose(ol, ql, EINS); for (const M of [this.hl, this.al]) for (const i of [1, 2, 4, 8, 12]) M.elements[i] *= -1;
    for (const M of [this.hr, this.ar, this.hl, this.al]) M.premultiply(kam.matrixWorld); }
}
/* Gegenstück für die linke Hand: dasselbe Netz, an der Mitte gespiegelt */
export function spiegeln(N) { for (let v = 0; v < N.v; v++) { N.o[v * 3] *= -1; N.n[v * 4] *= -1; } for (let i = 0; i < N.k; i += 3) { const t = N.i[i + 1]; N.i[i + 1] = N.i[i + 2]; N.i[i + 2] = t; } return N; }
