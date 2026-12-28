// 그림이 늦을 때, 못 받을 때, 끊겼을 때와 카메라를 못 쓸 때 화면에 무슨 말이 나오는지 크롬으로 본다. CHROME=<크롬 위치> npm run states
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { openChrome } from './chrome.mjs';
import { NOTICE } from '../lib/notice.mjs';
import { PHONE, lit, share } from '../lib/light.mjs';

let mode = 'slow';
const TYPE = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const server = createServer(async (q, a) => {
  const p = new URL(q.url, 'http://x').pathname, f = p.endsWith('/') ? `${p}index.html` : p;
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
try {
  await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true, screenWidth: 390, screenHeight: 844 });
  await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); await c.send('Page.addScriptToEvaluateOnNewDocument', { source: camera });
  await c.goto('about:blank'); c.goto(url).catch(() => {}); await until('note', (t) => t === NOTICE.slow); assert.equal(await text('head'), '안 보인다'); await click('#swap'); assert.match(await text('sub'), /10배/); assert.equal(await text('head'), '보이지만 흐리다'); assert.match(await text('which'), /3,000루멘짜리/); await click('#swap'); assert.match(await text('sub'), /2\.9배/); await click('#swap'); await click('#go'); assert.match(await text('which'), /600루멘/); assert.match(await text('sub'), /15배/); assert.equal(await text('head'), '더 또렷하다'); assert.equal(await text('hang-n'), '25대 모두'); await until('note', (t) => t === ''); console.log('늦을 때: 알리고, 단추는 눌리고, 오면 지움');
  mode = 'fail'; await c.goto('about:blank'); await c.goto(url); await until('note', (t) => t.startsWith(NOTICE.failed)); await click('#go'); await click('#go'); assert.equal(await text('head'), '극장이 된다'); assert.match(await text('hang-t'), /다 끈 채/); await click('#all'); assert.equal(await text('head'), '안 보인다'); await click('#all'); await click('#all'); assert.equal(await text('head'), '극장이 된다'); console.log('못 받을 때: 알리고, 글과 단추는 그대로 됨');
  mode = 'ok'; await click('#note button'); await until('note', (t) => t === ''); console.log('다시 받기: 됨');
  await click('#go'); assert.ok(await c.evaluate('!document.getElementById("meas").hidden')); await click('#meas .big'); await wait(400); assert.equal(await c.evaluate('document.querySelector(".why").textContent'), NOTICE.denied); console.log('카메라를 거절했을 때: 알리고 다시 잴 수 있음');
  // 깜박임에 맞춰 재는 시험이라 그래픽 장치가 없는 느린 배포 서버에서는 때가 어긋난다. 거기서는 건너뛰고, 올리기 전에 내 컴퓨터에서 돌린다
  if (process.env.SKIP_CAMERA) console.log('가짜 카메라로 벽 재기: 건너뜀(내 컴퓨터에서만 시험)');
  for (const room of process.env.SKIP_CAMERA ? [] : [125, 15, 1]) {
    await c.evaluate(`window.room=${room}`); await click('#meas .big'); for (let i = 0; i < 45 && !(await c.evaluate('document.getElementById("meas").hidden')); i++) await wait(1000);
    const s = await text('lx'), got = Number(s.match(/([\d.]+)럭스/)?.[1]); console.log(`가짜 카메라 ${room}럭스: ${await text('head')}, ${s}`); assert.ok(got > room / 2 && got < room * 2); await click('#go');
  }
  await click('#meas .off'); await click('#pick button:nth-child(3)'); assert.match(await text('lx'), /15럭스쯤/); console.log('못 재는 폰: 켜 둔 등을 고르면 됨');
  await click('#cities [data-c="부산"]'); assert.equal(await text('city-t'), '부산'); await c.evaluate(`URL.createObjectURL=(b)=>{b.text().then((t)=>{window.ics=t});return 'blob:x'};HTMLAnchorElement.prototype.click=()=>{}`); await c.evaluate('document.getElementById("cal").onclick()'); await wait(200); assert.match(await c.evaluate('window.ics'), /BEGIN:VEVENT[\s\S]+DTSTART:\d{8}T\d{6}Z[\s\S]+TRIGGER:-PT10M/); console.log('달력 파일: 됨');
  const has = () => text('hang-t'), other = new URL('pa503/', url).href;
  await c.goto(other); await until('lx', (t) => /15럭스쯤/.test(t)); assert.match(await has(), /우리 집 벽, 15럭스쯤/); assert.equal(await text('hang-n'), '25대 모두');
  await click('#back'); assert.match(await has(), /^밤, 거실등/); await c.goto(other); await until('lx', (t) => /잡은 어림/.test(t)); assert.match(await has(), /^밤, 거실등/); console.log('잰 벽 기억하기: 다른 쪽에서도 그 벽, 처음 거실로 누르면 지움');
  const many = []; await c.goto(new URL('q/portable-mini-projectors-camping-travel-ko/', url).href); for (let i = 0; i < 4; i++) { many.push(await text('hang-n')); await click('#all'); } assert.deepEqual(many, ['14대 가운데 1대', '14대 모두', '14대 모두', '14대 가운데 1대']); console.log('한 벽에 건 열네 대: 거실등, 스탠드, 다시 켜기');
  await c.goto(new URL('hy300/', url).href); await click('#go'); await click('#go'); assert.equal(await text('head'), '보이지만 흐리다'); assert.match(await text('sub'), /49배.+80배\n이 밝기로는 다 꺼도 모자란다/); assert.ok(await c.evaluate('document.getElementById("cal").hidden')); console.log('다 꺼도 모자란 기계: 시각과 달력 단추 없음');
} finally { await c.close(); server.close(); server.closeAllConnections(); }
