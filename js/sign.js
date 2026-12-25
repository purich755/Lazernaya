// Вывеска «ла́зерная»: их фото, разобранное на стену, трубки, человека и свет каждой буквы. Свет считается в линейном пространстве.
import './gl.js';
const G = window.GLK, A = [-450, -450, 3750, 3150], P = [220, 460, 1580, 680], M = [440, 760, 1130, 1800], TILE = [1024, 320];
const FS = `
uniform sampler2D W,S,L,H;uniform vec4 V,B0,B1,F;uniform vec2 par,wt;uniform vec3 amb;uniform float K,flood,man,time;uniform vec2 down;
const vec3 WARM=vec3(1.,.665,.35);
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
const vec2 LS=vec2(250.,210.);
vec3 raw(vec2 u,float k){u=clamp(u,.5/LS,1.-.5/LS);return texture2D(L,vec2(u.x,(k+u.y)/3.)).rgb;}
// карта света маленькая, поэтому читаем её гладко, кубическим сплайном
vec3 cell(vec2 u,float k){vec2 x=u*LS-.5,i=floor(x),f=x-i,g=1.-f;vec2 a=g*g*g/6.,b=(4.-6.*f*f+3.*f*f*f)/6.,c=(4.-6.*g*g+3.*g*g*g)/6.,d=f*f*f/6.;vec2 s0=a+b,s1=c+d,p0=(i-1.+b/s0+.5)/LS,p1=(i+1.+d/s1+.5)/LS;
 vec3 r=mix(mix(raw(vec2(p0.x,p0.y),k),raw(vec2(p1.x,p0.y),k),s1.x),mix(raw(vec2(p0.x,p1.y),k),raw(vec2(p1.x,p1.y),k),s1.x),s1.y);return pow(r,vec3(2.2));}
void main(){
 vec2 p=V.xy+v*V.zw,q=p+par*.35;
 vec2 u=(q-vec2(${A[0]}.,${A[1]}.))/vec2(${A[2]}.,${A[3]}.);
 vec3 a=cell(u,0.),b=cell(u,1.),c=cell(u,2.);vec4 g0=vec4(a,b.x),g1=vec4(b.yz,c.xy);
 float lt=dot(g0,B0)+dot(g1,B1);
 // трубка горит яркостью своей буквы
 vec4 s0=g0*g0*g0,s1=g1*g1*g1;float bt=(dot(s0,B0)+dot(s1,B1))/max(dot(s0,vec4(1.))+dot(s1,vec4(1.)),1e-7);
 vec2 su=(q-vec2(${P[0]}.,${P[1]}.))/vec2(${P[2]}.,${P[3]}.);float in_=step(0.,su.x)*step(su.x,1.)*step(0.,su.y)*step(su.y,1.);
 vec3 s=texture2D(S,su).rgb;float t=s.r*in_,near=s.b*in_;
 float edge=clamp(min(min(su.x,1.-su.x)*${P[2]}.,min(su.y,1.-su.y)*${P[3]}.)/60.,0.,1.)*in_;
 float rl=1.+(texture2D(W,q/wt).r-.5)/2.2;rl=mix(rl,s.g*.9+.35,edge);
 vec3 fl=vec3(.95,.97,1.)*F.z*exp(-dot(p-F.xy,p-F.xy)/(F.w*F.w));
 // свет вывески скользит по стене, поэтому рельеф обоев рядом с ней заметнее
 float rr=1.+(rl-1.)*(1.+1.4*smoothstep(.02,.5,lt));
 vec3 wall=vec3(.62,.60,.59)*(amb*rl+fl*rl+lt*K*WARM*rr);
 float sh=pow(cell(u+vec2(.004,-.012),2.).b,.4545);wall*=1.-.55*pow(sh,1.6)*man;
 wall+=near*bt*WARM*.55;
 float core=smoothstep(.45,1.,near);
 vec3 off=vec3(.62,.61,.58)*(amb*1.5+fl*1.2+lt*K*.4)*(1.05+.75*core);
 vec3 on=mix(vec3(1.3,.86,.50),vec3(3.1,2.75,2.2),core)*bt;
 vec3 col=mix(wall,off+on,t);
 // Юля и Булка
 vec2 hu=(p+par-vec2(${M[0]}.,${M[1]}.))/vec2(${M[2]}.,${M[3]}.);
 if(man>0.&&hu.x>0.&&hu.x<1.&&hu.y>0.&&hu.y<1.){
  vec4 h=texture2D(H,hu);float al=h.a*man;vec3 f=lin(h.rgb/max(h.a,.004));
  vec2 hs=vec2(0.,-16./${M[3]}.);float up=1.-texture2D(H,hu+hs).a,lf=1.-texture2D(H,hu+vec2(-10./${M[2]}.,-8./${M[3]}.)).a;
  float soft=.62*lt+.38*(dot(cell(u-vec2(0.,.05),0.),B0.xyz)+dot(cell(u-vec2(0.,.05),1.),vec3(B0.w,B1.xy))+dot(cell(u-vec2(0.,.05),2.).xy,B1.zw));
  float fall=mix(1.,.62,smoothstep(1100.,2300.,p.y));
  vec3 li=amb*1.7+fl*.9+soft*K*mix(WARM,vec3(1.),.22)*1.12*fall+vec3(1.,.82,.62)*K*.045*dot(B0+B1,vec4(.25))*fall;
  vec3 body=f*li+f*WARM*K*lt*(up*1.5+lf*.7)+WARM*lt*K*up*.035;
  col=mix(col,body,al);
 }
 col+=WARM*lt*K*.028;
 col=mix(col,vec3(.0078,.0028,.0009),down.y>0.?smoothstep(down.x,down.y,v.y):0.);
 col=mix(col,vec3(2.96,.904,.401),flood);
 col=1.-exp(-col*1.42);col=pow(col,vec3(1./2.2));
 float n=h21(gl_FragCoord.xy+fract(time)*61.);col+=(n-.5)*(1.6/255.);
 gl_FragColor=vec4(col,1.);}`;
const env = t => t < 0 ? 0 : t < .05 ? .85 : t < .11 ? .06 : t < .17 ? .55 : t < .27 ? .1 : t < .31 ? .95 : t < .35 ? .5 : 1;
const ORDER = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [.05, .22, .16, .42, .34, .55, .5, .72][i]);
export async function sign(cv, base, o = {}) {
  const s = new G.S(cv), pr = s.prog(FS), k = o.man === false ? 0 : 1;
  const [W, S, L, H] = await Promise.all([s.load(base + 's-wall.webp', { repeat: true }), s.load(base + 's-sign.webp'), s.load(base + 's-glow.webp'), k ? s.load(base + (innerWidth < 700 && devicePixelRatio < 3 ? 's-man-m.webp' : 's-man.webp'), { raw: 1 }) : null]); await s.ready();
  const b = new Float32Array(8), from = new Float32Array(8), to = new Float32Array(8); let on = false, t0 = 0, dip = -1, dipT = 0, nextDip = 0, dirty = true;
  const cam = { x: 0, y: 0, w: 1, h: 1 }, st = { px: 0, py: 0, flood: 0, zoom: 0, fx: 0, fy: 0, fs: 0, d0: 0, d1: 0 }; let pz = '';
  const api = {
    st, cam, get on() { return on; }, get lost() { return s.lost; },
    set(v, now) { if (on === v && !now) return; on = v; t0 = performance.now(); from.set(b); to.fill(v ? 1 : 0); if (now) { t0 = -1e6; b.set(to); } nextDip = t0 + 6000; dirty = true; },
    still() { return performance.now() - t0 > 1700 && dip < 0; },
    render() {
      const now = performance.now(), T = (now - t0) / 1000; s.fit(o.dpr || 1.75); if (!s.W) return;
      for (let i = 0; i < 8; i++) { const e = T - ORDER[i] * (on ? 1 : .35); let v = on ? from[i] + (env(e) - from[i] * (e > 0)) : from[i] * (e < 0 ? 1 : Math.exp(-e * 11)); b[i] = Math.max(0, Math.min(1, v)); }
      if (on && T > 2) { if (dip < 0 && now > nextDip) { dip = [1, 4, 6][Math.random() * 3 | 0]; dipT = now; } if (dip >= 0) { const d = (now - dipT) / 1000; b[dip] *= d < .05 ? .55 : d < .09 ? .95 : d < .14 ? .4 : d < .2 ? .8 : 1; if (d > .3) { dip = -1; nextDip = now + 7000 + Math.random() * 9000; } } }
      const lit = b.reduce((a, c) => a + c, 0) / 8, key = [s.W, s.H, cam.x, cam.y, cam.w, cam.h, st.px, st.py, st.flood, st.fx, st.fy, st.fs, st.d0, st.d1, ...b].map(x => +x.toFixed(4)).join(); if (key === pz) return; pz = key;
      s.use(pr).t('W', W).t('S', S).t('L', L).t('H', H || W).u('V', cam.x, cam.y, cam.w, cam.h).v4('B0', b.subarray(0, 4)).v4('B1', b.subarray(4)).u('F', st.fx, st.fy, st.fs * (1 - lit), 330).u('par', st.px, st.py).u('wt', ...TILE).u('K', o.K || 2.5).u('man', k).u('flood', st.flood).u('time', 0).u('down', st.d0, st.d1).u('amb', .060 + .012 * lit, .0315 + .005 * lit, .0205 + .003 * lit).draw();
    }
  };
  return api;
}
