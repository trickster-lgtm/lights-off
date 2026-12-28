import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { PLACES, READ, CINEMA, HEAD, level, times, worth, when, hm, CITIES } from '../lib/room.mjs';
import { QUESTIONS, countWeek, only, total } from '../lib/count.mjs';
import { outdoorLux } from '../lib/dusk.mjs';
import { edgeRatio, lit, roomLux } from '../lib/light.mjs';
import { page, passing, columns } from '../lib/page.mjs';

const projectors = JSON.parse(await readFile('data/projectors.json', 'utf8'));
const weeks = await Promise.all((await readdir('data/weeks')).sort().map(async (f) => JSON.parse(await readFile(`data/weeks/${f}`, 'utf8'))));
const D = { projectors, sum: total(weeks) }, html = page(D, 'cube26', { site: 'https://example.com', version: 'x', now: Date.parse('2026-12-28T12:00:00+09:00') });

test('600루멘에 스탠드만 켠 벽이 3,000루멘에 거실등을 켠 벽보다 또렷하다', () => assert.ok(times(600, PLACES[2].lux) > times(3000, PLACES[0].lux)));
test('스탠드를 끈 것과 같은 루멘짜리는 정말 같은 배수를 낸다', () => {
  const w = worth(600, PLACES[2].lux, PLACES[3].lux); assert.ok(Math.abs(times(w, PLACES[2].lux) / times(600, PLACES[3].lux) - 1) < 0.02);
});
test('큰 글씨는 화면에 적은 배수로만 갈린다', () => { assert.equal(HEAD[level(times(3000, PLACES[0].lux))], '보이지만 흐리다'); assert.equal(HEAD[level(times(600, PLACES[2].lux))], '보이지만 흐리다'); assert.equal(HEAD[level(times(600, PLACES[3].lux))], '극장이 된다'); assert.equal(CINEMA, 80); for (const p of Object.values(projectors)) assert.equal(level(times(p.lumen, PLACES[0].lux)) > 0, times(p.lumen, PLACES[0].lux) >= READ); });
test('스탠드만 켜면 모든 기계가 3배를 넘고, 거실등을 켜면 절반도 안 넘는다', () => { const n = Object.keys(projectors).length; assert.equal(passing(D, PLACES[2].lux), n); assert.ok(passing(D, PLACES[0].lux) < n / 2); assert.equal(READ, 3); });
test('해가 짧은 달일수록 이르고, 밝은 기계일수록 이르다', () => {
  const at = (d, l = 600) => hm(when(l, Date.parse(`${d}T12:00:00+09:00`))).split('시').reduce((s, x, i) => s + (parseInt(x, 10) || 0) * (i ? 1 : 60), 0);
  assert.ok(at('2026-12-15') < at('2026-06-15')); assert.ok(at('2026-12-15', 4000) < at('2026-12-15', 300)); for (const c of Object.keys(CITIES)) assert.ok(when(600, Date.now(), c));
});
test('다 꺼도 영화 기준에 모자란 기계에는 시각을 적지 않는다', () => { for (const p of Object.values(projectors)) assert.equal(when(p.lumen, Date.now()) === null, times(p.lumen, PLACES[3].lux) < CINEMA, p.name); });
test('해 질 때 바깥 밝기가 알려진 폭(410~585럭스) 안이다', () => assert.ok(outdoorLux(-0.833) > 410 && outdoorLux(-0.833) < 585));
test('화면을 켠 순간과 끈 순간의 비에서 방 밝기를 되찾는다', () => {
  const L = lit(1), flips = Array.from({ length: 12 }, (_, i) => ({ t: 400 + i * 400, on: i % 2 === 0 })), frames = []; for (let t = 0; t < 5600; t += 33) { const f = flips.filter((x) => x.t + 100 <= t).at(-1); frames.push({ t, v: f?.on ? 0.4 : 0.2 }); }
  const r = edgeRatio(frames, flips); assert.ok(Math.abs(r.ratio - 2) < 0.05); assert.ok(roomLux(2, 255, L.phone, L.dy) > roomLux(3, 255, L.phone, L.dy));
});
test('답에서 이름, 어두운 방, 럭스를 센다', () => {
  const say = (t) => ({ model_id: 'm', response_text: t }), r = [{ question: { slug: 'q' }, responses: [say('**LG 시네빔 큐브 26년형(PU600U)**은 불을 끄고 보세요.'), say('벽은 50럭스 아래가 좋아요.'), say('주소 abc4lx4a9'), say('')] }], c = countWeek(projectors, '2026-01-04', r);
  assert.deepEqual([c.answers, c.dark, c.lux, c.named.cube26, c.named.cube], [3, 1, 1, 1, undefined]);
});
test('첫 HTML에 출처, 측정 주, 질문 링크, 결과가 들어 있다', () => { for (const s of ['출처: GenRank.com', '11월 1일 주', 'https://www.genrank.com/ko-kr/q/', '안 보인다', '2.9배']) assert.ok(html.includes(s), s); assert.ok(!/grk_|undefined|NaN/.test(html)); });
test('폰 격자는 마지막 줄에 하나만 남기지 않는다', () => { for (let n = 6; n < 34; n++) assert.notEqual(n % columns(n), 1, `${n}대`); });
test('질문 쪽에는 그 질문의 답에 나온 기계만 걸린다', () => { let n = 0; for (const q of Object.keys(QUESTIONS)) { const E = only(D, weeks, q); n += E.sum.answers; assert.ok(E.sum.answers > 0 && E.sum.dark <= E.sum.answers); for (const id of Object.keys(D.projectors)) assert.equal(id in E.projectors, !!D.sum.asked[id]?.[q]); } assert.equal(n, D.sum.answers); });
