// Wann wer was sagt: Diese Datei schaut fünfmal in der Sekunde nach, wo Kastl steht und was um ihn herum geschieht, und gibt dem Sprecher die passende Zeile.
// Alles Gesprochene steht in worte.js. REGELN sind die Zeilen, die an einem Ort oder in einer Lage kommen, jede einmal. Dazu kommen Ereignisse (melde) und was sich mit E tun lässt (anlass: reden, lesen, klopfen, rütteln).
import { fortschritt } from './meute.js';
import { LEITER, GITTER, FUNDE, RIEGEL, KELLERTUER, FASSTOR } from './welt.js';
import { BRUNN } from './boeden.js';
import { TORE, KRATER, HATZ, ZETTEL, EIMER } from './plan.js';
import { RAUM, GEBIETE, LEUCHTER, imRaum } from './raeume.js';
import { STEIG } from './leiter.js';
import { anDerTuer, amRiegel } from './tuer.js';
import { wand } from './bewohner.js'; import { WORTE } from './worte.js';
const weit = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), bis = (g, a, b) => Array.from({ length: b - a + 1 }, (_, i) => `${g}_${String(a + i).padStart(2, '0')}`);
const ort = (raum, s, q, h = 1.5) => { const r = RAUM[raum], p = r.l.p(s, q); return { x: p[0], y: r.y + h, z: -p[1] }; };
const punkt = ([x, y]) => ({ x, z: -y });

/* Sprüche, die sich wiederholen dürfen */
export const GRUPPEN = { nah: bis('WG_NAH', 1, 8), stoss: bis('WG_STO', 1, 3), abwehr: bis('WG_ABW', 1, 3), umzingelt: bis('WG_UMZ', 1, 3), treffer: bis('WG_TRE', 1, 4), not: bis('WG_LEB', 1, 4), tod: bis('WG_TOD', 1, 4), leer: bis('WG_LEE', 1, 4) };
const ANKUNFT = [...bis('K4_ANK', 1, 5), .8, 'K4_ANK_09', 'K4_ANK_10', 'K4_ANK_11', 1.4], AUFTRAG = bis('K4_AUF', 1, 9);
/* Das erste Gespräch mit dem Herzog. Ist die Burg da schon sauber, nimmt es eine Abkürzung */
const empfang = k => [...ANKUNFT.map(i => i === 'K4_ANK_10' && k.wachen < 4 ? 'N_ANK_10' : i === 'K4_ANK_02' && !k.wachen ? 0 : i), ...(k.sauber && !k.hat('K4_AUF_03') ? ['K4_AUF_01', 'K4_AUF_02', ...bis('K4_FER', 1, 6), 'K4_AUF_04', 'K4_AUF_05', 'K4_AUF_06'] : AUFTRAG.filter(i => i !== 'K4_AUF_09' || k.hat('K3_INN_04')))];
/* Was er so oft sagt, wie man ihn fragt */
const IMMER = new Set(['N_HER_03', 'N_HER_04', 'N_HER_05']);

/* Orte, die Kastl ansehen kann */
const BILDNIS = [ort('rittersaal', 8.12, -13.4, 2.1), ort('rittersaal', 8.12, -5.6, 2.1)], GEWAND = ort('weisser', 28.6, -12.2, 1.2), HERD = ort('kueche', 9, -9, 1), BRATEN = ort('kueche', 4.3, -12.4, .9), HOCHTAFEL = ort('duernitz', 30.4, -10.7, 1), KRONE = ort('duernitz', LEUCHTER.s, LEUCHTER.q, LEUCHTER.h), SEILHAKEN = ort('duernitz', LEUCHTER.seil.s, LEUCHTER.seil.q, LEUCHTER.seil.haken), ALTAR = ort('kapelle', 7.2, -10.3, 1.2), BETT = ort('stube', 41.6, -14.2, .8), SOELLERTUER = ort('vorraum', 43.2, -5.9, 1.2), FEUER = punkt([31.5, -121]);
/* Der Keller: Schreiber und Schilder, die Spuren im Staub, die Tür hinter dem größten Fass */
const KELLER = GEBIETE.find(g => g.tief).raeume, SCHREIBER = ort('archiv', -9.78, 3.6, 1), SCHILD = [ort('stollen', .7, -7.85, 1.4), ort('stollen2', 5.65, -.7, 1.4)], SPUR = ort('vorrat', -15.4, -4.35, 0), GEHEIM = ort('vorrat', -5.6, -8.4, 1), GRUFT = ort('gruft', 3.6, -13, .8), EINSTURZ = ort('irr2', .8, 0, 1), FAESSER = ort('vorrat', -15.75, -9.2, 1);

const EIMERORT = (() => { const p = BRUNN.p(EIMER.s, EIMER.q); return { x: p[0], y: 5.6, z: -p[1] }; })();

/* sagt: Kennungen. wenn(k): die Lage k steht unten in lage(). nach: erst, wenn diese Zeile gefallen ist. Ohne egal nur, wenn gerade niemand hinter Kastl her ist */
const R = (sagt, wenn, o = {}) => ({ sagt: [sagt].flat(), wenn, ...o });
export const REGELN = [
  // Der erste Gast. Der Reihe nach, auch wenn er schon wankt
  R('WG_ANK_01', k => k.unten && k.bei(k.punkt(LEITER.fuss), 5.2)), R('WG_ANK_02', k => k.f >= 0 && k.steht),
  R(['WG_ANK_03', .7, 'WG_ANK_04', .5, 'WG_ANK_05'], k => k.f >= 0 && k.gast < 15, { egal: true, nach: 'WG_ANK_02' }), R('WG_ANK_06', k => k.f >= 0 && k.gast < 6, { egal: true, nach: 'WG_ANK_05' }), R('WG_ANK_07', k => k.f >= 0 && k.holtAus, { egal: true, nach: 'WG_ANK_05' }), R('WG_ANK_09', k => k.erlegt > 0 && (k.um >= 2 || k.ruhig > 1.2), { egal: true, nach: 'WG_ANK_05' }),
  // Auf dem Wehrgang
  R('WG_WAF_04', k => k.mitBogen && k.f >= 0 && k.oben >= 3, { egal: true, nach: 'WG_WAF_02' }), R('WG_WAF_06', k => k.mitBogen && k.pfeile === 0 && k.geschossen, { egal: true }),
  R('WG_ERK_07', k => k.f >= 6 && k.neig > .16 && k.ruhig > 3), R('WG_ERK_05', k => k.unten && k.sieht({ x: KRATER.x, y: 3, z: -KRATER.y }, 7, .75, true) && k.zeit > 6, { nach: 'WG_ANK_01' }), R('WG_ERK_04', k => k.unten && k.bei(punkt(TORE[0].a), 6) && k.x < TORE[0].a[0] + 1.5 && k.sieht({ x: TORE[0].b[0], y: 5, z: -TORE[0].b[1] }, 26, .7, true), { nach: 'WG_ANK_02' }),
  R(['WG_TOT_02', .5, 'WG_TOT_03'], k => k.erlegt > 4 && k.nah < 7 && k.um < 2 && k.brot, { egal: true }), R('WG_TOT_04', k => k.erlegt > 14 && k.nah < 6 && k.um < 2, { egal: true, nach: 'WG_TOT_03' }),
  // Hungerturm und großer Hof
  R('WG_TUR_01', k => k.y < 7 && k.bei(punkt(HATZ.wacht.ort), 9) && !k.vorbei), R('WG_TUR_02', k => k.y < 7 && k.z < 149 && k.z > 138 && k.bei(punkt([30.5, -144]), 7) && !k.vorbei, { nach: 'WG_TUR_01' }), R('WG_TUR_03', k => k.weise && k.y < 7 && k.z < 146 && k.bei(FEUER, 32), { nach: 'WG_TUR_02' }),
  // Brücke, Burghof, Brunnen
  R('K3_BRU_04', k => k.burghof && k.ruhig > 5, { nach: 'K3_BRU_03' }), R('K3_INN_01', k => k.burghof && k.x < 12 && k.ruhig > 2.5), R('K3_INN_04', k => k.sieht(EIMERORT, 2.6, .55, true)),
  // Der Küchenmeister. neu(was, sek): Das ist gerade erst geschehen; zahl(was): so oft bisher
  R('K3_KUE_03', k => k.neu('koch-wach', 6) && !k.neu('topf-fliegt', 3), { egal: true, vor: .15 }), R('K3_KUE_07', k => k.neu('tot-koch', 25), { egal: true, vor: 1.3 }), R('K3_KUE_06', k => k.neu('koch-halb', 9), { egal: true }), R('K3_KUE_04', k => k.neu('topf-fliegt', 2), { egal: true, vor: .2 }), R('K3_KUE_05', k => k.zahl('pariert') >= 3 && k.neu('pariert', 4), { egal: true, vor: .3 }), R('K3_KUE_10', k => k.neu('messer', 15), { egal: true, vor: .5 }),
  // Der Leuchter geht vor
  R('K3_DUE_06', k => k.neu('leuchter', 9), { egal: true, nach: 'K3_DUE_05', vor: 1.5 }),
  // Die Geharnischten
  R('K3_HOF_06', k => k.wolfhart && k.sieht(k.wolfhart, 4.5, .6, true) && k.nah > 4, { egal: true, vor: 1.6 }), R('K3_GEH_03', k => k.neu('tot-ritter', 12), { egal: true, vor: 1.2 }), R('K3_HOF_05', k => k.neu('gerissen', 5), { egal: true, vor: .5 }), R('K3_HOF_04', k => k.neu('prallt-pfeil', 4), { egal: true, vor: .3 }), R('K3_GEH_01', k => k.neu('prallt', 3), { egal: true, vor: .1 }), R('K3_GEH_02', k => k.zahl('prallt') >= 5 && k.neu('prallt', 3), { egal: true, nach: 'K3_GEH_01' }),
  // Empore und Tafel
  R('K3_DUE_03', k => k.neu('langschwert', 15), { egal: true, vor: .6 }), R('K3_DUE_09', k => k.neu('sitzt', 3), { egal: true, vor: .5 }),
  R('K3_HOF_03', k => k.neu('tot-spielmann', 15) && !k.spielleute, { egal: true, vor: 1.1 }), R('K3_SPI_03', k => k.raum === 'duernitz' && !k.spielleute, { nach: 'K3_HOF_03', vor: 1 }), R('K3_SPI_01', k => k.neu('tot-spielmann', 6) && k.spielleute > 0, { egal: true, vor: .9 }), R('K3_SPI_02', k => k.neu('tot-spielmann', 6) && k.spielleute === 1, { egal: true, vor: .9 }),
  R('K3_DUE_04', k => k.musik && k.raum === 'duernitz' && (k.hat('K3_DUE_01') || k.sitzend < 3 || k.ruhig < .6), { egal: true, vor: 2.2 }), R('K3_HOF_02', k => k.musik && k.neu('lockt', 6), { egal: true, nach: 'K3_DUE_04', vor: .8 }), R('K3_HOF_01', k => k.musik && ['flur', 'anrichte', 'kueche', 'speise'].includes(k.raum), { egal: true, nach: 'K3_DUE_04' }), R('K3_DUE_05', k => k.raum === 'duernitz' && k.leuchter && (k.sieht(KRONE, 7.5, .93) || k.sieht(SEILHAKEN, 1.9, .6)) && k.nah > 3, { egal: true }),
  // Was er dort gefunden hat
  R('K3_MES_01', k => k.neu('tot-messer', 4), { egal: true, vor: .7 }), R('K3_SWE_01', k => k.zahl('tot-langschwert') >= 2 && k.neu('tot-langschwert', 4), { egal: true, vor: .7 }),
  // Zu ebener Erde
  R('K3_GAL_01', k => k.riegel === 'aussen'), R('K3_KUE_01', k => k.raum === 'kueche' && k.sieht(HERD, 9, .4), { egal: true }), R('K3_KUE_02', k => k.raum === 'kueche', { egal: true, nach: 'K3_KUE_01', vor: .8 }), R('K3_KUE_09', k => k.raum === 'kueche' && k.sieht(BRATEN, 2.6, .5)), R('K3_KUE_08', k => k.raum === 'kueche' && k.leer('kueche') && k.ruhig > 3, { nach: 'K3_KUE_07' }),
  R('K3_KAP_01', k => k.raum === 'kapelle' && k.kniend >= 2 && k.kapelleSchlaeft), R('K3_KAP_02', k => k.raum === 'kapelle' && k.kniend >= 2 && k.kapelleSchlaeft, { nach: 'K3_KAP_01', vor: 1.4 }), R('K3_KAP_03', k => k.raum === 'kapelle' && k.s > .2 && k.s < 5.6 && k.kniend >= 2 && k.kapelleSchlaeft, { nach: 'K3_KAP_02' }), R('K3_KAP_06', k => k.raum === 'kapelle' && k.wachInKapelle >= 2, { egal: true }), R('K3_KAP_08', k => k.raum === 'kapelle' && k.sieht(ALTAR, 2.6, .6), { nach: 'K3_KAP_01' }), R('K3_KAP_09', k => k.raum && k.raum !== 'kapelle' && k.war('kapelle-altar') && k.kapelleSchlaeft && k.kniendAlle >= 4, { nach: 'K3_KAP_01' }),
  R('K3_DUE_01', k => k.raum === 'duernitz' && k.sitzend >= 3), R('K3_DUE_02', k => k.raum === 'duernitz' && k.s > 13.5 && k.sitzend >= 3, { nach: 'K3_DUE_01' }), R('K3_DUE_08', k => k.raum === 'duernitz' && k.sieht(HOCHTAFEL, 4.5, .7)),
  // Oben
  R('K3_FUE_06', k => k.raum === 'rittersaal' && k.sieht(BILDNIS[0], 4.2, .8)), R('K3_FUE_11', k => k.raum === 'rittersaal' && k.sieht(BILDNIS[1], 4.2, .8)), R('K3_FUE_12', k => k.raum === 'weisser' && k.s > 11), R('K3_FUE_04', k => k.raum === 'weisser' && k.sieht(GEWAND, 3.2, .7)), R('K3_FUE_01', k => k.raum === 'stube'), R('K3_FUE_02', k => k.raum === 'stube' && k.sieht(BETT, 4, .6), { nach: 'K3_FUE_01' }),
  // Der Kampf vor dem Söller
  R(['N_KAM_01', .3, 'N_KAM_02'], k => k.soeller === 'tobt', { egal: true, vor: 1 }), R(['N_KAM_03', 'N_KAM_04', 'N_KAM_05'], k => k.soeller === 'kampf', { egal: true, vor: .4 }),
  R(k => [...bis('K3_SOE', 2, 4), ...(k.wachen < 4 ? [.8, 'N_KAM_08'] : [])], k => k.soeller === 'gehalten' && k.seitSieg > 2.5 && k.wachen > 0 && (k.raum === 'vorraum' || k.raum === 'flez' || k.raum === 'stube' || k.raum === 'soeller'), { solange: k => ['vorraum', 'flez', 'stube', 'soeller', null].includes(k.raum) }), R('K3_SOE_01', k => k.soeller === 'gehalten' && k.raum === 'vorraum' && k.bei(SOELLERTUER, 2.6), { nachher: true }),
  R(empfang, k => k.soeller === 'gehalten' && k.raum === 'soeller', { solange: k => k.raum === 'soeller' || (k.raum === null && k.y > 13) }),
  // Ist die Burg sauber, braucht es keinen Tastendruck: Wer den Söller betritt, erstattet Bericht
  R(bis('K4_FER', 2, 6), k => k.soeller === 'gehalten' && k.raum === 'soeller' && k.beauftragt && k.sauber, { egal: true, vor: .9, solange: k => k.raum === 'soeller' }),
  // Der Keller: Den Schlüssel gibt die Herzogin, sobald Kastl dem Herzog Bericht erstattet hat, vorher weiß er nichts davon. Aufsperren muss er selbst
  R(bis('K4_SCH', 1, 4), k => k.fluestert && k.zurHerzogin < 2.7, { egal: true, nach: 'K4_FER_06', vor: .3, solange: k => k.zurHerzogin < 6 }), R('K4_SAU_06', k => KELLERTUER.zu && k.raum && k.raum !== 'soeller' && k.raum !== 'vorraum', { nach: 'K4_SCH_04', vor: .6 }),
  R('K4_SCH_05', k => k.raum === 'wendel' && k.y < 4.3, { nach: 'K4_SCH_04' }), R('K5_KEL_01', k => k.raum === 'vorrat' && k.sieht(FAESSER, 9, .3, true), { egal: true, vor: .6 }), R('K5_KEL_03', k => k.fass && k.fass.d < 8.5 && k.sieht(k.fass.z.o, 9, .6, true), { egal: true }), R('K5_KEL_06', k => k.fass && k.fass.d < 11 && k.sieht(k.fass.z.o, 12, .6, true), { egal: true, nach: 'K5_KEL_05' }),
  R('K5_KEL_07', k => k.raum === 'vorrat' && k.bei(SPUR, 2.4) && k.ruhig > 1.5, { nach: 'K5_KEL_01' }), R('K5_KEL_08', k => k.raum === 'vorrat' && k.sieht(GEHEIM, 3.4, .55, true) && k.ruhig > 1.5, { nach: 'K5_KEL_01' }),
  R('K5_ARC_01', k => k.raum === 'archiv', { vor: .8 }), R('K5_ARC_02', k => k.raum === 'archiv' && k.schreiber === 'schreibt' && k.sieht(SCHREIBER, 7.5, .7, true), { nach: 'K5_ARC_01', egal: true }), R('K5_ARC_03', k => k.raum === 'archiv' && k.schreiber === 'tot', { nach: 'K5_ARC_01', egal: true, vor: 1.2 }),
  R('K5_GAN_01', k => k.raum === 'stollen' && !k.riss && k.s < -2.1, { egal: true }), R('K5_GAN_02', k => k.raum === 'stollen' && k.sieht(SCHILD[0], 2.8, .6)), R('K5_GAN_04', k => k.raum === 'stollen2' && k.sieht(SCHILD[1], 2.8, .6)),
  R('N_KEL_01', k => k.raum === 'gruft' && k.sieht(GRUFT, 6, .3, true), { egal: true, vor: .4 }), R('N_KEL_02', k => k.gruftWach, { egal: true, nach: 'N_KEL_01', vor: .3 }), R('N_KEL_03', k => k.raum === 'eiskeller', { egal: true, vor: .8 }), R('N_KEL_05', k => k.raum === 'irr2' && k.sieht(EINSTURZ, 3.6, .6, true)), R('N_KEL_06', k => k.raum === 'verlies', { vor: .8 }), R('N_KEL_08', k => k.imKreis, { vor: .4 }),
  // Beim Säubern
  R('K4_SAU_07', k => k.raum && k.leer(k.raum) && k.ruhig > 4 && k.wieder && k.beauftragt),
];

export class Geschichte {
  /* spiel: { ich, kampf, held, sprecher, meute(), klang(), sagt(text), gesaeubert(gebiet, wieviele, alle), tat(art) } */
  constructor(spiel) { Object.assign(this, spiel); this.neu(); }
  neu() { this.merk = new Set(); this.erlegt = 0; this.uhr = 0; this.zeit = 0; this.ruhig = 0; this.unbewegt = 0; this.seitSieg = 0; this.vor = null; this.raumWar = null; this.wieder = false; this.sauberWar = new Set(); this.orgelBis = 0; this.orgelWort = -99; this.mahnte = -1; this.hatteAuftrag = undefined; this.k = null; this.wen = null; this.zuletztRaum = {}; this.neulich = {}; this.zahl = {}; }
  packen() { return { ...this.sprecher.packen(), merk: [...this.merk], erlegt: this.erlegt, sauber: [...this.sauberWar] }; }
  auspacken(d) { this.neu(); this.sprecher.auspacken(d); for (const m of d?.merk || []) this.merk.add(m); this.erlegt = d?.erlegt | 0; for (const g of d?.sauber || []) this.sauberWar.add(g); }
  get redet() { return this.sprecher.redet; }
  /* In welchem Kapitel er steckt: 2 Wehrgang und Hof, 3 innere Burg, 4 Söller und Säuberung, 5 Keller */
  get kapitel() { const M = this.meute(); return this.kellerBekannt ? 5 : this.beauftragt || M?.soeller.lage === 'gehalten' ? 4 : M?.hatz.lage === 'gerettet' ? 3 : 2; }
  get beauftragt() { return this.sprecher.hat('K4_AUF_03') || this.sprecher.hat('K4_FER_01'); }
  get schluessel() { return this.merk.has('schluessel'); } // den Schlüssel zum Brunnenhaus rückt der Herzog erst nach dem Keller heraus (Kapitel 5)
  get kellerschluessel() { return this.merk.has('kellerschluessel'); }
  get kellerBekannt() { return this.sprecher.hat('K4_FER_06') || !KELLERTUER.zu; } // bis der Herzog danach fragt, ahnt Kastl nichts
  get sauber() { return GEBIETE.every(g => g.zu || g.tief || this.sauberWar.has(g.n)); } // alles, wo man hinkommt; der Keller zählt extra
  /* Sitzt der Schreiber noch über seinen Blättern? 'schreibt', 'wach' oder 'tot' */
  schreiber() { const p = this.schreiberposten ||= this.meute()?.bewohner.posten.find(p => p.raum === 'archiv' && p.auf); return !p ? '' : p.tot ? 'tot' : p.z?.lebt && !p.z.lauert ? 'wach' : 'schreibt'; }
  /* Gebiete: gesäubert ist, wo jeder, der dort hingehört, erschlagen ist */
  gebiete() { const P = this.meute()?.bewohner.posten || []; return GEBIETE.map(g => { if (g.tief && KELLERTUER.zu) g = { ...g, zu: 'verschlossen' }; const l = g.zu ? [] : P.filter(p => g.raeume ? g.raeume.includes(p.raum) : p.zone === g.zone && !p.raum); return { ...g, titel: g.titel || g.n, wenig: Math.max(WENIGE, Math.round(l.length / 4)), alle: l.length, uebrig: l.filter(p => !p.tot).length, l }; }); }
  /* Was für den Auftrag zählt: nur, wohin man noch kommt. Hinter dem Fallgitter und im Keller muss dafür niemand suchen */
  get zaehlt() { return GEBIETE.filter(g => !g.zu && !g.tief); }
  get geschafft() { return this.zaehlt.filter(g => this.sauberWar.has(g.n)).length; }
  /* Wer in der inneren Burg noch umgeht, alle Gebiete zusammen. Sind es keine drei mehr, zeigt die Karte sie in jedem Fall, auch ohne Auftrag */
  get rest() { return this.gebiete().filter(g => !g.zu && !g.tief && !this.sauberWar.has(g.n)).flatMap(g => g.l.filter(p => !p.tot)); }
  get verraten() { return this.beauftragt || this.rest.length < LETZTE; }
  /* Die letzten in jedem Gebiet und wo sie gerade sind. Damit niemand hundert Winkel absuchen muss, stehen sie auf der Karte und beim Auftrag */
  letzte() { return !this.verraten && !this.alleZeigen ? [] : this.gebiete().filter(g => g.uebrig && (this.alleZeigen || g.uebrig <= g.wenig) && !this.sauberWar.has(g.n)).flatMap(g => g.l.filter(p => !p.tot).map(p => { const z = p.z?.lebt ? p.z : null, o = z ? z.o : p.o, y = z ? z.yo : p.o.y; return { gebiet: g.n, x: o.x, z: o.z, y, raum: imRaum(o.x, -o.z, y + .3)?.n || (z ? null : p.raum) || null }; })); }
  lage() {
    const I = this.ich, M = this.meute(), S = this.sprecher, L = M.soeller, B = M.bewohner, g = this, raum = imRaum(I.x, -I.z, I.y + .3)?.n || null, H = L.lage;
    const wach = M.lebend.filter(z => !z.lauert && !z.ziel && !z.gegner && Math.abs(z.yo - I.y) < 2.6).map(z => [z, weit(z.o, I)]).sort((a, b) => a[1] - b[1]), nah = wach[0]?.[1] ?? 99, front = z => (-Math.sin(I.dreh) * (z.x - I.x) - Math.cos(I.dreh) * (z.z - I.z)) / (weit(z, I) || 1);
    /* Auf dem Söller stört nur, wen man sieht: Wer noch im Haus umgeht, soll dem Herzog nicht das Wort abschneiden */ const stoert = wach.some(([z, d]) => d <= 12 && !(raum === 'soeller' && d > 2.5 && wand({ x: z.o.x, y: z.yo, z: z.o.z }, I)));
    const friede = !stoert && !M.hatz.jagt && !['kampf', 'durchbruch', 'gefallen'].includes(H) && I.aus < 0 && I.ruhe > 4, kap = B.posten.filter(p => p.raum === 'kapelle'), r = raum && RAUM[raum], sq = r ? r.l : null, G = GITTER.lage(I.x, I.z);
    const s = sq ? (I.x - sq.p(0, 0)[0]) * sq.u[0] + (-I.z - sq.p(0, 0)[1]) * sq.u[1] : 0;
    return this.k = { x: I.x, y: I.y, z: I.z, s, neig: I.neig, raum, zeit: this.zeit, unten: I.y < 7 && !raum, steht: STEIG.t < 0, f: fortschritt(I), nah, um: wach.filter(w => w[1] < 4.2).length, oben: wach.filter(w => w[0].yo > 6.5 && w[1] < 30).length, gast: wach.find(w => w[0] !== M.alle[0] && front(w[0].o) > .2)?.[1] ?? 99, holtAus: wach.some(w => w[1] < 2.6 && w[0].zustand === 'schlaegt'), ruhig: this.ruhig, erlegt: this.erlegt, brot: this.held.gepaeck.brot > 0,
      mitBogen: this.kampf.was === 'bogen' && this.kampf.bogen.da, pfeile: this.kampf.bogen.pfeile, geschossen: this.merk.has('geschossen'), burghof: !raum && G.s > 2.5 && I.z < 40 && I.y > 4 && I.y < 7 && GITTER.los, vorbei: M.hatz.lage === 'gerettet' || M.hatz.jagt, weise: M.hatz.lage === 'lauert', riegel: amRiegel(I),
      kniend: kap.filter(p => p.z?.lebt && p.z.lauert && p.tut === 'kniet').length, kniendAlle: kap.filter(p => !p.tot && p.tut === 'kniet').length, wachInKapelle: kap.filter(p => p.z?.lebt && !p.z.lauert).length, kapelleSchlaeft: !this.merk.has('kapelle-wach'), sitzend: B.posten.filter(p => p.raum === 'duernitz' && p.z?.lebt && p.z.lauert && p.auf).length,
      fass: this.keller?.pulver.naechster || null, riss: this.keller?.riss, schreiber: this.schreiber(), gruftWach: B.posten.some(p => p.raum === 'gruft' && p.z?.lebt && !p.z.lauert), imKreis: !!this.keller?.imKreis,
      musik: !!this.saal?.()?.musik.an, leuchter: !!this.saal?.()?.L.seil, spielleute: B.posten.filter(p => p.tut === 'spielt' && !p.tot).length, wolfhart: (z => z && { x: z.P[0].x, y: z.yo, z: z.P[0].z })(M.alle.find(z => z.wer === 'wolfhart' && z.zustand === 'liegt')), neu: (was, sek) => this.zeit - (this.neulich[was] ?? -1e3) < sek, zahl: was => this.zahl[was] || 0, soeller: H, seitSieg: this.seitSieg, wachen: Object.values(L.wache).filter(m => m.lebt).length, sauber: this.sauber, beauftragt: this.beauftragt, fluestert: L.wartet, zurHerzogin: L.zurHerzogin(I), wieder: this.wieder, friede,
      hat: id => S.hat(id), war: m => g.merk.has(m), punkt: ([x, z]) => ({ x, z }), bei: (p, d) => weit(p, I) < d, leer: n => B.posten.some(p => p.raum === n) && B.posten.every(p => p.raum !== n || p.tot),
      sieht: (p, d, eng, flach) => { const dx = p.x - I.x, dy = flach ? 0 : p.y - I.y - 1.6, dz = p.z - I.z, l = Math.hypot(dx, dy, dz) || 1, c = flach ? 1 : Math.cos(I.neig); return Math.hypot(dx, dz) < d && (l < .6 || (-Math.sin(I.dreh) * c * dx + (flach ? 0 : Math.sin(I.neig)) * dy - Math.cos(I.dreh) * c * dz) / l > eng); } }; }
  schritt(dt) {
    const M = this.meute(), I = this.ich; this.sprecher.schritt(dt); this.zeit += dt; if (!M) return; if (M.soeller.lage === 'gehalten') this.seitSieg += dt; else this.seitSieg = 0; if ((this.uhr -= dt) > 0) return; this.uhr = .2; const k = this.lage(), S = this.sprecher; k.ruhig = this.ruhig = k.friede ? this.ruhig + .2 : 0;
    /* Kapelle: Wer den Altar erreicht hat, ohne dass einer aufgestanden ist, darf stolz sein */
    if (k.raum === 'kapelle') { if (k.wachInKapelle) this.merk.add('kapelle-wach'); if (k.s > 5.2) this.merk.add('kapelle-altar'); }
    if (k.raum && k.raum !== this.raumWar) { const n = this.zuletztRaum[k.raum]; this.wieder = n !== undefined && this.zeit - n > 60; /* Zu früh beim Herzog: Dann soll man sehen, was noch fehlt */ if (k.raum === 'soeller' && k.beauftragt && !k.sauber && !S.redet) this.zuFrueh?.(this.gebiete().filter(g => !g.zu && !g.tief && g.uebrig)); } if (k.raum) { this.zuletztRaum[k.raum] = this.zeit; this.raumWar = k.raum; }
    this.saeubern(k); if (KELLERTUER.zu && S.hat('K4_SCH_03') && S.jetzt?.id !== 'K4_SCH_03' && !this.kellerschluessel) { this.merk.add('kellerschluessel'); this.bekommt?.('kellerschluessel'); } M.soeller.still = S.redet; M.soeller.fluestert = S.hat('K4_FER_06') && KELLERTUER.zu && (!this.kellerschluessel || S.redet); if (I.aus >= 0) return;
    if (!S.redet || S.jetzt?.zufall) for (const r of REGELN) { const ids = typeof r.sagt[0] === 'function' ? r.sagt[0](k) : r.sagt; const offen = ids.filter(i => typeof i === 'string' && !S.hat(i)); if (!offen.length || (r.nach && !S.hat(r.nach)) || (!r.egal && k.ruhig < .6) || !r.wenn(k)) continue; if (S.sag(ids, { vor: r.vor, solange: r.solange && (() => r.solange(this.lage())) })) return; }
    /* Sprüche */
    const wund = I.wund; if (wund > .7) { if (!S.hat('WG_LEB_02') ? S.sag('WG_LEB_02') : S.zufall('not', GRUPPEN.not)) return; } else if (k.um >= 4) S.zufall('umzingelt', GRUPPEN.umzingelt); else if (this.kampf.fern > .9) S.zufall('abwehr', GRUPPEN.abwehr);
    const still = Math.hypot(I.vx, I.vz) < .1 && Math.abs(I.dreh - (this.dreh ?? 0)) < .01; this.dreh = I.dreh; this.unbewegt = still && k.ruhig > 5 ? this.unbewegt + .2 : 0; if (this.unbewegt > 45 && k.raum !== 'kapelle') { this.unbewegt = 0; S.zufall('leer', GRUPPEN.leer); } }
  saeubern(k) { const S = this.sprecher, B = this.meute().bewohner, I = this.ich, rest = this.rest, wenige = rest.length < LETZTE, offen = this.beauftragt || wenige; if (this.beauftragt && this.hatteAuftrag === false) this.mahnte = rest.length; this.hatteAuftrag = this.beauftragt;
      /* Die Allerletzten bleiben auf ihrem Posten, egal wie weit Kastl weg ist: Wo die Karte ein Kreuz hat, soll auch jemand sein */
      for (const p of B.posten) p.bleibt = wenige && rest.includes(p);
    for (const g of this.gebiete()) { if (!g.alle || this.sauberWar.has(g.n)) continue;
      /* Zeigt die Karte noch jemanden an, und Kastl steht davor und sieht dort niemanden, dann ist da auch niemand */
      if (g.uebrig && g.uebrig <= g.wenig && offen && !g.tief) for (const p of g.l) { if (p.tot || p.z) continue; const da = (p.raum ? k.raum === p.raum : !k.raum && GITTER.los) && Math.abs(p.o.y - k.y) < 2 && (weit(p.o, I) < 1 || k.sieht({ ...p.o, y: p.o.y + 1 }, 5.5, .6)); p.leer = da ? (p.leer || 0) + .2 : 0; if (p.leer > 1.5) { p.tot = true; g.uebrig--; } }
      /* Die letzten drei eines Gebiets verstecken sich nicht, sie kommen */
      if (g.uebrig && g.uebrig <= 3 && offen && !g.tief && (g.raeume ? g.raeume.includes(k.raum) : k.burghof || (!k.raum && g.l.some(p => p.z?.lebt && weit(p.z.o, I) < 18)))) { const l = g.l.filter(p => p.z?.lebt && p.z.lauert); for (const p of l) B.wecken(p.z); if (l.length && g.uebrig === 3) S.sag('K4_SAU_02', { vor: .8 }); }
      if (g.uebrig) continue; this.sauberWar.add(g.n); const n = this.geschafft, alle = this.zaehlt.length; this.gesaeubert?.(g.titel, g.tief ? 0 : n, alle); if (!this.beauftragt) continue; S.sag(this.sauber && !g.tief ? 'N_SAU_01' : !S.hat('K4_SAU_01') ? 'K4_SAU_01' : n >= alle / 2 && !S.hat('K4_SAU_05') ? 'K4_SAU_05' : S.hat('K4_SAU_03') ? 'K4_SAU_04' : 'K4_SAU_03', { vor: 1.8 }); } }
  get kellerauftrag() { const S = this.sprecher, K = this.keller; if (!K || !this.kellerBekannt) return ''; if (KELLERTUER.zu) return this.kellerschluessel ? 'Kastl hat den Kellerschlüssel der Herzogin. Die Tür liegt zu ebener Erde im Gewölbe hinter der Hofstube.' : 'Es gibt noch einen Keller. Die Herzogin wartet auf dem Söller neben der Tür, sie will Kastl allein sprechen.'; if (K.amEnde) return 'Am Ende des vergessenen Ganges hämmert jemand hinter einer vernagelten Tür. Hier geht es in der nächsten Fassung weiter.'; if (FASSTOR.weg) return 'Wohin führt der vergessene Gang?'; return S.hat('K5_ARC_08') ? 'Georg ist tot. Irgendwo im Keller geht jemand umher, der noch lebt.' : 'Im Keller nachsehen, was man Kastl nicht gesagt hat.'; }
  /* Alle Aufträge für das Menü, der neueste zuerst. schritte: [Text, erledigt]; gezeigt wird bis zum ersten offenen, was danach kommt, weiß Kastl noch nicht */
  auftraege() { const S = this.sprecher, M = this.meute(), H = M?.soeller.lage, h = M?.hatz.lage, K = this.keller, oben = !!this.ich.heim || S.hat('WG_ANK_02'), da = h === 'gerettet', l = [];
    l.push({ n: 'burg', titel: 'Zur Hochzeit', text: 'Kastl ist nach Landshut geladen, als Gast der Hochzeit. Das äußere Tor ist vernagelt, und die anderen Gäste sind tot, aber noch auf den Beinen.', schritte: [['Über die Leiter auf den Wehrgang', oben], ['Den Wehrgang entlang zur inneren Burg', h === 'hatz' || da], ['Über die Brücke, und das Seil am Fallgitter kappen', da], ['Einen Weg ins Haus finden', da && !!this.drin?.()]] });
    if (S.hat('N_KAM_01') || H === 'gehalten' || this.beauftragt) l.push({ n: 'soeller', titel: 'Stimmen vor dem Söller', text: 'Hinter dem Weißen Saal kämpft jemand, der noch reden kann. Dort oben hat sich der Herzog mit seiner Leibwache verschanzt.', schritte: [['Der Wache vor dem Söller beistehen', H === 'gehalten'], ['Mit dem Herzog reden', this.beauftragt]] });
    if (this.beauftragt) l.push({ n: 'saeubern', titel: 'Die Burg säubern', text: 'Der Herzog will die innere Burg gesäubert haben. Was hinter dem Fallgitter liegt, zählt nicht mit.', schritte: [[`Die innere Burg säubern, ${this.geschafft} von ${this.zaehlt.length} Teilen`, this.sauber], ['Dem Herzog auf dem Söller berichten', this.kellerBekannt]], gebiete: true });
    if (this.kellerBekannt) l.push({ n: 'keller', titel: 'Was unten liegt', text: 'Von einem Keller war bisher nie die Rede. Die Herzogin hat Kastl beiseitegenommen.', schritte: [['Auf dem Söller mit der Herzogin reden', this.kellerschluessel || !KELLERTUER.zu], ['Die Kellertür im Gewölbe hinter der Hofstube aufsperren', !KELLERTUER.zu], ['Im Keller nachsehen, was man Kastl nicht gesagt hat', S.hat('K5_ARC_08')], ['Den Lebenden finden, der dort unten umhergeht', !!FASSTOR.weg], ['Dem vergessenen Gang bis ans Ende folgen', !!K?.amEnde]], schluss: K?.amEnde ? 'Am Ende des Ganges hämmert jemand hinter einer vernagelten Tür. Hier geht es in der nächsten Fassung weiter.' : '' });
    /* wer weiter ist, hat das davor auch hinter sich */ return l.reverse().map(a => ({ ...a, schritte: a.schritte.map(([t], i) => [t, a.schritte.slice(i).some(s => s[1])]) })).map(a => ({ ...a, fertig: a.schritte.every(s => s[1]) })).sort((a, b) => a.fertig - b.fertig); }
  /* Was er gelesen hat, zum Nachschlagen */
  get gelesen() { const S = this.sprecher; return ZETTEL.map(z => ({ ort: z.raum, titel: z.text.replace(/ lesen$/, ''), ids: [z.sagt].flat().filter(i => typeof i === 'string') })).filter(z => z.ids.every(i => S.hat(i))).map(z => ({ ...z, zeilen: z.ids.map(i => [WORTE[i]].flat().at(-1)) })); }
  /* Was als Nächstes zu tun ist, für das Menü */
  get auftrag() { const S = this.sprecher, M = this.meute(), H = M?.soeller.lage, h = M?.hatz.lage; if (this.beauftragt) return this.kellerauftrag || (this.sauber ? 'Die Burg ist sauber. Der Herzog wartet auf dem Söller auf Nachricht.' : `Der Herzog will die innere Burg gesäubert haben. ${this.geschafft} von ${this.zaehlt.length} Teilen sind geschafft. Was hinter dem Fallgitter liegt, zählt nicht mit.`); if (H === 'gehalten') return 'Der Söller ist gerettet. Der Herzog wartet.'; if (S.hat('N_KAM_01')) return 'Vor dem Söller, hinter dem Weißen Saal, kämpft jemand.'; if (h === 'gerettet') return S.hat('K3_GAL_07') ? 'Ein Weg hinein: durch die Küche oder durch die Kapelle.' : 'Ins Haus. Irgendwo muss doch noch jemand leben.'; if (h === 'hatz') return 'Über die Brücke, und das Seil am Fallgitter kappen!'; if (S.hat('WG_ANK_02')) return 'Über den Wehrgang zur inneren Burg.'; return 'Das Tor ist vernagelt. Aber da steht eine Leiter.'; }

  /* ---- Ereignisse aus dem Spiel ---- */
  gerade(was) { this.neulich[was] = this.zeit; this.zahl[was] = (this.zahl[was] || 0) + 1; }
  /* Ein Wink am Rand, jeder nur einmal */
  rat(was, text) { if (!this.merk.has('rat-' + was)) { this.merk.add('rat-' + was); this.wink?.(text); } }
  melde(was, d = {}) {
    if (was === 'erlegt') { for (const w of [d.wer, d.womit, d.spielmann && 'spielmann']) if (w) this.gerade('tot-' + w); } else this.gerade(d.wie && typeof d.wie === 'string' ? `${was}-${d.wie}` : was === 'prallt' && d.womit === 'pfeil' ? 'prallt-pfeil' : was);
    if (was === 'prallt' && !d.stark) this.rat('harnisch', 'Harnisch: starke Schläge und Stöße bringen ihn zu Fall'); else if (was === 'gerissen') this.rat('liegt', 'Er liegt: Jetzt trifft jeder Hieb'); else if (was === 'pariert') this.rat('koch', 'Sein Hackbeil fängt ab, was von vorn kommt'); else if (was === 'lockt') this.rat('musik', this.kampf.bogen.da ? 'Solange sie spielen, steht einer nach dem anderen auf. Ein Pfeil bringt Ruhe' : 'Solange sie spielen, steht einer nach dem anderen auf');
    const S = this.sprecher, M = this.meute(), I = this.ich, tief = I.wund > .7, imGebet = this.k?.raum === 'kapelle';
    if (was === 'axt') S.sag(d.zahl > 1 ? 'WG_WAF_05' : 'WG_WAF_01', { vor: .5 }); else if (was === 'bogen') S.sag('WG_WAF_02', { vor: .5 }); else if (was === 'schuss') this.merk.add('geschossen'); else if (was === 'getroffen') S.sag('WG_WAF_03'); else if (was === 'pfeil') S.sag('WG_WAF_07');
    else if (was === 'lunte') { if (d.weit < 9) S.sag('K5_KEL_04', { vor: .1 }); } else if (was === 'knall') { if (I.aus >= 0) return; if (d.womit === 'pfeil' && d.weit > 8.5) S.sag('K5_PUK_01', { vor: 1.2 }); else if (d.nah > .45) S.sag('K5_KEL_05', { vor: 1.5 }); } else if (was === 'versengt') { /* der Knall redet für sich */ } else if (was === 'kostet') S.sag('K5_KEL_02', { vor: 1.7 }); else if (was === 'mauer') S.sag('N_KEL_04', { vor: .9, oft: S.hat('N_KEL_04') /* wer den Satz aus einem alten Stand kennt, hört ihn noch einmal */ }); else if (was === 'teufel') S.sag('K5_GAN_03', { vor: .35 });
    else if (was === 'erlegt') { this.erlegt++; if (d.waechter) S.sag('WG_ERK_06', { vor: 1.8 }); if (tief || imGebet || d.womit === 'pulver') return; if (d.wer || d.spielmann) return; /* dafür gibt es eigene Sätze */ if (d.sturz) S.erlegt('stoss', GRUPPEN.stoss); else if (d.womit === 'pfeil') S.erlegt('bogen', d.kopf ? ['WG_BOG_01', 'WG_BOG_04'] : d.weit > 16 ? ['WG_BOG_03', 'WG_BOG_04'] : ['WG_BOG_02', 'WG_BOG_04']); else S.erlegt('nah', GRUPPEN.nah); }
    else if (was === 'verletzt') { if (S.hat('WG_ANK_05') && !S.hat('WG_ANK_08')) S.sag('WG_ANK_08'); else if (!tief && Math.random() < .5) S.zufall('treffer', GRUPPEN.treffer); }
    else if (was === 'ohnmacht') { if (!d.still) S.sofort(GRUPPEN.tod[Math.random() * 4 | 0]); else S.schweig(); } else if (was === 'erwacht') { if (S.hat('WG_TUR_03')) { if (!S.hat('WG_TUR_04')) { S.schweig(); S.sag('WG_TUR_04', { vor: .5 }); } } else S.schweig(); } else if (was === 'gitter') { S.schweig(); S.sag('K3_BRU_03', { vor: 1.8 }); }
    else if (was === 'isst') S.sag({ brot: 'WG_HEI_01', bier: 'WG_HEI_02', braten: 'WG_HEI_03', wein: 'N_WEI_01' }[d.was], { vor: .9 }); else if (was === 'kater') S.sag('N_WEI_02', { vor: .4 }); else if (was === 'schwert') S.sag('N_RUE_01', { vor: .5 }); else if (was === 'schild') S.sag('N_RUE_02', { vor: .5 }); else if (was === 'hellebarde') S.sag('N_RUE_03', { vor: .5 }); else if (was === 'ruestung') S.sag('N_RUE_04', { vor: .9 }); else if (was === 'pfeile') S.sag('N_RUE_05', { vor: .4 }); else if (was === 'satt') S.sag('WG_HEI_04');
    else if (was === 'durchbruch') { if (M.soeller.wache.jobst?.lebt) S.sofort('N_KAM_07'); } else if (was === 'wache') S.sag('N_KAM_06', { oft: true, setz: { wen: d.wen } }); }

  /* ---- Reden, lesen, klopfen, rütteln ---- */
  /* Was gibt es hier zu tun? { art, text, wen, ids }; text mit * am Anfang ist nur ein Hinweis */
  anlass() {
    const I = this.ich, M = this.meute(), S = this.sprecher; if (I.aus >= 0 || !M) return null; const vor = (p, d, eng) => { const dx = p.x - I.x, dz = p.z - I.z, l = Math.hypot(dx, dz) || 1; return l < d && Math.abs((p.y ?? I.y) - I.y) < 2.4 && (l < .7 || (-Math.sin(I.dreh) * dx - Math.cos(I.dreh) * dz) / l > eng) ? l : 0; };
    for (const z of ZETTELORTE()) if ([z.sagt].flat().some(i => typeof i === 'string' && !S.hat(i)) && (!z.schreiber || this.schreiber() === 'tot') && vor(z, z.weit || 1.7, .5)) return { art: 'lesen', text: z.text, ids: [z.sagt].flat() };
    if (M.soeller.lage === 'gehalten' && !S.redet) { let best = null, bd = 9; for (const m of M.menschen) { if (!m.lebt || !m.sichtbar) continue; const d = vor({ x: m.o.x, y: m.yo, z: m.o.z }, 2.4, .72); if (d && d < bd) { const ids = S.hat('K4_ANK_01') || m.wer === 'ludwig' ? this.gespraech(m) : null; if (ids) { bd = d; best = { art: 'reden', text: `Mit ${NAMEN[m.wer]} reden`, wen: m, ids }; } } } if (best) return best; }
    if (amRiegel(I) === 'aussen' && !S.hat('K3_GAL_07') && !S.redet && Object.values(M.soeller.wache).some(m => m.lebt)) return { art: 'klopfen', text: 'Anklopfen', ids: ['K3_GAL_01', ...bis('K3_GAL', 2, 7)] };
    if (!this.schluessel && anDerTuer(I)) { const id = ['K3_INN_02', 'K3_INN_03'].find(i => !S.hat(i)); return id ? { art: id === 'K3_INN_02' ? 'ruetteln' : 'lauschen', text: id === 'K3_INN_02' ? 'An der Tür rütteln' : 'An der Tür lauschen', ids: [id] } : { art: 'nichts', text: '*Abgeschlossen' }; }
    if (this.zeit >= this.orgelBis && vor(ORGEL, 1.9, .5)) return { art: 'orgel', text: 'Orgel spielen' };
    return null; }
  /* Was hat er als Nächstes zu sagen? */
  gespraech(m) { const S = this.sprecher, offen = ids => ids.some(i => typeof i === 'string' && !S.hat(i)) ? ids : null, erste = Object.values(this.meute().soeller.wache).find(w => w.lebt);
    if (m.wer === 'emmeram') return offen(bis('K4_EMM', 1, 14)); if (m.wer === 'amalia') return (S.hat('K4_FER_06') && offen(bis('K4_SCH', 1, 4))) || (S.hat('K3_FUE_03') && offen(bis('K4_AMA', 1, 3))) || offen(bis('K4_AMA', 4, 6)); if (m.wer === 'ludwig') return this.herzog(offen); if (m === erste) return offen(['K4_SIX_01']) || offen(['K4_SIX_04']); return null; }
  /* Der Herzog hat immer etwas zu sagen, solange noch Tote umgehen: Sind seit dem letzten Mal welche weniger geworden, zuerst das, sonst erst sein eigener Kummer */
  herzog(offen) { const S = this.sprecher, kummer = bis('K4_LUD', 1, 4); if (!this.beauftragt) return this.k && offen(empfang(this.k)); if (this.sauber) return offen(bis('K4_FER', 2, 6)) || offen(kummer);
    const n = this.rest.length, k = this.mahnte === n && offen(kummer); if (k) return k; return n < LETZTE ? ['N_HER_03', n === 1 ? 'N_HER_05' : 'N_HER_04'] : S.hat('N_HER_01') ? ['N_HER_03'] : ['N_HER_01', 'N_HER_02']; }
  /* Wer in der Kapelle betet, hört die Orgel: Einer nach dem anderen steht auf und kommt herauf. Ergebnis: wie viele */
  weckt() { const B = this.meute()?.bewohner; if (!B) return 0; const l = B.posten.filter(p => (p.raum === 'kapelle' || p.raum === 'empore') && p.z?.lebt && p.z.lauert && p.z.wach < 0).sort((a, b) => weit(a.o, ORGEL) - weit(b.o, ORGEL)); let unten = 0; for (const p of l) B.wecken(p.z, p.raum === 'empore' ? .7 + Math.random() * .5 : 2.2 + 1.5 * unten++ + Math.random()); if (unten) this.merk.add('kapelle-wach'); return unten; }
  /* Die Orgel spielt jedes Mal, sein Urteil darüber kommt höchstens einmal in der Minute */
  orgeln() { const kommen = this.weckt(), hier = () => weit(ORGEL, this.ich) < 14; this.orgelBis = this.zeit + 5; this.tat?.('orgel'); if (this.zeit - this.orgelWort > 60 && this.sprecher.sag('N_ORG_01', { vor: 4.3, oft: true, solange: hier })) this.orgelWort = this.zeit; if (kommen) this.sprecher.sag('N_ORG_02', { vor: .9, solange: hier }); return true; }
  tu(a = this.anlass()) { if (!a || a.art === 'nichts') return false; if (a.art === 'orgel') return this.orgeln(); const S = this.sprecher, m = a.wen; if (!S.sag(a.ids, { oft: a.ids.every(i => IMMER.has(i)), solange: m ? () => m.lebt && weit(m.o, this.ich) < 7 : a.art === 'klopfen' ? () => weit({ x: RIEGEL.mitte[0], z: RIEGEL.mitte[1] }, this.ich) < 9 : null })) return false; if (/^N_HER/.test(a.ids[0])) this.mahnte = this.rest.length; this.tat?.(a.art); return true; }
}
const ORGEL = ort('empore', -4.5, -10.3, 0);
export const LETZTE = 3; // weniger als so viele in der ganzen inneren Burg: Dann stehen sie immer auf der Karte
export const WENIGE = 5; // ab so vielen zeigt die Karte, wo die Letzten eines Gebiets stecken; in den großen Gebieten ab einem Viertel
export const NAMEN = { ludwig: 'dem Herzog', amalia: 'der Herzogin', emmeram: 'Pater Emmeram', hofdame: 'der Hofdame', kaemmerer: 'dem Kämmerer', sixt: 'Sixt', veit: 'Veit', lenz: 'Lenz', jobst: 'Jobst' };
let zettel = null; const ZETTELORTE = () => zettel ||= ZETTEL.map(z => { if (z.raum) return { ...z, ...ort(z.raum, z.s, z.q, 0) }; const f = FUNDE[z.fund]; return { ...z, x: f.x, y: f.boden, z: f.z }; });
