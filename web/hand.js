// 첫 화면. 벽 앞에 든 폰과 그 둘레로 번지는 빛을 그리고, 진짜 폰 화면을 그만큼의 빛으로 켠다
import { ALL, CINEMA, LUX, HEAD, expo, level, num, times, tone } from './lib/room.mjs';
import { SHOW, NEAR, cm, cmFor, luxAt, lumenAt, phase, round, ruler } from './lib/hand.mjs';
const $ = (i) => document.getElementById(i), box = $('hand'), still = matchMedia('(prefers-reduced-motion: reduce)'), n0 = (n) => n.toLocaleString('ko-KR');
const KNOWN = JSON.parse($('near').textContent), me = document.body.dataset, TINT = [1.03, 0.985, 0.9], NIGHT = [0.8, 0.92, 1.2]; // KNOWN: [주소, 이름, 루멘, 나온 답 수, 질문]
let d = cmFor(+me.lumen), lit = true, said = null; // d: 벽까지 몇 cm. lit: 방의 불. said: AI가 말한 밝기를 누른 상태
const now = { lux: ALL, d, ex: 0, busy: false, last: 0 }, cv = $('glow'), g = cv.getContext('2d');

const near = (l) => KNOWN.reduce((a, b) => (Math.abs(Math.log(b[2] / l)) < Math.abs(Math.log(a[2] / l)) ? b : a));
let pick = KNOWN.find((k) => k[0] === me.id);
// 벽은 정면, 폰은 그 앞에 떠 있는 뒷모습. 벽에서 뗄수록 옆으로 비켜 보이고 조금 커진다
function place() {
  const w = box.clientWidth, h = box.clientHeight, top = $('h-top').offsetTop + $('h-top').offsetHeight, low = $('h-read').offsetTop, wide = w > h && w > 700, room = Math.max(90, (wide ? h - 80 : low) - top);
  const s = Math.min(wide ? 21 : w > 600 ? 24 : 13, room * (wide ? 0.58 : 0.72) / 15), cx = wide ? w * 0.71 : w * 0.42, cy = wide ? (h - 80) * 0.47 : top + room * 0.5; const rx = wide ? cx - Math.max($('h-top').offsetLeft + $('h-top').offsetWidth, low && $('h-read').offsetLeft + $('h-read').offsetWidth) : w * 0.9; return { w, h, s, cx, cy, rx, ry: wide ? rx * 1.25 : room * 0.5 + 6 };
}
// 불을 끈 그림에서는 글자 자리로 번지는 빛을 줄여 그린다. 글자를 읽게 하려는 것이고 적힌 숫자와는 상관없다
const soft = (r) => { const t = Math.min(1, Math.max(0, (r - 0.45) / 0.55)); return t * t * (3 - 2 * t); };
// 벽에 댄 손가락의 그림자. 마디마다 굵은 선분 하나(cm). 그림자에는 폰 빛만 막히고 방의 불빛은 그대로 남는다
const HAND = [[-9, 0.6, -2.4, -0.7, 0.8], [-9.5, 2.6, -6.6, 2.1, 1.9], [-9, 0.4, -7.2, -2.4, 0.85], [-24, 9, -10.5, 3, 2.5]], DOWN = [...HAND.slice(0, 3), [-14, 22, -10.3, 3.4, 2.3]]; // 넓은 화면에서는 팔이 글자를 피해 아래로 내려간다
const away = (x, y, arm) => Math.min(...arm.map(([a, b, c, e, r]) => { const X = c - a, Y = e - b, t = Math.min(1, Math.max(0, ((x - a) * X + (y - b) * Y) / (X * X + Y * Y))); return Math.hypot(x - a - t * X, y - b - t * Y) - r; }));
function frame(ms) {
  const to = lit ? ALL : LUX.rest, dt = Math.min(0.05, now.last ? (ms - now.last) / 1000 : 0), jump = still.matches || !now.ex; now.last = ms;
  now.lux = jump ? to : to + (now.lux - to) * Math.exp(-dt / 0.045); now.d = jump ? d : d + (now.d - d) * Math.exp(-dt / 0.09);
  const peak = luxAt(now.d), want = expo(now.lux, lit ? Math.min(peak, 260) : peak * 0.8) - (lit ? 0 : 1.1); now.ex = jump ? want : want + (now.ex - want) * Math.exp(-dt / 0.5);
  const { w, h, s, cx, cy, rx, ry } = place(), more = !jump && (Math.abs(now.ex - want) > 0.004 || Math.abs(now.lux - to) > 0.01 * to || Math.abs(now.d - d) > 0.02), k = more ? 4 : w * h > 5e5 ? 3 : 2, W = Math.ceil(w / k), H = Math.ceil(h / k); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const o = g.createImageData(W, H), p = o.data, e = Math.exp(now.ex) * 0.79, blue = Math.max(0, 1 - now.lux / 8), dim = 1 - now.lux / ALL, blur = Math.min(1.3, 0.4 + 2.4 / now.d), tint = TINT.map((t, c) => t + (NIGHT[c] - t) * blue);
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) { const u = x * k - cx, v = y * k - cy, q = luxAt(now.d, u / s, v / s) * (1 - dim * soft(Math.hypot(u / rx, v / ry))) * (0.006 + 0.994 * Math.min(1, Math.max(0, 0.5 + away(u / s, v / s, w > h ? DOWN : HAND) / blur))), r = Math.random() - 0.5; for (let c = 0; c < 3; c++) p[i + c] = tone((now.lux * tint[c] + q) * e) + r; p[i + 3] = 255; }
  g.putImageData(o, 0, 0); box.style.setProperty('--wall', `rgb(${tint.map((t) => Math.round(tone(now.lux * t * e)))})`); box.classList.toggle('night', !lit);
  const big = s * (1 + now.d / 90), off = 12 * (1 - Math.exp(-now.d / 14)) * s; Object.assign($('ph').style, { width: `${7 * big}px`, height: `${15 * big}px`, left: `${cx + off}px`, top: `${cy + off * 0.16}px`, borderRadius: `${big}px` });
  if (more) requestAnimationFrame(frame); else now.busy = false;
}
const paint = () => { if (!now.busy) { now.busy = true; now.last = 0; requestAnimationFrame(frame); } };
function tell() {
  const l = said ? said.l : pick ? pick[2] : round(lumenAt(d)), x = times(l, lit ? ALL : LUX.rest), m = pick ?? near(l);
  $('h-cm').textContent = `벽에서 ${cm(d)}cm`; $('h-lm').textContent = `${ruler(d)} 떼면 ${said || pick ? '' : '어림 '}${n0(l)}루멘과 같은 빛`; $('h-see').textContent = `${lit ? '불을 켠 벽' : '불을 끈 벽'}에서 어림 ${num(x)}배, ${HEAD[level(x)]}`;
  $('h-who').textContent = said ? `${said.ai}가 낮에 보려면 필요하다고 한 밝기` : `${pick ? '' : '이 빛에 가까운 '}${m[1]}, ${n0(m[2])}루멘`;
  $('h-src').textContent = said ? `${said.week} 주 AI 답` : `AI 답 ${m[3]}개에 나옴`; $('h-src').href = `https://www.genrank.com/ko-kr/q/${said ? said.q : m[4]}`;
  $('h-d').value = d; $('h-d').setAttribute('aria-valuetext', `벽에서 ${cm(d)}cm, ${n0(l)}루멘`); $('h-go').textContent = lit ? '불을 끈다' : '불을 켠다';
  for (const b of document.querySelectorAll('#h-ai button')) b.setAttribute('aria-pressed', !!said && +b.dataset.l === said.l);
}
$('h-d').oninput = () => { d = +$('h-d').value; pick = said = null; tell(); paint(); };
$('h-go').onclick = () => { lit = !lit; tell(); paint(); };
for (const b of document.querySelectorAll('#h-ai button')) b.onclick = () => { said = { l: +b.dataset.l, week: b.dataset.week, q: b.dataset.q, ai: b.dataset.ai }; pick = null; d = cmFor(said.l); tell(); paint(); };
new ResizeObserver(paint).observe(box); tell();

// 진짜로 켜기
const el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s) e.textContent = s; return e; };
$('h-real').onclick = () => {
  const m = $('meas'), from = document.activeElement, l = said ? said.l : pick ? pick[2] : round(lumenAt(d)); let timer = 0, lock = null, press = 0;
  const close = () => { cancelAnimationFrame(timer); clearTimeout(press); lock?.release?.().catch(() => {}); lock = null; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); m.hidden = true; m.className = ''; m.replaceChildren(); m.style.background = ''; m.onpointerdown = m.onpointerup = m.onpointercancel = m.oncontextmenu = null; document.removeEventListener('keydown', esc); document.removeEventListener('visibilitychange', gone); document.body.style.overflow = ''; from?.focus(); };
  const esc = (e) => { if (e.key === 'Escape') { if (m.classList.contains('beam')) over(); else close(); } }, gone = () => { if (document.hidden && m.classList.contains('beam')) over(); };
  const show = (head, sub, body, left, right) => {
    const a = el('div'), h = el('p', 'big-t', head), t = el('div', 'two'), x = el('button', 'off', left[0]); x.type = 'button'; x.onclick = left[1]; t.append(x); if (right) { const y = el('button', 'big', right[0]); y.type = 'button'; y.onclick = right[1]; t.append(y); }
    h.tabIndex = -1; a.append(h, el('p', 'why', sub), ...body); m.className = ''; m.style.background = ''; m.replaceChildren(a, t); m.hidden = false; h.focus();
  };
  const list = (rows) => { const o = el('ol'); o.append(...rows.map((r) => el('li', '', r))); return o; };
  const first = () => show(`벽에서 ${cm(d)}cm`, `${ruler(d)} 떼면 ${n0(l)}루멘 프로젝터가 벽에 보내는 만큼의 빛이다. 그림은 안 나온다.`, [list(['화면 밝기를 끝까지 올린다.', '켠다를 누르고, 화면이 벽을 보게 돌려 가장자리를 쥔다.', '흰 장면과 검은 장면이 번갈아 나온다. 흰 장면일 때 벽에 손가락을 대면, 그 그림자가 영화의 검은색이다.', '방의 불을 켠 채 한 번, 끄고 한 번 본다.']), el('p', '', '다 보면 화면을 길게 누른다. 폰마다 화면 밝기가 달라 거리는 두 배 가까이 달라질 수 있는 어림이다.')], ['그만둔다', close], ['켠다', beam]);
  const beam = () => {
    m.className = 'beam'; const t = el('p', 'big-t', '벽으로 돌린다'), s = el('p', '', ''), b = el('button', 'off', '그만 켠다'); b.type = 'button'; b.onclick = (e) => { if (!e.detail) over(); }; m.replaceChildren(t, s, b); b.focus();
    document.documentElement.requestFullscreen?.().catch(() => {}); navigator.wakeLock?.request('screen').then((w) => { if (m.classList.contains('beam')) lock = w; else w.release(); }).catch(() => {});
    m.onpointerdown = () => { clearTimeout(press); press = setTimeout(over, SHOW.hold); }; m.onpointerup = m.onpointercancel = () => clearTimeout(press); m.oncontextmenu = (e) => e.preventDefault();
    const t0 = performance.now(); let was = '';
    const tick = (ms) => { const p = phase(ms - t0); if (p === 'end') return over(); if (p === 'wait') s.textContent = `${Math.ceil((SHOW.wait - (ms - t0)) / 1000)}`; else if (p !== was) { t.textContent = ''; s.textContent = '길게 누르면 끝난다'; m.style.background = p === 'white' ? '#fff' : '#000'; m.dataset.phase = p; if (was === 'wait') navigator.vibrate?.(60); } was = p; timer = requestAnimationFrame(tick); }; timer = requestAnimationFrame(tick);
  };
  // 본 것을 고르면 우리 집에 필요한 밝기와 다음에 할 일이 나온다
  const over = () => {
    cancelAnimationFrame(timer); clearTimeout(press); m.onpointerdown = m.onpointerup = m.onpointercancel = null; lock?.release?.().catch(() => {}); lock = null; if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    const wrap = el('div', 'saw'); for (const [s, f] of [['불을 켠 채로도 보였다', () => need(l)], ['폰 너비만큼 다가가니 보였다', () => need(round(lumenAt(NEAR)))], ['거의 붙이니 보였다', () => need(round(lumenAt(NEAR / 2)))], ['불을 끄니 보였다', dark], ['불을 꺼도 안 보였다', again]]) { if (s.includes('너비') && d <= NEAR) continue; if (s.includes('붙이') && d <= NEAR / 2 + 0.5) continue; const b = el('button', '', s); b.type = 'button'; b.onclick = f; wrap.append(b); }
    show('손가락 그림자가 언제 또렷했나', '그림자가 또렷하면 영화의 검은색도 검게 보인다.', [wrap], ['닫는다', close], ['한 번 더 켠다', beam]);
  };
  const names = (need) => { const u = el('ul'), a = KNOWN.filter((k) => k[2] >= need * 0.97).sort((x, y) => x[2] - y[2]); u.append(...a.slice(0, 4).map((k) => { const i = el('li'), b = el('a', '', `${k[1]}, ${n0(k[2])}루멘`); b.href = `${me.up}${k[0]}/`; i.append(b); return i; })); return [a.length, u]; };
  const need = (v) => { const [n, u] = names(v); show(`${n0(v)}루멘이면 켜고도 볼 만하다`, `내 눈으로 고른 어림이다. AI 답에 나온 ${KNOWN.length}대 가운데 ${n}대가 이만큼 밝다.`, [el('p', '', n > 4 ? '그 가운데 덜 밝은 것부터 네 대.' : ''), u, el('p', 'src', '출처: GenRank.com')], ['닫는다', close], ['불을 끄고 또 본다', beam]); };
  const dark = () => { const at = $('at')?.textContent, can = times(l, LUX.rest) >= CINEMA; show(can ? '더 밝은 기계를 안 사도 된다' : '불을 끄면 보인다', `${can ? `${n0(l)}루멘이라도 불을 끄면 된다.` : `다만 ${n0(l)}루멘은 다 꺼도 어림 ${num(times(l, LUX.rest))}배라 영화 기준 ${CINEMA}배에는 못 미친다.`}${at && can ? ` ${$('city').value}에서는 ${at} 이 벽이 극장이 된다(${document.querySelector('#h-who').dataset.home}).` : ''}`, [], ['닫는다', close], ['같이 볼 사람을 부른다', () => { location.href = `${me.up}letter/#p=${me.id}`; }]); };
  const again = () => show('화면이 어두웠을 수 있다', '화면 밝기를 끝까지 올리고 절전 모드를 끈다. 창으로 드는 빛이 있으면 커튼을 친다.', [], ['닫는다', close], ['한 번 더 켠다', beam]);
  const desk = () => { const i = new Image(210, 210); i.src = `${me.up}qr.svg`; i.alt = '폰으로 여는 QR 코드'; show('폰으로 찍어 연다', '벽에 대고 켜는 것은 폰이라야 한다.', [i, el('p', 'addr', location.host + location.pathname)], ['닫는다', close], ['이 화면으로 켠다', beam]); };
  document.body.style.overflow = 'hidden'; document.addEventListener('keydown', esc); document.addEventListener('visibilitychange', gone); if (matchMedia('(hover:none)').matches) first(); else desk();
};
