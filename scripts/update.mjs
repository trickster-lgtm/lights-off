// 새 측정 주가 끝났으면 그 주의 답을 받아 센다. 답 원문은 남기지 않고 센 수와 밝기를 말한 구절만 data/weeks에 둔다.
// 확인한 날과 못 받은 까닭은 data/state.json에 적어 화면에 그대로 나오게 한다.
//   GENRANK_API_KEY=... npm run update   만드는 사람의 컴퓨터에서 돌리고, 바뀐 data 파일만 저장소에 올린다
import { readFile, readdir, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { GenRank, QuotaError, readKey } from '../lib/genrank.mjs';
import { QUESTIONS, countWeek } from '../lib/count.mjs';

const projectors = JSON.parse(await readFile('data/projectors.json', 'utf8')), slugs = Object.keys(QUESTIONS);
const have = (await readdir('data/weeks')).map((f) => f.replace('.json', '')).sort();
const api = new GenRank({ key: await readKey(), base: process.env.GENRANK_BASE || undefined, cacheDir: path.join(os.tmpdir(), 'genrank-lights'), reserve: 5 });

const at = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10), state = (why) => writeFile('data/state.json', `${JSON.stringify({ at, why })}\n`);
try {
  const { runs } = await api.get('/runs', { scope: 'national' }, { refresh: true, store: false });
  const week = runs.filter((r) => r.status === 'completed').map((r) => r.week_start).sort().at(-1);
  if (!week) throw new Error('끝난 측정 주가 없습니다.');
  if (have.includes(week)) { console.log(`새 주가 없습니다. 가진 주: ${week}`); } else {
    const { results } = await api.get('/questions/results', { slugs: slugs.join(',') }, { cost: slugs.length, store: false });
    const list = results.filter((r) => r.week_start === week);
    const short = slugs.filter((s) => (list.find((r) => r.question.slug === s)?.responses ?? []).filter((x) => x.response_text).length < 5);
    if (short.length) throw Object.assign(new Error(`${week} 주에 답이 모자란 질문: ${short.join(', ')}. 앞선 주의 화면을 그대로 둡니다.`), { why: 'short' });
    await writeFile(`data/weeks/${week}.json`, `${JSON.stringify(countWeek(projectors, week, list))}\n`);
    console.log(`${week} 주를 더했습니다. API ${api.calls}번.`);
  }
  await state(null);
} catch (e) { await state(e instanceof QuotaError ? 'quota' : e.why ?? 'down'); throw e; }
