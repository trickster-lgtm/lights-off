import { ALL, READ, CINEMA, CITIES, EXPERT, LUX, M2, PLACES, HEAD, BETTER, times, num, level, when, darkNow, hm, expo, tone } from './lib/room.mjs';
import { address, cloudAt, read, sky, word, KEEP_MS } from './lib/sky.mjs';
import { NOTICE, SLOW_MS, STALE_DAYS, picture } from './lib/notice.mjs';
import { ask } from './wall.js';
import { ask as myroom } from './myroom.js';
let pic = null, wanted = false; // wanted: 그림이 오기 전에 벽에 걸기를 누름. 오면 바로 연다
const $ = (i) => document.getElementById(i), stage = $('stage'), cv = $('c'), still = matchMedia('(prefers-reduced-motion: reduce)'), data = document.body.dataset;
const PROJ = { name: data.name, lumen: +data.lumen };
// bright: 'AI 말대로 3,000루멘으로 바꾼다'를 누른 상태. 불은 켜 둔 채다
const on = { ceil: true, lamp: true, bright: false }, now = { ceil: LUX.ceil, lamp: LUX.lamp, lumen: PROJ.lumen, ex: 0 };
const lumen = () => (on.bright ? EXPERT : PROJ.lumen);
let fell = 0, own = null, clouds = null, city = '서울'; // own: 우리 집에서 재거나 고른 벽 밝기(럭스). fell: 진짜 등을 꺼서 몇 배 어두워졌나
try { const c = localStorage.getItem('city'); if (c in CITIES) city = c; } catch { /* 저장을 막은 브라우저 */ }

const FS = `precision highp float;
uniform vec2 R;uniform vec4 M;uniform float C,D,A,F,ceilL,lampL,rest,white,ex,T,snow;uniform vec3 P;uniform sampler2D tex;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float box(vec2 p,vec2 a,vec2 b){vec2 q=step(a,p)*step(p,b);return q.x*q.y;}
// 스탠드 갓 위아래로 퍼지는 빛. 화면 자리에서 1이 되게 바깥에서 나눠 둠(P.z)
float lampAt(vec2 p){vec2 d=(p-P.xy)/A;float r=dot(d,d);float a=max(0.,abs(d.x)-20.)/(max(0.,abs(d.y)-26.)+10.);float c=smoothstep(1.25,.15,a)*smoothstep(20.,44.,abs(d.y));float k=M.z/A;return (c*.7+.85)/(r/(k*k*1.3)+1.);}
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
const lampAt = (x, y) => { const dx = (x - G.P[0]) / G.A, dy = (y - G.P[1]) / G.A, r = dx * dx + dy * dy, S = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }; return (S(1.25, 0.15, Math.max(0, Math.abs(dx) - 20) / (Math.max(0, Math.abs(dy) - 26) + 10)) * S(20, 44, Math.abs(dy)) * 0.7 + 0.85) / (r / ((G.M[2] / G.A) ** 2 * 1.3) + 1); };
// 오늘 시각과 큰 글씨가 겹치지 않게, 글씨 두 줄이 들어갈 만큼 벽 그림을 내린다
const above = () => { const t = $('tonight'), n = parseFloat(getComputedStyle($('sub')).fontSize); return t && stage.contains(t) ? t.offsetTop + t.offsetHeight + 14 + $('head').offsetHeight + 6 + n * 2.9 + 16 : 0; };
function layout() {
  const w = stage.clientWidth, h = stage.clientHeight, k = Math.min(devicePixelRatio || 1, 2), bar = $('bar').offsetHeight, room = h - bar;
  const wide = w > h, mw = Math.min(wide ? w * 0.60 : w - 32, (room * (h < 520 ? 0.44 : wide ? 0.43 : 0.42)) * 16 / 9), mh = mw * 9 / 16, low = h < 520;
  const mx = wide ? Math.max(32, (w - mw) * 0.34) : (w - mw) / 2, my = low ? 122 : Math.max(room * 0.27, wide ? Math.min(262, room * 0.32) : 168, above()), unit = Math.max(0.62, Math.min(1.7, (room - my - mh) / (wide ? 210 : 330)));
  const floor = room - (low ? 30 : 62 * unit), tall = Math.min(74, (floor - my - mh - 110) / unit), lu = wide ? Math.min(2.3, h / 390) : unit, px = wide ? Math.min(w - 48 * lu, mx + mw + 92 * lu) : w - 44 * unit, py = floor - lu * (wide ? 150 : 156);
  cv.width = w * k; cv.height = h * k; G = { k, D: unit * k, A: lu * k, C: tall < 26 ? 0 : tall, F: floor * k, M: [mx * k, my * k, mw * k, mh * k], P: [px * k, py * k] };
  let s = 0; for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) s += lampAt((mx + mw * (i + 0.5) / 8) * k, (my + mh * (j + 0.5) / 5) * k); G.z = s / 40;
  stage.style.setProperty('--x', mx + 'px'); stage.style.setProperty('--y', my + 'px'); stage.style.setProperty('--y2', my + mh + 'px'); stage.style.setProperty('--w', mw + 'px');
  Object.assign($('lamp').style, { left: px - 32 * lu + 'px', top: py - 34 * lu + 'px', width: 64 * lu + 'px', height: Math.max(48, floor - py + 40 * lu) + 'px' });
}
// 눈이 방 밝기에 맞춰 가듯, 노출이 천천히 따라간다.
const aim = () => expo(now.ceil + now.lamp + LUX.rest, now.lumen / M2);
const goal = (k) => (own !== null ? (k === 'ceil' ? Math.max(0, own - LUX.rest) : 0) : on[k] ? LUX[k] : 0);
// 화면 밖이면 그리지 않는다. 폰이 덜 뜨거워진다
const away = (e) => { const r = e.getBoundingClientRect(); return r.bottom < 0 || r.top > innerHeight; };
let last = 0;
function draw(ms) {
  const dt = Math.min(0.1, (ms - last) / 1000 || 0), jump = still.matches || !gl; last = ms;
  for (const k of ['ceil', 'lamp']) { const to = goal(k); now[k] = jump ? to : to + (now[k] - to) * Math.exp(-dt / 0.045); }
  now.lumen = jump ? lumen() : lumen() + (now.lumen - lumen()) * Math.exp(-dt / 0.12);
  now.ex = now.ex === 0 || jump ? aim() : aim() + (now.ex - aim()) * Math.exp(-dt / 0.5);
  if (gl && !away(stage)) {
    gl.viewport(0, 0, cv.width, cv.height); const f = (n, ...v) => gl[`uniform${v.length}f`](U[n], ...v);
    f('R', cv.width, cv.height); f('M', ...G.M); f('C', G.C); f('D', G.D); f('A', G.A); f('F', G.F); f('ceilL', now.ceil); f('lampL', now.lamp); f('rest', LUX.rest); f('white', now.lumen / M2); f('ex', Math.exp(now.ex)); f('T', jump ? 3 : ms / 1000); f('snow', 1); f('P', ...G.P, G.z);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // 글씨 색은 눈이 다 맞은 뒤의 벽 밝기로 정한다. 맞춰 가는 동안의 밝기로 정하면 색이 두 번 바뀐다
  const c = goal('ceil'), l = goal('lamp'); stage.classList.toggle('night', (c * 1.06 + l * 0.8 + LUX.rest) * 0.79 * Math.exp(expo(c + l + LUX.rest, lumen() / M2)) < 0.235);
  if (!gl) { const amb = now.ceil + now.lamp + LUX.rest, v = Math.min(1, 0.79 * amb * Math.exp(now.ex)); stage.style.background = `rgb(${[1, 0.98, 0.94].map((c) => Math.round(225 * c * v ** 0.45 + 8)).join()})`; $('flat').style.opacity = Math.min(1, 1.1 - 1 / times(lumen(), amb)); }
  if (!jump && gl) requestAnimationFrame(draw);
}
const LATE = when(PROJ.lumen, Date.now()) !== null; // 다 꺼도 영화 기준에 모자란 기계는 시각이 없다
const DAY = 86400e3, evening = (d = 0) => when(PROJ.lumen, Date.now() + d * DAY, city, sky(clouds));
const next = () => { const t = evening(); return t > Date.now() ? { t, day: '오늘' } : { t: evening(1), day: '내일' }; };
// 구름 때문에 맑은 날보다 몇 분 이른가
const early = (d) => Math.round((when(PROJ.lumen, Date.now() + d * DAY, city) - evening(d)) / 60e3);
// 첫 화면의 오늘 시각과 아래 이레치. 도시나 날씨가 바뀔 때, 그리고 1분마다 다시 쓴다
let state = null, asked = 0, from = '', lines = 0;
function tonight() {
  if ($('low-at')) { $('low-at').textContent = `${hm(when(+$('low-at').dataset.min, Date.now(), city, sky(clouds)))}부터`; $('low-c').textContent = city; }
  if (!LATE) return; const now = Date.now(), dark = darkNow(PROJ.lumen, now, city, sky(clouds)), n = next(), d = n.day === '오늘' ? 0 : 1, m = early(d), c = cloudAt(clouds, n.t);
  const cloud = c === null ? '' : m > 0 ? ` 구름이 있어 맑은 날보다 ${m}분 이르다.` : c < 30 ? ' 맑은 저녁이다.' : ' 옅은 구름이라 맑은 날과 같다.';
  $('at').textContent = dark ? '지금 바로' : `${n.day} ${hm(n.t)}부터`; $('city').value = city;
  $('why-at').textContent = state === 'skyfail' ? NOTICE.skyfail : `등을 다 끄면 극장이 된다.${dark ? ` ${d ? '내일은' : '오늘 저녁은'} ${hm(n.t)}부터.` : cloud || (state ? '' : ' 맑은 날로 셈했다.')}${state ? ` ${NOTICE[state]}` : ''}`;
  if (state === 'skyfail') { const b = document.createElement('button'); b.type = 'button'; b.textContent = '다시 받기'; b.onclick = weather; $('why-at').append(' ', b); }
  document.querySelectorAll('#week li').forEach((li, i) => {
    const t = evening(i), k = new Date(t + 9 * 3600e3), q = cloudAt(clouds, t), e = early(i), [a, b, s] = li.children;
    a.textContent = `${i ? `${k.getUTCDate()}일 ${'일월화수목금토'[k.getUTCDay()]}` : '오늘'}`; b.textContent = hm(t); s.textContent = q === null ? '맑은 날이면' : `${word(q)}${e > 0 ? `, ${e}분 빠름` : ''}`;
  });
  $('sky-t').textContent = state ? NOTICE[state] : !clouds ? '맑은 날로 셈한 시각이다. 그 도시의 구름 예보를 받고 있다.' : '그 도시의 구름 예보로 셈했다. 구름이 짙을수록 이르다. 날마다 달라진다.';
  const h = $('tonight').offsetHeight; if (h !== lines) { lines = h; layout(); if (still.matches || !gl) requestAnimationFrame(draw); } // 글이 두 줄이 되면 벽 그림을 내린다
}
// 구름 예보. 세 시간 안에 받은 것이 있으면 그것을 쓴다. 늦거나 못 받으면 맑은 날로 셈하고 그렇다고 적는다

async function weather() {
  if (!LATE) return; const mine = ++asked, key = `sky-${city}`; if (from !== key) clouds = null; from = key; state = null; let fresh = false;
  try { const s = JSON.parse(localStorage.getItem(key)); if (Date.now() - s.at < KEEP_MS) { clouds = s.rows; fresh = true; } } catch { /* 받아 둔 것이 없음 */ }
  if (!fresh) {
    const late = setTimeout(() => { if (mine === asked) { state = 'skyslow'; tonight(); } }, SLOW_MS); tonight();
    try {
      const r = await fetch(address(CITIES[city]), { signal: AbortSignal.timeout(12000) }); if (!r.ok) throw new Error(r.status); const rows = read(await r.json()); if (mine !== asked) return; clouds = rows; state = null;
      try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), rows })); } catch { /* 저장을 막은 브라우저 */ }
    } catch { if (mine !== asked) return; clouds = null; state = 'skyfail'; } finally { clearTimeout(late); }
  }
  tonight(); tell();
}
const lx = (v) => (v < 10 ? v.toFixed(1).replace('.0', '') : Math.round(v));
function tell() {
  const lux = own ?? (on.ceil ? LUX.ceil : 0) + (on.lamp ? LUX.lamp : 0) + LUX.rest, x = times(lumen(), lux), dark = own === null && !on.ceil && !on.lamp, end = own !== null || dark;
  // 거실등을 끄면, 불을 켠 채 3,000루멘으로 바꾼 벽과 견준다
  const lamp = own === null && !on.ceil && on.lamp, rival = PROJ.lumen < EXPERT ? '3,000루멘에 거실등이면' : '거실등까지 켜면', film80 = `영화 기준은 ${CINEMA}배`;
  $('head').textContent = lamp && level(x) === 1 && x > times(EXPERT, ALL) ? BETTER : HEAD[level(x)];
  $('sub').textContent = fell ? `진짜 등을 끄니 적어도 ${num(fell)}배 어두워졌다\n${PROJ.lumen.toLocaleString('ko-KR')}루멘이 등을 켠 ${(Math.round(PROJ.lumen * fell / 100) * 100).toLocaleString('ko-KR')}루멘과 같다`
    : dark ? `방 빛만 셈하면 어림 ${num(x)}배, ${film80}${LATE ? '' : '\n이 밝기로는 다 꺼도 모자란다'}`
    : lamp ? `어림 ${num(x)}배. ${rival} ${num(times(Math.max(EXPERT, PROJ.lumen), ALL))}배\n${film80}` : `흰 곳이 검은 곳의 어림 ${num(x)}배${on.bright || own !== null ? `\n${film80}` : ''}`;
  $('which').textContent = on.bright ? '3,000루멘짜리로 바꾼 벽' : data.title; $('ai').hidden = !on.bright; $('from').hidden = on.bright;
  $('lx').textContent = fell ? `등을 켠 벽을 ${lx(lux * fell)}럭스로 놓고 셈한 어림` : own === null ? `벽을 ${lx(lux)}럭스로 잡은 어림` : `우리 집 벽 ${lx(own)}럭스쯤`;
  $('swap').hidden = !(on.ceil && own === null) || PROJ.lumen >= EXPERT; $('swap').textContent = on.bright ? `${PROJ.lumen.toLocaleString('ko-KR')}루멘이면` : '3,000루멘이면';
  $('real').hidden = !(on.ceil && own === null); $('go').textContent = fell ? '벽을 다시 비춘다' : own !== null ? (level(x) < 2 ? '하나 더 끄고 다시 잰다' : '다시 잰다') : on.ceil ? '거실등을 끈다' : on.lamp ? '스탠드도 끈다' : '내 벽에서 잰다';
  $('cal').hidden = !end || !LATE; $('back').hidden = own === null && on.ceil; $('back').textContent = own !== null ? '처음 거실로' : '불을 다시 켠다'; $('say').classList.toggle('end', dark && LATE); $('more').hidden = !end;
  const call = LATE && (dark || (!!fell && level(x) === 2)); $('call').hidden = !call; $('go').hidden = call && dark; $('cal').hidden ||= call && !dark; $('bar').classList.toggle('call', call); // 극장이 되면 같이 볼 사람을 부른다
  $('bar').classList.toggle('desk', end && !call && !navigator.maxTouchPoints && innerWidth > 700); // 컴퓨터로는 벽을 못 재니 달력을 앞세운다
  $('lamp').hidden = own !== null; $('lamp').setAttribute('aria-pressed', on.lamp);
}
// 첫 화면과 아래 벽은 같은 거실이라 불도 같이 켜고 끈다
const step = () => (on.ceil ? 0 : on.lamp ? 1 : 2);
const flip = (f) => { f(); tell(); if (own === null && wall.step !== step()) hang(step()); if (still.matches || !gl) requestAnimationFrame(draw); };
// 한 번 잰 벽은 이 기기에만 남긴다. 다시 열거나 다른 프로젝터를 보면 그 벽에서 시작한다
const keep = (lux) => { try { if (lux === null) localStorage.removeItem('wall'); else localStorage.setItem('wall', lux); } catch { /* 저장을 막은 브라우저 */ } };
const set = (lux) => { flip(() => { own = lux; fell = 0; on.bright = false; }); keep(lux); hang(0); stage.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' }); };
// 진짜 등이 꺼지면 켜져 있던 벽에서 그 배수만큼 어둡게 한다. 켜 둔 벽은 잰 적이 있으면 그 값, 없으면 잡은 값이다
const lights = () => (fell ? own * fell : own ?? ALL), hangHere = () => { wanted = !pic; if (!pic) $('note').textContent = NOTICE.slow; else myroom({ lumen: PROJ.lumen, name: PROJ.name, lux: lights(), img: pic }, off); };
const off = (r) => { flip(() => { own = lights() / r; fell = r; on.bright = false; }); hang(0); stage.scrollIntoView(); };
$('real').onclick = hangHere;
$('go').onclick = () => { if (fell) return hangHere(); if (own !== null || (!on.ceil && !on.lamp)) return ask(set); flip(() => { if (on.ceil) { on.ceil = false; on.bright = false; } else on.lamp = false; }); };
$('swap').onclick = () => flip(() => { on.bright = !on.bright; });
$('back').onclick = () => { if (own !== null) keep(null); flip(() => { own = null; fell = 0; on.ceil = on.lamp = true; on.bright = false; }); hang(0); };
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
  if (!LATE) return; $('city-t').textContent = city; const y = new Date(Date.now() + 9 * 3600e3).getUTCFullYear(); document.querySelectorAll('#months b').forEach((b, m) => { b.textContent = hm(when(PROJ.lumen, Date.UTC(y, m, 15, 3), city)); });
}
const move = (c) => { city = c; try { localStorage.setItem('city', c); } catch { /* 저장을 막은 브라우저 */ } place(); weather(); tonight(); tell(); };
if (LATE) { $('cities').onclick = (e) => { const c = e.target.dataset?.c; if (c) move(c); }; $('city').onchange = () => move($('city').value); }
// 우리 집 프로젝터. 이 기기에만 남기고, 다음에 첫 주소를 열면 이 기계의 오늘 시각부터 보인다
const saved = () => { try { return localStorage.getItem('mine') === data.id; } catch { return false; } };
const mine = () => { $('mine').hidden = false; $('mine').textContent = saved() ? '우리 집 프로젝터다. 다음에도 여기서 시작한다' : '우리 집 프로젝터로 둔다'; $('mine').setAttribute('aria-pressed', saved()); };
$('mine').onclick = () => { try { if (saved()) localStorage.removeItem('mine'); else localStorage.setItem('mine', data.id); } catch { $('note').textContent = '이 브라우저는 저장을 막아 두었다.'; } mine(); };

// 한 벽에 다 걸기. 벽도 그림도 눈 밝기 하나로 그려서, 불을 끄면 한꺼번에 살아난다
const wall = { step: 0 }, TINT = [1.03, 0.985, 0.9], NIGHT = [0.8, 0.92, 1.2], POW = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2);
const film = {}; // 그림을 칸 너비마다 하나씩 줄여 둔다
// 가운데쯤 밝기의 기계에 눈을 맞춘다
function band(el, hung, lux) {
  const s = { lux, to: lux, ex: 0, busy: false, last: 0 }, mid = hung.map((h) => h.w).sort((a, b) => a - b)[Math.floor(hung.length / 2)];
  function glow(ms) {
    const dt = Math.min(0.05, s.last ? (ms - s.last) / 1000 : 0), jump = still.matches || !s.ex || away(el); s.last = ms;
    s.lux = jump ? s.to : s.to + (s.lux - s.to) * Math.exp(-dt / 0.045); const want = expo(s.lux, mid); s.ex = jump ? want : want + (s.ex - want) * Math.exp(-dt / 0.5);
    const e = Math.exp(s.ex) * 0.79, blue = Math.max(0, 1 - s.lux / 8), tint = TINT.map((t, c) => t + (NIGHT[c] - t) * blue), bare = tint.map((t) => Math.round(tone(s.lux * t * e)));
    el.style.setProperty('--wall', `rgb(${bare})`); el.classList.toggle('night', tone(s.to * Math.exp(expo(s.to, mid)) * 0.79 * TINT[1]) < 125); // 글씨 색은 눈이 다 맞은 뒤의 벽으로 정한다
    for (const h of hung) {
      const f = film[h.g.canvas.width]; if (!f) continue; const o = (h.o ??= h.g.createImageData(f.width, f.height)), d = o.data, p = f.data, T = tint.map((t) => Uint8ClampedArray.from(POW, (q) => tone((s.lux * t + q * h.w) * e)));
      for (let i = 0; i < p.length; i += 4) { d[i] = T[0][p[i]]; d[i + 1] = T[1][p[i + 1]]; d[i + 2] = T[2][p[i + 2]]; d[i + 3] = 255; }
      h.g.putImageData(o, 0, 0);
    }
    if (!jump && (Math.abs(s.ex - want) > 0.004 || Math.abs(s.lux - s.to) > 0.01 * s.to)) requestAnimationFrame(glow); else s.busy = false;
  }
  return (to = s.to) => { s.to = to; if (!s.busy) { s.busy = true; s.last = 0; requestAnimationFrame(glow); } };
}
const canvases = (q) => [...document.querySelectorAll(q)].map((c) => { const l = +(c.dataset.l ?? c.parentElement.dataset.l); return { w: l / M2, l, g: c.getContext('2d') }; });
const hung = canvases('#hang canvas'), lit = band($('places'), hung, ALL);
const steps = () => (own === null ? [[PLACES[0].name, ALL, '거실등을 끈다'], [PLACES[2].name, PLACES[2].lux, '스탠드도 끈다'], [PLACES[3].name, LUX.rest, '불을 다시 켠다']] : [[`우리 집 벽, ${lx(own)}럭스쯤`, own, '다 끈다'], [PLACES[3].name, LUX.rest, '우리 집 벽으로']]);
function hang(step) {
  wall.step = step; const [name, lux, label] = steps()[step], n = hung.filter((h) => times(h.l, lux) >= READ).length;
  $('hang-t').textContent = `${name}. ${lx(lux)}럭스로 ${own !== null && !step ? '잰 벽' : '잡은 어림'}`; $('hang-n').textContent = n === hung.length ? `${n}대 모두` : `${hung.length}대 가운데 ${n}대`; $('hang-c').textContent = `영화 기준 ${CINEMA}배를 넘는 것은 ${hung.filter((h) => times(h.l, lux) >= CINEMA).length}대`; $('all').textContent = label;
  lit(lux);
}
// AI가 낮에 필요하다고 말한 밝기를 건 벽. 단추 하나로 한낮과 다 끈 밤을 오간다
const NOON_WALL = PLACES[1].lux, talk = $('said') ? band($('said'), canvases('#said canvas'), NOON_WALL) : null;
if (talk) $('dusk').onclick = () => {
  const night = $('dusk').getAttribute('aria-pressed') !== 'true', lux = night ? LUX.rest : NOON_WALL; talk(lux);
  $('dusk').setAttribute('aria-pressed', night); $('dusk').textContent = night ? '한낮으로 되돌린다' : '밤에 등을 다 끈다';
  for (const b of document.querySelectorAll('#said b[data-l]')) b.textContent = HEAD[level(times(+b.dataset.l, lux))]; for (const b of document.querySelectorAll('#said [data-x]')) b.textContent = `어림 ${num(times(+b.dataset.x, lux))}배`;
};
$('all').onclick = () => (own !== null ? hang((wall.step + 1) % 2) : flip(() => { if (on.ceil) on.ceil = on.bright = false; else if (on.lamp) on.lamp = false; else on.ceil = on.lamp = true; }));
function tiles(img) {
  for (const w of [224, 480]) { const t = document.createElement('canvas'), h = w * 9 / 16; t.width = w; t.height = h; const g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, w, h); film[w] = g.getImageData(0, 0, w, h); }
  hang(wall.step); talk?.();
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
  const img = await picture(`${data.up}forest.webp`, show, open); if (!img) return; pic = img; if (wanted) hangHere();
  layout(); try { start(img); } catch { gl = null; }
  if (!gl) { $('flat').src = img.src; $('flat').hidden = false; show('flat'); }
  tiles(img); requestAnimationFrame(draw);
}
if ((Date.now() - Date.parse(data.week)) / 86400e3 > STALE_DAYS) $('stale').textContent = NOTICE.stale;
try { const v = parseFloat(localStorage.getItem('wall')); if (v > 0) own = v; } catch { /* 저장을 막은 브라우저 */ }
layout(); place(); tell(); hang(0); draw(0); mine(); weather(); setInterval(tonight, 60e3); document.addEventListener('visibilitychange', () => { if (!document.hidden) weather(); }); await open(); document.documentElement.dataset.done = '1';
new ResizeObserver(() => { layout(); tell(); if (still.matches || !gl) requestAnimationFrame(draw); }).observe(stage);
