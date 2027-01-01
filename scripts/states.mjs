// 그림이 늦을 때, 못 받을 때, 끊겼을 때와 카메라를 못 쓸 때 화면에 무슨 말이 나오는지 크롬으로 본다. CHROME=<크롬 위치> npm run states
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { openChrome } from './chrome.mjs';
import { NOTICE } from '../lib/notice.mjs';
import { PHONE, lit, share } from '../lib/light.mjs';
import { pack, unpack } from '../lib/letter.mjs';

let mode = 'slow', wx = 'ok', send = () => {}; // send를 부르면 붙들고 있던 날씨를 보낸다
const seoul = (d, h) => new Date(Date.now() + 9 * 3600e3 + d * 86400e3).toISOString().slice(0, 10) + `T${String(h).padStart(2, '0')}:00`;
// 가짜 구름 예보. 오늘은 맑고 내일부터 하늘이 다 덮인다
const rows = () => ({ hourly: { time: Array.from({ length: 192 }, (_, i) => seoul(Math.floor(i / 24), i % 24)), cloud_cover: Array.from({ length: 192 }, (_, i) => (i < 24 ? 0 : 100)) } });
const TYPE = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const server = createServer(async (q, a) => {
  const p = new URL(q.url, 'http://x').pathname, f = p.endsWith('/') ? `${p}index.html` : p;
  if (f === '/wx') { if (wx === 'slow') await new Promise((r) => { send = r; }); if (wx === 'fail') a.writeHead(500).end(); else a.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(rows())); return; }
  if (f === '/forest.webp') { if (mode === 'slow') await new Promise((r) => setTimeout(r, 7000)); if (mode === 'fail') { a.writeHead(500).end(); return; } }
  const body = await readFile(`dist${f}`).catch(() => null);
  if (!body) a.writeHead(404).end(); else a.writeHead(200, { 'content-type': TYPE[path.extname(f)] ?? 'text/plain', 'cache-control': 'no-store' }).end(body);
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const url = `http://127.0.0.1:${server.address().port}/`, c = await openChrome(), wait = (t) => new Promise((r) => setTimeout(r, t));
const until = async (id, want) => { for (let i = 0; i < 150; i++) { if (want(await c.evaluate(`document.getElementById('${id}')?.textContent ?? ''`))) return; await wait(100); } throw new Error(`${id}가 15초 안에 안 바뀜`); };
const text = (id) => c.evaluate(`document.getElementById('${id}').textContent`), click = (s) => c.evaluate(`document.querySelector(${JSON.stringify(s)}).click()`);
const L = lit(1), glow = Math.PI * PHONE.nits * share(L.phone, L.dy);
// 폰 화면의 깜박임에 따라 벽이 밝아지는 가짜 카메라. room은 방 밝기(럭스), 0이면 허용을 거절한 것
const camera = `(()=>{window.room=0;const un=(g)=>{const v=g/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:async()=>{if(!window.room)throw new DOMException('no','NotAllowedError');const k=document.createElement('canvas');k.width=640;k.height=480;const g=k.getContext('2d'),past=[],box=document.getElementById('meas');setInterval(()=>{const now=performance.now();past.push([now,box.classList.contains('lit')?un(+(box.style.background.match(/\\d+/)||[0])[0]):0]);while(past.length>2&&past[1][0]<now-120)past.shift();const y=Math.round(255*Math.min(1,(window.room*${1 - share()}+${glow}*past[0][1])/(window.room*3+${glow}*.6))**(1/2.2));g.fillStyle='rgb('+y+','+y+','+y+')';g.fillRect(0,0,640,480)},25);return k.captureStream(30)}}})})()`;
// 진짜 등 스위치를 흉내 낸 카메라. window.wall이 방 밝기고, 노출이 늦게 따라온다
const SWITCH = `(()=>{window.wall=.001;let E=0,L=0,p=performance.now();const k=document.createElement('canvas');k.width=320;k.height=240;const g=k.getContext('2d');const draw=()=>{const t=performance.now(),d=t-p;p=t;L=window.wall+(L-window.wall)*Math.exp(-d/20);const w=Math.min(20,2.1/L);E=E?E+(w-E)*(1-Math.exp(-d/600)):w;for(let i=0;i<192;i++){const y=Math.round(255*Math.min(1,L*.42*E*(.2+.6*((i*7919%97)/97)))**(1/2.2));g.fillStyle='rgb('+y+','+y+','+y+')';g.fillRect(i%16*20,(i>>4)*20,20,20)}};draw();setInterval(draw,25);navigator.mediaDevices.getUserMedia=async()=>k.captureStream(30)})()`;
try {
  await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true, screenWidth: 390, screenHeight: 844 });
  await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); await c.send('Page.addScriptToEvaluateOnNewDocument', { source: camera });
  await c.send('Page.addScriptToEvaluateOnNewDocument', { source: `{const f=window.fetch;window.asked=[];window.fetch=(u,o)=>{if(!String(u).includes('open-meteo'))return f(u,o);window.asked.push(String(u));return f(location.origin+'/wx',o)}}` });
  await c.goto('about:blank'); c.goto(url).catch(() => {}); await until('note', (t) => t === NOTICE.slow); assert.equal(await text('head'), '안 보인다'); await click('#swap'); assert.match(await text('sub'), /10배/); assert.equal(await text('head'), '보이지만 흐리다'); assert.match(await text('which'), /3,000루멘짜리/); await click('#swap'); assert.match(await text('sub'), /2\.9배/); await click('#swap'); await click('#go'); assert.match(await text('which'), /600루멘/); assert.match(await text('sub'), /15배/); assert.equal(await text('head'), '더 또렷하다'); assert.equal(await text('hang-n'), '25대 모두'); await until('note', (t) => t === ''); console.log('늦을 때: 알리고, 단추는 눌리고, 오면 지움');
  mode = 'fail'; await c.goto('about:blank'); await c.goto(url); await until('note', (t) => t.startsWith(NOTICE.failed)); await click('#go'); await click('#go'); assert.equal(await text('head'), '극장이 된다'); assert.match(await text('hang-t'), /다 끈 채/); await click('#all'); assert.equal(await text('head'), '안 보인다'); await click('#all'); await click('#all'); assert.equal(await text('head'), '극장이 된다'); console.log('못 받을 때: 알리고, 글과 단추는 그대로 됨');
  mode = 'ok'; await click('#note button'); await until('note', (t) => t === ''); console.log('다시 받기: 됨');
  await click('#go'); assert.ok(await c.evaluate('!document.getElementById("meas").hidden')); await click('#meas .big'); await wait(400); assert.equal(await c.evaluate('document.querySelector(".why").textContent'), NOTICE.denied); console.log('카메라를 거절했을 때: 알리고 다시 잴 수 있음');
  // 폰으로 벽에 켜기: 거리와 밝기, 켜고 끄기, 본 것을 고르면 나오는 답
  await c.evaluate('document.querySelector("#meas .off").click()'); assert.match(await text('h-lm'), /폰 길이만큼 떼면 600루멘과 같은 빛/); await click('#h-go'); assert.match(await text('h-see'), /^불을 끈 벽에서.+극장이 된다$/); await click('#h-go'); assert.match(await text('h-see'), /안 보인다$/);
  const big = () => c.evaluate('document.querySelector("#meas .big-t").textContent'), esc = `document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))`; await click('#h-ai button'); assert.match(await text('h-lm'), /폰 너비의 반만큼 떼면 3,000루멘/); await click('#h-real'); assert.equal(await big(), '벽에서 4cm'); await click('#meas .big'); await until('meas', (t) => t.includes('벽으로 돌린다'));
  const seen2 = new Set(); for (let i = 0; i < 120 && seen2.size < 2; i++) { const p = await c.evaluate('document.getElementById("meas").dataset.phase'); if (p) seen2.add(p); await wait(100); } assert.deepEqual([...seen2].sort(), ['black', 'white']);
  await c.evaluate(`document.getElementById('meas').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))`); await until('meas', (t) => t.includes('언제 또렷했나')); await click('#meas .saw button'); assert.equal(await big(), '3,000루멘이면 켜고도 볼 만하다'); await click('#meas .big'); await c.evaluate(esc); await c.evaluate(`[...document.querySelectorAll('.saw button')].find((b)=>b.textContent==='불을 끄니 보였다').click()`); assert.equal(await big(), '더 밝은 기계를 안 사도 된다'); await click('#meas .off'); assert.ok(await c.evaluate('document.getElementById("meas").hidden')); console.log('폰으로 벽에 켜기: 흰 장면과 검은 장면이 나오고, 길게 누르면 끝나고, 본 것에 맞는 답이 나옴'); await click('#go');
  // 깜박임에 맞춰 재는 시험이라 그래픽 장치가 없는 느린 배포 서버에서는 때가 어긋난다. 거기서는 건너뛰고, 올리기 전에 내 컴퓨터에서 돌린다
  if (process.env.SKIP_CAMERA) console.log('가짜 카메라로 벽 재기: 건너뜀(내 컴퓨터에서만 시험)');
  for (const room of process.env.SKIP_CAMERA || process.env.SKIP_FLICKER ? [] : [125, 15, 1]) {
    await c.evaluate(`window.room=${room}`); const gone = () => c.evaluate('document.getElementById("meas").hidden');
    for (let k = 0; k < 3 && !(await gone()); k++) { if (k) console.log('컴퓨터가 버벅여 못 쟀다고 함. 다시 누름'); await click('#meas .big'); await wait(500); for (let i = 0; i < 45 && !(await gone()) && !(await c.evaluate('document.querySelector("#meas .why")')); i++) await wait(1000); }
    const s = await text('lx'), got = Number(s.match(/([\d.]+)럭스/)?.[1]); console.log(`가짜 카메라 ${room}럭스: ${await text('head')}, ${s}`); assert.ok(got > room / 2 && got < room * 2); await click('#go');
  }
  // 우리 집 벽: 거절, 벌써 어두운 방, 등을 끄고 다시 켜기
  await click('#meas .off'); await c.evaluate('localStorage.removeItem("wall")'); await c.goto(url); await until('lx', (t) => /잡은 어림/.test(t)); const say = () => c.evaluate('document.getElementById("meas").innerText');
  await click('#real'); await until('meas', (t) => /저장하지 않는다/.test(t)); await click('#meas .big'); await wait(400); assert.equal(await c.evaluate('document.querySelector("#meas .why").textContent'), NOTICE.nosee); console.log('벽에 걸기, 카메라 거절: 알리고 다시 비출 수 있음');
  if (!process.env.SKIP_CAMERA) {
    await c.evaluate(SWITCH);
    await click('#meas .big'); await wait(2500); assert.ok((await say()).includes(NOTICE.already)); await c.evaluate('window.wall=1'); await wait(3500); assert.match(await say(), /^안 보인다[\s\S]+진짜 거실등 스위치를 끈다/);
    await c.evaluate(`window.wall=1/7`); await wait(900); const r = Number((await say()).match(/적어도 ([\d.]+)배/)?.[1]); console.log(`벽에 걸기, 진짜 등을 7배 끔: ${r}배로 알아챔`); assert.ok(r > 3.5 && r < 7.5); await wait(1200); await c.evaluate('window.wall=1'); await wait(700); assert.match(await say(), /^안 보인다/);
    await wait(1500); await c.evaluate('window.wall=1/7'); await wait(900); await click('#meas .off'); assert.match(await text('sub'), /진짜 등을 끄니 적어도/); assert.equal(await text('go'), '벽을 다시 비춘다'); await click('#back'); assert.equal(await text('head'), '안 보인다'); console.log('벽에 걸기: 다시 켜면 처음으로, 닫으면 그 벽으로, 처음 거실로');
    await click('#real');
  }
  await click('#meas .off'); await click('#pick button:nth-child(3)'); assert.match(await text('lx'), /15럭스쯤/); console.log('못 재는 폰: 켜 둔 등을 고르면 됨');
  await click('#cities [data-c="부산"]'); assert.equal(await text('city-t'), '부산'); await c.evaluate(`URL.createObjectURL=(b)=>{b.text().then((t)=>{window.ics=t});return 'blob:x'};HTMLAnchorElement.prototype.click=()=>{}`); await c.evaluate('document.getElementById("cal").onclick()'); await wait(200); assert.match(await c.evaluate('window.ics'), /BEGIN:VEVENT[\s\S]+DTSTART:\d{8}T\d{6}Z[\s\S]+TRIGGER:-PT10M/); console.log('달력 파일: 됨');
  const week = () => c.evaluate(`[...document.querySelectorAll('#week li')].map((l)=>l.innerText.replace(/\\n/g,' '))`), clear = () => c.evaluate('for(const k of Object.keys(localStorage))if(k.startsWith("sky-"))localStorage.removeItem(k)');
  await until('sky-t', (t) => /구름 예보로 셈했다/.test(t)); const w = await week(); assert.equal(w.length, 7); assert.match(w[0], /^오늘 1\d시.+맑음/); for (const x of w.slice(1)) assert.match(x, /흐림, \d+분 빠름$/); assert.match((await c.evaluate('window.asked.at(-1)')), /latitude=35\.1796/); console.log('구름 예보: 도시를 바꾸면 그 도시로 다시 받고, 흐린 날은 이르다');
  wx = 'fail'; await clear(); await c.goto(url); await until('sky-t', (t) => t === NOTICE.skyfail); assert.match(await text('why-at'), /날씨를 못 받아 맑은 날로 셈했다/); assert.match((await week())[3], /맑은 날이면/); wx = 'ok'; await click('#why-at button'); await until('sky-t', (t) => /구름 예보로 셈했다/.test(t)); console.log('날씨를 못 받을 때: 알리고, 맑은 날로 셈하고, 다시 받을 수 있음');
  wx = 'slow'; await clear(); await c.goto(url); await until('sky-t', (t) => t === NOTICE.skyslow); wx = 'ok'; send(); await until('sky-t', (t) => /구름 예보로 셈했다/.test(t)); console.log('날씨가 늦을 때: 알리고, 오면 다시 셈함');
  await c.goto(new URL('pa503/', url).href); await click('#mine'); assert.match(await text('mine'), /우리 집 프로젝터다/); await c.goto(url); await wait(600); assert.match(await c.evaluate('location.pathname'), /\/pa503\/$/); await click('#mine'); await c.goto(url); await wait(400); assert.equal(await c.evaluate('location.pathname'), '/'); console.log('우리 집 프로젝터: 첫 주소를 열면 그 기계에서 시작하고, 다시 누르면 풀림');
  const has = () => text('hang-t'), other = new URL('pa503/', url).href;
  await c.goto(other); await until('lx', (t) => /15럭스쯤/.test(t)); assert.match(await has(), /우리 집 벽, 15럭스쯤/); assert.equal(await text('hang-n'), '25대 모두');
  await click('#back'); assert.match(await has(), /^밤, 거실등/); await c.goto(other); await until('lx', (t) => /잡은 어림/.test(t)); assert.match(await has(), /^밤, 거실등/); console.log('잰 벽 기억하기: 다른 쪽에서도 그 벽, 처음 거실로 누르면 지움');
  const many = []; await c.goto(new URL('q/portable-mini-projectors-camping-travel-ko/', url).href); for (let i = 0; i < 4; i++) { many.push(await text('hang-n')); await click('#all'); } assert.deepEqual(many, ['14대 가운데 1대', '14대 모두', '14대 모두', '14대 가운데 1대']); console.log('한 벽에 건 열네 대: 거실등, 스탠드, 다시 켜기');
  await c.goto(new URL('hy300/', url).href); await click('#go'); await click('#go'); assert.equal(await text('head'), '보이지만 흐리다'); assert.match(await text('sub'), /49배.+80배\n이 밝기로는 다 꺼도 모자란다/); assert.ok(await c.evaluate('document.getElementById("cal").hidden')); console.log('다 꺼도 모자란 기계: 시각과 달력 단추 없음');
  // 불을 꺼야 읽히는 초대장: 받기, 글로 읽기, 잘린 주소, 쓰기와 보내기, 날씨를 못 받을 때, 진짜 등
  const one = { id: 'hu70', city: '부산', at: Math.ceil(Date.now() / 86400e3 + 2) * 86400e3, film: '<b id=x>눈 오는 밤</b>' }, come = new URL(`letter/#${pack(one)}`, url).href, go = async (u) => { await c.goto('about:blank'); await c.goto(u); for (let i = 0; i < 100 && !(await c.evaluate('document.documentElement.dataset.done')); i++) await wait(100); }, seen = (i) => c.evaluate(`!!document.getElementById('${i}').offsetParent`);
  await go(come); assert.equal(await text('head'), '안 읽힌다'); assert.ok(!(await seen('said-t'))); await click('#go'); assert.equal(await text('head'), '희미하다'); await click('#go'); assert.equal(await text('head'), '읽힌다'); assert.equal(await text('r-film'), one.film); assert.ok(await c.evaluate('!document.getElementById("x")')); assert.match(await text('r-where'), /^부산, /); assert.ok(await seen('cal')); await click('#go'); assert.equal(await text('head'), '안 읽힌다'); console.log('초대장: 등을 다 꺼야 읽히고, 다시 켜면 묻힘');
  await click('#plain'); assert.equal(await text('head'), '안 읽힌다'); assert.ok(await seen('r-film')); console.log('초대장을 글로 읽기: 됨'); await click('#real'); await click('#meas .big'); await wait(400); assert.equal(await c.evaluate('document.querySelector("#meas .why").textContent'), NOTICE.nosee); await click('#meas .off');
  if (!process.env.SKIP_CAMERA) { await go(come); await c.evaluate(SWITCH); await c.evaluate('window.wall=1'); await click('#real'); await click('#meas .big'); await wait(3500); assert.match(await say(), /^안 읽힌다[\s\S]+스위치를 끈다/); await c.evaluate('window.wall=1/7'); await wait(1500); assert.match(await say(), /^읽힌다[\s\S]+적어도/); await click('#meas .off'); assert.equal(await text('head'), '읽힌다'); assert.match(await text('sub'), /진짜 등을 끄니/); console.log('초대장: 카메라가 보는 방의 진짜 등을 끄면 읽힘'); }
  await go(come.slice(0, -40).replace(/t=\d+/, 't=1')); assert.match(await text('note'), /주소가 잘려/); console.log('잘린 초대장: 알림');
  await clear(); await go(new URL('letter/', url).href); await until('f-sky', (t) => /구름 예보로 셈한/.test(t)); await c.evaluate(`navigator.share=async(d)=>{window.sent=d};document.getElementById('f-film').value='첫눈';document.getElementById('f-film').dispatchEvent(new Event('input'));document.getElementById('f-day').selectedIndex=2;document.querySelector('#write .big').click()`); await wait(300); const sent = await c.evaluate('window.sent.url'), back = unpack(new URL(sent).hash, { cube26: 1 }); assert.equal(back.film, '첫눈'); assert.ok(back.at > Date.now()); await go(sent); await click('#go'); await click('#go'); assert.equal(await text('r-film'), '첫눈'); console.log('초대장 쓰고 보내기: 보낸 주소를 열면 그 글');
  wx = 'fail'; await clear(); await go(new URL('letter/', url).href); await until('f-sky', (t) => t === NOTICE.skyfail); assert.ok(await c.evaluate('document.getElementById("f-day").options.length>=6')); console.log('초대장, 날씨를 못 받을 때: 알리고 맑은 날로 셈함');
} finally { await c.close(); server.close(); server.closeAllConnections(); }
