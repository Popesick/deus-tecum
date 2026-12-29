// Wo fängt der Satz an, wo hört er auf? Findet in einer Aufnahme die Sprache und lässt Mausklick, Tastendruck, Schmatzer und Atmer davor und dahinter weg.
// Dieselbe Funktion steckt in der Sprecherkabine. Reines Rechnen, läuft im Browser wie in Node: x sind die Werte (-1 bis 1), r die Abtastrate, text der gesprochene Satz.
// Der Gedanke: Ein Klick ist nach 25 ms wieder leise, eine Stimme nicht. Der mittlere Wert (Median) über 45 ms kennt darum keine Klicks. Damit wird erst die Stimme gesucht und dann von dort nach außen der Anlaut und der Auslaut (S, F, T, CH), die leiser sind und keinen Ton haben.
// Gemessen wird nur über 300 Hz: Das Gehäuse schwingt nach einem Klick tief nach, das sähe sonst wie ein Ton aus.
export function schnitt(x, r, text = '') {
  const y = new Float32Array(x.length); { const c = Math.cos(600 * Math.PI / r), g = Math.sin(600 * Math.PI / r) / 1.414, b = (1 + c) / 2 / (1 + g), a1 = -2 * c / (1 + g), a2 = (1 - g) / (1 + g); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = b * (x[i] - 2 * x1 + x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y[i] = y1 = v; } }
  const w = r / 200 | 0, n = x.length / w | 0, L = []; for (let i = 0; i < n; i++) { let s = 0; for (let k = i * w; k < i * w + w; k++) s += y[k] * y[k]; L.push(10 * Math.log10(s / w + 1e-10)); } // Pegel je 5 ms
  const o = [...L].sort((a, b) => a - b), rang = p => o[Math.max(0, Math.min(n - 1, n * p | 0))], laut = rang(.95), boden = rang(.06);
  /* Ein Schlag: ragt steil heraus und ist gleich wieder weg */
  const schlag = p => L[p] >= (L[p - 1] ?? -99) && L[p] >= (L[p + 1] ?? -99) && L[p] > boden + 12 && L[p] - Math.min(...L.slice(p + 3, p + 9), 0) > 9 && L[p] - Math.min(...L.slice(Math.max(0, p - 6), Math.max(1, p - 1)), 0) > 9;
  /* Bei leiser oder geflüsterter Stimme ist der Nachhall des Klicks so laut wie sie selbst. Er fällt aber gleichmäßig ab: Was darunter liegt, zählt vorn nicht als Stimme */
  const mitte = Q => Q.map((_, i) => { const a = Q.slice(Math.max(0, i - 4), i + 5).sort((p, q) => p - q); return a[a.length >> 1]; }), V = [...L]; if (laut < -42) for (let p = 0; p < n; p++) if (schlag(p)) for (let i = p; i < Math.min(n, p + 26); i++) if (L[i] < L[p] - 3 - (i - p) * 1.6 || i === p) V[i] = -99; const M = [mitte(V), mitte(L)];
  /* Hat die Stelle einen Ton, schwingt sie also zwischen 75 und 400 Hz? Auf ein Zwölftel der Rate gemittelt, 50 ms lang */
  const d = r / 4000 | 0, q = r / d, ton = i => { const m = q * .05 | 0, a0 = Math.max(0, i * w - (m * d >> 1)), v = []; for (let k = 0; k < m + q / 75; k++) { let s = 0; for (let j = 0; j < d; j++) s += x[a0 + k * d + j] || 0; v.push(s / d); } let best = 0; for (let t = q / 400 | 0; t < q / 75; t++) { let ab = 0, aa = 0, bb = 0; for (let k = 0; k < m; k++) { ab += v[k] * v[k + t]; aa += v[k] ** 2; bb += v[k + t] ** 2; } best = Math.max(best, ab / Math.sqrt(aa * bb + 1e-12)); } return best; };
  const kraft = laut - 24, zart = Math.max(boden + 8, laut - 40), stimme = (i, um) => { let k = 0, z = 0; for (let j = 0; j < 14; j++) { const m = M[um < 0 ? 1 : 0][i + j * um] ?? -99; if (j < 9 && m > kraft) k++; if (m > zart + 5) z++; } return k >= 8 || z >= 14 && ton(i + um * 2) > .75 && ton(i + um * 6) > .75 && ton(i + um * 10) > .75; };
  let a = 0, e = n - 1; while (a < n && !stimme(a, 1)) a++; if (a >= n) return { von: 0, bis: x.length / r, laut, boden, klicks: [] }; while (e > a && !stimme(e, -1)) e--;
  /* Rückwärts zum Anlaut, höchstens 220 ms. Ein Schlag beendet die Suche; nur ein T, K, P, D, G oder B am Satzanfang darf selbst einer sein, dann aber dicht vor dem Ton */
  const hart = !text || /^[^a-zäöü]*[tkpcqbdgz]/i.test(text), klicks = []; let v = a, luecke = 0; for (let i = a - 1; i >= Math.max(0, a - 44); i--) { if (schlag(i)) { if (hart && a - i < 18) { v = Math.max(0, i - 1); break; } v = Math.min(a, Math.max(i + 6, v)); break; } if (L[i] > zart) { v = i; luecke = 0; } else if (++luecke > 8) break; }
  /* Vorwärts zum Auslaut: Vor einem T ist es bis zu 130 ms still */
  let h = e; luecke = 0; for (let i = e + 1; i < Math.min(n, e + 90); i++) { if (L[i] > zart) { h = i; luecke = 0; } else if (++luecke > 26) break; }
  for (let i = 0; i < v; i++) if (schlag(i)) klicks.push(i / 200); for (let i = h + 1; i < n; i++) if (schlag(i)) klicks.push(i / 200);
  return { von: v / 200, bis: (h + 1) / 200, laut, boden, klicks };
}
