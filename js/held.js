// Was Kastl kann und trägt: Stufe, Leben, Ausdauer, Fähigkeiten, Waffenübung, Last und Gepäck. Nur Zahlen, kein Bild und kein Ton.
// Alle Stellschrauben stehen oben. Leben und Ausdauer sind Punkte, 100 am Anfang.
export const ANFANG = { leben: 100, ausdauer: 100, trag: 40, sprint: 250 }; // Tragkraft in kg; so viele Meter rennt er im Festgewand, bis ihm die Luft ausgeht
export const JE_STUFE = { leben: 10, ausdauer: 8, trag: 2 }, STUFEN = 20;
export const bisNaechste = stufe => Math.round(100 * 1.5 ** (stufe - 1)); // so viel Seelenheil braucht der Aufstieg aus dieser Stufe: 100, 150, 225, 338 …
/* Ausdauer in Punkten: vier starke oder acht leichte Schläge brauchen die 100 vom Anfang auf */
export const KOSTET = { leicht: 12.5, stark: 25, stoss: 9, stossLinks: 5, block: 30, blockZwei: 24, parade: -12, bogen: 15, halten: 8,
  schwertLeicht: 10, schwertStark: 21, schildStoss: 7, schildBlock: 14, schwung: 18, spalt: 34, stich: 13, stichTief: 26, druecken: 8, stangeBlock: 22,
  messerLeicht: 6.5, messerStark: 15, hammerLeicht: 14, hammerStark: 28, langLeicht: 13, langStark: 27, langBlock: 17, schulter: 16 }; // block: ein abgefangener Hieb; bogen: einmal ganz spannen; halten: je Sekunde bei voll gespannter Sehne
export const ERHOLT = { pause: 1.3, leer: 2.1, stehen: 17, gehen: 12, deckung: .45, wieder: .22 }; // Sekunden bis zum Aufatmen, danach Punkte je Sekunde; nach völliger Erschöpfung rennt er erst wieder ab diesem Anteil
export const MEHRLAST = 25; // so viele Kilo über dem Festgewand verdoppeln, was ein Meter Rennen kostet
export const WARE = { gewand: { name: 'Festgewand', kg: 3 }, axt: { name: 'Axt', kg: 1.6 }, bogen: { name: 'Bogen', kg: .9 }, pfeil: { name: 'Pfeil', kg: .06 }, brot: { name: 'Brot', kg: .8, isst: { tief: 45, leben: 50 } }, braten: { name: 'Braten', kg: .7, isst: { tief: 70, leben: 80 } }, bier: { name: 'Krug Bier', kg: 1.1, isst: { tief: 15, leben: 25, ausdauer: 60 } }, wein: { name: 'Krug Wein', kg: 1.1, isst: { tief: 5, leben: 10, rausch: true } },
  schwert: { name: 'Schwert', kg: 1.3 }, schild: { name: 'Schild', kg: 3.5 }, hellebarde: { name: 'Hellebarde', kg: 2.6 }, messer: { name: 'Langes Messer', kg: .7 }, langschwert: { name: 'Langes Schwert', kg: 1.9 }, hammer: { name: 'Streithammer', kg: 1.8 }, rosenkranz: { name: 'Rosenkranz', kg: 4.4 }, donnerkrug: { name: 'Donnerkrug', kg: 1.1 }, ladung: { name: 'Pulver und Kugel', kg: .05 }, ruestung: { name: 'Leichte Rüstung', kg: 12 } };
/* Wein: erst mehr Ausdauer, danach für ebenso lange weniger. Wer nachtrinkt, schiebt den Kater nur hinaus */
export const WEIN = { sekunden: 300, mehr: 1.2, kater: 300, weniger: .8 };
/* Rüstung wie um 1350: Steppwams, Kettenhemd, Plattenrock, Beckenhaube. So viel kommt vom Hieb noch an, und so viel davon sitzt tief */
export const RUESTUNG = { hieb: .6, tief: .5 };
/* Seelenheil: Erlöste bringen wenig, was man entdeckt oder vollbringt, mehr */
export const HEIL = { toter: 5, waechter: 8, fund: 8, raum: 2.5, gebiet: 20, gitter: 30, balken: 10, soeller: 50 };

/* Fähigkeiten: Jede Stufe bringt einen Punkt. In jedem Zweig lernt man von oben nach unten, die nächste erst, wenn man die davor kann */
export const WIRKT = { schulter: { weit: 1.05, liegt: 2.8, nach: 1.1 }, rund: { weit: 2.15, teil: .7 }, rasend: { sek: 8, heilt: .06, tief: .02 }, ruhig: .1, flink: { legt: .6, spannt: 1.35, pulver: .5 }, tischgebet: 1.5, klinge: 1.2, gnade: { leben: .5, tief: .3, schutz: 2.5, weit: 3.4 } };
export const ZWEIGE = [
  { n: 'fortitudo', name: 'Fortitudo', sinn: 'Tapferkeit', kann: [
    { n: 'schulterstoss', name: 'Schulterstoß', text: 'Wer Kastl beim Rennen im Weg steht, geht zu Boden. Das kostet Ausdauer. Harnische wanken nur.' },
    { n: 'rundschlag', name: 'Rundschlag', text: 'Der starke Schlag trifft alle, die ringsum stehen, auch die im Rücken.' },
    { n: 'berserker', name: 'Berserker', text: `Wer einen Toten erlöst hat, den heilt ${WIRKT.rasend.sek} Sekunden lang jeder Treffer.` }] },
  { n: 'prudentia', name: 'Prudentia', sinn: 'Klugheit', kann: [
    { n: 'ruhigehand', name: 'Ruhige Hand', text: 'Der gespannte Bogen schwankt nicht mehr, und Kugeln fliegen genauer.' },
    { n: 'pulvermeister', name: 'Pulvermeister', text: 'Der nächste Pfeil liegt fast doppelt so schnell auf der Sehne, der Bogen ist schneller gespannt, der Rosenkranz schneller geladen, und explodierende Fässer schaden nur halb so sehr.' },
    { n: 'doppelteladung', name: 'Doppelte Ladung', text: 'Voll gespannt fliegen zwei Pfeile auf einmal.' }] },
  { n: 'fides', name: 'Fides', sinn: 'Glaube', kann: [
    { n: 'tischgebet', name: 'Tischgebet', text: 'Essen und Trinken heilen um die Hälfte mehr.' },
    { n: 'geweihteklinge', name: 'Geweihte Klinge', text: 'Alles, was Kastl in der Hand führt, schadet den Toten um ein Fünftel mehr.' },
    { n: 'deustecum', name: 'Deus tecum', text: 'Einmal in jedem Kapitel entgeht Kastl dem Tod: Er bleibt mit halbem Leben stehen, und wer ihn bedrängt, stürzt.' }] }];
const LEHRE = new Map(ZWEIGE.flatMap(z => z.kann.map((k, i) => [k.n, { ...k, zweig: z.n, davor: z.kann[i - 1]?.n || null }])));
/* Waffenübung: Jeder Treffer übt, ein starker doppelt, beim Schild jeder gefangene Hieb. Drei Ränge je Waffe: je Rang mehr Schaden und weniger Ausdauer */
export const UEBUNG = { raenge: [30, 90, 200], schaden: .08, kostet: .06 };
const GEHOERT = k => /^schwert/.test(k) ? 'schwert' : /^messer/.test(k) ? 'messer' : /^hammer/.test(k) ? 'hammer' : /^lang/.test(k) ? 'langschwert' : /^schild/.test(k) ? 'schild' : /^(schwung|spalt|stich|druecken|stange)/.test(k) ? 'hellebarde' : /^(bogen|halten)$/.test(k) ? 'bogen' : /^(leicht|stark)$/.test(k) ? 'axt' : null;

export class Held {
  constructor(traegt = () => ({})) { this.traegt = traegt; this.neu(); } // traegt(): was außer dem Gepäck an ihm hängt, etwa { axt: 2, pfeil: 7 }
  neu() { this.stufe = 1; this.heil = 0; this.ausdauer = ANFANG.ausdauer; this.pause = 0; this.leer = false; this.gepaeck = { brot: 0, braten: 0, bier: 0, wein: 0 }; this.gerannt = 0; this.rausch = this.kater = 0; this.ruestung = false; this.gelernt = new Set(); this.uebung = {}; this.rasend = 0; this.gnade = 0; /* letztes Kapitel, in dem Deus tecum geholfen hat */ this.meldung = null; }
  /* ---- Fähigkeiten ---- */
  get punkte() { return Math.max(0, this.stufe - 1 - this.gelernt.size); }
  darf(n) { return this.gelernt.has(n); }
  /* 'kann', 'offen' (jetzt zu lernen), 'punkt' (es fehlt nur der Punkt) oder 'zu' (erst die davor) */
  steht(n) { const f = LEHRE.get(n); return !f ? null : this.darf(n) ? 'kann' : f.davor && !this.darf(f.davor) ? 'zu' : this.punkte ? 'offen' : 'punkt'; }
  lerne(n) { if (this.steht(n) !== 'offen') return false; this.gelernt.add(n); return true; }
  /* Einmal je Kapitel */
  begnadigt(kapitel) { if (!this.darf('deustecum') || this.gnade >= kapitel) return false; this.gnade = kapitel; return true; }
  /* ---- Waffenübung ---- */
  rang(w) { const n = this.uebung[w] || 0; return UEBUNG.raenge.filter(r => n >= r).length; }
  /* Ergebnis: der neue Rang, wenn gerade einer erreicht ist */
  uebe(w, n = 1) { const alt = this.rang(w); this.uebung[w] = (this.uebung[w] || 0) + n; const neu = this.rang(w); return neu > alt ? neu : 0; }
  /* So viel mal mehr Schaden macht er mit dieser Waffe */
  haerte(w) { return (1 + UEBUNG.schaden * this.rang(w)) * (w !== 'bogen' && w !== 'rosenkranz' && this.darf('geweihteklinge') ? WIRKT.klinge : 1); }
  /* Was etwas kostet, mit dem Nachlass für die Übung */
  preis(k) { const w = KOSTET[k] > 0 && GEHOERT(k); return w ? KOSTET[k] * (1 - UEBUNG.kostet * this.rang(w)) : KOSTET[k]; }
  get leben() { return ANFANG.leben + JE_STUFE.leben * (this.stufe - 1); }
  get nuechtern() { return ANFANG.ausdauer + JE_STUFE.ausdauer * (this.stufe - 1); }
  get max() { return Math.round(this.nuechtern * (this.rausch > 0 ? WEIN.mehr : this.kater > 0 ? WEIN.weniger : 1)); }
  get trag() { return ANFANG.trag + JE_STUFE.trag * (this.stufe - 1); }
  get kraft() { return this.ausdauer / this.max; }
  set kraft(v) { this.ausdauer = v * this.max; this.leer = false; }
  /* Gewicht: Gewand, Waffen, Pfeile, Gepäck */
  get last() { let kg = WARE.gewand.kg + (this.ruestung ? WARE.ruestung.kg : 0); for (const l of [this.traegt(), this.gepaeck]) for (const k in l) kg += (WARE[k]?.kg || 0) * l[k]; return kg; }
  /* Punkte je gerannten Meter: aus Strecke und Last */
  get jeMeter() { return ANFANG.ausdauer / ANFANG.sprint * (1 + Math.max(0, this.last - WARE.gewand.kg) / MEHRLAST); }
  get weit() { return this.max / this.jeMeter; } // so weit rennt er ausgeruht
  get rennt() { return !this.leer && this.ausdauer > 0 && this.last <= this.trag; } // könnte er gerade rennen?
  get schleppt() { return this.last > this.trag ? .65 : 1; } // überladen geht er langsamer
  kann(k) { return this.ausdauer >= this.preis(k) - .01; }
  /* Kraft ausgeben. Ergebnis: der Anteil, für den sie gereicht hat */
  gib(punkte) { if (punkte <= 0) { this.ausdauer = Math.min(this.max, this.ausdauer - punkte); return 1; } const da = Math.min(1, this.ausdauer / punkte); this.ausdauer = Math.max(0, this.ausdauer - punkte); this.pause = Math.max(this.pause, ERHOLT.pause); if (this.ausdauer < .01) { this.ausdauer = 0; this.leer = true; this.pause = ERHOLT.leer; } return da; }
  zahl(k) { return this.gib(this.preis(k)); }
  renne(meter) { this.gerannt += meter; this.gib(meter * this.jeMeter); this.pause = Math.max(this.pause, this.leer ? ERHOLT.leer : .7); }
  schritt(dt, tempo = 0, deckt = false, spannt = false) { this.zecht(dt); this.rasend = Math.max(0, this.rasend - dt); if (spannt) this.pause = Math.max(this.pause, .5); if ((this.pause -= dt) > 0) return; this.pause = 0; const v = tempo < .4 ? ERHOLT.stehen : ERHOLT.gehen; this.ausdauer = Math.min(this.max, this.ausdauer + dt * v * (deckt ? ERHOLT.deckung : 1) * this.max / ANFANG.ausdauer); if (this.kraft > ERHOLT.wieder) this.leer = false; }
  /* Der Wein wirkt und vergeht. Der Balken behält dabei seinen Stand, nur seine Länge ändert sich */
  trink() { this.wechsle(() => { this.rausch = WEIN.sekunden; this.kater = 0; }); }
  zecht(dt) { if (this.rausch > 0) { if (this.rausch > dt) this.rausch -= dt; else { this.wechsle(() => { this.rausch = 0; this.kater = WEIN.kater; }); this.meldung = 'kater'; } } else if (this.kater > 0) { if (this.kater > dt) this.kater -= dt; else { this.wechsle(() => { this.kater = 0; }); this.meldung = 'nuechtern'; } } }
  wechsle(tu) { const k = this.kraft; tu(); this.ausdauer = k * this.max; }
  /* Seelenheil gutschreiben. Ergebnis: um wie viele Stufen er steigt */
  heile(punkte) { let auf = 0; this.heil += punkte; while (this.stufe < STUFEN && this.heil >= bisNaechste(this.stufe)) { this.heil -= bisNaechste(this.stufe); this.stufe++; auf++; } if (auf) { this.ausdauer = this.max; this.leer = false; } return auf; }
  nimm(was, n = 1) { this.gepaeck[was] = (this.gepaeck[was] || 0) + n; }
  /* Das Nächstbeste zu essen: erst Brot, dann Braten; Bier und Wein nur auf Wunsch */
  get happen() { return ['brot', 'braten', 'bier'].find(k => this.gepaeck[k] > 0) || null; }
  packen() { const { stufe, heil, ausdauer, gepaeck, rausch, kater, ruestung, gelernt, uebung, gnade } = this; return { stufe, heil, ausdauer, gepaeck: { ...gepaeck }, rausch: Math.round(rausch), kater: Math.round(kater), ruestung: +ruestung, gelernt: [...gelernt], uebung: { ...uebung }, gnade }; }
  auspacken(d) { this.neu(); this.stufe = Math.min(STUFEN, Math.max(1, d.stufe | 0)); this.heil = +d.heil || 0; this.rausch = Math.max(0, +d.rausch || 0); this.kater = this.rausch ? 0 : Math.max(0, +d.kater || 0); this.ruestung = !!d.ruestung; for (const n of Array.isArray(d.gelernt) ? d.gelernt : []) this.lerne(n); /* ältere Stände kennen noch keine Fähigkeiten: Dann sind alle Punkte frei */ for (const w in d.uebung || {}) if (+d.uebung[w] > 0) this.uebung[w] = +d.uebung[w]; this.gnade = +d.gnade || 0; this.ausdauer = Math.min(this.max, d.ausdauer ?? this.max); for (const k in this.gepaeck) this.gepaeck[k] = Math.max(0, d.gepaeck?.[k] | 0); }
}
