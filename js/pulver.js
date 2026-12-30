// Die Pulverknechte: Sie tragen ein Fass auf dem Rücken, und wenn man ihnen nahe kommt, brennt die Lunte. Wer weit genug weg ist, wenn es kracht, hat Glück, wer neben ihnen steht, nicht.
// Hier steht, wann die Lunte brennt, was der Knall anrichtet und wie er aussieht. Was er dem Spieler tut, entscheidet main.js (spiel.trifft).
import * as T from '../lib/three.module.js';
import { LEUTE } from './raeume.js';
import { wand } from './bewohner.js';
import { PULVER as FASS } from './kellerbau.js';
import { KELLERSTAUB as STAUB } from './leben.js';
import { U } from './stoffe.js';
import { wuerfel, klemm, sanft } from './zufall.js';

/* nah: so dicht muss man sein, damit er die Lunte zündet. brennt: Sekunden bis zum Knall. hieb: so lange höchstens noch, wenn ihn eine Klinge trifft. kette: wenn neben ihm ein anderes Fass hochgeht. eilt: Meter je Sekunde, sobald sie brennt */
export const LUNTE = { nah: 2.7, brennt: 2.4, hieb: 1.15, kette: .24, eilt: 1.55 };
/* weit: Halbmesser; innerhalb von kern trifft es voll. schaden und tief: Anteil am Leben ganz am Anfang. tote: so viel Leben kostet es die anderen. laerm: so weit hört man es */
export const KNALL = { weit: 3.7, kern: 1.2, schaden: .85, tief: .42, tote: 9, stoss: 7, laerm: 15 };
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), weit = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export class Pulver {
  /* spiel: { ich, meute(), klang(), tropfen(), trifft(kraft, richtung), melde(was, d) } */
  constructor(spiel) { Object.assign(this, spiel); this.blitz = 0; this.knaelle = []; this.lunten = []; this.netze = []; this.zaehlt = 0; }
  get posten() { const M = this.meute(); return M ? this.posten_ ||= M.bewohner.posten.filter(p => p.pulver) : []; }
  /* teil(Netz) baut ein Netz ins Bild und gibt seine Teile zurück */
  laden(szene, teil, fassNetz) { this.netze = LEUTE.filter(p => p.pulver).map(() => teil(fassNetz())); this.knaelle = [0, 1].map(() => new Knall(szene)); this.lunten = [0, 1].map(() => new Lunte(szene)); }
  neu() { for (const p of this.posten) p.fass = null; this.blitz = 0; for (const l of [...this.knaelle, ...this.lunten]) l.netz.visible = false; }
  /* Wo das Fass gerade ist: hinter der Brust, und es dreht sich mit ihr */
  lage(z, m) { const i = z.nr.brust, K = z.K[i].ort, g = z.gross, o = this.ab ||= V(), e = this.eins ||= V(1, 1, 1); o.set(0 - K.x, 1.255 * g - K.y, -.315 * g - K.z).applyQuaternion(z.R[i]).add(z.P[i]); return m.compose(o, z.R[i], e); }
  mitte(z, aus = V()) { this.lage(z, this.m1 ||= new T.Matrix4()); return aus.setFromMatrixPosition(this.m1); }
  /* Trägt dieser hier noch ein Fass? */
  traegt(z) { const f = z.posten?.fass; return !!f && f.z === z && !f.weg; }
  schritt(dt) {
    this.blitz *= Math.exp(-dt * 7); if (this.blitz < .01) this.blitz = 0; const I = this.ich, M = this.meute(); if (!M || !dt) return; this.naechster = null; let nd = 99;
    for (const p of this.posten) { const z = p.z; let f = p.fass; if (!z) { p.fass = null; continue; } if (!f || f.z !== z) f = p.fass = { z, t: -1, weg: !z.lebt, hiebe: z.hiebe, stoesse: z.stoesse }; if (f.weg) continue;
      const d = weit(z.o, I), wach = z.lebt && !z.lauert, frei = Math.abs(I.y - z.yo) < 1.6 && d < 14 && !wand({ x: z.o.x, y: z.yo, z: z.o.z }, { x: I.x, y: I.y, z: I.z }); if (frei && z.lebt && d < nd) { nd = d; this.naechster = { z, d, brennt: f.t >= 0 }; }
      if (z.hiebe !== f.hiebe || z.stoesse !== f.stoesse) { const hieb = z.hiebe !== f.hiebe; f.hiebe = z.hiebe; f.stoesse = z.stoesse; if (hieb && z.womit === 'pfeil') { this.knallt(p, 'pfeil'); continue; } if (hieb) this.zuende(p, LUNTE.hieb); } // ein Stoß wirft ihn nur zurück, das ist die Rettung
      if (f.t < 0 && wach && frei && d < LUNTE.nah && I.aus < 0) this.zuende(p, LUNTE.brennt);
      if (f.t >= 0) { if (z.lebt && z.zustand === 'kommt') z.hetzt = LUNTE.eilt; if ((f.t -= dt) <= 0) this.knallt(p, 'lunte'); } }
  }
  zuende(p, sek) { const f = p.fass; if (f.weg) return; const neu = f.t < 0; f.t = neu ? sek : Math.min(f.t, sek); if (f.z.lebt && f.z.lauert) this.meute().bewohner.wecken(f.z, .1); if (neu) { this.klang()?.lunte(this.mitte(f.z), sek); this.melde('lunte', { weit: weit(f.z.o, this.ich) }); } }
  knallt(p, womit) { const f = p.fass, z = f.z; f.weg = true; f.t = -1; this.sprengt(this.mitte(z), womit, KNALL, z, p); }
  /* Was ein Knall in o anrichtet, ob aus dem Fass oder aus dem Donnerkrug. K: Stärke wie KNALL. z, p: der Träger und sein Platz, wenn es einen gibt */
  sprengt(o, womit, K = KNALL, z = null, p = null, boden = o.y - 1.2) {
    const KNALL = K, M = this.meute(), I = this.ich, W = { x: o.x, y: boden, z: o.z }; this.zaehlt++; const kraft = q => sanft(KNALL.weit, KNALL.kern, q); const abIch = Math.hypot(o.x - I.x, o.y - I.y - 1, o.z - I.z);
    for (const x of M.lebend) { const q = weit(x.o, o); if (q > KNALL.weit + 1 || Math.abs(x.yo - W.y) > 2.4) continue; const selbst = x === z, k = selbst ? 1 : kraft(q); if (!selbst && (k <= 0 || wand(W, { x: x.o.x, y: x.yo, z: x.o.z }))) continue; x.leben = selbst ? 0 : x.leben - KNALL.tote * k; x.vomSpieler = true; x.womit = womit === 'krug' ? 'krug' : 'pulver'; const von = selbst ? V(x.o.x - Math.sin(x.dreh), o.y, x.o.z - Math.cos(x.dreh)) : o; x.getroffen(null, von, { schaden: 0, wucht: 1.9 + 4.5 * k, taumel: 1.5, stark: true }); if (this.traegt(x)) { x.posten.fass.stoesse = x.stoesse; this.zuende(x.posten, LUNTE.kette + Math.random() * .2); } }
    for (const n of this.posten) if (n !== p && n.z && !n.z.lebt && this.traegt(n.z) && weit(n.z.P[0], o) < KNALL.weit) this.zuende(n, LUNTE.kette);
    M.bewohner.laerm({ ...W }, KNALL.laerm, 4, true); const frei = !wand(W, { x: I.x, y: I.y, z: I.z }), k = frei ? kraft(abIch) : 0, nah = frei ? sanft(9, 2.5, abIch) : .35 * sanft(12, 3, abIch); if (k > 0 && I.aus < 0) { const r = V(I.x - o.x, 0, I.z - o.z); if (r.lengthSq() < 1e-4) r.set(1, 0, 0); this.trifft(k, r.normalize()); }
    this.blitz = Math.max(this.blitz, frei ? 1 : .3); (this.knaelle.find(x => !x.netz.visible) || this.knaelle[0])?.los(o); const t = this.tropfen?.(); if (t) { t.los(o, V(0, 1, 0), 2.4, 4, STAUB); t.los(V(o.x, W.y + .15, o.z), V(.6, .3, .2), 1.8, 5, STAUB); t.los(V(o.x, W.y + .15, o.z), V(-.6, .3, -.3), 1.8, 5, STAUB); if (z) t.los(z.P[0], V(0, 1, 0), 2.1, 1.7); }
    this.klang()?.knall(o, nah); this.melde('knall', { womit, weit: abIch, nah, trifft: k });
  }
  /* Vor jedem Bild: Fässer an ihre Träger, Funken an die Lunte. sicht: Ist der Keller zu sehen? */
  stellen(dt, sicht) { let l = 0; for (const [i, p] of this.posten.entries()) { const f = p.fass, z = p.z, an = !!(sicht && f && z && f.z === z && !f.weg && z.da), N = this.netze[i] || []; if (an) { const m = this.m2 ||= new T.Matrix4(); this.lage(z, m); for (const n of N) { n.matrix.copy(m); n.matrixWorld.copy(m); } if (f.t >= 0 && this.lunten[l]) this.lunten[l++].setz((this.m3 ||= V()).set(...FASS.lunte).applyMatrix4(m)); } for (const n of N) if (n.userData.an !== an) n.userData.an = n.visible = an; }
    for (; l < this.lunten.length; l++) this.lunten[l].netz.visible = false; for (const k of this.knaelle) k.schritt(dt); }
}

/* ---- Bilder ---- */
const MISCHT = { transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor };
const vierecke = (n, je) => { const g = new T.BufferGeometry(), e = new Float32Array(n * 12), s = new Float32Array(n * 16), i = [], R = wuerfel(77); for (let k = 0; k < n; k++) { const v = je(R, k); for (let c = 0; c < 4; c++) { e.set([c & 1 ? 1 : -1, c >> 1 ? 1 : -1, 0], (k * 4 + c) * 3); s.set(v, (k * 4 + c) * 4); } i.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4 + 1, k * 4 + 3, k * 4 + 2); } g.setAttribute('position', new T.BufferAttribute(e, 3)); g.setAttribute('s', new T.BufferAttribute(s, 4)); g.setIndex(i); return g; };

/* Der Knall: erst ein Ball aus Feuer, dann Rauch, der sich unter der Decke verzieht. Jede Wolke ist ein Viereck, das zum Auge schaut; wie sie sich bewegt, rechnet die Grafikkarte */
const FEUER = 16, RAUCH = 20;
export class Knall {
  constructor(szene) {
    this.u = { uO: { value: V() }, uT: { value: 99 }, uK: { value: 1 }, uV: { value: V() }, tR: U.tR }; const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: this.u, ...MISCHT, blendDst: T.OneMinusSrcAlphaFactor, vertexShader: `in vec4 s;uniform vec3 uO,uV;uniform float uT,uK;out vec2 q;out vec4 a;
void main(){float r=fract(s.w*7.13),h=fract(s.w*3.77),feuer=step(s.w,1.),kk=feuer>.5?uK:sqrt(uK),leb=feuer>.5?(.30+.32*r)*min(1.,.10+uK):(1.9+1.7*r)*min(1.,.35+uK),t=uT/leb;vec3 d=normalize(s.xyz)*vec3(1.,.75,1.);float w=feuer>.5?1.35*(1.-exp(-uT*11.)):2.1*(1.-exp(-uT*2.6));
vec3 c=uO+d*w*(.3+.7*h)*kk+uV*w*h;c.y+=(feuer>.5?uT*.5:min(uT*.55,1.1)*(.5+.5*r))*min(1.,uK*1.6);float g=(feuer>.5?mix(.22,.92,1.-exp(-uT*9.)):mix(.35,1.35,1.-exp(-uT*1.9)))*(.7+.5*h)*kk,b=s.w*41.+uT*(h-.5)*1.2,k=cos(b),n=sin(b);
vec4 p=viewMatrix*vec4(c,1.);p.xy+=mat2(k,n,-n,k)*position.xy*g;p.z+=g*.35;q=position.xy;a=vec4(t,s.w*5.3,feuer,-p.z);gl_Position=t<1.?projectionMatrix*p:vec4(0.,0.,-9.,1.);}`,
      fragmentShader: `precision highp float;precision highp sampler3D;in vec2 q;in vec4 a;out vec4 aus;uniform sampler3D tR;uniform float uT,uK;
void main(){float l=length(q);if(l>1.||a.x>=1.)discard;float n=texture(tR,vec3(q*.21+a.y,a.y*.7+uT*.10)).r*.62+texture(tR,vec3(q*.55-a.y,a.y+uT*.22)).g*.38,nah=smoothstep(.15,.9,a.w);
if(a.z>.5){float h=(1.-l)*1.25+(n-.5)*3.2-.12-a.x*1.05;h=clamp(h,0.,1.)*smoothstep(1.,.62,l);vec3 c=mix(mix(vec3(.75,.085,.006),vec3(3.6,1.05,.13),smoothstep(.12,.5,h)),vec3(11.,6.2,2.2),smoothstep(.5,1.,h))*(1.-.55*a.x);float d=smoothstep(.03,.38,h)*.8;aus=vec4(c/(1.+max(c.r,max(c.g,c.b)))*d,d)*nah;}
else{float d=smoothstep(1.,.15,l+(.5-n)*1.5)*smoothstep(0.,.10,a.x)*pow(1.-a.x,1.4)*mix(.30,.62,smoothstep(.2,1.,uK))*nah;vec3 c=mix(vec3(.050,.043,.036),vec3(.020,.017,.015),n)+vec3(.9,.28,.05)*exp(-uT*7./min(1.,.10+uK))*n+(1.-min(1.,uK*1.4))*vec3(.24,.165,.095);aus=vec4(c*d,d);}}` });
    this.netz = new T.Mesh(vierecke(FEUER + RAUCH, (R, k) => { const w = R() * 6.283, h = R.zw(-.6, 1); return [Math.cos(w), h, Math.sin(w), k < RAUCH ? 1.02 + R() * .9 : R() * .98]; }), m); this.netz.frustumCulled = false; this.netz.visible = false; this.netz.renderOrder = 21; szene.add(this.netz); } // erst der Rauch, darüber das Feuer
  /* k: Größe, 1 ist ein ganzes Fass. vor: Richtung, in die es herausfährt, beim Mündungsfeuer */
  los(o, k = 1, vor = null) { this.u.uO.value.copy(o); this.u.uK.value = k; if (vor) this.u.uV.value.copy(vor).multiplyScalar(1.6 * k); else this.u.uV.value.set(0, 0, 0); this.u.uT.value = 0; this.netz.visible = true; }
  schritt(dt) { if (!this.netz.visible) return; this.u.uT.value += dt; if (this.u.uT.value > 3.7) this.netz.visible = false; }
}
/* Die brennende Lunte: ein weißer Punkt, von dem Funken sprühen */
export class Lunte {
  constructor(szene) {
    this.u = { uO: { value: V() }, uZeit: U.uZeit }; const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: this.u, ...MISCHT, blendDst: T.OneMinusSrcColorFactor, vertexShader: `in vec4 s;uniform vec3 uO;uniform float uZeit;out vec2 q;out float h;out float kern;
vec3 bahn(float t){vec3 v=normalize(s.xyz)*(.5+1.3*fract(s.w*5.7));return uO+v*(1.-exp(-t*5.))/5.+vec3(0.,-2.6*t*t,0.);}
void main(){kern=step(1.,s.w);q=position.xy;if(kern>.5){float f=.8+.2*sin(uZeit*61.+s.w*9.)*sin(uZeit*37.);vec4 p=viewMatrix*vec4(uO,1.);p.xy+=q*(s.w>1.5?.16:.035)*f;p.z+=.03;h=s.w>1.5?.10*f:2.;gl_Position=projectionMatrix*p;return;}
float leb=.18+.30*fract(s.w*3.1),t=fract(uZeit/leb+s.w*17.)*leb;vec4 a=viewMatrix*vec4(bahn(max(0.,t-.02)),1.),b=viewMatrix*vec4(bahn(t),1.),p=mix(a,b,q.y*.5+.5);vec2 d=normalize(b.xy-a.xy+1e-6);p.xy+=vec2(-d.y,d.x)*q.x*.0022;h=pow(1.-t/leb,1.3);gl_Position=projectionMatrix*p;}`,
      fragmentShader: 'precision highp float;in vec2 q;in float h;in float kern;out vec4 aus;void main(){vec3 c;if(kern>.5){float l=length(q);if(l>1.)discard;c=vec3(24.,13.,5.)*h*pow(1.-l,2.);}else c=mix(vec3(5.,1.1,.15),vec3(26.,15.,6.),h)*h*(1.-q.x*q.x);aus=vec4(c/(1.+max(c.r,max(c.g,c.b))),0.);}' });
    this.netz = new T.Mesh(vierecke(30, (R, k) => { const w = R() * 6.283; return [Math.cos(w), R.zw(-.2, 1.2), Math.sin(w), k < 28 ? R() * .97 : k === 28 ? 1.2 : 1.8]; }), m); this.netz.frustumCulled = false; this.netz.visible = false; this.netz.renderOrder = 20; szene.add(this.netz); }
  setz(o) { this.u.uO.value.copy(o); this.netz.visible = true; }
}
