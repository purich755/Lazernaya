// Булку можно погладить: поле смещений на пружинах, кудри идут за рукой и возвращаются
import './gl.js';
const G = window.GLK;
const V = `#version 300 es\nin vec2 p;out vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
const H = `#version 300 es\nprecision highp float;in vec2 v;out vec4 o;float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}\n`;
// xy смещение, zw скорость; всё в координатах фотографии
const SIM = H + `uniform sampler2D S;uniform vec2 px;uniform vec4 A,D;uniform float dt,asp;
void main(){vec4 s=texture(S,v);vec4 n=(texture(S,v+vec2(px.x,0.))+texture(S,v-vec2(px.x,0.))+texture(S,v+vec2(0.,px.y))+texture(S,v-vec2(0.,px.y)))*.25;
 float r=vn(v*vec2(asp,1.)*34.);float k=mix(46.,120.,r),c=mix(4.2,8.,r);
 // ближайшая точка на отрезке, который прошла рука
 vec2 a=(v-A.xy)*vec2(asp,1.),b=(A.zw-A.xy)*vec2(asp,1.);float t=clamp(dot(a,b)/max(dot(b,b),1e-7),0.,1.);float d=length(a-b*t);
 float w=exp(-d*d/(D.w*D.w));vec2 f=D.xy*w*mix(.65,1.35,r);
 vec2 vel=s.zw+(-k*s.xy-c*s.zw+(n.xy-s.xy)*300.)*dt;vel=mix(vel,n.zw,.10);vel+=f*D.z;vec2 q=s.xy+vel*dt;float l=length(q);q*=min(1.,.045/max(l,1e-6));o=vec4(q,vel);}`;
const OUT = H + `uniform sampler2D S,T,B,O;uniform vec4 C,N;uniform float time,asp;
void main(){vec2 uv=C.xy+v*C.zw;vec4 s=texture(S,clamp(uv,0.,1.));
 float st=1.-smoothstep(N.z*.75,N.z*1.7,length((uv-N.xy)*vec2(asp,1.)));vec2 d=s.xy*(1.-st);
 // дыхание
 float br=sin(time*1.75)*.5+.5;vec2 bc=vec2(.80,.66);vec2 e=(uv-bc)*vec2(asp,1.);float bw=exp(-dot(e,e)*7.);d+=(uv-bc)*br*bw*.010;
 vec3 b=texture(B,uv).rgb;vec4 c=texture(T,uv-d);
 // примятая шерсть ловит свет под другим углом
 float g=dot(s.xy,vec2(-.6,-.8))*(1.-st);vec3 k=c.rgb*(1.+clamp(g*9.,-.28,.42));k+=vec3(.30,.17,.07)*max(g*5.,0.)*c.a;
 // пока шерсть почти на месте, край берём из целого снимка: там настоящие волоски
 vec3 w=texture(O,uv-d).rgb;w*=1.+clamp(g*9.,-.28,.42)*c.a;w+=vec3(.30,.17,.07)*max(g*5.,0.)*c.a;
 o=vec4(mix(w,b*(1.-c.a)+k,smoothstep(.007,.022,length(d*vec2(asp,1.)))),1.);}`;
export async function fur(cv, base, nose) {
  const mob = innerWidth < 800, s = new G.S(cv), gl = s.gl; if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('нет float'); gl.getExtension('OES_texture_float_linear');
  const mk = (t, x) => { const o = gl.createShader(t); gl.shaderSource(o, x); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const link = f => { const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, V)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); return { p, l: {} }; };
  const P1 = link(SIM), P2 = link(OUT); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  const [T, B, O] = await Promise.all([s.load(base + (mob ? 'dog-m.webp' : 'dog.webp')), s.load(base + 'dog-bg.webp'), s.load(base + (mob ? 'dog-still-m.webp' : 'dog-still.webp'))]);
  const PW = T.w, PH = T.h, asp = PW / PH, sw = 150, sh = Math.round(sw / asp);
  const mkF = () => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, sw, sh, 0, gl.RGBA, gl.HALF_FLOAT, null); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('нет half-float буфера'); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return { t, f, w: sw, h: sh }; };
  let a = mkF(), b = mkF(), prev = performance.now(), last = null, cur = null; const t0 = prev;
  // кадр: на широком экране голова справа, слева остаётся место под заголовок
  const cover = () => { const W = s.W, Hh = s.H, k = Math.max(W / PW, Hh / PH), aw = W / (PW * k), ah = Hh / (PH * k); return W > Hh ? [1 - aw, Math.min(1 - ah, .335), aw, ah] : [Math.min(1 - aw, .30), 1 - ah, aw, ah]; };
  const api = {
    move(x, y) { const c = cover(); cur = [c[0] + x * c[2], c[1] + y * c[3]]; }, leave() { cur = last = null; }, get lost() { return s.lost; }, moved: 0,
    render() {
      const now = performance.now(), dt = Math.min((now - prev) / 1000, .034); prev = now; s.fit(mob ? 1.75 : 1.5); if (!s.W) return; const c = cover(); gl.disable(gl.BLEND);
      let A = [-9, -9, -9, -9], D = [0, 0, 0, .06];
      if (cur) { if (last) { let dx = cur[0] - last[0], dy = cur[1] - last[1]; const l = Math.hypot(dx * asp, dy), m = Math.min(1, .05 / Math.max(l, 1e-6)); dx *= m; dy *= m; A = [last[0], last[1], cur[0], cur[1]]; D = [dx * 13, dy * 13, 1, .062]; api.moved += l; } last = cur; }
      for (let i = 0; i < 2; i++) { gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, sw, sh); s.use(P1); s.t('S', a); const g = i ? 0 : 1; s.u('px', 1 / sw, 1 / sh).u('A', ...A).u('D', D[0] * g, D[1] * g, D[2], D[3]).u('dt', dt / 2).u('asp', asp); gl.drawArrays(gl.TRIANGLES, 0, 3); [a, b] = [b, a]; }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, s.W, s.H); s.use(P2); s.t('S', a).t('T', T).t('B', B).t('O', O).u('C', ...c).u('N', ...nose, 0).u('time', (now - t0) / 1000).u('asp', asp); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
  api.render(); return api;
}
