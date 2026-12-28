// Grundform einer Figur: liest das CC0-Körpermodell von MakeHuman, mischt die Formregler, fasst das Skelett zusammen und teilt Flächen fein auf.
import fs from 'fs'; import path from 'path';
export const QUELLE = 'https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data/';
const DATEIEN = { 'base.obj': '3dobjs/base.obj', 'default.mhskel': 'rigs/default.mhskel', 'default_weights.mhw': 'rigs/default_weights.mhw' };
async function hol(ordner, name, quelle) { const p = path.join(ordner, name); if (!fs.existsSync(p)) { const r = await fetch(QUELLE + quelle); if (!r.ok) throw Error(`${quelle}: ${r.status}`); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, Buffer.from(await r.arrayBuffer())); } return fs.readFileSync(p, 'utf8'); }

/* Knochen: Name, Elternteil, Gelenk (Kopf dieses MakeHuman-Knochens), zusammengefasste MakeHuman-Knochen */
const S = s => [
  ['schluessel' + s, 'brust', 'clavicle.' + s], ['oberarm' + s, 'schluessel' + s, 'upperarm01.' + s], ['unterarm' + s, 'oberarm' + s, 'lowerarm01.' + s], ['hand' + s, 'unterarm' + s, 'wrist.' + s],
  ...[1, 2, 3, 4, 5].flatMap(f => [[`finger${f}a${s}`, 'hand' + s, `finger${f}-1.${s}`], [`finger${f}b${s}`, `finger${f}a${s}`, `finger${f}-2.${s}`]]),
  ['schenkel' + s, 'becken', 'upperleg01.' + s], ['wade' + s, 'schenkel' + s, 'lowerleg01.' + s], ['fuss' + s, 'wade' + s, 'foot.' + s], ['zehen' + s, 'fuss' + s, 'toe2-1.' + s], ['auge' + s, 'kopf', 'eye.' + s]];
export const KNOCHEN = [['becken', null, 'spine05'], ['bauch', 'becken', 'spine04'], ['brust', 'bauch', 'spine02'], ['hals', 'brust', 'neck01'], ['kopf', 'hals', 'head'], ['kiefer', 'kopf', 'jaw'], ...S('L'), ...S('R')];
const NR = Object.fromEntries(KNOCHEN.map((k, i) => [k[0], i]));
function zuordnung(rig) { // jeder MakeHuman-Knochen gehört zum nächsten eigenen Knochen in seiner Ahnenreihe
  const Z = {}, fest = { root: 'becken', 'pelvis.L': 'becken', 'pelvis.R': 'becken', spine05: 'becken', spine04: 'bauch', spine03: 'bauch', spine02: 'brust', spine01: 'brust' }; for (const [n, , j] of KNOCHEN) if (!fest[j]) fest[j] = n; for (const s of ['L', 'R']) for (const z of [1, 3, 4, 5]) fest[`toe${z}-1.${s}`] = 'zehen' + s;
  for (const b in rig.bones) { let k = b; while (k && !fest[k]) k = rig.bones[k].parent; Z[b] = NR[fest[k] || 'becken']; } return Z;
}

export async function grundform(ordner, REGLER) { // REGLER: Formregler von MakeHuman mit Stärke
  const obj = await hol(ordner, 'base.obj', DATEIEN['base.obj']), P = [], T = [], F = {}; let g = '';
  for (const z of obj.split('\n')) { const t = z.trim().split(/\s+/); if (t[0] === 'v') P.push(t.slice(1, 4).map(Number)); else if (t[0] === 'vt') T.push(t.slice(1, 3).map(Number)); else if (t[0] === 'g') g = t[1]; else if (t[0] === 'f') (F[g] ||= []).push(t.slice(1).map(c => c.split('/').map(n => +n - 1))); }
  for (const [n, w] of Object.entries(REGLER)) for (const z of (await hol(ordner, 'ziele/' + n.split('/')[1] + '.target', 'targets/' + n + '.target')).split('\n')) { if (!z || z[0] === '#') continue; const [i, x, y, h] = z.trim().split(/\s+/).map(Number); if (P[i]) { P[i][0] += x * w; P[i][1] += y * w; P[i][2] += h * w; } }
  const rig = JSON.parse(await hol(ordner, 'default.mhskel', DATEIEN['default.mhskel'])), gew = JSON.parse(await hol(ordner, 'default_weights.mhw', DATEIEN['default_weights.mhw'])).weights;
  // Meter, Füße auf null, Mitte über den Füßen
  let min = 1e9; for (const [, l] of Object.entries({ b: F.body })) for (const f of l) for (const [i] of f) min = Math.min(min, P[i][1]); for (const p of P) { p[1] = (p[1] - min) * .1; p[0] *= .1; p[2] *= .1; }
  const ort = n => { const l = rig.joints[n], m = [0, 0, 0]; for (const i of l) for (let k = 0; k < 3; k++) m[k] += P[i][k] / l.length; return m; };
  const knochen = KNOCHEN.map(([name, elter, mh]) => ({ name, elter: elter === null ? -1 : NR[elter], ort: ort(rig.bones[mh].head), ende: ort(rig.bones[mh].tail) }));
  const Z = zuordnung(rig), W = Array.from({ length: P.length }, () => new Map()); for (const b in gew) for (const [i, w] of gew[b]) W[i].set(Z[b], (W[i].get(Z[b]) || 0) + w);
  // Hilfsformen (Augen, Zähne, Zunge) hängen am Kopf oder Kiefer
  const setz = (n, k) => { for (const f of F[n] || []) for (const [i] of f) W[i] = new Map([[NR[k], 1]]); }; setz('helper-upper-teeth', 'kopf'); setz('helper-lower-teeth', 'kiefer'); setz('helper-tongue', 'kiefer'); setz('helper-l-eye', 'augeL'); setz('helper-r-eye', 'augeR');
  return { P, T, F, W, knochen, NR };
}

/* Netz: ecken [{p, w: Map}], flächen [[ecke, ...]], uv je Flächenecke. Catmull-Clark teilt jede Fläche in vier und rundet dabei. */
export function netz(G, gruppen, nur = null) {
  const zu = new Map(), ecken = [], fl = [], uv = []; for (const g of gruppen) for (const f of G.F[g]) { if (nur && !nur(f.map(c => G.P[c[0]]), g)) continue; fl.push(f.map(([i]) => { if (!zu.has(i)) { zu.set(i, ecken.length); ecken.push({ p: [...G.P[i]], w: G.W[i], i }); } return zu.get(i); })); uv.push(f.map(c => G.T[c[1]] || [0, 0])); } return { ecken, fl, uv };
}
export function teilen(M, { glatt = 1 } = {}) {
  const { ecken, fl, uv } = M, n = ecken.length, neu = [], K = new Map(), kz = (a, b) => a < b ? a * 1e6 + b : b * 1e6 + a, mw = l => { const m = new Map(); for (const [w, g] of l) for (const [k, v] of w) m.set(k, (m.get(k) || 0) + v * g); return m; };
  const mitte = fl.map(f => { const p = [0, 0, 0]; for (const i of f) for (let k = 0; k < 3; k++) p[k] += ecken[i].p[k] / f.length; return { p, w: mw(f.map(i => [ecken[i].w, 1 / f.length])) }; });
  const Fs = Array.from({ length: n }, () => []); fl.forEach((f, q) => f.forEach((i, c) => { Fs[i].push(q); const j = f[(c + 1) % f.length], z = kz(i, j); (K.get(z) || K.set(z, { a: i, b: j, f: [] }).get(z)).f.push(q); }));
  const Ks = Array.from({ length: n }, () => []); for (const e of K.values()) { Ks[e.a].push(e); Ks[e.b].push(e); }
  ecken.forEach((v, i) => { const r = Ks[i].filter(e => e.f.length === 1), p = [0, 0, 0]; if (r.length) { for (let k = 0; k < 3; k++) { let s = 0; for (const e of r) s += ecken[e.a === i ? e.b : e.a].p[k]; p[k] = v.p[k] * .75 + s / r.length * .25; } } else { const m = Fs[i].length; for (let k = 0; k < 3; k++) { let a = 0, b = 0; for (const q of Fs[i]) a += mitte[q].p[k] / m; for (const e of Ks[i]) b += (ecken[e.a].p[k] + ecken[e.b].p[k]) / 2 / Ks[i].length; p[k] = (a + 2 * b + (m - 3) * v.p[k]) / m; } } neu.push({ p: p.map((x, k) => v.p[k] + (x - v.p[k]) * glatt), w: v.w, i: v.i }); });
  for (const e of K.values()) { const A = ecken[e.a], B = ecken[e.b], p = [0, 1, 2].map(k => e.f.length === 2 ? (A.p[k] + B.p[k]) * (.5 - .25 * glatt) + (mitte[e.f[0]].p[k] + mitte[e.f[1]].p[k]) * .25 * glatt : (A.p[k] + B.p[k]) / 2); e.n = neu.length; neu.push({ p, w: mw([[A.w, .5], [B.w, .5]]) }); }
  const f2 = [], u2 = []; fl.forEach((f, q) => { const m = neu.length, l = f.length, mu = [0, 1].map(k => uv[q].reduce((s, u) => s + u[k], 0) / l); neu.push(mitte[q]); f.forEach((i, c) => { const n1 = K.get(kz(i, f[(c + 1) % l])).n, n0 = K.get(kz(f[(c + l - 1) % l], i)).n, U = uv[q], h = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; f2.push([i, n1, m, n0]); u2.push([U[c], h(U[c], U[(c + 1) % l]), mu, h(U[(c + l - 1) % l], U[c])]); }); });
  return { ecken: neu, fl: f2, uv: u2 };
}
export function normalen(M) { const N = M.ecken.map(() => [0, 0, 0]); for (const f of M.fl) { const p = f.map(i => M.ecken[i].p), a = p[2] ? [0, 1, 2].map(k => p[2][k] - p[0][k]) : [0, 0, 0], b = [0, 1, 2].map(k => p[p.length - 1][k] - p[1][k]), n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; for (const i of f) for (let k = 0; k < 3; k++) N[i][k] += n[k]; } M.ecken.forEach((e, i) => { const l = Math.hypot(...N[i]) || 1; e.n = N[i].map(v => v / l); }); return M; }
