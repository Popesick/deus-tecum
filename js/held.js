// Was Kastl kann und trägt: Stufe, Leben, Ausdauer, Last und Gepäck. Nur Zahlen, kein Bild und kein Ton.
// Alle Stellschrauben stehen oben. Leben und Ausdauer sind Punkte, 100 am Anfang.
export const ANFANG = { leben: 100, ausdauer: 100, trag: 40, sprint: 250 }; // Tragkraft in kg; so viele Meter rennt er im Festgewand, bis ihm die Luft ausgeht
export const JE_STUFE = { leben: 10, ausdauer: 8, trag: 2 }, STUFEN = 20;
export const bisNaechste = stufe => 60 + 40 * (stufe - 1); // so viel Seelenheil braucht der Aufstieg aus dieser Stufe
/* Ausdauer in Punkten: vier starke oder acht leichte Schläge brauchen die 100 vom Anfang auf */
export const KOSTET = { leicht: 12.5, stark: 25, stoss: 9, stossLinks: 5, block: 30, blockZwei: 24, parade: -12, bogen: 15, halten: 8 }; // block: ein abgefangener Hieb; bogen: einmal ganz spannen; halten: je Sekunde bei voll gespannter Sehne
export const ERHOLT = { pause: 1.3, leer: 2.1, stehen: 17, gehen: 12, deckung: .45, wieder: .22 }; // Sekunden bis zum Aufatmen, danach Punkte je Sekunde; nach völliger Erschöpfung rennt er erst wieder ab diesem Anteil
export const MEHRLAST = 25; // so viele Kilo über dem Festgewand verdoppeln, was ein Meter Rennen kostet
export const WARE = { gewand: { name: 'Festgewand', kg: 3 }, axt: { name: 'Axt', kg: 1.6 }, bogen: { name: 'Bogen', kg: .9 }, pfeil: { name: 'Pfeil', kg: .06 }, brot: { name: 'Brot', kg: .8, isst: { tief: 45, leben: 50 } }, braten: { name: 'Braten', kg: .7, isst: { tief: 70, leben: 80 } }, bier: { name: 'Krug Bier', kg: 1.1, isst: { tief: 15, leben: 25, ausdauer: 60 } } };
/* Seelenheil: Erlöste bringen wenig, was man entdeckt oder vollbringt, mehr */
export const HEIL = { toter: 10, waechter: 15, fund: 15, raum: 5, gebiet: 40, gitter: 60, balken: 20, soeller: 100 };

export class Held {
  constructor(traegt = () => ({})) { this.traegt = traegt; this.neu(); } // traegt(): was außer dem Gepäck an ihm hängt, etwa { axt: 2, pfeil: 7 }
  neu() { this.stufe = 1; this.heil = 0; this.ausdauer = ANFANG.ausdauer; this.pause = 0; this.leer = false; this.gepaeck = { brot: 0, braten: 0, bier: 0 }; this.gerannt = 0; }
  get leben() { return ANFANG.leben + JE_STUFE.leben * (this.stufe - 1); }
  get max() { return ANFANG.ausdauer + JE_STUFE.ausdauer * (this.stufe - 1); }
  get trag() { return ANFANG.trag + JE_STUFE.trag * (this.stufe - 1); }
  get kraft() { return this.ausdauer / this.max; }
  set kraft(v) { this.ausdauer = v * this.max; this.leer = false; }
  /* Gewicht: Gewand, Waffen, Pfeile, Gepäck */
  get last() { let kg = WARE.gewand.kg; for (const l of [this.traegt(), this.gepaeck]) for (const k in l) kg += (WARE[k]?.kg || 0) * l[k]; return kg; }
  /* Punkte je gerannten Meter: aus Strecke und Last */
  get jeMeter() { return ANFANG.ausdauer / ANFANG.sprint * (1 + Math.max(0, this.last - WARE.gewand.kg) / MEHRLAST); }
  get weit() { return this.max / this.jeMeter; } // so weit rennt er ausgeruht
  get rennt() { return !this.leer && this.ausdauer > 0 && this.last <= this.trag; } // könnte er gerade rennen?
  get schleppt() { return this.last > this.trag ? .65 : 1; } // überladen geht er langsamer
  kann(k) { return this.ausdauer >= KOSTET[k] - .01; }
  /* Kraft ausgeben. Ergebnis: der Anteil, für den sie gereicht hat */
  gib(punkte) { if (punkte <= 0) { this.ausdauer = Math.min(this.max, this.ausdauer - punkte); return 1; } const da = Math.min(1, this.ausdauer / punkte); this.ausdauer = Math.max(0, this.ausdauer - punkte); this.pause = Math.max(this.pause, ERHOLT.pause); if (this.ausdauer < .01) { this.ausdauer = 0; this.leer = true; this.pause = ERHOLT.leer; } return da; }
  zahl(k) { return this.gib(KOSTET[k]); }
  renne(meter) { this.gerannt += meter; this.gib(meter * this.jeMeter); this.pause = Math.max(this.pause, this.leer ? ERHOLT.leer : .7); }
  schritt(dt, tempo = 0, deckt = false, spannt = false) { if (spannt) this.pause = Math.max(this.pause, .5); if ((this.pause -= dt) > 0) return; this.pause = 0; const v = tempo < .4 ? ERHOLT.stehen : ERHOLT.gehen; this.ausdauer = Math.min(this.max, this.ausdauer + dt * v * (deckt ? ERHOLT.deckung : 1) * this.max / ANFANG.ausdauer); if (this.kraft > ERHOLT.wieder) this.leer = false; }
  /* Seelenheil gutschreiben. Ergebnis: um wie viele Stufen er steigt */
  heile(punkte) { let auf = 0; this.heil += punkte; while (this.stufe < STUFEN && this.heil >= bisNaechste(this.stufe)) { this.heil -= bisNaechste(this.stufe); this.stufe++; auf++; } if (auf) { this.ausdauer = this.max; this.leer = false; } return auf; }
  nimm(was, n = 1) { this.gepaeck[was] = (this.gepaeck[was] || 0) + n; }
  /* Das Nächstbeste zu essen: erst Brot, dann Braten; Bier nur auf Wunsch */
  get happen() { return ['brot', 'braten', 'bier'].find(k => this.gepaeck[k] > 0) || null; }
  packen() { const { stufe, heil, ausdauer, gepaeck } = this; return { stufe, heil, ausdauer, gepaeck: { ...gepaeck } }; }
  auspacken(d) { this.neu(); this.stufe = Math.min(STUFEN, Math.max(1, d.stufe | 0)); this.heil = +d.heil || 0; this.ausdauer = Math.min(this.max, d.ausdauer ?? this.max); for (const k in this.gepaeck) this.gepaeck[k] = Math.max(0, d.gepaeck?.[k] | 0); }
}
