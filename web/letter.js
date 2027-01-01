// 불을 꺼야 읽히는 초대장. 글씨를 어두운 영화 장면으로 만들어 그 프로젝터로 벽에 비춘다.
// 등을 켠 벽에서는 벽빛에 묻히고, 등을 끄면 첫 화면과 같은 셈으로 살아난다
import { ALL, CITIES, LUX, M2, READ, expo, hm, num, tone, when } from './lib/room.mjs';
import { address, cloudAt, read, sky, word, KEEP_MS } from './lib/sky.mjs';
import { NOTICE, picture } from './lib/notice.mjs';
import { LONG, clear, date, ink, lines, pack, unpack } from './lib/letter.mjs';
import { ask as myroom } from './myroom.js';
const $ = (i) => document.getElementById(i), KNOWN = JSON.parse($('known').textContent), still = matchMedia('(prefers-reduced-motion: reduce)'), DAY = 86400e3;
const cv = $('c'), g = cv.getContext('2d'), paper = document.createElement('canvas'), pg = paper.getContext('2d', { willReadFrequently: true }); paper.width = cv.width; paper.height = cv.height;
const got = unpack(location.hash, KNOWN), broken = !got && /[?&#]t=|[?&#]c=/.test(location.hash);
let letter = got, text = false, img = null, clouds = null, on = 2, real = 0, dots = null, asked = 0; // on: 켜 둔 등의 수. real: 진짜 등을 꺼서 몇 배 어두워졌나
const LAMPS = [LUX.rest, LUX.lamp + LUX.rest, ALL], now = { lux: ALL, ex: 0, busy: false, last: 0 };

// 등을 다 끄면 글씨를 세 배 밝힌다. 눈은 글씨보다 다섯 배 밝은 장면에 맞춰 둔다. 글씨에 다 맞추면 불 꺼진 벽이 낮처럼 밝아진다
// 글씨를 쓴다. 정해진 말은 제목 글꼴, 사람이 적은 제목은 어느 글자나 있는 고딕으로
function write() {
  const W = paper.width, H = paper.height, [day, at, film, where] = lines(letter, KNOWN[letter.id][0]); pg.fillStyle = '#000'; pg.fillRect(0, 0, W, H);
  if (img) { pg.globalAlpha = 0.3; pg.drawImage(img, 0, 0, W, H); pg.globalAlpha = 1; } pg.fillStyle = '#fff'; pg.textBaseline = 'alphabetic';
  const put = (t, y, px, face) => { pg.font = `${face === 'Title' ? 900 : 700} ${px}px ${face === 'Title' ? 'Title,' : ''}"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif`; const w = pg.measureText(t).width, max = W * 0.88; if (w > max) pg.font = pg.font.replace(/[\d.]+px/, `${px * max / w}px`); pg.fillText(t, W * 0.06, H * y); };
  put(day, 0.2, H * 0.1, 'Title'); put(at, 0.45, H * 0.2, 'Title'); put(film, 0.68, H * 0.13, 'Body'); put(where, 0.88, H * 0.068, 'Body');
  dots = pg.getImageData(0, 0, W, H).data; paint();
}
const POW = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2), TINT = [1.03, 0.985, 0.9], NIGHT = [0.8, 0.92, 1.2], out = g.createImageData(cv.width, cv.height);
function frame(ms) {
  const to = LAMPS[on], l = KNOWN[letter.id][1], w = l * ink(l) / M2 * (on ? 1 : 3), dt = Math.min(0.05, now.last ? (ms - now.last) / 1000 : 0), jump = still.matches || !now.ex; now.last = ms;
  now.lux = jump ? to : to + (now.lux - to) * Math.exp(-dt / 0.045); const want = expo(now.lux, w * 5); now.ex = jump ? want : want + (now.ex - want) * Math.exp(-dt / 0.5);
  const e = Math.exp(now.ex) * 0.79, blue = Math.max(0, 1 - now.lux / 8), tint = TINT.map((t, c) => t + (NIGHT[c] - t) * blue), T = tint.map((t) => Uint8ClampedArray.from(POW, (q) => tone((now.lux * t + q * w) * e))), d = out.data;
  for (let i = 0; i < d.length; i += 4) { d[i] = T[0][dots[i]]; d[i + 1] = T[1][dots[i + 1]]; d[i + 2] = T[2][dots[i + 2]]; d[i + 3] = 255; }
  g.putImageData(out, 0, 0); document.body.style.setProperty('--wall', `rgb(${tint.map((t) => Math.round(tone(now.lux * t * e)))})`); document.body.classList.toggle('night', !on);
  if (!jump && (Math.abs(now.ex - want) > 0.004 || Math.abs(now.lux - to) > 0.01 * to)) requestAnimationFrame(frame); else now.busy = false;
}
const paint = () => { if (!now.busy) { now.busy = true; now.last = 0; requestAnimationFrame(frame); } };

function tell() {
  const l = KNOWN[letter.id][1], x = clear(l, LAMPS[on]), open = x >= READ, [day, at, film, where] = lines(letter, KNOWN[letter.id][0]);
  $('head').textContent = open ? '읽힌다' : on === 1 ? '희미하다' : '안 읽힌다';
  $('sub').textContent = open ? (real ? `진짜 등을 끄니 적어도 ${num(real)}배 어두워졌다` : '불을 끄니 벽에 글씨가 남는다') : on === 1 ? '스탠드도 끄면 읽힌다' : '불 켜진 벽빛에 글씨가 묻혔다';
  $('go').textContent = on === 2 ? '거실등을 끈다' : on === 1 ? '스탠드도 끈다' : '불을 다시 켠다'; $('real').hidden = open; $('cal').hidden = !open || letter.at < Date.now();
  $('plain').hidden = open || text; $('bar').classList.toggle('open', open); $('note').textContent = broken ? '주소가 잘려 초대장을 못 열었다. 보낸 사람에게 다시 받는다. 아래 벽은 견본이다.' : got && got.at < Date.now() - 6 * 3600e3 ? '날짜가 지난 초대장이다.' : '';
  $('said-t').hidden = !open && !text; $('r-text').classList.toggle('same', open && !text); if (open || text) { $('r-day').textContent = `${day} ${at}`; $('r-film').textContent = film; $('r-where').textContent = where; why(); }
}
function why() {
  const [name, lumen, n, q] = KNOWN[letter.id]; $('r-why').textContent = `${letter.city}에서 해가 져, 등을 다 끈 거실 벽에 ${name}(${lumen.toLocaleString('ko-KR')}루멘)로 튼 영화가 영화 기준 80배를 넘는 시각이다. 방 밝기와 하늘을 어림해 셈했다.`;
  $('r-src').textContent = `AI 답 ${n}개에 나온 프로젝터`; $('r-src').href = `https://www.genrank.com/ko-kr/q/${q}`;
}
const flip = (n) => { on = n; real = 0; tell(); paint(); };
$('go').onclick = () => flip(on ? on - 1 : 2); $('plain').onclick = () => { text = true; tell(); $('said-t').focus(); };
$('real').onclick = () => { const l = KNOWN[letter.id][1]; myroom({ lumen: l, name: KNOWN[letter.id][0], lux: ALL, img: paper, ink: ink(l) }, (r) => { flip(0); real = r; tell(); scrollTo(0, 0); }); };
$('cal').onclick = () => {
  const z = (ms) => new Date(ms).toISOString().replace(/[-:]|\.\d+/g, ''), safe = (s) => s.replace(/[\\;,]/g, '\\$&'), film = letter.film || '불 끄고 영화';
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//lights-off//ko', 'BEGIN:VEVENT', `UID:${letter.at}-letter@lights-off`, `DTSTAMP:${z(Date.now())}`, `DTSTART:${z(letter.at)}`, `DTEND:${z(letter.at + 2 * 3600e3)}`, `SUMMARY:${safe(film)}`, 'DESCRIPTION:거실등과 스탠드를 다 끈다.', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:불 끌 시간', 'TRIGGER:-PT10M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = '불-끄고-영화.ics'; a.click(); $('note').textContent = '일정 파일을 만들었다. 열면 달력에 들어간다.'; setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};

// 보내는 쪽. 고른 날 그 도시의 구름 예보로 시각을 셈해 초대장을 쓴다
const F = { id: $('f-id'), city: $('f-city'), day: $('f-day'), film: $('f-film') };
const at = (i) => { const t = when(KNOWN[F.id.value][1], Date.now() + i * DAY, F.city.value, sky(clouds)); if (i || t > Date.now()) return t; const soon = Math.ceil((Date.now() + 20 * 60e3) / 600e3) * 600e3; return new Date(soon + 9 * 3600e3).getUTCHours() >= 17 ? soon : null; }; // 오늘 벌써 어두우면 20분 뒤부터
function days() {
  const keep = F.day.value, opts = Array.from({ length: 7 }, (_, i) => [i, at(i)]).filter(([, t]) => t !== null);
  F.day.replaceChildren(...opts.map(([i, t]) => { const c = cloudAt(clouds, t); return new Option(`${i ? date(t).replace(/^\d+월 /, '') : '오늘'} ${hm(t)}${c === null ? '' : `, ${word(c)}`}`, i); })); if (opts.some(([i]) => String(i) === keep)) F.day.value = keep; draft();
}
const mine = () => ({ id: F.id.value, city: F.city.value, at: at(+F.day.value), film: F.film.value }), link = () => `${location.href.split('#')[0]}#${pack(mine())}`;
// 받은 초대장이 없을 때는 쓰고 있는 초대장이 위 벽에 그대로 보인다
function draft() { $('f-link').hidden = true; if (got) return; letter = unpack(pack(mine()), KNOWN) ?? letter; if (img !== null || dots) write(); tell(); }
async function weather() {
  const n = ++asked, city = F.city.value, key = `sky-${city}`; clouds = null; $('f-sky').textContent = NOTICE.skyslow; days(); let rows = null;
  try { const s = JSON.parse(localStorage.getItem(key)); if (Date.now() - s.at < KEEP_MS) rows = s.rows; } catch { /* 받아 둔 것이 없음 */ }
  try { if (!rows) { const r = await fetch(address(CITIES[city]), { signal: AbortSignal.timeout(12000) }); if (!r.ok) throw new Error(r.status); rows = read(await r.json()); try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), rows })); } catch { /* 저장을 막은 브라우저 */ } } } catch { rows = null; }
  if (n !== asked) return; clouds = rows; $('f-sky').textContent = rows ? '그 도시의 구름 예보로 셈한 시각이다.' : NOTICE.skyfail; days();
}
F.id.onchange = days; F.city.onchange = weather; F.day.onchange = draft; F.film.oninput = draft;
$('write').onsubmit = async (e) => {
  e.preventDefault(); const url = link(), text = '불을 꺼야 읽히는 초대장이 왔다.'; $('f-note').textContent = ''; $('f-link').hidden = false; $('f-link').href = url; $('f-link').textContent = '받는 사람이 볼 화면을 연다';
  if (navigator.share && navigator.maxTouchPoints) { try { await navigator.share({ text, url }); $('f-note').textContent = '초대장을 넘겼다.'; return; } catch (x) { if (x.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(`${text}\n${url}`); $('f-note').textContent = '초대장 주소를 복사했다. 대화창에 붙여 넣는다.'; } catch { $('f-note').textContent = '복사를 못 했다. 아래 주소를 길게 눌러 복사한다.'; $('f-link').textContent = url; }
};

try { const c = localStorage.getItem('city'), m = localStorage.getItem('mine'); if (c in CITIES) F.city.value = c; const want = new URLSearchParams(location.hash.slice(1)).get('p') ?? m; if (Object.hasOwn(KNOWN, want ?? '')) F.id.value = want; } catch { /* 저장을 막은 브라우저 */ }
F.film.maxLength = LONG; document.body.classList.toggle('draft', !got); if (!got) letter = { id: F.id.value, city: F.city.value, at: when(KNOWN[F.id.value][1], Date.now() + DAY, F.city.value), film: '' };
$('hello').textContent = got ? '그 방의 불을 끄면 읽힌다' : '같이 볼 사람에게 보낸다';
await document.fonts.load('900 40px Title', '월일요부터0123456789').catch(() => {}); write(); tell();
async function open() { const i = await picture('../forest.webp', () => {}, open); if (i) { img = i; write(); } }
addEventListener('hashchange', () => { if (/[?&#]t=/.test(location.hash)) location.reload(); }); weather(); await open(); document.documentElement.dataset.done = '1';
