// «Проведите лучом»: настоящая макросъёмка кожи, волоски лентами, стекло манипулы с их аппарата
import './gl.js';
const G = window.GLK, PW = 3200, PH = 2400, SEG = 9;
const FS_SKIN = `uniform sampler2D T,W;uniform vec4 C;uniform vec2 R;uniform vec4 B;uniform float F,on,seen;uniform vec4 Q[8];out vec4 o;
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){vec2 px=v*R;vec2 uv=C.xy+v*C.zw;
 vec2 d=px-B.xy;float inn=box(d,B.zw,B.z*.16);
 // стекло чуть приближает кожу под собой
 float g=smoothstep(1.5,-1.5,inn)*on;vec2 u2=mix(uv,C.xy+(B.xy+d*.93)/R*C.zw,g);
 vec3 c=texture(T,u2).rgb;c=mix(vec3(lum(c)),c,1.06);
 // прогретые места: лёгкий румянец, который проходит
 float heat=0.;for(int i=0;i<8;i++){vec2 e=px-Q[i].xy;float k=smoothstep(B.w*.7,-B.w*.35,box(e,B.zw*.8,B.z*.4));heat=max(heat,k*Q[i].z);}
 c=mix(c,c*vec3(1.13,.86,.80),heat*.34);
 // холодный отсвет вокруг стекла и вспышка
 float halo=exp(-max(inn,0.)/(B.z*.55))*on;c+=vec3(.10,.15,.20)*halo*.2;c+=vec3(1.,.90,.72)*F*(exp(-max(inn,0.)/(B.z*.62))*.34+g*.16);
 // тень от корпуса
 float sh=smoothstep(B.z*.9,-B.z*.2,box(d-vec2(B.z*.10,B.z*.20),B.zw*1.02,B.z*.3))*(1.-g)*on;c*=1.-sh*vec3(.34,.40,.44);
 // само стекло: снимок окошка манипулы, корпус непрозрачный, кристалл прозрачный
 vec2 w=(d/(B.zw*1.0))*.5+.5;if(on>.01&&w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.){vec3 k=texture(W,w).rgb;float grn=clamp((k.g-max(k.r,k.b)*.93)*7.,0.,1.);vec2 e=abs(w-.5);float rim=smoothstep(.372,.392,max(e.x*.985,e.y*.93));
  float edge=smoothstep(.0,.03,-inn/B.z);vec3 kn=mix(vec3(lum(k)),k,.22)*vec3(1.02,1.,.96);vec3 cry=c*vec3(.95,1.01,1.)+pow(max(kn-.42,0.),vec3(1.25))*.62;cry=mix(cry,kn,smoothstep(.30,.372,max(e.x*.985,e.y*.93))*.62);
  cry+=vec3(1.,.93,.78)*F*F*.42;c=mix(c,mix(cry,mix(vec3(lum(k)),k,.6),rim),edge*on);}
 vec2 q=v-.5;c*=1.-dot(q,q)*.35;o=vec4(c,1.);}`;
const VS_HAIR = `#version 300 es
in vec2 a;in vec4 r;in vec4 s;in vec4 m;uniform vec4 C;uniform vec2 R;uniform float K,time,shadow,mw;out vec2 q;out float cov,sg,fade,tone;
// a: t вдоль, сторона; r: корень xy, угол, длина; s: ширина, изгиб, подъём, тон; m: когда попали, пауза, –, –
vec2 at(float t,float cl){float L=r.w*(1.-cl);vec2 d=vec2(cos(r.z),sin(r.z)),n=vec2(-d.y,d.x);float b=s.y*(1.+cl*5.);return r.xy+d*L*t+n*L*b*t*t+n*L*s.y*.35*sin(t*5.+r.x)*t;}
void main(){float age=time-m.x-m.y,cl=0.;sg=0.;fade=1.;if(m.x>0.){sg=smoothstep(0.,.05,age)*(1.-smoothstep(.16,.55,age));cl=smoothstep(.05,.42,age)*.93;fade=1.-smoothstep(.30,.55,age);}
 vec2 p=at(a.x,cl),p2=at(min(a.x+.04,1.04),cl),t=normalize(p2-p+1e-5),n=vec2(-t.y,t.x);float w=s.x*pow(max(1.-a.x,0.),.55)*.5*K;float lift=s.z*sin(min(a.x,1.)*1.9)*(1.-cl);
 float hw=max(w,mw)+.7;cov=clamp(w/mw,.12,1.);if(shadow>.5){p+=vec2(.62,.95)*lift;hw=max(w,mw)+1.+lift*K*.30;cov*=.62/(1.+lift*K*.10);}
 vec2 x=(p/vec2(${PW}.,${PH}.)-C.xy)/C.zw;x+=n*hw*a.y/R;q=vec2(a.x,a.y*hw);tone=s.w;gl_Position=vec4(x.x*2.-1.,1.-x.y*2.,0.,1.);sg*=1.;hwv=hw;}`.replace('out vec2 q;', 'out vec2 q;out float hwv;');
const FS_HAIR = `#version 300 es
precision highp float;in vec2 q;in float hwv,cov,sg,fade,tone;uniform float shadow;out vec4 o;
void main(){float e=abs(q.y)/hwv;if(shadow>.5){float k=pow(max(1.-e,0.),1.4)*cov*fade*.55*smoothstep(0.,.08,q.x);o=vec4(vec3(.16,.055,.01)*k,k);return;}
 float k=smoothstep(hwv,hwv-1.15,abs(q.y))*cov*fade;k*=mix(1.,.55,smoothstep(.55,1.,q.x));
 vec3 c=mix(vec3(.105,.045,.018),vec3(.30,.15,.065),tone);float sp=pow(max(1.-abs(q.y/hwv+.35)*1.5,0.),3.)*(.35+.65*sin(q.x*3.1+tone*3.));c+=vec3(.62,.42,.24)*sp*.42;
 c=mix(c,vec3(1.,.62,.26)*1.5,sg*(1.-smoothstep(.0,.75,q.x)));o=vec4(c*k,k);}`;
export async function skin(cv, box, base, cb) {
  const mob = innerWidth < 800, s = new G.S(cv), gl = s.gl;
  // FS из общей обёртки под GLSL 1.0: переводим в 3.0
  const mk = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const link = (vs, fs, at) => { const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); at.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return { p, l: {} }; };
  const P1 = link(`#version 300 es\nin vec2 p;out vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`, `#version 300 es\nprecision highp float;in vec2 v;float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}\n` + FS_SKIN, ['p']);
  const P2 = link(VS_HAIR, FS_HAIR, ['a', 'r', 's', 'm']);
  const [T, W] = await Promise.all([s.load(base + (mob ? 'skin-m.webp' : 'skin.webp')), s.load(base + 'glass.webp')]);
  // волоски: сетка с разбросом, направление по рисунку кожи
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, H = [], step = 78;
  for (let y = 30; y < PH; y += step) for (let x = 30; x < PW; x += step) {
    if (rnd() < .16) continue; const X = x + (rnd() - .5) * step * 1.25, Y = y + (rnd() - .5) * step * 1.25, fl = 1.18 + Math.sin(X * .0011 + 1.2) * .34 + Math.cos(Y * .0014) * .28;
    H.push([X, Y, fl + (rnd() - .5) * .75, 52 + rnd() * rnd() * 120, 2.5 + rnd() * 2.1, (rnd() - .5) * .55, 5 + rnd() * 11, rnd()]);
  }
  const N = H.length, stat = new Float32Array(N * 8), dyn = new Float32Array(N * 4); H.forEach((h, i) => stat.set(h, i * 8));
  const strip = new Float32Array((SEG + 1) * 4); for (let i = 0; i <= SEG; i++) strip.set([i / SEG, -1, i / SEG, 1], i * 4);
  const full = gl.createVertexArray(), hair = gl.createVertexArray(), bf = (d, u) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, u); return b; };
  gl.bindVertexArray(full); bf(new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(hair); bf(strip, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  bf(stat, gl.STATIC_DRAW); for (const [i, o] of [[1, 0], [2, 16]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, o); gl.vertexAttribDivisor(i, 1); }
  const DB = bf(dyn, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(3, 1); gl.bindVertexArray(null);
  let bx = .7, by = .35, tx = bx, ty = by, on = 0, ton = 0, F = 0, last = 0, t0 = performance.now(), prev = 0, dead = 0, vis = 0, total = 1; const Q = Array.from({ length: 8 }, () => [0, 0, 0, 0]); let qi = 0;
  const size = () => { const a = Math.min(cv.clientWidth, cv.clientHeight * 1.5), w = Math.max(74, Math.min(132, a * .105)); return [w * .5 * s.dpr, w * .5 * 1.619 * s.dpr]; };
  const cover = () => { const c = G.cover(s.W, s.H, PW, PH, .5, .42); if (mob) { const k = .72; c[0] += c[2] * (1 - k) / 2; c[1] += c[3] * (1 - k) / 2; c[2] *= k; c[3] *= k; } return c; };
  const count = () => { const c = cover(); vis = 0; dead = 0; for (let i = 0; i < N; i++) { const x = (H[i][0] / PW - c[0]) / c[2], y = (H[i][1] / PH - c[1]) / c[3]; if (x > .01 && x < .99 && y > .01 && y < .99) { vis++; if (dyn[i * 4] > 0) dead++; } } total = vis; };
  function flash(now) {
    const c = cover(), [hw, hh] = size(), X = (c[0] + bx * c[2]) * PW, Y = (c[1] + by * c[3]) * PH, wx = hw * .86 / s.W * c[2] * PW, wy = hh * .86 / s.H * c[3] * PH; let n = 0;
    for (let i = 0; i < N; i++) if (!(dyn[i * 4] > 0) && Math.abs(H[i][0] - X) < wx && Math.abs(H[i][1] - Y) < wy) { dyn[i * 4] = now; dyn[i * 4 + 1] = Math.random() * .16; n++; }
    if (n) { gl.bindBuffer(gl.ARRAY_BUFFER, DB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dyn); F = 1; last = now; Q[qi++ % 8] = [bx * s.W, by * s.H, 1, 0]; count(); cb && cb(total - dead, total); }
    return n;
  }
  const render = () => {
    const now = (performance.now() - t0) / 1000 + 1, dt = Math.min(now - prev, .05); prev = now; s.fit(mob ? 1.75 : 1.5); if (!s.W) return;
    bx += (tx - bx) * Math.min(1, dt * 14); by += (ty - by) * Math.min(1, dt * 14); on += (ton - on) * Math.min(1, dt * 7); F *= Math.exp(-dt * 9);
    if (on > .5 && now - last > .13) flash(now);
    for (const q of Q) q[2] *= Math.exp(-dt * .55);
    const c = cover(), [hw, hh] = size(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, s.W, s.H); gl.disable(gl.BLEND);
    const beam = [bx * s.W, by * s.H, hw, hh];
    gl.bindVertexArray(full); s.use(P1).t('T', T).t('W', W).u('C', ...c).u('R', s.W, s.H).u('B', ...beam).u('F', F).u('on', 0); s.v4('Q', Q.flat()); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(hair);
    const K = s.W / (c[2] * PW); s.use(P2).u('C', ...c).u('R', s.W, s.H).u('K', K).u('time', now).u('mw', .62);
    for (const sh of [1, 0]) { s.u('shadow', sh); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2, N); }
    // стекло поверх волосков: второй проход по коже только в рамке луча
    if (on > .01) { gl.disable(gl.BLEND); gl.enable(gl.SCISSOR_TEST); const m = hw * 3.4; gl.scissor(Math.max(0, beam[0] - hw - m), Math.max(0, s.H - beam[1] - hh - m), 2 * (hw + m), 2 * (hh + m)); over(c, beam, now); gl.disable(gl.SCISSOR_TEST); }
  };
  // копия кадра с волосками, поверх неё стекло
  const cp = { t: gl.createTexture(), w: 0, h: 0 }; const P3 = link(`#version 300 es\nin vec2 p;out vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`, `#version 300 es\nprecision highp float;in vec2 v;float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}\n` + FS_SKIN.replace('vec2 uv=C.xy+v*C.zw;', 'vec2 uv=vec2(v.x,1.-v.y);').replace('C.xy+(B.xy+d*.93)/R*C.zw', '(vec2(0.,1.)+(B.xy+d*.93)/R*vec2(1.,-1.))').replace('c=mix(vec3(lum(c)),c,1.06);', '').replace('c=mix(c,c*vec3(1.13,.86,.80),heat*.34);', '').replace('c*=1.-dot(q,q)*.35;', ''), ['p']);
  function over(c, beam) {
    gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, cp.t);
    if (cp.w !== s.W || cp.h !== s.H) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, s.W, s.H, 0, gl.RGB, gl.UNSIGNED_BYTE, null); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); cp.w = s.W; cp.h = s.H; }
    gl.disable(gl.SCISSOR_TEST); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, s.W, s.H); gl.enable(gl.SCISSOR_TEST);
    gl.bindVertexArray(full); s.use(P3).t('T', cp).t('W', W).u('C', ...c).u('R', s.W, s.H).u('B', ...beam).u('F', F).u('on', Math.min(1, on * 1.1)); s.v4('Q', Q.flat()); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const api = {
    render, count: () => { s.fit(mob ? 1.75 : 1.5); count(); cb && cb(total - dead, total); }, to(x, y, o = 1) { tx = x; ty = y; ton = o; }, off() { ton = 0; },
    reset() { dyn.fill(0); gl.bindBuffer(gl.ARRAY_BUFFER, DB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dyn); count(); cb && cb(total - dead, total); }, get lost() { return s.lost; }
  };
  api.count(); render(); return api;
}
