// 폰 크기마다 첫 화면을 세 상태(다 켬, 스탠드만, 다 끔)로 열어 가로 넘침, 누르는 칸 높이, 글 겹침을 잰다. 하나라도 어긋나면 실패다
// CHROME=<크롬 위치> npm run phone. SHOTS=1이면 README에 싣는 docs 그림도 새로 찍는다
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { openChrome } from './chrome.mjs';
import { serve } from './serve.mjs';
import { pack } from '../lib/letter.mjs';
const SIZES = [[320, 568], [360, 640], [375, 812], [390, 844], [412, 915], [430, 932]], s = await serve('dist'), c = await openChrome(), wait = (t) => new Promise((r) => setTimeout(r, t));
const LOOK = `(()=>{const on=(e)=>e&&!e.hidden&&getComputedStyle(e).display!=='none',lines=(e)=>{if(e.id==='bar')return [e.getBoundingClientRect()];const g=document.createRange();g.selectNodeContents(e);return [...g.getClientRects()].filter((r)=>r.width>1)};
const ids=['what','at','why-at','head','sub','back','which','from','lx','swap','mine','more','bar'],box=ids.map((i)=>[i,document.getElementById(i)]).filter(([,e])=>on(e)).flatMap(([i,e])=>lines(e).map((r)=>[i,r]));
const hit=[];for(const [p,x] of box)for(const [q,y] of box)if(p<q&&Math.min(x.right,y.right)-Math.max(x.left,y.left)>2&&Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)>8)hit.push(p+'+'+q);
const low=[...document.querySelectorAll('#stage button,#stage select,.big,#cities button,#pick button')].filter((e)=>on(e)&&e.offsetParent&&!e.closest('#why-at')).filter((e)=>e.getBoundingClientRect().height<43.5).map((e)=>e.id||e.textContent);
const top=(i)=>Math.round(document.getElementById(i).getBoundingClientRect().top);
return {over:document.documentElement.scrollWidth-innerWidth,out:box.filter(([,r])=>r.right>innerWidth+1||r.left<0).map(([i])=>i),hit,low,at:top('at'),head:top('head'),wall:Math.round(parseFloat(getComputedStyle(document.getElementById('stage')).getPropertyValue('--y'))),which:top('which'),bar:top('bar')}})()`;
const bad = [];
try {
  await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); await c.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  if (process.env.SHOTS) await mkdir('docs', { recursive: true });
  await c.send('Network.enable');
  for (const no of [false, true]) for (const [w, h] of SIZES) {
    await c.send('Network.setBlockedURLs', { urls: no ? ['*open-meteo*'] : [] }); if (no) { await c.goto(s.url); await c.evaluate('localStorage.clear()'); }
    await c.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true }); await c.goto(s.url); await c.evaluate('scrollTo(0,0)'); await wait(700);
    for (const step of [0, 1, 2]) {
      if (step) { await c.evaluate('document.getElementById("go").click()'); await wait(200); }
      const r = await c.evaluate(LOOK); if (!step && !no) console.log(`${w}x${h}: 시각 ${r.at}, 큰 글씨 ${r.head}, 벽 그림 ${r.wall}, 기계 이름 ${r.which}, 단추 ${r.bar}, 가로 넘침 ${r.over}`);
      if (r.over > 0 || r.out.length || r.hit.length || r.low.length) bad.push(`${no ? '날씨 없이 ' : ''}${w}x${h} ${step}: ${JSON.stringify(r)}`);
      if (process.env.SHOTS && !no && w === 390) await writeFile(`docs/phone-${step + 1}.jpg`, await c.shot({ format: 'jpeg', quality: 82 }));
    }
    if (process.env.SHOTS && !no && w === 390) for (const [n, q, d] of [[4, '#places', 0], [5, '#week', 190], [6, '#wall', 20], [7, '#said', 0]]) { await c.evaluate(`scrollTo(0,document.querySelector('${q}').getBoundingClientRect().top+scrollY-${d})`); await wait(300); await writeFile(`docs/phone-${n}.jpg`, await c.shot({ format: 'jpeg', quality: 82 })); }
  }
  // 초대장: 쓰는 쪽과 받은 쪽(다 켬, 스탠드만, 다 끔)
  const come = `${s.url}letter/#${pack({ id: 'hu715', city: '서울', at: Date.parse('2027-01-09T17:50:00+09:00'), film: '8월의 크리스마스' })}`;
  for (const [w, h] of SIZES) for (const u of [`${s.url}letter/`, come]) {
    await c.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true }); await c.goto('about:blank'); await c.goto(u); await wait(900);
    for (const step of u === come ? [0, 1, 2] : [0]) {
      if (step) { await c.evaluate('document.getElementById("go").click()'); await wait(250); }
      const r = await c.evaluate(`(()=>{const on=(e)=>e.offsetParent!==null,low=[...document.querySelectorAll('button,select,input,#r-make')].filter((e)=>on(e)&&e.getBoundingClientRect().height<43.5).map((e)=>e.id||e.textContent),out=[...document.querySelectorAll('main *')].filter((e)=>on(e)&&!e.closest('.same')&&e.id!=='c'&&(e.getBoundingClientRect().right>innerWidth+1||e.getBoundingClientRect().left<-1)).map((e)=>e.id||e.tagName),b=document.getElementById('bar').getBoundingClientRect(),cv=document.getElementById('c').getBoundingClientRect();return {over:document.documentElement.scrollWidth-innerWidth,low,out,under:cv.bottom>b.top+1}})()`);
      if (r.over > 0 || r.low.length || r.out.length || r.under) bad.push(`초대장 ${w}x${h} ${u === come ? step : '쓰기'}: ${JSON.stringify(r)}`);
      if (process.env.SHOTS && w === 390 && u === come && step !== 1) await writeFile(`docs/letter-${step ? 2 : 1}.jpg`, await c.shot({ format: 'jpeg', quality: 82 }));
    }
  }
} finally { await c.close(); s.close(); }
assert.deepEqual(bad, []); console.log('여섯 크기, 등의 세 상태, 날씨를 받았을 때와 못 받았을 때: 가로 넘침 0, 누르는 칸 44px 이상, 글 겹침 없음');
