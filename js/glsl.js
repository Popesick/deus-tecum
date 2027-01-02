// Gemeinsame Shaderteile: Rauschen, Himmel, Dunst, Sonnen- und Laternenschatten, indirektes Licht, Spiegelung, BRDF.
export const PI = `#define PI 3.14159265
float klemm(float x){return clamp(x,0.,1.);} float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec2 okt(vec3 n){n/=abs(n.x)+abs(n.y)+abs(n.z);vec2 p=n.xz;if(n.y<0.)p=(1.-abs(p.yx))*vec2(p.x>=0.?1.:-1.,p.y>=0.?1.:-1.);return p*.5+.5;}
vec3 oktV(vec2 u){u=u*2.-1.;vec3 n=vec3(u.x,1.-abs(u.x)-abs(u.y),u.y);if(n.y<0.)n.xz=(1.-abs(n.zx))*vec2(n.x>=0.?1.:-1.,n.z>=0.?1.:-1.);return normalize(n);}
`;
export { HIMMEL, DUNST } from './stimmung.js';
import { DRINNEN } from './raeume.js'; import { BRUNNEN, GRUND, KERKER } from './hoehle.js';
/* innen(p): 1 in den Räumen und Mauern der inneren Burg. Dort zieht kein Nebel, und nichts ist nass */
const z4 = v => v.toFixed(4), E4 = DRINNEN.flatMap(([l, s, q]) => s.flatMap(a => q.map(b => l.p(a, b)))), R4 = [0, 1].map(i => [Math.min(...E4.map(p => p[i])), Math.max(...E4.map(p => p[i]))]);
export const INNEN = `float innen(vec3 p){if(p.y<-20.)return 1.;vec2 m=vec2(p.x,-p.z);if(m.x<${z4(R4[0][0])}||m.x>${z4(R4[0][1])}||m.y<${z4(R4[1][0])}||m.y>${z4(R4[1][1])}||p.y<${z4(Math.min(...DRINNEN.map(d => d[3][0])))}||p.y>${z4(Math.max(...DRINNEN.map(d => d[3][1])))})return 0.;vec2 g;vec3 h;
${DRINNEN.map(([l, s, q, y]) => ` g=m-vec2(${z4(l.a[0])},${z4(l.a[1])});h=vec3(dot(g,vec2(${z4(l.u[0])},${z4(l.u[1])})),dot(g,vec2(${z4(l.n[0])},${z4(l.n[1])})),p.y);if(all(greaterThan(h,vec3(${z4(s[0])},${z4(q[0])},${z4(y[0])})))&&all(lessThan(h,vec3(${z4(s[1])},${z4(q[1])},${z4(y[1])}))))return 1.;`).join('\n')}
 return 0.;}`;
export const LICHT = `
uniform highp sampler2D tSonne,tLaubT,tSonneW; uniform mat4 mSonne,mSonneW; uniform sampler2D tBoden; uniform vec3 uBoden;
// Karte des Bodens: Höhe, Kies, Erde, Abstand zur Mauer
vec4 bodenK(vec2 p){return textureLod(tBoden,(p-uBoden.xy)*uBoden.z,0.);} float ueber(vec3 p){vec2 u=(p.xz-uBoden.xy)*uBoden.z;return any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.)))?20.:p.y-textureLod(tBoden,u,0.).r;}
 uniform highp sampler3D tGI; uniform vec3 uGIa,uGIn; uniform vec4 uLat[LAMPEN]; uniform vec4 uLatF[LAMPEN]; uniform vec4 uIch; uniform highp sampler2DShadow tLat;
uniform highp sampler2D tSonden; uniform vec3 uSondK; uniform vec3 uSonnenlicht,uWarm; uniform float uZeit,uGuete;
const vec2 VG[16]=vec2[](vec2(.1768,0.),vec2(-.2258,.2068),vec2(.0345,-.3939),vec2(.2846,.3711),vec2(-.5222,-.0924),vec2(.4940,-.3151),vec2(-.1642,.6155),vec2(-.3154,-.6076),vec2(.6845,.2500),vec2(-.7117,.2944),vec2(.3414,-.7345),vec2(.2535,.8089),vec2(-.7640,-.4433),vec2(.8980,-.1975),vec2(-.5470,.7788),vec2(-.1267,-.9761));
float laubS(vec3 q,float dreh,float rad){float s=0.;float c=cos(dreh),i=sin(dreh);mat2 M=mat2(c,i,-i,c);int n=uGuete>1.5?5:3;for(int k=0;k<n;k++){vec2 u=q.xy+M*VG[k*3]*rad;s+=step(q.z,textureLod(tLaubT,u,0.).r);}return s/float(n);}
// Weite Karte über die ganze Burg, gröber und mit den Bäumen darin
float sonneWeit(vec3 p,vec3 n,mat2 M,int k){vec3 q=(mSonneW*vec4(p+n*.16,1.)).xyz;if(any(lessThan(q.xy,vec2(.002)))||any(greaterThan(q.xy,vec2(.998)))||q.z>1.)return 1.;float s=0.;vec2 t=1.6/vec2(textureSize(tSonneW,0));for(int i=0;i<k;i++)s+=step(q.z-.0002,textureLod(tSonneW,q.xy+M*VG[i*3+1]*t,0.).r);return s/float(k);}
// Sparfassung für Gras und Blätter, je Eckpunkt
float sonneKurz(vec3 p,vec3 n){
#ifdef OHNE_SONNE
 return 0.;
#endif
vec3 q=(mSonne*vec4(p+n*.06,1.)).xyz;if(any(lessThan(q.xy,vec2(.002)))||any(greaterThan(q.xy,vec2(.998))))return sonneWeit(p,n*.4,mat2(1.),2);return step(q.z,textureLod(tSonne,q.xy,0.).r)*(.25+.75*step(q.z,textureLod(tLaubT,q.xy,0.).r));}
float wesenS(vec3 p,vec3 n,float dreh);
float sonnenS(vec3 p,vec3 n,float dreh){
#ifdef OHNE_SONNE
 return 0.;
#endif
 vec3 q=(mSonne*vec4(p+n*.045,1.)).xyz;float c=cos(dreh),i=sin(dreh);mat2 M=mat2(c,i,-i,c);vec2 rd=min(q.xy,1.-q.xy);float rn=min(rd.x,rd.y);if(rn<.012)return sonneWeit(p,n,M,uGuete>.5?4:2);
 float bl=0.,nb=0.;int nB=uGuete>1.5?5:uGuete>.5?3:0,nP=uGuete>1.5?8:5;
 for(int k=0;k<nB;k++){float t=textureLod(tSonne,q.xy+M*VG[k*3]*.0075,0.).r;if(t<q.z){bl+=t;nb+=1.;}}
 float s=1.;if(uGuete<.5){s=0.;for(int k=0;k<4;k++)s+=step(q.z,textureLod(tSonne,q.xy+M*VG[k*3+1]*.0011,0.).r);s*=.25;}else if(nb>0.){float rad=clamp((q.z-bl/nb)*SONNE_TIEFE*.022/SONNE_BREITE,.0002,.0075);s=0.;for(int k=0;k<nP;k++)s+=step(q.z,textureLod(tSonne,q.xy+M*VG[(k*2+1)&15]*rad,0.).r);s/=float(nP);}
 vec2 wd=vec2(sin(uZeit*.9+p.z*.3),cos(uZeit*.7+p.x*.3))*.0009;if(s>0.)s*=laubS(vec3(q.xy+wd,q.z),dreh,.0024);if(s>0.)s*=wesenS(p,n,dreh);return s;}
// Unter der Burg gibt es nur, was Kastls Laterne vom Fels zurückwirft, einen Rest Tageslicht unter dem Schacht und den Schein, der aus dem Schlund steigt, wenn dort jemand atmet
uniform float uAtem;
vec3 tief(vec3 p,vec3 n){vec3 l=uLat[0].xyz-p;float d2=dot(l,l);vec3 c=uWarm*uLatF[0].x*(.030+.022*max(0.,dot(n,l)/sqrt(d2+.01)))/(1.+.30*d2)*vec3(1.,1.15,1.6);
 vec2 s=p.xz-vec2(${BRUNNEN.x.toFixed(2)},${BRUNNEN.z.toFixed(2)});float h=p.y-(${GRUND.toFixed(1)});c+=vec3(.030,.040,.060)*exp(-dot(s,s)*mix(.42,.9,klemm(h/6.)))*(.35+.65*max(n.y,0.));
 vec2 k=(p.xz-vec2(${(BRUNNEN.x + KERKER.schlund.u).toFixed(2)},${(BRUNNEN.z + KERKER.schlund.v).toFixed(2)}))/vec2(${KERKER.schlund.ru.toFixed(1)},${KERKER.schlund.rv.toFixed(1)});float r=length(k),t=p.y-(${(GRUND + KERKER.y).toFixed(1)});c+=vec3(1.05,.20,.050)*uAtem*exp(-max(r-1.,0.)*1.25)*exp(-max(t,0.)*.125)*(.45+.55*max(-n.y,0.)+.35*max(0.,dot(normalize(vec3(-k.x,-.6,-k.y)+1e-4),n)))*step(-3.,t+40.);return c+vec3(.0011,.0013,.0018);}
vec3 gi(vec3 p,vec3 n,out float lampe){if(p.y<-20.){lampe=0.;return tief(p,n);}vec3 u=(p+n*GISTOSS-uGIa)*uGIn;u=clamp(u,vec3(.02),vec3(.98));float z=u.z*.25;float e=.5/float(textureSize(tGI,0).z);z=clamp(z,e,.25-e);vec4 a=texture(tGI,vec3(u.xy,z)),x=texture(tGI,vec3(u.xy,z+.25)),y=texture(tGI,vec3(u.xy,z+.5)),w=texture(tGI,vec3(u.xy,z+.75));
 vec4 r=max(a*.12,a+x*n.x+y*n.y+w*n.z);lampe=r.a;return r.rgb*vec3(2.15,2.35,2.65);}
float latS(int k,vec3 p,vec3 n){vec3 d=p+n*.05-uLat[k].xyz,a=abs(d);vec3 f,o=vec3(0.,1.,0.);float nr;if(a.x>=a.y&&a.x>=a.z){f=vec3(sign(d.x),0.,0.);nr=d.x>0.?0.:1.;}else if(a.y>=a.z){f=vec3(0.,sign(d.y),0.);o=vec3(0.,0.,1.);nr=d.y>0.?2.:3.;}else{f=vec3(0.,0.,sign(d.z));nr=d.z>0.?4.:5.;}
 float m=dot(d,f);vec3 r=cross(f,o);vec2 u=.5+.5*vec2(dot(d,r),dot(d,o))/(m*1.03);float t=12./(12.-.12)-(12.*.12/(12.-.12))/m;vec2 T=vec2(1./6.,1./float(LAMPEN)),b=(vec2(nr,float(k))+clamp(u,.004,.996))*T;float s=0.;vec2 h=T*.0045;t-=.0006;if(uGuete<.5)return .5*(texture(tLat,vec3(b+h*.6,t))+texture(tLat,vec3(b-h*.6,t)));
 s+=texture(tLat,vec3(b+vec2(h.x,h.y*.4),t))+texture(tLat,vec3(b+vec2(-h.x*.4,h.y),t))+texture(tLat,vec3(b-vec2(h.x,h.y*.4),t))+texture(tLat,vec3(b+vec2(h.x*.4,-h.y),t));return s*.25;}
vec3 sondeEins(float k,vec3 r,float rau){vec2 u=okt(r);float l=rau*4.,a=floor(l),f=l-a;vec2 T=1./vec2(SONDEN,5.);u=clamp(u,.5/128.,1.-.5/128.);vec3 x=texture(tSonden,(vec2(k,a)+u)*T).rgb;if(f>.01)x=mix(x,texture(tSonden,(vec2(k,min(a+1.,4.))+u)*T).rgb,f);return x;}
vec3 sonde(vec3 p,vec3 r,float rau){if(p.y<-20.)return tief(p,r)*.8;vec3 a=sondeEins(uSondK.x,r,rau);return uSondK.z<.01?a:mix(a,sondeEins(uSondK.y,r,rau),uSondK.z);} // die zwei nächsten Rundblicke wählt licht.js
// Schatten der Toten: eine Karte mit vier Feldern, je eines für einen der Nächsten, aus Sicht des Feuers, das ihn am hellsten trifft
uniform highp sampler2DShadow tWes;uniform mat4 mWesL[4];uniform vec4 uWesL;
float wesenS(vec3 p,vec3 n,float dreh){return 1.;}
float wesenL(int k,vec3 p,vec3 n){float a=1.;for(int i=0;i<4;i++){if(uWesL[i]!=float(k))continue;vec4 q=mWesL[i]*vec4(p+n*.02,1.);if(q.w<.1)continue;q.xyz/=q.w;vec2 m=q.xy-vec2(i&1,i>>1)*.5;if(m.x<.004||m.x>.496||m.y<.004||m.y>.496||q.z>1.)continue;float s=0.;for(int j=0;j<4;j++)s+=texture(tWes,vec3(q.xy+VG[j*4]*.0035,q.z-.0008));a=min(a,s*.25);}return a;}
float D_GGX(float nh,float a){float a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(PI*d*d);}
float V_S(float nv,float nl,float a){return .5/(mix(2.*nl*nv,nl+nv,a)+1e-4);}
vec2 dfg(float nv,float r){vec4 c=r*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a=min(c.x*c.x,exp2(-9.28*nv))*c.x+c.y;return vec2(-1.04,1.04)*a+c.zw;}
`;
