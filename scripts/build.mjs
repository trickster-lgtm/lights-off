// data로 정적 페이지를 만든다. node scripts/build.mjs --out=dist --site=https://주소
import { cp, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { QUESTIONS, only, total } from '../lib/count.mjs';
import { page, letterPage, NAME } from '../lib/page.mjs';

const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const out = arg('out', 'dist'), site = arg('site', 'http://127.0.0.1:4173').replace(/\/$/, ''), FIRST = 'cube26';
const projectors = JSON.parse(await readFile('data/projectors.json', 'utf8'));
const weeks = await Promise.all((await readdir('data/weeks')).sort().map(async (f) => JSON.parse(await readFile(`data/weeks/${f}`, 'utf8'))));
const D = { projectors, sum: total(weeks), state: JSON.parse(await readFile('data/state.json', 'utf8')) }, LIB = ['light.mjs', 'dusk.mjs', 'room.mjs', 'switch.mjs', 'sky.mjs', 'notice.mjs', 'letter.mjs', 'hand.mjs'], WEB = ['app.js', 'hand.js', 'qr.svg', 'wall.js', 'myroom.js', 'letter.js', 'letter.css', 'style.css', 'icon.svg', 'forest.webp', 'title.woff2', 'demo.mp4'];
const hash = createHash('sha256').update(JSON.stringify(D)); for (const f of [...LIB.map((l) => `lib/${l}`), ...WEB.map((w) => `web/${w}`)]) hash.update(await readFile(f));
const version = hash.digest('hex').slice(0, 8), opt = { site, version, now: Date.now() }, urls = [''];
await mkdir(`${out}/lib`, { recursive: true });
for (const f of LIB) await cp(`lib/${f}`, `${out}/lib/${f}`);
for (const f of WEB) await cp(`web/${f}`, `${out}/${f}`);
await writeFile(`${out}/index.html`, page(D, FIRST, { ...opt, up: './', home: true }));
for (const id of Object.keys(projectors)) { await mkdir(`${out}/${id}`, { recursive: true }); await writeFile(`${out}/${id}/index.html`, page(D, id, opt)); urls.push(`${id}/`); }
// 질문마다 한 쪽. 첫 벽에는 그 답에 가장 자주 나온 것 가운데 공식 밝기를 확인한 기계를 건다
for (const q of Object.keys(QUESTIONS)) {
  const E = only(D, weeks, q), id = Object.keys(E.projectors).filter((k) => E.projectors[k].src).sort((a, b) => E.sum.named[b] - E.sum.named[a])[0];
  await mkdir(`${out}/q/${q}`, { recursive: true }); await writeFile(`${out}/q/${q}/index.html`, page({ ...E, state: D.state }, id, { ...opt, up: '../../', ask: q })); urls.push(`q/${q}/`);
}
await mkdir(`${out}/letter`, { recursive: true }); await writeFile(`${out}/letter/index.html`, letterPage(D, opt)); urls.push('letter/');
await writeFile(`${out}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${site}/${u}</loc></url>`).join('')}</urlset>\n`);
await writeFile(`${out}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);
await writeFile(`${out}/404.html`, `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>없는 주소 | ${NAME}</title><link rel="stylesheet" href="${site}/style.css"></head><body><main><section><h2>없는 주소다</h2><p>주소가 잘렸거나 목록에 없는 프로젝터다.</p><p><a href="${site}/">처음 화면에서 고르기</a></p></section></main></body></html>`);
console.log(NAME, urls.length, '쪽', D.sum.from, D.sum.to, version);
