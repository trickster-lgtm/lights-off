import { LUX, M2, PLACES, HEAD, times, num, level, worth, when, hm } from './lib/room.mjs';
import { NOTICE, STALE_DAYS, picture } from './lib/notice.mjs';
import { ask } from './wall.js';
const $ = (i) => document.getElementById(i), stage = $('stage'), cv = $('c'), still = matchMedia('(prefers-reduced-motion: reduce)'), data = document.body.dataset;
const PROJ = { name: data.name, lumen: +data.lumen, m2: M2 };
const on = { ceil: true, lamp: true }, now = { ceil: LUX.ceil, lamp: LUX.lamp, ex: 0 };
let own = null, city = '서울'; // own: 우리 집에서 재거나 고른 벽 밝기(럭스)
try { city = localStorage.getItem('city') || city; } catch { /* 저장을 막은 브라우저 */ }

const FS = `precision highp float;
uniform vec2 R;uniform vec4 M;uniform float C,D,A,F,ceilL,lampL,rest,white,ex,T,snow;uniform vec3 P;uniform sampler2D tex;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float box(vec2 p,vec2 a,vec2 b){vec2 q=step(a,p)*step(p,b);return q.x*q.y;}
// 스탠드 갓 위아래로 퍼지는 빛. 화면 자리에서 1이 되게 바깥에서 나눠 둠(P.z)
float lampAt(vec2 p){vec2 d=(p-P.xy)/A;float r=dot(d,d);float a=max(0.,abs(d.x)-20.)/(max(0.,abs(d.y)-26.)+10.);float c=smoothstep(1.25,.15,a)*smoothstep(20.,44.,abs(d.y));return (c*.75+.55)/(r/30000.+1.);}
// 등 바로 둘레가 하얗게 날아가지 않게 누름
float soft(float q){return q*1.17/(1.+q/6.);}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);
 vec3 warm=vec3(1.13,.95,.64),day=vec3(1.,.975,.93),moon=vec3(.55,.70,1.05);
 float c=1.10-.22*p.y/F; vec3 E=ceilL*c*day+lampL*soft(lampAt(p)/P.z)*warm+rest*moon;
 vec3 refl=vec3(.80,.79,.77)*(1.+.035*(n(p/D*.9)-.5)+.03*(n(p/D*.12)-.5));
 vec3 L=E*refl;
 vec2 m=(p-M.xy)/M.zw; if(m.x>0.&&m.y>0.&&m.x<1.&&m.y<1.){vec3 f=pow(texture2D(tex,m).rgb,vec3(2.2));
  float s=0.;for(int k=0;k<4;k++){float q=16.+float(k)*9.;vec2 g=vec2(m.x*1.78,m.y)*q;g.y-=T*(1.6+.35*float(k));g.x+=.35*sin(T*.5+float(k)*2.+m.y*4.);vec2 i=floor(g),o=fract(g)-.5;vec2 j=vec2(h(i+float(k)),h(i+9.+float(k)))-.5;s+=smoothstep(.085,.02,length(o-j*.7))*step(.62,h(i+3.))*(.9-.15*float(k));}
  float near=exp(-dot((m-vec2(.612,.75))*vec2(1.78,1.),(m-vec2(.612,.75))*vec2(1.78,1.))/.03);f+=s*snow*mix(vec3(.085,.10,.14),vec3(.8,.6,.36),near);
  L+=f*white*refl;}
 // 화면에서 바닥으로 되비치는 빛
 vec3 bounce=vec3(.35,.42,.6)*white*.010;
 float U=D; float fl=F; vec2 q=p;
 if(p.y>fl-9.*U)L=(E*.92+bounce)*vec3(.72,.71,.69);
 if(p.y>fl){float g=.9+.16*n(vec2(p.x/U*.05,(p.y-fl)/U*.9))-.10*step(.985,fract((p.x+(p.y-fl)*(p.x-R.x*.5)/(R.y*.9))/(74.*U)));L=(E+bounce*2.)*vec3(.27,.185,.115)*g;}
 float x0=M.x+8.*U,x1=min(M.x+M.z*.70,P.x-46.*U),y0=fl-C*U,y1=fl+5.*U;
 L*=1.-.45*smoothstep(12.*U,0.,abs(p.x-clamp(p.x,x0,x1))+max(0.,p.y-y1)*1.2)*step(fl-2.*U,p.y)*step(1.,C);
 if(C>1.&&box(p,vec2(x0,y0),vec2(x1,y1))>.5){float w=(x1-x0)/3.;float e=min(mod(p.x-x0,w),w-mod(p.x-x0,w));float gr=.90+.20*n(vec2((p.x-x0)/U*.03,(p.y-y0)/U*.8));L=(E*.95+bounce)*vec3(.34,.225,.14)*gr;if(e<1.1*U||p.y<y0+5.*U&&p.y>y0+3.8*U)L*=.35;if(p.y<y0+3.8*U)L*=1.25;}
 // 스탠드
 vec2 d=(p-P.xy)/A; float foot=fl+6.*U;
 if(abs(d.x)<1.6&&d.y>0.&&p.y<foot)L=(E+bounce)*vec3(.06);
 if(length((p-vec2(P.x,foot))/A*vec2(1.,5.))<19.)L=(E+bounce)*vec3(.075);
 float hw=20.+(d.y+30.)*.20; float sh=smoothstep(hw+.8,hw-.8,abs(d.x))*step(-30.,d.y)*step(d.y,30.);
 vec3 S=vec3(1.,.80,.50)*lampL*5.*(1.-.35*pow(abs(d.x)/hw,3.))*(1.-.18*abs(d.y)/30.)+E*vec3(.62,.58,.50);S=max(S,L*vec3(1.35,1.2,.95)*step(.01,lampL));L=mix(L*(1.-.35*smoothstep(3.,0.,abs(abs(d.x)-hw))*step(-30.,d.y)*step(d.y,30.)*min(1.,lampL)),S,sh);
 vec3 v=L*ex;v=v*(1.+v/9.)/(1.+v)*1.28;float hi=max(v.r,max(v.g,v.b));v=mix(v,vec3(hi),smoothstep(.9,1.6,hi)*.4)*min(1.,1./max(hi,1e-3)*(1.-.06*exp(1.-max(hi,1.))));v=pow(clamp(v,0.,1.),vec3(1./2.2));v+=(h(p+fract(T))-.5)/200.;gl_FragColor=vec4(v,1.);}`;

let gl, U = {}, G = {};
const lampAt = (x, y) => { const dx = (x - G.P[0]) / G.A, dy = (y - G.P[1]) / G.A, r = dx * dx + dy * dy, S = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }; return (S(1.25, 0.15, Math.max(0, Math.abs(dx) - 20) / (Math.max(0, Math.abs(dy) - 26) + 10)) * S(20, 44, Math.abs(dy)) * 0.75 + 0.55) / (r / 30000 + 1); };
function layout() {
  const w = stage.clientWidth, h = stage.clientHeight, k = Math.min(devicePixelRatio || 1, 2), bar = $('bar').offsetHeight, room = h - bar;
  const wide = w > h, mw = Math.min(wide ? w * 0.60 : w - 32, (room * (h < 520 ? 0.50 : wide ? 0.53 : 0.42)) * 16 / 9), mh = mw * 9 / 16, low = h < 520;
  const mx = wide ? Math.max(32, (w - mw) * 0.34) : (w - mw) / 2, my = low ? 98 : Math.max(wide ? room * 0.262 : room * 0.27, 130), unit = Math.max(0.62, Math.min(1.7, (room - my - mh) / (wide ? 210 : 330)));
  const floor = room - (low ? 30 : 62 * unit), tall = Math.min(74, (floor - my - mh - 38) / unit), lu = wide ? Math.min(2.3, h / 390) : unit, px = wide ? Math.min(w - 48 * lu, mx + mw + 92 * lu) : w - 44 * unit, py = floor - lu * (wide ? 150 : 156);
  cv.width = w * k; cv.height = h * k; G = { k, D: unit * k, A: lu * k, C: tall < 26 ? 0 : tall, F: floor * k, M: [mx * k, my * k, mw * k, mh * k], P: [px * k, py * k] };
  let s = 0; for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) s += lampAt((mx + mw * (i + 0.5) / 8) * k, (my + mh * (j + 0.5) / 5) * k); G.z = s / 40;
  stage.style.setProperty('--x', mx + 'px'); stage.style.setProperty('--y', my + 'px'); stage.style.setProperty('--y2', my + mh + 'px');
  Object.assign($('lamp').style, { left: px - 32 * lu + 'px', top: py - 34 * lu + 'px', width: 64 * lu + 'px', height: Math.max(48, floor - py + 40 * lu) + 'px' });
}
// 눈이 방 밝기에 맞춰 가듯, 노출이 천천히 따라간다
const aim = () => { const amb = now.ceil + now.lamp + LUX.rest; return Math.log(0.66 / Math.max(amb * 0.79, 0.085 * PROJ.lumen / PROJ.m2)); };
let last = 0;
function draw(ms) {
  const dt = Math.min(0.1, (ms - last) / 1000 || 0), jump = still.matches || !gl; last = ms;
  for (const k of ['ceil', 'lamp']) { const to = own !== null ? (k === 'ceil' ? Math.max(0, own - LUX.rest) : 0) : on[k] ? LUX[k] : 0; now[k] = jump ? to : to + (now[k] - to) * Math.exp(-dt / 0.045); }
  now.ex = now.ex === 0 || jump ? aim() : aim() + (now.ex - aim()) * Math.exp(-dt / 0.75);
  if (gl) {
    gl.viewport(0, 0, cv.width, cv.height); const f = (n, ...v) => gl[`uniform${v.length}f`](U[n], ...v);
    f('R', cv.width, cv.height); f('M', ...G.M); f('C', G.C); f('D', G.D); f('A', G.A); f('F', G.F); f('ceilL', now.ceil); f('lampL', now.lamp); f('rest', LUX.rest); f('white', PROJ.lumen / PROJ.m2); f('ex', Math.exp(now.ex)); f('T', jump ? 3 : ms / 1000); f('snow', 1); f('P', ...G.P, G.z);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const wall = (now.ceil * 1.06 + now.lamp * 0.8 + LUX.rest) * 0.79 * Math.exp(now.ex); stage.classList.toggle('night', wall < 0.235);
  if (!gl) { const amb = now.ceil + now.lamp + LUX.rest, v = Math.min(1, 0.79 * amb * Math.exp(now.ex)); stage.style.background = `rgb(${[1, 0.98, 0.94].map((c) => Math.round(225 * c * v ** 0.45 + 8)).join()})`; $('flat').style.opacity = Math.min(1, 1.1 - 1 / times(PROJ.lumen, amb)); }
  if (!jump && gl) requestAnimationFrame(draw);
}
const next = () => { const t = when(PROJ.lumen, Date.now(), city); return t > Date.now() ? { t, day: '오늘' } : { t: when(PROJ.lumen, Date.now() + 86400e3, city), day: '내일' }; };
const today = () => hm(when(PROJ.lumen, Date.now(), city));
const line = (x) => `흰 곳이 검은 곳의 ${num(x)}배${level(x) ? '다' : '뿐이다'}`;
function tell() {
  const lux = own ?? (on.ceil ? LUX.ceil : 0) + (on.lamp ? LUX.lamp : 0) + LUX.rest, x = times(PROJ.lumen, lux), dark = own === null && !on.ceil && !on.lamp, end = own !== null || dark;
  $('head').textContent = HEAD[level(x)];
  $('sub').textContent = own !== null ? `우리 집 벽은 ${own < 10 ? own.toFixed(1).replace('.0', '') : Math.round(own)}럭스쯤, ${line(x)}` : !dark ? line(x) : `스탠드를 끈 것이 ${worth(PROJ.lumen, LUX.lamp + LUX.rest, LUX.rest).toLocaleString('ko-KR')}루멘짜리로 바꾼 것과 같다\n${city}에서는 오늘 ${today()}부터 이렇게 보인다`;
  $('go').textContent = own !== null ? (level(x) < 2 ? '하나 더 끄고 다시 잰다' : '다시 잰다') : on.ceil ? '거실등을 끈다' : on.lamp ? '스탠드도 끈다' : '내 벽에서 잰다';
  const n = next(); $('cal').hidden = !end; $('cal').textContent = `${n.day} ${hm(n.t)}, 달력에`; $('back').hidden = !end; $('back').textContent = own !== null ? '거실 그림으로 돌아간다' : '불을 다시 켠다';
  $('lamp').hidden = own !== null; $('lamp').setAttribute('aria-pressed', on.lamp);
}
const flip = (f) => { f(); tell(); if (still.matches || !gl) requestAnimationFrame(draw); };
const set = (lux) => { flip(() => { own = lux; }); scrollTo({ top: 0, behavior: still.matches ? 'auto' : 'smooth' }); };
$('go').onclick = () => { if (own !== null || (!on.ceil && !on.lamp)) return ask(set); flip(() => { if (on.ceil) on.ceil = false; else on.lamp = false; }); };
$('back').onclick = () => flip(() => { own = null; on.ceil = on.lamp = true; });
$('lamp').onclick = () => flip(() => { on.lamp = !on.lamp; });
document.querySelector('[data-measure]').onclick = () => ask(set);
for (const b of document.querySelectorAll('#pick button')) b.onclick = () => set(+b.dataset.lux);

// 오늘 그 시각을 달력 파일로. 10분 앞서 알린다
$('cal').onclick = () => {
  const { t } = next(), z = (ms) => new Date(ms).toISOString().replace(/[-:]|\.\d+/g, '');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//lights-off//ko', 'BEGIN:VEVENT', `UID:${t}@lights-off`, `DTSTAMP:${z(Date.now())}`, `DTSTART:${z(t)}`, `DTEND:${z(t + 2 * 3600e3)}`, 'SUMMARY:불 끄고 영화', `DESCRIPTION:${PROJ.name}. 거실등과 스탠드를 다 끈다.\\n${location.href.split('#')[0]}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:불 끌 시간', 'TRIGGER:-PT10M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = '불-끄고-영화.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};

function place() {
  for (const b of document.querySelectorAll('#cities button')) b.setAttribute('aria-pressed', b.dataset.c === city);
  $('city-t').textContent = city; const y = new Date(Date.now() + 9 * 3600e3).getUTCFullYear(); document.querySelectorAll('#months b').forEach((b, m) => { b.textContent = hm(when(PROJ.lumen, Date.UTC(y, m, 15, 3), city)); });
}
$('cities').onclick = (e) => { const c = e.target.dataset?.c; if (!c) return; city = c; try { localStorage.setItem('city', c); } catch { /* 저장을 막은 브라우저 */ } place(); tell(); };

// 작은 벽들. 같은 그림에 그 불빛과 그 기계 빛을 더해 그린다
function tiles(img) {
  const t = document.createElement('canvas'); t.width = 96; t.height = 54; const g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, 96, 54); const s = g.getImageData(0, 0, 96, 54).data, lin = Float32Array.from(s, (v) => (v / 255) ** 2.2);
  for (const sec of document.querySelectorAll('.place')) { const lux = +sec.dataset.lux; for (const a of sec.querySelectorAll('a')) {
    const w = +a.dataset.l / M2, ex = 0.66 / Math.max(lux * 0.79, 0.085 * w), o = g.createImageData(96, 54), tint = [1.03, 0.985, 0.9];
    for (let i = 0; i < s.length; i += 4) { for (let c = 0; c < 3; c++) { const v = (lux * tint[c] + lin[i + c] * w) * 0.79 * ex; o.data[i + c] = 255 * Math.min(1, v * (1 + v / 9) / (1 + v) * 1.28) ** (1 / 2.2); } o.data[i + 3] = 255; }
    a.firstElementChild.getContext('2d').putImageData(o, 0, 0);
  } }
}
function start(img) {
  gl = cv.getContext('webgl', { alpha: false, antialias: false }); if (!gl) return;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  for (const n of ['R', 'M', 'C', 'D', 'A', 'F', 'ceilL', 'lampL', 'rest', 'white', 'ex', 'T', 'snow', 'P', 'tex']) U[n] = gl.getUniformLocation(pr, n);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
  for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
}
function show(key, again) {
  $('note').textContent = key ? NOTICE[key] : ''; if (!again) return;
  const b = document.createElement('button'); b.type = 'button'; b.textContent = '그림 다시 받기'; b.onclick = again; $('note').append(' ', b);
}
async function open() {
  const img = await picture(`${data.up}forest.webp`, show, open); if (!img) return;
  layout(); try { start(img); } catch { gl = null; }
  if (!gl) { $('flat').src = img.src; $('flat').hidden = false; show('flat'); }
  tiles(img); requestAnimationFrame(draw);
}
if ((Date.now() - Date.parse(data.week)) / 86400e3 > STALE_DAYS) $('stale').textContent = NOTICE.stale;
layout(); place(); tell(); draw(0); await open(); document.documentElement.dataset.done = '1';
new ResizeObserver(() => { layout(); if (still.matches || !gl) requestAnimationFrame(draw); }).observe(stage);
