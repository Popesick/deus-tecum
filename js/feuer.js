// Offenes Feuer: Fackeln in Wandhaltern und Feuerkörbe aus Eisen. Die festen Teile gehen in die Netze der Burg, Flammen und Glut zeichnet je ein einziges Netz.
import * as T from '../lib/three.core.js';
import { dreh, block } from './netz.js';
import { stab } from './laterne.js';
import { wuerfel } from './zufall.js';

const HOLZ = (ton, id) => () => [.1, .8, 0, id, 0, ton, 0, 0], GLUT = id => () => [0, 1, 0, id, 0, .5, .65, 0];

/* Fackel: p ist die Mitte der Flamme, wand die Richtung zur Mauer mit Abstand */
export function fackel(W, p, [dx, dz, l], R) {
  const [x, y, z] = p, P = (a, h, s = 0) => [x + dx * a - dz * s, y + h, z + dz * a + dx * s], k = Math.min(.12, l * .5), a = P(l - .07, -.86), b = P(k * .15, -.17), d = [0, 1, 2].map(i => b[i] - a[i]), L = Math.hypot(...d), B = d.map(v => v / L), A = [-dz, 0, dx], C = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]], o = { A, B, C };
  dreh(W.netz('holz'), a, [[.001, 0], [.017, .004], [.021, .1], [.024, L - .16], [.001, L - .15]], 7, { ...o, uvs: 1.4, z: HOLZ(.35, R()) }); // Stiel
  dreh(W.netz('scheit'), a, [[.001, L - .24], [.030, L - .235], [.044, L - .20], [.041, L - .17], [.050, L - .13], [.045, L - .09], [.052, L - .05], [.040, L - .01], [.001, L + .01]], 9, { ...o, uvs: 2.5, z: HOLZ(.02, R()) }); // pechgetränkter Wickel
  dreh(W.netz('flamme'), a, [[.053, L - .10], [.055, L - .05], [.043, L], [.001, L + .02]], 9, { ...o, uvs: 1, z: GLUT(R()) });
  const m = t => [0, 1, 2].map(i => a[i] + d[i] * t); // Halter: Platte an der Wand, zwei Arme mit Ring, unten eine Schale
  block(W.netz('laterne'), { h: [.045, .24, .010], A: [[-dz, 0, dx], [0, 1, 0], [-dx, 0, -dz]], c: P(l - .012, -.62), r: .005, bruch: 0, rau: .001 });
  for (const t of [.22, .62]) { const q = m(t), r = .034; stab(W, P(l - .01, q[1] - y - .05), q, .009, 5); for (let i = 0; i < 8; i++) { const w = i / 8 * 6.2832, v = (i + 1) / 8 * 6.2832, u = g => [0, 1, 2].map(j => q[j] + (A[j] * Math.cos(g) + C[j] * Math.sin(g)) * r); stab(W, u(w), u(v), .007, 4); } }
}

/* Feuerkorb auf drei Beinen; p Mitte der Flamme, y0 der Boden darunter */
export function korb(W, p, y0, R) {
  const [x, y, z] = p, yk = y - .52, ro = .33, ru = .20, h = .36, P = (w, r, q) => [x + Math.cos(w) * r, q, z + Math.sin(w) * r], ring = (r, q, d, n = 14) => { for (let i = 0; i < n; i++) stab(W, P(i / n * 6.2832, r, q), P((i + 1) / n * 6.2832, r, q), d, 5); };
  ring(ru, yk, .011); ring((ru + ro) / 2, yk + h * .5, .010); ring(ro, yk + h, .014); for (let i = 0; i < 12; i++) { const w = i / 12 * 6.2832, a = P(w, ru, yk), b = P(w, ro, yk + h); stab(W, a, b, .009, 5); stab(W, b, P(w, ro + .015, yk + h + .07), .008, 4); } for (let i = 0; i < 4; i++) { const w = i / 4 * 3.1416; stab(W, P(w, ru, yk), P(w + 3.1416, ru, yk), .008, 4); }
  for (let i = 0; i < 3; i++) { const w = i / 3 * 6.2832 + .4; stab(W, P(w, ru * .98, yk + .02), P(w, .37, y0 - .02), .017, 6); stab(W, P(w, .27, (yk + y0) / 2 + .1), P(w + 2.0944, .27, (yk + y0) / 2 + .1), .009, 4); }
  dreh(W.netz('flamme'), [x, yk, z], [[.001, .24], [.10, .235], [.19, .19], [.25, .12], [.22, .05], [.18, .012], [.001, .010]].reverse(), 14, { uvs: 1.6, z: GLUT(R()), fn: (q, w, s) => { const b = 1 + .16 * Math.sin(w * 5 + s * 9) + .09 * Math.sin(w * 9 - s * 5); return [q[0] * b, q[1] * (.85 + .25 * b), q[2] * b]; } });
  for (let i = 0; i < 6; i++) { const w = i * 1.05 + R.pm(.3), l = R.zw(.18, .27), k = R.zw(.10, .30), c = Math.cos(w), s = Math.sin(w), X = [c * Math.cos(k), Math.sin(k), s * Math.cos(k)], Q = [-s, 0, c], Z = [X[1] * Q[2] - X[2] * Q[1], X[2] * Q[0] - X[0] * Q[2], X[0] * Q[1] - X[1] * Q[0]]; block(W.netz('scheit'), { h: [l, .036, .034], A: [X, Q, Z], c: [x + c * .05, yk + .25 + i * .016, z + s * .05], r: .012, ecke: .012, rau: .008, rf: 9, zelle: .07, uvs: 1.4, ton: .02, moos: 0, id: R() }); }
}

const VERT = `in vec2 e;in vec4 ort;in vec4 art;uniform float uZeit;out vec2 u;flat out vec4 a;`, KOPF = 'precision highp float;in vec2 u;flat in vec4 a;out vec4 aus;uniform float uZeit;uniform float uSonde;uniform sampler2D tNebel;uniform highp sampler3D tR;float sicht(){return uSonde>.5?1.:texelFetch(tNebel,min(ivec2(gl_FragCoord.xy*.5),textureSize(tNebel,0)-1),0).a;}void raus(vec3 c){c*=sicht();if(uSonde<.5)c/=1.+max(c.r,max(c.g,c.b));aus=vec4(c,0.);}';
const material = (v, f, U) => { const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT + v, fragmentShader: KOPF + f, transparent: true, side: T.DoubleSide, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcColorFactor }); m.uniforms = { uZeit: U.uZeit, uSonde: U.uSonde, tNebel: U.tNebel, tR: U.tR }; return m; };

/* Flammen: je Feuer drei Bahnen, die sich zum Betrachter drehen; ihr Umriss ist wanderndes Rauschen */
export class Feuer {
  constructor(szene, U, lampen, fenster = []) {
    const L = lampen.filter(l => l.feuer), R = wuerfel(88), netz = (n, m) => { const g = new T.InstancedBufferGeometry(), o = new Float32Array(n.length * 4), a = new Float32Array(n.length * 4); n.forEach((q, i) => { o.set(q.slice(0, 4), i * 4); a.set(q.slice(4), i * 4); }); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0]), 3)); g.setAttribute('e', new T.BufferAttribute(new Float32Array([-1, 0, 1, 0, -1, 1, 1, 1]), 2)); g.setIndex([0, 1, 2, 1, 3, 2]); g.setAttribute('ort', new T.InstancedBufferAttribute(o, 4)); g.setAttribute('art', new T.InstancedBufferAttribute(a, 4)); g.instanceCount = n.length; const k = new T.Mesh(g, m); k.frustumCulled = false; k.renderOrder = 18; k.userData.lose = true; szene.add(k); return k; };
    // ort: Mitte und Höhe; art: Breite, Zufall, Tiefenversatz, Glut
    this.flammen = netz(L.flatMap(l => { const k = l.feuer !== 'fackel'; return (l.feuer === 'brand' ? [[0, 0, 0, .62, .26, 0], [.30, -.05, .12, .42, .17, .05], [-.24, -.05, .20, .36, .15, .04], [.10, -.05, -.30, .30, .13, 0]] : k ? [[0, 0, 0, 1.18, .40, 0], [.10, .05, .10, .85, .24, .06], [-.11, .03, -.07, .78, .22, -.05]] : [[0, 0, 0, .56, .135, 0], [.012, .01, .01, .40, .085, .02]]).map(([dx, dy, dz, h, b, t]) => [l.p[0] + dx, l.p[1] - (k ? .32 : .22) + dy, l.p[2] + dz, h, b, R() * 9, t, k ? 1 : .62]); }), material(`
void main(){u=e;a=art;vec3 r=cameraPosition-ort.xyz;r.y=0.;r=normalize(r+1e-5);vec3 q=vec3(r.z,0.,-r.x),p=ort.xyz+r*art.z+q*e.x*art.x+vec3(0.,e.y*ort.w,0.);p.xz+=vec2(.10,.05)*ort.w*e.y*e.y*(.6+.7*sin(uZeit*.9+art.y));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, `
void main(){float t=uZeit,v=u.y,s=a.y;vec4 g=texture(tR,vec3(u.x*.16+s,v*.30-t*.42,s*.7+t*.05)),f=texture(tR,vec3(u.x*.42+s*3.,v*.75-t*.95,s+t*.09));
 float x=u.x+(g.r-.5)*1.7*v+(f.g-.5)*.7*v,b=.80*pow(max(0.,1.-v),.62)*smoothstep(-.12,.24,v),d=1.-abs(x)/max(b,.02);d-=(f.r*.75+g.g*.55-.42)*mix(.25,2.0,v);
 d*=smoothstep(1.,.93,abs(u.x))*smoothstep(1.,.90,v);if(d<=0.)discard;float k=smoothstep(0.,.62,d),w=smoothstep(.0,.30,d);
 vec3 c=mix(vec3(1.15,.17,.010),vec3(3.6,1.05,.105),k)*w;c+=vec3(4.2,1.9,.36)*smoothstep(.42,1.,d)*(1.-v*.8);c*=mix(1.,.45,smoothstep(.35,1.,v));c=mix(c,c*vec3(.5,.45,.9),smoothstep(.10,.0,v)*.5);raus(c*a.w);}`, U));
    // Lichthof um ein fernes helles Fenster: ort.w Halbmesser, art: Stärke, Zufall
    this.schein = netz(fenster.map(([x, y, h]) => [x, h, -y, 5.5, .9, R() * 9, 0, 0]), material(`
void main(){u=vec2(e.x,e.y*2.-1.);a=art;vec4 p=viewMatrix*vec4(ort.xyz,1.);p.xy+=u*ort.w;p.z+=1.2;gl_Position=projectionMatrix*p;}`, `
void main(){float r=length(u);if(r>=1.)discard;float f=1.+.06*sin(uZeit*2.3+a.y)+.05*sin(uZeit*7.1+a.y);raus(vec3(1.,.43,.115)*a.x*f*(exp(-r*r*70.)*2.4+pow(1.-r,3.)*.20));}`, U));
    // Glut: jeder Funke steigt auf, taumelt und erlischt; ort.w Lebensdauer, art: Steighöhe, Zufall, Größe, Streuung
    this.glut = netz(L.flatMap(l => { const k = l.feuer !== 'fackel'; return Array.from({ length: k ? 22 : 5 }, () => [l.p[0], l.p[1] - (k ? .1 : 0), l.p[2], R.zw(1.3, 3.4), k ? R.zw(1.1, 3.0) : R.zw(.5, 1.3), R() * 60, R.zw(.0016, .0042), k ? .20 : .05]); }), material(`
vec3 bahn(float f,float i){float k=art.y+i*7.31,w=k*6.;vec3 p=ort.xyz+vec3(cos(w),0.,sin(w))*art.w;p.y+=art.x*(1.-pow(1.-f,1.6));p.x+=(.20*sin(f*7.+k)+.35*f*f+.05*sin(f*23.+k*3.))*art.x*.5;p.z+=(.20*cos(f*6.+k*1.7)+.18*f*f)*art.x*.5;return p;}
void main(){float t=uZeit/ort.w+art.y,i=mod(floor(t),64.),f=fract(t);vec4 p=viewMatrix*vec4(bahn(f,i),1.),q=viewMatrix*vec4(bahn(max(0.,f-.012),i),1.);vec2 d=normalize(p.xy-q.xy+vec2(1e-5));float g=max(art.z,-p.z*.0006);p.xy+=vec2(-d.y,d.x)*e.x*g+d*(e.y-.5)*g*3.4;u=vec2(e.x,e.y*2.-1.);a=vec4((1.-f)*(.55+.45*sin(t*41.))*smoothstep(0.,.04,f)*min(1.,art.z/g*1.4),f,0.,0.);gl_Position=projectionMatrix*p;}`, `
void main(){float r=1.-dot(u,u);if(r<=0.)discard;raus(mix(vec3(14.,6.,1.3),vec3(5.,.9,.09),sqrt(a.y))*a.x*r);}`, U));
  }
}
