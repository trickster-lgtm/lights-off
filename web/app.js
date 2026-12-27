import { READ, LUX, M2, PLACES, HEAD, times, num, level, worth, when, hm } from './lib/room.mjs';
import { NOTICE, STALE_DAYS, picture } from './lib/notice.mjs';
import { ask } from './wall.js';
const $ = (i) => document.getElementById(i), stage = $('stage'), cv = $('c'), still = matchMedia('(prefers-reduced-motion: reduce)'), data = document.body.dataset;
const PROJ = { name: data.name, lumen: +data.lumen, m2: M2 };
const on = { ceil: true, lamp: true }, now = { ceil: LUX.ceil, lamp: LUX.lamp };
let own = null, city = '서울'; // own: 우리 집에서 재거나 고른 벽 밝기(럭스)
try { city = localStorage.getItem('city') || city; } catch { /* 저장을 막은 브라우저 */ }

const FS = `precision highp float;
uniform vec2 R,O;uniform vec4 M;uniform float C,D,A,W,F,ceilL,lampL,rest,white,ex,T,snow;uniform vec3 P;uniform sampler2D tex;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float box(vec2 p,vec2 a,vec2 b){vec2 q=step(a,p)*step(p,b);return q.x*q.y;}
// 스탠드 갓 위아래로 퍼지는 빛. 화면 자리에서 1이 되게 바깥에서 나눠 둠(P.z)
float lampAt(vec2 p){vec2 d=(p-P.xy)/A;float r=dot(d,d);float a=max(0.,abs(d.x)-20.)/(max(0.,abs(d.y)-26.)+10.);float c=smoothstep(1.25,.15,a)*smoothstep(20.,44.,abs(d.y));return (c*.75+.55)/(r/W+1.);}
// 등 바로 둘레가 하얗게 날아가지 않게 누름
float soft(float q){return q*1.17/(1.+q/6.);}
void main(){vec2 p=vec2(gl_FragCoord.x-O.x,R.y-gl_FragCoord.y+O.y);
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

let gl, U = {}, G = [];
const lampAt = (g, x, y) => { const dx = (x - g.P[0]) / g.A, dy = (y - g.P[1]) / g.A, r = dx * dx + dy * dy, S = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }; return (S(1.25, 0.15, Math.max(0, Math.abs(dx) - 20) / (Math.max(0, Math.abs(dy) - 26) + 10)) * S(20, 44, Math.abs(dy)) * 0.75 + 0.55) / (r / g.W + 1); };
// 방 둘: 0은 AI 말대로 3,000루멘에 불을 켠 벽, 1은 고른 프로젝터의 벽. 누운 화면은 옆으로, 선 화면은 위아래로 놓는다
function layout() {
  const w = stage.clientWidth, h = stage.clientHeight, k = Math.min(devicePixelRatio || 1, 2), H = h - $('bar').offsetHeight, wide = w > h, low = h < 520, big = !wide && w >= 600;
  let mh, box;
  if (wide) {
    const rw = w / 2, top = low ? 84 : 168, under = low ? 46 : 66, base = low ? 0 : 96; mh = Math.min(rw * (low ? 0.62 : 0.72) * 9 / 16, H - top - under - base);
    const my = top + Math.max(0, H - top - under - base - mh) * 0.45, mx = Math.max(16, rw * 0.075); box = [0, rw].map((x) => ({ x, y: 0, w: rw, h: H, mx, my }));
  } else {
    const ta = big ? 134 : 98, ua = big ? 46 : 38, tb = big ? 176 : 122, ub = big ? 190 : 118; mh = Math.min((w - 32) * 9 / 16, (H - ta - ua - tb - ub) / 2);
    const free = Math.max(0, H - ta - ua - tb - ub - 2 * mh), mx = big ? (w - mh * 16 / 9) / 2 : 16, ha = ta + mh + ua + free * 0.25; box = [{ x: 0, y: 0, w, h: ha, mx, my: ta + free * 0.15 }, { x: 0, y: ha, w, h: H - ha, mx, my: tb + free * 0.2 }];
  }
  const mw = mh * 16 / 9; cv.width = w * k; cv.height = h * k;
  G = box.map((b, i) => {
    const room = b.h - b.my - mh, lone = !wide && !i, floor = b.h - (lone ? 8 : low ? 16 : wide ? 54 : big ? 34 : 16), unit = Math.max(0.5, Math.min(1.5, room / 210)), lu = wide ? Math.min(1.9, b.h / 430) : Math.min(1.6, (floor - b.my - mh - 8) / 190), tall = Math.min(74, (floor - b.my - mh - (low ? 60 : 70)) / unit);
    const px = lone ? b.w + 400 : wide ? Math.min(b.w - 40 * lu, b.mx + mw + 58 * lu) : b.w - 38 * lu, py = floor - lu * 154;
    const g = { D: unit * k, A: lu * k, C: tall < 22 ? 0 : tall, F: floor * k, M: [b.mx * k, b.my * k, mw * k, mh * k], P: [px * k, py * k], R: [b.w * k, b.h * k], O: [b.x * k, (h - b.y - b.h) * k], W: Math.max(30000, (1.15 * b.w / lu) ** 2), lone };
    let s = 0; for (let x = 0; x < 8; x++) for (let y = 0; y < 5; y++) s += lampAt(g, g.M[0] + g.M[2] * (x + 0.5) / 8, g.M[1] + g.M[3] * (y + 0.5) / 5); g.z = s / 40;
    for (const [n, v] of Object.entries({ x: b.x + b.mx, y: b.y + b.my, y2: b.y + b.my + mh, w: mw, r: b.x + b.w - 14 })) stage.style.setProperty(`--${'ab'[i]}${n}`, v + 'px');
    if (i) Object.assign($('lamp').style, { left: b.x + px - 32 * lu + 'px', top: b.y + py - 34 * lu + 'px', width: 64 * lu + 'px', height: Math.max(48, floor - py + 40 * lu) + 'px' });
    return g;
  });
}
// 방마다 눈이 그 밝기에 맞춰 가듯, 노출이 천천히 따라간다
const EXPERT = 3000, ALL = LUX.ceil + LUX.lamp + LUX.rest, eyes = [0, 0], lit = { ceil: ALL - LUX.rest };
const aim = (amb, lumen) => Math.log(0.66 / Math.max(amb * 0.79, 0.085 * lumen / M2));
let last = 0;
function draw(ms) {
  const dt = Math.min(0.1, (ms - last) / 1000 || 0), jump = still.matches || !gl; last = ms;
  const ease = (from, to, t) => (jump ? to : to + (from - to) * Math.exp(-dt / t)), mine = own === null ? null : Math.max(0, own - LUX.rest);
  now.ceil = ease(now.ceil, mine ?? (on.ceil ? LUX.ceil : 0), 0.045); now.lamp = ease(now.lamp, mine === null && on.lamp ? LUX.lamp : 0, 0.045); lit.ceil = ease(lit.ceil, mine ?? ALL - LUX.rest, 0.045);
  const rooms = [G[0].lone || mine !== null ? { c: lit.ceil, l: 0, w: EXPERT } : { c: lit.ceil - LUX.lamp, l: LUX.lamp, w: EXPERT }, { c: now.ceil, l: now.lamp, w: PROJ.lumen }];
  rooms.forEach((q, i) => {
    const g = G[i], amb = q.c + q.l + LUX.rest, to = aim(amb, q.w); eyes[i] = eyes[i] === 0 ? to : ease(eyes[i], to, 0.75);
    if (gl) {
      gl.viewport(...g.O, ...g.R); const f = (n, ...v) => gl[`uniform${v.length}f`](U[n], ...v);
      f('R', ...g.R); f('O', ...g.O); f('M', ...g.M); f('C', g.C); f('D', g.D); f('A', g.A); f('W', g.W); f('F', g.F); f('ceilL', q.c); f('lampL', q.l); f('rest', LUX.rest); f('white', q.w / M2); f('ex', Math.exp(eyes[i])); f('T', jump ? 3 : ms / 1000 + (i ? 0 : 40)); f('snow', 1); f('P', ...g.P, g.z);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    } else {
      const v = Math.min(1, 0.79 * amb * Math.exp(eyes[i])); stage.style.setProperty(`--wall${i}`, `rgb(${[1, 0.98, 0.94].map((c) => Math.round(225 * c * v ** 0.45 + 8)).join()})`); $(i ? 'flat' : 'flat0').style.opacity = Math.min(1, 1.1 - 1 / times(q.w, amb));
    }
    const night = (q.c * 1.06 + q.l * 0.8 + LUX.rest) * 0.79 * Math.exp(eyes[i]) < 0.235; for (const e of i ? [$('say'), $('name'), $('lamp')] : [$('what'), $('ai'), $('aix')]) e.classList.toggle('night', night);
  });
  if (!jump) requestAnimationFrame(draw);
}
const next = () => { const t = when(PROJ.lumen, Date.now(), city); return t > Date.now() ? { t, day: '오늘' } : { t: when(PROJ.lumen, Date.now() + 86400e3, city), day: '내일' }; };
const today = () => hm(when(PROJ.lumen, Date.now(), city));
const lx = (v) => (v < 10 ? v.toFixed(1).replace('.0', '') : Math.round(v));
const versus = (x, a) => (x > a * 1.1 ? '3,000루멘 벽보다 또렷하다' : x < a * 0.9 ? '3,000루멘 벽보다 흐리다' : '3,000루멘 벽과 비슷하다');
function tell() {
  const lux = own ?? (on.ceil ? LUX.ceil : 0) + (on.lamp ? LUX.lamp : 0) + LUX.rest, x = times(PROJ.lumen, lux), a = times(EXPERT, own ?? ALL), dark = own === null && !on.ceil && !on.lamp, end = own !== null || dark;
  $('head').textContent = HEAD[level(x)];
  $('sub').textContent = dark ? `스탠드를 끈 것이 어림 ${worth(PROJ.lumen, LUX.lamp + LUX.rest, LUX.rest).toLocaleString('ko-KR')}루멘짜리와 같다\n${city}에서는 오늘 ${today()}쯤부터 이렇다` : `흰 곳이 검은 곳의 어림 ${num(x)}배${level(x) ? '다' : '뿐이다'}\n${versus(x, a)}`;
  $('aix').textContent = own === null ? `3,000루멘, 거실등을 켠 채. 어림 ${num(a)}배` : `3,000루멘, 우리 집 벽에서. 어림 ${num(a)}배`;
  $('lx').textContent = own === null ? `벽을 ${lx(lux)}럭스로 잡은 어림` : `우리 집 벽 ${lx(own)}럭스쯤`;
  $('go').textContent = own !== null ? (level(x) < 2 ? '하나 더 끄고 다시 잰다' : '다시 잰다') : on.ceil ? '아래 벽의 거실등을 끈다' : on.lamp ? '스탠드도 끈다' : '내 벽에서 잰다';
  if (own === null && on.ceil && innerWidth > innerHeight) $('go').textContent = '오른쪽 벽의 거실등을 끈다';
  $('cal').hidden = !end; $('back').hidden = !end; $('back').textContent = own !== null ? '처음 거실로' : '불을 다시 켠다';
  $('bar').classList.toggle('desk', end && !navigator.maxTouchPoints && innerWidth > 700); // 컴퓨터로는 벽을 못 재니 달력을 앞세운다
  $('lamp').hidden = own !== null; $('lamp').setAttribute('aria-pressed', on.lamp);
}
const flip = (f) => { f(); tell(); if (still.matches || !gl) requestAnimationFrame(draw); };
// 한 번 잰 벽은 이 기기에만 남긴다. 다시 열거나 다른 프로젝터를 보면 그 벽에서 시작한다
const keep = (lux) => { try { if (lux === null) localStorage.removeItem('wall'); else localStorage.setItem('wall', lux); } catch { /* 저장을 막은 브라우저 */ } };
function mine() {
  const list = [...document.querySelectorAll('.place:not(#mine)')]; let sec = $('mine'); if (own === null) { sec?.remove(); return; }
  if (!sec) { sec = list.at(-1).cloneNode(true); sec.id = 'mine'; list[0].before(sec); }
  sec.dataset.lux = own; sec.querySelector('h3').textContent = `우리 집 벽, ${lx(own)}럭스쯤`; let n = 0; const as = [...sec.querySelectorAll('a')];
  for (const a of as) { const x = times(+a.dataset.l, own); if (x >= READ) n++; a.querySelector('i').textContent = `${a.title} ${num(x)}배`; }
  sec.querySelector('b').textContent = `${as.length}대 가운데 ${n}대`; if (pic) tiles(pic, [sec]);
}
const set = (lux) => { flip(() => { own = lux; }); keep(lux); mine(); scrollTo({ top: 0, behavior: still.matches ? 'auto' : 'smooth' }); };
$('go').onclick = () => { if (own !== null || (!on.ceil && !on.lamp)) return ask(set); flip(() => { if (on.ceil) on.ceil = false; else on.lamp = false; }); };
$('back').onclick = () => { if (own !== null) keep(null); flip(() => { own = null; on.ceil = on.lamp = true; }); mine(); };
$('lamp').onclick = () => flip(() => { on.lamp = !on.lamp; });
document.querySelector('[data-measure]').onclick = () => ask(set);
for (const b of document.querySelectorAll('#pick button')) b.onclick = () => set(+b.dataset.lux);

// 오늘 그 시각을 달력 파일로. 10분 앞서 알린다
$('cal').onclick = () => {
  const { t } = next(), z = (ms) => new Date(ms).toISOString().replace(/[-:]|\.\d+/g, '');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//lights-off//ko', 'BEGIN:VEVENT', `UID:${t}@lights-off`, `DTSTAMP:${z(Date.now())}`, `DTSTART:${z(t)}`, `DTEND:${z(t + 2 * 3600e3)}`, 'SUMMARY:불 끄고 영화', `DESCRIPTION:${PROJ.name}. 거실등과 스탠드를 다 끈다.\\n${location.href.split('#')[0]}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:불 끌 시간', 'TRIGGER:-PT10M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = '불-끄고-영화.ics'; a.click(); $('note').textContent = `${next().day} ${hm(t)} 일정 파일을 만들었다. 열면 달력에 들어간다.`; setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};

function place() {
  for (const b of document.querySelectorAll('#cities button')) b.setAttribute('aria-pressed', b.dataset.c === city);
  $('city-t').textContent = city; const y = new Date(Date.now() + 9 * 3600e3).getUTCFullYear(); document.querySelectorAll('#months b').forEach((b, m) => { b.textContent = hm(when(PROJ.lumen, Date.UTC(y, m, 15, 3), city)); });
}
$('cities').onclick = (e) => { const c = e.target.dataset?.c; if (!c) return; city = c; try { localStorage.setItem('city', c); } catch { /* 저장을 막은 브라우저 */ } place(); tell(); };

// 작은 벽들. 같은 그림에 그 불빛과 그 기계 빛을 더해 그린다
let pic = null;
function tiles(img, secs = document.querySelectorAll('.place')) {
  pic = img;
  const t = document.createElement('canvas'); t.width = 96; t.height = 54; const g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, 96, 54); const s = g.getImageData(0, 0, 96, 54).data, lin = Float32Array.from(s, (v) => (v / 255) ** 2.2);
  for (const sec of secs) { const lux = +sec.dataset.lux; for (const a of sec.querySelectorAll('a')) {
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
  for (const n of ['R', 'O', 'W', 'M', 'C', 'D', 'A', 'F', 'ceilL', 'lampL', 'rest', 'white', 'ex', 'T', 'snow', 'P', 'tex']) U[n] = gl.getUniformLocation(pr, n);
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
  if (!gl) { for (const e of [$('flat'), $('flat0')]) { e.src = img.src; e.hidden = false; } show('flat'); }
  tiles(img); requestAnimationFrame(draw);
}
if ((Date.now() - Date.parse(data.week)) / 86400e3 > STALE_DAYS) $('stale').textContent = NOTICE.stale;
try { const v = parseFloat(localStorage.getItem('wall')); if (v > 0) own = v; } catch { /* 저장을 막은 브라우저 */ }
layout(); place(); tell(); mine(); draw(0); await open(); document.documentElement.dataset.done = '1';
new ResizeObserver(() => { layout(); tell(); if (still.matches || !gl) requestAnimationFrame(draw); }).observe(stage);
