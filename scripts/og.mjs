// 공유 그림(1200x630). 프로젝터 쪽은 불을 끈 벽에 그 밝기로 댄 폰, 질문 쪽은 스탠드만 켠 벽이다. CHROME=<크롬 위치> npm run og
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { openChrome } from './chrome.mjs';
import { serve } from './serve.mjs';
import { QUESTIONS } from '../lib/count.mjs';
const CSS = '#hand{height:630px!important;min-height:0!important}#hand #tonight,#h-d,#h-ai,#h-it small,#h-bar{display:none!important}#h-read{bottom:56px!important}#h-top h1{font-size:60px!important}#h-cm{font-size:84px!important}#h-sub,#h-lm,#h-see,#h-it{font-size:25px!important}#bar{height:0!important;overflow:hidden}#stage{height:630px!important}html{overflow:hidden}#head{font-size:56px!important}#what{font-size:24px!important;top:8px!important}#sub{font-size:23px!important}#name{font-size:18px!important}#off,#back,#more,#tonight,#mine,#hang~*{display:none!important}#places{min-height:640px}#hang:has(li:nth-child(16)){max-width:820px!important}';
const ids = [...Object.keys(JSON.parse(await readFile('data/projectors.json', 'utf8'))), ...Object.keys(QUESTIONS).map((q) => `q/${q}`)], s = await serve('dist'), c = await openChrome();
await mkdir('dist/og', { recursive: true });
try {
  await c.size(1200, 630, 1, false); await c.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  for (const id of ids) {
    await c.goto(`${s.url}${id}/`);
    await c.evaluate(`(async()=>{const e=document.createElement('style');e.textContent=${JSON.stringify(CSS)};document.head.append(e);for(let i=0;i<80&&!document.documentElement.dataset.done;i++)await new Promise(r=>setTimeout(r,50));await new Promise(r=>setTimeout(r,150));document.getElementById(document.getElementById('hand')?'h-go':'go').click();await new Promise(r=>setTimeout(r,250))})()`);
    await writeFile(`dist/og/${id.replace('q/', '')}.png`, await c.shot());
  }
  // 초대장은 불을 켠 벽이다. 누구에게 보낸 것이든 같은 그림이라 날짜는 넣지 않는다
  await c.goto(`${s.url}letter/`);
  await c.evaluate(`(async()=>{const e=document.createElement('style');e.textContent='#bar,#plain,#letter canvas,#make,footer{display:none!important}#hello{font:900 84px/1.2 Title,serif!important;color:#d3cfc6;margin-top:110px}html{overflow:hidden}#letter{height:630px;padding-top:26px!important}#letter h1{font-size:54px!important}#letter #head,#letter #sub{display:none}#letter canvas{margin-top:26px!important;max-width:820px!important}#letter>*{max-width:820px!important}';document.head.append(e);for(let i=0;i<80&&!document.documentElement.dataset.done;i++)await new Promise(r=>setTimeout(r,50));document.getElementById('hello').textContent='그 방의 불을 끄면 읽힌다';await new Promise(r=>setTimeout(r,250))})()`);
  await writeFile('dist/og/letter.png', await c.shot());
} finally { await c.close(); s.close(); }
console.log('공유 그림', ids.length + 1);
