// Die Stimmung an einer Stelle: Novemberabend 1475, kurz nach Sonnenuntergang. Kaltes Restlicht von oben, ein trüber Streifen im Südwesten, Nebel im Tal, dazu Feuer.
// Kein DOM und kein Three.js: Das Lichtbacken in Node liest dieselben Zahlen wie die Shader.
const RICHTUNG = 236, STEHT = 5; // wo die Sonne untergegangen ist; der Schein steht knapp über dem Horizont
export const SONNE = (() => { const a = RICHTUNG * Math.PI / 180, h = STEHT * Math.PI / 180; return [Math.sin(a) * Math.cos(h), Math.sin(h), -Math.cos(a) * Math.cos(h)]; })();
export const OHNE_SONNE = true;             // kein direktes Sonnenlicht, also auch keine Sonnenschatten: das spart Zeit für mehr Feuer
export const LAMPEN = 10;                   // so viele Lichter werfen gleichzeitig Schatten
export const WARM = [1, .43, .115];         // Farbe von Feuer und Kerzen
const f = (a, b, t) => a + (b - a) * t, v3 = a => `vec3(${a.map(x => x.toFixed(4)).join(',')})`;
const H = { unten: [.27, .32, .42], oben: [.055, .085, .165], schein: [1.10, .46, .19], wolke: [.105, .130, .190], wolkeHell: [.52, .25, .175], dunst: [.165, .205, .280], dunstWarm: [.50, .27, .165] };
export const HIMMEL = `uniform highp sampler3D tR; uniform vec3 uSonne;
vec3 himmelGrund(vec3 d){float h=max(d.y,0.),s=max(dot(normalize(vec3(d.x,0.,d.z)+1e-5),normalize(vec3(uSonne.x,0.,uSonne.z))),0.);vec3 c=mix(${v3(H.unten)},${v3(H.oben)},pow(h,.55));float w=pow(s,3.)*exp(-h*5.5);return mix(c,${v3(H.schein)},w*.85);}
vec3 dunstFarbe(vec3 d){float s=max(dot(normalize(vec3(d.x,0.,d.z)+1e-5),normalize(vec3(uSonne.x,0.,uSonne.z))),0.);return mix(${v3(H.dunst)},${v3(H.dunstWarm)},pow(s,5.)*.55*exp(-abs(d.y)*3.));}
const vec3 WOLKE=${v3(H.wolke)},WOLKEHELL=${v3(H.wolkeHell)};
`;
/* Mittlere Helligkeit des Himmels in einer Richtung, für das Lichtbacken */
export function himmel(x, y, z) { const h = Math.max(y, 0), l = Math.hypot(x, z) || 1, m = Math.hypot(SONNE[0], SONNE[2]), s = Math.max(0, (x * SONNE[0] + z * SONNE[2]) / l / m), w = s ** 3 * Math.exp(-h * 5.5) * .85, k = h ** .55; return [0, 1, 2].map(i => { const v = f(f(H.unten[i], H.oben[i], k), H.schein[i], w) * .5 + f(H.wolke[i], H.wolkeHell[i], w) * .5; return y < 0 ? v * .30 : v; }); }
/* Dunst: überall etwas, dazu ein Nebelmeer im Tal, dessen Oberfläche tief unter der Burg liegt */
export const DUNST = `
vec3 dunst(vec3 f,vec3 o,vec3 p){if(o.y<-20.)return f;vec3 r=p-o;float l=length(r);vec3 d=r/l;float t=l*.0030;
 {float k=abs(d.y)<1e-3?1.:(1.-exp(-clamp(l*d.y/7.,-60.,60.)))/(l*d.y/7.);t+=.0060*exp(clamp(-(o.y+16.)/7.,-20.,9.))*l*clamp(k,0.,1e5);}
 return mix(f,dunstFarbe(d),1.-exp(-min(t,40.)));}
`;
export const NEBEL = { grund: .0075, boden: .060, hoch: .012, umgebung: [.140, .175, .240], hof: .0030, innen: .0060 }; // Dichte überall, am Boden, darüber; Licht darin; Schein um die Feuer
