// 첫 HTML. 제품마다 한 쪽이고, 결과와 표가 처음부터 들어 있어 스크립트 없이도 읽힌다
import { PLACES, READ, CINEMA, HEAD, CITIES, times, num, level, worth, when, hm } from './room.mjs';
import { QUESTIONS, swing } from './count.mjs';
import { NOTICE, fresh } from './notice.mjs';
import { SOURCE } from './sky.mjs';
import { LONG, date as dated, lines } from './letter.mjs';
import { cm, cmFor, ruler } from './hand.mjs';

const WAYS = { 'electronics-projectors-best-general': '자취방', 'portable-mini-projectors-camping-travel-ko': '캠핑과 여행', 'home-theater-projectors-ko': '홈시어터', 'budget-projectors-ko': '가성비' };
export const NAME = '불 끄고 보세요', Q = 'https://www.genrank.com/ko-kr/q/';
const day = (w) => { const [, m, d] = w.split('-').map(Number); return `${m}월 ${d}일`; };
const n0 = (n) => n.toLocaleString('ko-KR');
export const full = (p) => (p.model ? `${p.name} ${p.model}` : p.name);
const by = (D) => Object.entries(D.projectors).sort((a, b) => a[1].lumen - b[1].lumen);
export const passing = (D, lux, line = READ) => by(D).filter(([, p]) => times(p.lumen, lux) >= line).length;

// 기계들을 한 벽에 건다. 스크립트가 없으면 아래 글 세 줄로 읽는다
// 폰에서 마지막 줄이 가장 덜 비는 칸 수(셋에서 다섯)
export const columns = (n) => { const left = (c) => (n % c === 1 ? 9 : (c - (n % c)) % c); return [3, 4, 5].filter((c) => n / c <= (c > 3 ? 8 : 7)).sort((a, b) => left(a) - left(b) || a - b)[0] ?? 5; };
const hang = (D, id, up) => `<ol id="hang" style="--c:${columns(by(D).length)}">${by(D).map(([k, p]) => `<li><a href="${up}${k}/"${k === id ? ' aria-current="true"' : ''} data-l="${p.lumen}" title="${full(p)}"><canvas width="224" height="126" aria-hidden="true"></canvas><span>${n0(p.lumen)}</span><i>루멘, ${full(p)}</i></a></li>`).join('')}</ol>`;

// 그 이름이 가장 많이 나온 질문으로 잇는다
const asked = (D, k) => Q + (Object.entries(D.sum.asked[k] ?? {}).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'home-theater-projectors-ko');
const ask = (D, k) => (D.sum.named[k] ? `<small><a href="${asked(D, k)}">AI 답 ${D.sum.named[k]}개에 나옴</a></small>` : '');
const span = (s) => `${day(s.from)} 주부터 ${day(s.to)} 주까지`;
// 자료를 보여 주는 자리마다 어느 질문의 답인지와 측정 주를 붙인다
const from = (D, ask, what = '이름이 나온 곳') => `<p class="src">${what}: ${Object.entries(QUESTIONS).filter(([k]) => !ask || k === ask).map(([k, q]) => `<a href="${Q}${k}">${q}</a>`).join(', ')} 출처: GenRank.com, ${span(D.sum)}</p>`;
const table = (D, id, up) => `<table><thead><tr><th>프로젝터</th><th>밝기</th><th>거실등<small>어림</small></th><th>스탠드만<small>어림</small></th></tr></thead><tbody>${by(D).map(([k, p]) => `<tr${k === id ? ' class="on"' : ''}><th scope="row"><a href="${up}${k}/">${full(p)}</a>${ask(D, k)}</th><td>${p.src ? `<a href="${p.src}">${n0(p.lumen)}</a>` : `${n0(p.lumen)}<small>AI가 적음</small>`}</td><td>${num(times(p.lumen, PLACES[0].lux))}배</td><td>${num(times(p.lumen, PLACES[2].lux))}배</td></tr>`).join('')}</tbody></table>`;

const AI = { 'google-ai-mode': '구글 AI 모드', 'google-ai-overview': '구글 AI 개요', 'naver-ai-overview': '네이버 AI 브리핑', 'naver-ai-mode': '네이버 AI 탭', 'bing-copilot': '빙 코파일럿', 'claude-haiku-5.5': '클로드', 'gemini-3.6-flash': '제미나이' };
const ai = (m) => AI[m.split('/').at(-1)] ?? m.split('/').at(-1), amount = (d) => (d.hi > d.lo ? `${n0(d.lo)}~${n0(d.hi)}` : n0(d.lo));
// AI가 낮에 필요하다고 말한 밝기를 낮 벽에 그대로 건다
const noonWall = ({ sum: s, state }, now) => {
  const l = s.day, noon = PLACES[1].lux, off = PLACES[3].lux; if (!l.length) return '';
  const two = swing(l), low = l.filter((d) => times(d.hi, noon) < READ).length, los = [...new Set(l.map((d) => d.lo))].sort((a, b) => a - b), min = los[0], max = los.at(-1);
  const wall = (w, size) => `<canvas width="${size}" height="${size * 9 / 16}" data-l="${w}" aria-hidden="true"></canvas>`;
  return `<section id="said"><div><h2 class="q">${two ? `낮에 보려면 ${n0(two[0].lo)}안시, 한 주 뒤에는 ${n0(two[1].lo)}안시` : `낮에 보려면 몇 안시인가, AI 답은 ${n0(min)}부터 ${n0(max)}까지`}</h2>
${two ? `<p>${ai(two[0].m)}가 "${QUESTIONS[two[0].q]}"이라는 같은 질문에 두 주 연달아 한 답이다. 그 밝기를 겨울 한낮에 커튼만 친 거실 벽에 그대로 걸었다.</p>
<div class="pair">${two.map((d) => `<figure>${wall(d.lo, 480)}<figcaption><b data-l="${d.lo}">${HEAD[level(times(d.lo, noon))]}</b><span data-x="${d.lo}">어림 ${num(times(d.lo, noon))}배</span><a href="${Q}${d.q}">${day(d.week)} 주, "${d.say}"</a></figcaption></figure>`).join('')}</div>` : ''}
<p>AI 답 ${s.answers}개 가운데 낮에 보려면 얼마나 밝아야 하는지 숫자로 말한 답은 ${l.length}개고, ${n0(min)}안시부터 ${n0(max)}안시까지다. ${low ? `그 가운데 <b class="cut">${low}개</b>는 말한 대로 사서 걸어도 어림 ${READ}배 아래라 안 보인다.` : ''}</p>
<ol class="row" style="--c:${los.length > 4 ? 4 : los.length}">${los.map((v) => `<li>${wall(v, 224)}<span>${n0(v)}안시</span><small>답 ${l.filter((d) => d.lo === v).length}개</small></li>`).join('')}</ol>
<p><button type="button" class="big" id="dusk" aria-pressed="false">밤에 등을 다 끈다</button></p>
<p id="dusk-t" aria-live="polite">같은 ${n0(min)}안시도 밤에 등을 다 끄면 어림 ${num(times(min, off))}배가 되어 영화 기준 ${CINEMA}배를 넘는다. 오늘 <span id="low-c">서울</span>에서는 <b id="low-at" data-min="${min}">${hm(when(min, now))}부터</b>다.</p>
<details><summary>답 ${l.length}개가 한 말</summary><ul>${[...l].sort((a, b) => a.lo - b.lo || a.week.localeCompare(b.week)).map((d) => `<li>${amount(d)}안시: <a href="${Q}${d.q}">${ai(d.m)}, ${day(d.week)} 주</a> "${d.say}"</li>`).join('')}</ul></details>
<p class="src">낮 벽은 ${Math.round(noon)}럭스로 잡은 어림이다. 폭으로 말한 답은 적은 쪽을 걸었고, 안 보인다고 셀 때는 많은 쪽으로 셈했다. 출처: GenRank.com, ${span(s)}. ${fresh(state)}</p></div></section>`;
};

// 첫 화면. 벽 앞에 든 폰이 그 프로젝터만큼의 빛을 낸다
const hero = (D, id, { home, tonight }) => {
  const p = D.projectors[id], d = cmFor(p.lumen), two = swing(D.sum.day), x = times(p.lumen, PLACES[0].lux), far = Math.ceil(cmFor(by(D)[0][1].lumen));
  return `<section id="hand" aria-label="폰을 프로젝터로 써 보기"><canvas id="glow" aria-hidden="true"></canvas><div id="ph" aria-hidden="true"><i></i><i></i></div>
<div id="h-top"><h1 id="h-what">${home ? '폰을 벽에 대면 프로젝터가 된다' : `${p.name}, 사기 전에 폰으로 켜 본다`}</h1><p id="h-sub">그림 없이, AI가 추천한 프로젝터만큼의 빛만 우리 집 벽에 켠다.</p>${tonight}</div>
<div id="h-read"><div aria-live="polite"><p id="h-cm">벽에서 ${cm(d)}cm</p><p id="h-lm">${ruler(d)} 떼면 ${n0(p.lumen)}루멘과 같은 빛</p><p id="h-see">불을 켠 벽에서 어림 ${num(x)}배, ${HEAD[level(x)]}</p></div>
<input type="range" id="h-d" min="1.5" max="${far}" step="0.1" value="${d.toFixed(1)}" aria-label="벽에서 폰까지의 거리">
<p id="h-it"><span id="h-who" data-home="${p.name}">${full(p)}, ${n0(p.lumen)}루멘</span> <small><a id="h-src" href="${asked(D, id)}">AI 답 ${D.sum.named[id] ?? 0}개에 나옴</a>, 출처: GenRank.com</small></p>
${two ? `<p id="h-ai">같은 질문에 ${ai(two[0].m)}는 ${two.map((t, i) => `<button type="button" data-l="${t.lo}" data-week="${day(t.week)}" data-q="${t.q}" data-ai="${ai(t.m)}">${i ? '한 주 뒤 ' : ''}${n0(t.lo)}안시</button>`).join(' ')}</p>` : ''}</div>
<div id="h-bar"><button type="button" id="h-go">불을 끈다</button><button type="button" id="h-real">폰으로 벽에 켠다</button></div>
<script type="application/json" id="near">${JSON.stringify(by(D).map(([k, q]) => [k, q.name, q.lumen, D.sum.named[k] ?? 0, asked(D, k).replace(Q, '')])).replace(/</g, '\\u003c')}</script></section>`;
};

export function page(D, id, { site, version, up = '../', home = false, ask: only = null, now }) {
  const p = D.projectors[id], [ceil, , lamp, off] = PLACES, x = times(p.lumen, ceil.lux), y = times(p.lumen, lamp.lux), s = D.sum, count = by(D).length;
  const said = only ? `"${QUESTIONS[only]}"라고 물은` : '프로젝터를 물은', url = `${site}/${home ? '' : only ? `q/${only}/` : `${id}/`}`, name = full(p);
  const title = only ? `"${QUESTIONS[only]}" AI가 이름을 댄 ${count}대, 불을 켜면 보이나 | ${NAME}` : home ? `${NAME}: 폰을 벽에 대면 프로젝터가 된다` : `${name}, 우리 집 거실에서 ${when(p.lumen, now) === null ? '불을 다 끄면 보이나' : '몇 시부터 보이나'} | ${NAME}`;
  const desc = only ? `${QUESTIONS[only]} 이 질문의 AI 답 ${s.answers}개에 이름이 나온 ${count}대를 한 벽에 건다. 어림하면 거실등을 켜고 보이는 것은 ${passing(D, ceil.lux)}대, 스탠드만 켜면 ${passing(D, lamp.lux)}대다.` : `폰을 벽에서 ${cm(cmFor(p.lumen))}cm 떼고 켜면 ${name} ${n0(p.lumen)}${p.unit}만큼의 빛이다. 어림하면 거실등을 켤 때 흰 곳이 검은 곳의 ${num(x)}배, 스탠드만 켤 때 ${num(y)}배. ${when(p.lumen, now) === null ? '등을 하나씩 꺼 보고 어디까지 보이는지 확인한다.' : '프로젝터를 켰는데 벽이 뿌연 저녁, 등을 하나씩 꺼 보고 오늘 몇 시부터 극장이 되는지 본다.'}`;
  const year = new Date(now + 9 * 3600e3).getUTCFullYear(), months = when(p.lumen, now) === null ? null : Array.from({ length: 12 }, (_, m) => [m + 1, hm(when(p.lumen, Date.UTC(year, m, 15, 3)))]);
  const last = s.last.named[id] ?? 0, late = months !== null, date = (t) => { const d = new Date(t + 9 * 3600e3); return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일`; };
  const week = late ? Array.from({ length: 7 }, (_, i) => [now + i * 86400e3, hm(when(p.lumen, now + i * 86400e3))]) : [];
  // 첫 화면에서 가장 먼저 읽는 줄. 날짜와 날씨는 열 때 다시 셈한다
  const tonight = late ? `<p id="tonight"><select id="city" aria-label="도시">${Object.keys(CITIES).map((c) => `<option>${c}</option>`).join('')}</select> <b id="at">${date(now)} ${week[0][1]}부터</b> <a href="#time">이번 주</a><small><span id="why-at">등을 다 끄면 극장이 된다. 맑은 날로 셈했다.</span></small></p>` : '';
  const wall = `<section id="places"><div><${only ? 'h1' : 'h2'} class="q">${only ? QUESTIONS[only] : '다른 프로젝터도 이 벽에 건다'}</${only ? 'h1' : 'h2'}>
<p aria-live="polite"><b id="hang-n">${count}대 가운데 ${passing(D, ceil.lux)}대</b>가 보인다<small id="hang-t">${ceil.name}. ${Math.round(ceil.lux)}럭스로 잡은 어림</small><small id="hang-c">영화 기준 ${CINEMA}배를 넘는 것은 ${passing(D, ceil.lux, CINEMA)}대</small></p>${hang(D, id, up)}
<p id="off"><button type="button" class="big" id="all">거실등을 끈다</button></p>
<p>${only ? `이 질문의 AI 답에 이름이 나온 ${count}대다. ` : `AI 답에 이름이 나온 ${count}대다. `}숫자는 루멘. 흰 곳이 검은 곳의 ${READ}배를 넘으면 보인다고 셌다. 글자를 읽는 데 필요하다고 국제 표준(ISO 9241-3)이 권한 <a href="https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html">최소 차이</a>다. 영화 기준 ${CINEMA}배는 투사 화면 표준(ANSI/INFOCOMM 3M-2011)이 움직이는 영상에 정한 최소 차이다. 표준 원문은 못 보고 <a href="https://www.goosystemscanada.com/blogs/persistence_of_vision/15676469-real-contrast-ratio-vs-projector-specification-contrast-ratio">스크린 회사의 글</a>과 <a href="https://www.insightmedia.info/infocomm-issues-draft-standard-for-contrast-on-direct-view-displays-but-is-it-right/">업계 기사</a>로 확인했다.</p>
<ul>${PLACES.map((pl) => `<li>${pl.name}: ${passing(D, pl.lux)}대가 보이고, 영화 기준을 넘는 것은 ${passing(D, pl.lux, CINEMA)}대</li>`).join('')}</ul>
<p id="ways">${Object.entries({ '': '네 질문 모두', ...WAYS }).map(([k, t]) => `<a href="${up}${k && `q/${k}/`}${k ? '' : '#places'}"${k === (only ?? '') ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</p>${from(D, only)}</div></section>`;
  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${desc}"><link rel="canonical" href="${url}"><meta property="og:type" content="website"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}"><meta property="og:image" content="${site}/og/${only ?? id}.png"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#17191d"><link rel="icon" href="${up}icon.svg" type="image/svg+xml"><link rel="preload" href="${up}title.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="${up}style.css?v=${version}">${home ? `<script>try{const m=localStorage.getItem('mine');if(/^[a-z0-9-]+$/.test(m??'')&&m!=='${id}')location.replace(m+'/'+location.hash)}catch{}</script>` : ''}</head>
<body data-up="${up}" data-id="${id}" data-name="${name}" data-lumen="${p.lumen}" data-title="${full(p)}, ${n0(p.lumen)}루멘" data-week="${s.to}">
<main>
${only ? wall : hero(D, id, { home, tonight })}
<section id="stage" aria-label="프로젝터로 비춘 거실 벽">
<canvas id="c" aria-hidden="true"></canvas><img id="flat" alt="" hidden>
<h2 id="what">프로젝터는 불을 어디까지 꺼야 보이나</h2>
${only ? tonight : ''}
<div id="say"><button type="button" id="swap"${p.lumen >= 3000 ? ' hidden' : ''}>3,000루멘이면</button><button type="button" id="back" hidden>불을 다시 켠다</button><div aria-live="polite"><p id="head">${HEAD[level(x)]}</p><p id="sub">흰 곳이 검은 곳의 어림 ${num(x)}배</p></div></div>
<div id="name"><p><span id="which">${full(p)}, ${n0(p.lumen)}루멘</span><small id="from"><a href="${asked(D, id)}">AI 답 ${s.named[id] ?? 0}개에 나옴</a>, ${day(s.to)} 주까지. 출처: GenRank.com</small><small id="ai" hidden>"조명을 켜고 사용하려면 3,000 루멘 이상" <a href="${Q}home-theater-projectors-ko">네이버 AI 브리핑, 12월 20일 주</a>. 출처: GenRank.com</small><small id="lx">벽을 ${Math.round(ceil.lux)}럭스로 잡은 어림</small></p><button type="button" id="mine" hidden>우리 집 프로젝터로 둔다</button><a id="more" href="#places" hidden>다른 프로젝터도 건다</a><p id="note" role="status"></p></div>
<button type="button" id="lamp" aria-label="스탠드" aria-pressed="true"></button>
<div id="bar"><button type="button" id="real">우리 집 벽에 건다</button><button type="button" id="go">거실등을 끈다</button><button type="button" id="cal" hidden>달력에 넣는다</button><a id="call" href="${up}letter/#p=${id}" hidden>같이 볼 사람을 부른다</a></div>
</section>
${noonWall(D, now)}
${only ? '' : wall}
<section id="why"><h2>600루멘에 스탠드만 켠 벽이, 3,000루멘에 거실등을 켠 벽보다 또렷하다</h2>
<p class="vs"><span><b>어림 ${num(times(600, lamp.lux))}배</b>LG 시네빔 큐브 26년형, 스탠드만</span><span><b>어림 ${num(times(3000, ceil.lux))}배</b>LG 시네빔 HU915QE, 거실등까지</span></p>
<p>거실등까지 켠 벽이 스탠드만 켠 벽보다 다섯 배 넘게 밝으면 늘 그렇다. 여기서는 일곱 배로 잡았고, 우리 집 값은 <a href="#wall">아래에서 잰다</a>.</p>
<p>${said} AI 답 ${s.answers}개 가운데 ${s.dark}개가 어두운 방이나 커튼, 불 끄기를 말했다(밤에 보라고만 한 답은 넣지 않았다). 몇 럭스여야 하는지 말한 답은 <b>${s.lux}개</b>다.</p>
<p>${name}에서 스탠드 하나를 끄는 것은 어림잡아 <b>${n0(worth(p.lumen, lamp.lux, off.lux))}루멘</b>짜리로 바꾸는 것과 같다.</p>
${from(D, only, '답을 센 질문')}</section>
<section id="time">${months ? `<h2>이번 주 <span id="city-t">서울</span>에서 ${name}로 극장이 되는 때</h2><p id="cities">${Object.keys(CITIES).map((c, i) => `<button type="button" data-c="${c}" aria-pressed="${!i}">${c}</button>`).join('')}</p>
<ol id="week">${week.map(([t, h]) => `<li><span>${date(t)}</span><b>${h}</b><small>맑은 날</small></li>`).join('')}</ol>
<p id="sky-t">맑은 날로 셈한 시각이다. 페이지를 열면 그 도시의 구름 예보를 받아 다시 셈한다.</p><p class="src">날씨: <a href="${SOURCE}">Open-Meteo</a>(<a href="https://creativecommons.org/licenses/by/4.0/deed.ko">CC BY 4.0</a>)의 구름 예보로 셈한 어림</p>
<p><a class="big" href="${up}letter/#p=${id}">같이 볼 사람에게 초대장을 보낸다</a></p><p>불을 켠 방에서는 안 읽히고, 받은 사람이 불을 꺼야 몇 시에 무엇을 보는지 나타나는 초대장이다.</p>
<h3>한 해 동안</h3><ol id="months">${months.map(([m, t]) => `<li><span>${m}월</span><b>${t}</b></li>`).join('')}</ol><p>달마다 15일, 맑은 날, 등을 다 끄고 커튼은 안 친 거실에서 영화 기준을 넘는 때. 낮에는 <a href="https://www.sangetsu.co.jp/style/curtain_choose04.html">암막 3급</a> 커튼을 틈 없이 치면 벽이 4럭스까지 내려가 스탠드만 켠 밤보다 어둡다.</p>` : `<h2>${name}는 다 꺼도 영화 기준에 모자란다</h2><p>불을 다 끈 밤에도 어림 ${num(times(p.lumen, off.lux))}배라 영화 기준 ${CINEMA}배에 못 미친다.</p>`}</section>
<section id="wall"><h2>우리 집 벽은 몇 럭스인가</h2><p>폰을 벽에 가까이 대면 화면이 켜졌다 꺼지고, 앞 카메라가 벽이 얼마나 밝아지는지 본다. 그 차이로 방의 불빛을 셈한다. 사진은 남기지도 보내지도 않는다. 잰 값만 이 기기에 남아, 다시 열거나 다른 프로젝터를 보면 우리 집 벽에서 시작한다.</p><p><button type="button" class="big" data-measure>내 벽에서 잰다</button></p>
<p>못 재면 지금 켜 둔 것을 고른다.</p><p id="pick">${PLACES.map((pl) => `<button type="button" data-lux="${pl.lux}">${pl.pick}</button>`).join('')}</p></section>
<section id="list"><h2>AI가 이름을 댄 ${count}대</h2>${from(D, only)}${table(D, id, up)}
<p>${last ? `${day(s.to)} 주 답 ${s.last.answers}개 가운데 ${last}개에 ${name} 이름이 나왔다.` : NOTICE.empty} 많이 나왔다고 좋은 제품이라는 뜻은 아니다. 밝기는 제조사 쪽에 적힌 값이고, "AI가 적음"이라고 단 것은 제조사 쪽에서 못 찾아 AI 답에 나온 값을 썼다.</p>
<h3>AI에게 물은 말</h3><ul id="qs">${Object.entries(QUESTIONS).map(([k, q]) => `<li><a href="${Q}${k}">${q}</a></li>`).join('')}</ul></section>
<footer><p>출처: GenRank.com. <a href="${Q}${only ?? 'home-theater-projectors-ko'}">${span(s)} AI 답 ${s.answers}개</a>. ${fresh(D.state)} <span id="stale"></span></p>
<p>몇 배인지는 (기계 빛 + 방 빛) 나누기 방 빛이다. 기계 빛은 루멘을 100인치 화면 넓이 ${2.757}㎡로 나눈 값이다. 방 빛은 거실등 ${Math.round(ceil.lux)}, 한낮 커튼 ${Math.round(PLACES[1].lux)}, 스탠드 ${Math.round(lamp.lux)}, 다 끈 밤 ${off.lux}럭스로 잡은 어림이라 집마다 다르다. ${CINEMA}배를 넘으면 극장이 된다고 적었다.</p>
<p>배수는 방 빛만 셈한 값이다. 기계가 내는 검은빛과 벽에서 되비치는 빛은 넣지 않아, 다 끈 방의 실제 배수는 이보다 낮다. 코드와 그림은 생성형 AI Claude로 만들었다. <a href="${up}demo.mp4">영상으로 보기</a></p></footer>
</main>
<div id="meas" role="dialog" aria-modal="true" aria-label="내 벽 재기" hidden></div>
${only ? '' : `<script type="module" src="${up}hand.js?v=${version}"></script>`}<script type="module" src="${up}app.js?v=${version}"></script></body></html>`;
}

// 불을 꺼야 읽히는 초대장을 쓰고 받는 쪽. 다 꺼도 영화 기준에 모자란 기계는 부를 시각이 없어 뺀다
export function letterPage(D, { site, version, now }) {
  const s = D.sum, known = Object.fromEntries(by(D).filter(([, p]) => when(p.lumen, now) !== null).map(([k, p]) => [k, [p.name, p.lumen, s.named[k] ?? 0, asked(D, k).replace(Q, '')]])), first = 'cube26', t = when(D.projectors[first].lumen, now + 86400e3), [d, at, film, where] = lines({ city: '서울', at: t, film: '' }, D.projectors[first].name);
  const title = `불을 꺼야 읽히는 초대장 | ${NAME}`, desc = '같이 영화 볼 사람에게 보낸다. 불 켜진 방에서는 벽빛에 묻혀 안 읽히고, 그 방의 불을 끄면 몇 시에 무엇을 보는지 나타난다.', url = `${site}/letter/`;
  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${desc}"><link rel="canonical" href="${url}"><meta property="og:type" content="website"><meta property="og:title" content="불을 꺼야 읽히는 초대장"><meta property="og:description" content="불 켜진 방에서는 안 읽힌다. 그 방의 불을 끄고 연다."><meta property="og:url" content="${url}"><meta property="og:image" content="${site}/og/letter.png"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#17191d"><link rel="icon" href="../icon.svg" type="image/svg+xml"><link rel="preload" href="../title.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="../style.css?v=${version}"><link rel="stylesheet" href="../letter.css?v=${version}"></head>
<body>
<main>
<section id="letter" aria-label="벽에 비춘 초대장">
<h1>불을 꺼야 읽히는 초대장</h1><p id="hello">같이 볼 사람에게 보낸다</p>
<div aria-live="polite"><p id="head">안 읽힌다</p><p id="sub">불 켜진 벽빛에 글씨가 묻혔다</p></div>
<canvas id="c" width="720" height="405" aria-hidden="true"></canvas>
<p id="note" role="status"></p><button type="button" id="plain">불을 못 끄는 곳이면 글로 읽는다</button>
<div id="said-t" tabindex="-1" hidden><p id="r-text"><b id="r-day">${d} ${at}</b><b id="r-film">${film}</b><span id="r-where">${where}</span></p><p id="r-why"></p><p class="src"><a id="r-src" href="${asked(D, first)}">AI 답 ${s.named[first]}개에 나온 프로젝터</a>, ${span(s)}. 출처: GenRank.com</p><p><a id="r-make" href="#make">나도 초대장을 쓴다</a></p></div>
<div id="bar"><button type="button" id="real">우리 집 벽에 건다</button><button type="button" id="go">거실등을 끈다</button><button type="button" id="cal" hidden>달력에 넣는다</button></div>
</section>
<section id="make"><h2>초대장을 쓴다</h2>
<form id="write"><label>무엇을 보나<input id="f-film" type="text" maxlength="${LONG}" placeholder="불 끄고 영화" autocomplete="off"></label>
<label>언제<select id="f-day"><option value="1">${dated(t)} ${hm(t)}</option></select></label>
<label>어디서<select id="f-city">${Object.keys(CITIES).map((c) => `<option>${c}</option>`).join('')}</select></label>
<label>무엇으로<select id="f-id">${Object.entries(known).map(([k, p]) => `<option value="${k}"${k === first ? ' selected' : ''}>${p[0]}, ${n0(p[1])}루멘</option>`).join('')}</select></label>
<p id="f-sky">맑은 날로 셈한 시각이다.</p>
<button class="big">초대장을 보낸다</button><p id="f-note" role="status"></p><a id="f-link" href="./" hidden>받는 사람이 볼 화면을 연다</a></form>
<p>시각은 그 도시에서 등을 다 끄면 그 프로젝터로 영화 기준 ${CINEMA}배를 넘는 때다. 프로젝터는 AI 답에 이름이 나온 ${Object.keys(known).length}대다. 적은 제목과 시각은 주소 뒤쪽에만 들어 있고 서버로 가지 않는다.</p>
${from(D, null)}</section>
<footer><p>출처: GenRank.com. 날씨: <a href="${SOURCE}">Open-Meteo</a>(<a href="https://creativecommons.org/licenses/by/4.0/deed.ko">CC BY 4.0</a>). <a href="../">${NAME} 처음 화면</a></p></footer>
</main>
<div id="meas" role="dialog" aria-modal="true" aria-label="우리 집 벽에 건다" hidden></div>
<script type="application/json" id="known">${JSON.stringify(known).replace(/</g, '\\u003c')}</script>
<script type="module" src="../letter.js?v=${version}"></script></body></html>`;
}
