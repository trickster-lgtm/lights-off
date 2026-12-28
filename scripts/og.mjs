// 쪽마다 스탠드만 켠 벽을 그 기계 밝기로 그린 공유 그림(1200x630)을 만든다. CHROME=<크롬 위치> npm run og
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { openChrome } from './chrome.mjs';
import { serve } from './serve.mjs';
import { QUESTIONS } from '../lib/count.mjs';
const CSS = '#bar{height:0!important;overflow:hidden}#stage{height:630px!important}html{overflow:hidden}#head{font-size:56px!important}#what{font-size:24px!important;top:8px!important}#sub{font-size:23px!important}#name{font-size:18px!important}#off,#back,#more,#tonight,#mine,#hang~*{display:none!important}#places{min-height:640px}#hang:has(li:nth-child(16)){max-width:820px!important}';
const ids = [...Object.keys(JSON.parse(await readFile('data/projectors.json', 'utf8'))), ...Object.keys(QUESTIONS).map((q) => `q/${q}`)], s = await serve('dist'), c = await openChrome();
await mkdir('dist/og', { recursive: true });
try {
  await c.size(1200, 630, 1, false); await c.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  for (const id of ids) {
    await c.goto(`${s.url}${id}/`);
    await c.evaluate(`(async()=>{const e=document.createElement('style');e.textContent=${JSON.stringify(CSS)};document.head.append(e);for(let i=0;i<80&&!document.documentElement.dataset.done;i++)await new Promise(r=>setTimeout(r,50));await new Promise(r=>setTimeout(r,150));document.getElementById('go').click();await new Promise(r=>setTimeout(r,250))})()`);
    await writeFile(`dist/og/${id.replace('q/', '')}.png`, await c.shot());
  }
} finally { await c.close(); s.close(); }
console.log('공유 그림', ids.length);
