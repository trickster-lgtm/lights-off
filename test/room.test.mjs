import test from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { ALL, LUX, PLACES, READ, CINEMA, HEAD, level, times, worth, when, darkNow, hm, CITIES } from '../lib/room.mjs';
import { QUESTIONS, countWeek, need, only, swing, total } from '../lib/count.mjs';
import { outdoorLux } from '../lib/dusk.mjs';
import { cloudAt, read, sky, through } from '../lib/sky.mjs';
import { PHONE, edgeRatio, lit, roomLux, share, toLight } from '../lib/light.mjs';
import { SHOW, cm, cmFor, lumenAt, part, phase, ruler } from '../lib/hand.mjs';
import { watch } from '../lib/switch.mjs';
import { LONG, clear, lines, pack, unpack } from '../lib/letter.mjs';
import { page, passing, columns } from '../lib/page.mjs';

const projectors = JSON.parse(await readFile('data/projectors.json', 'utf8'));
const weeks = await Promise.all((await readdir('data/weeks')).sort().map(async (f) => JSON.parse(await readFile(`data/weeks/${f}`, 'utf8'))));
const D = { projectors, sum: total(weeks), state: { at: '2027-01-01', why: null } }, html = page(D, 'cube26', { site: 'https://example.com', version: 'x', now: Date.parse('2026-12-28T12:00:00+09:00') });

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
test('구름이 짙을수록 이르고, 구름이 없으면 맑은 날과 같다', () => {
  const day = Date.parse('2026-12-29T12:00:00+09:00'), rows = (pct) => read({ hourly: { time: Array.from({ length: 24 }, (_, i) => `2026-12-29T${String(i).padStart(2, '0')}:00`), cloud_cover: Array(24).fill(pct) } }), at = (pct) => when(600, day, '서울', sky(rows(pct)));
  assert.equal(at(0), when(600, day)); assert.ok(at(100) < at(70) && at(70) <= at(0)); assert.ok((at(0) - at(100)) / 60e3 < 30); assert.equal(through(0), 1); assert.equal(through(100), 0.25);
  assert.equal(cloudAt(rows(40), Date.parse('2027-01-05T12:00:00+09:00')), null); assert.throws(() => read({ hourly: {} })); assert.throws(() => read(null));
});
test('저녁부터 새벽까지는 지금 바로, 낮에는 아니다', () => { for (const [t, want] of [['14:00', false], ['19:00', true], ['23:59', true], ['04:00', true], ['09:00', false]]) assert.equal(darkNow(600, Date.parse(`2026-12-29T${t}:00+09:00`)), want, t); assert.equal(darkNow(120, Date.parse('2026-12-29T23:00:00+09:00')), false); });
test('첫 HTML 맨 위에 그날의 시각과 도시, 이레치가 들어 있다', () => { const top = html.slice(0, html.indexOf('id="say"')); assert.match(top, /id="city"[\s\S]+12월 28일 1\d시( \d+분)?부터/); assert.equal(html.match(/<small>맑은 날<\/small>/g).length, 7); assert.ok(html.includes('https://open-meteo.com/')); });
test('낮에 필요하다고 말한 밝기만 센다', () => {
  assert.deepEqual(need('- 밝기: 낮에 보려면 최소 300~500안시 이상, 암막이면 100안시.'), { lo: 300, hi: 500, say: '낮에 보려면 최소 300~500안시 이상' }); assert.equal(need('대낮에 보려면 최소 3,000안시 이상이 필요하며').lo, 3000); assert.equal(need('* 1,000 안시 이상: 은은한 조명이 있거나 낮에도 어느 정도 관람 가능.').lo, 1000);
  for (const t of ['낮에도 쓰려면 AVUE Q7 이상', '4,000안시 루멘의 압도적인 밝기로 낮 시간에도 선명함', '낮에 보기 어렵기 때문에, 최소 300~500 안시루멘 이상', '밝기가 낮은 300안시 이상', '밤에는 300안시 이상']) assert.equal(need(t), null, t);
});
test('한 주 사이에 바꿔 말한 두 답은 질문도 AI도 같고, 둘 다 커튼을 말하지 않는다', () => { const [a, b] = swing(D.sum.day); assert.equal(a.q, b.q); assert.equal(a.m, b.m); assert.equal(Date.parse(b.week) - Date.parse(a.week), 7 * 86400e3); assert.ok(!/커튼/.test(a.say + b.say)); for (const d of [a, b]) assert.ok(html.includes(d.say)); assert.equal(swing([]), null); });

// 가짜 방과 가짜 카메라: 등이 바뀌면 노출이 tau(ms)로 늦게 따라와 어두워진 것을 감춘다. plan은 [언제, 방 빛]
function film({ tau, plan, shake = 0, hide = 0, end = 11000 }) {
  let seed = 7, L = plan[0][1], E = 0; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, wall = Array.from({ length: 200 }, () => 0.15 + 0.7 * R()), seen = [], out = [], add = watch();
  for (let t = 0; t < end; t += 33) {
    const to = plan.filter((p) => p[0] <= t).at(-1)[1]; L = to + (L - to) * Math.exp(-33 / 20); seen.push(L); const want = Math.min(60, 2.1 / (seen.at(-3) ?? L)); E = E ? E + (want - E) * (1 - Math.exp(-33 / tau)) : want;
    const o = Math.round((Math.sin(t / 190) + 1) * shake), v = Array.from({ length: 192 }, (_, i) => { const g = Math.round(255 * Math.min(1, L * 0.42 * wall[i + o] * E * (t > 3000 && i < 192 * hide ? 0.1 : 1)) ** (1 / 2.2)); return toLight(g); });
    const r = add({ t, v }); if (r) out.push(r);
  }
  return out;
}
test('진짜 등이 꺼지면 몇 배 어두워졌는지 알아챈다. 실제보다 크게 말하지 않는다', () => {
  for (const tau of [120, 250, 500]) {
    const [a, b, c, more] = film({ tau, plan: [[0, 1], [3000, 1 / 7], [6000, 1 / 14], [9000, 1]] });
    assert.ok(a > 4.5 && a < 7.3, `7배를 ${a}배로 읽음`); assert.ok(b > 1.6 && b < 2.2, `2배를 ${b}배로 읽음`); assert.equal(c, Infinity); assert.equal(more, undefined);
    const [d, e] = film({ tau, shake: 1, plan: [[0, 1], [3000, 1 / 7]] }); assert.ok(d > 4.5 && d < 7.3, `손에 들고 7배를 ${d}배로 읽음`); assert.equal(e, undefined);
  }
});
test('등을 끄지 않았으면 알아챘다고 하지 않는다', () => {
  assert.deepEqual(film({ tau: 250, shake: 3, plan: [[0, 1]] }), []); // 손이 떨릴 때
  assert.deepEqual(film({ tau: 250, hide: 0.6, plan: [[0, 1]], end: 3300 }), []); // 누가 벽을 반 넘게 가릴 때
});
test('새 주를 못 받으면 그 날짜와 까닭이 화면에 남고 앞선 주는 그대로다', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'lights-')); await cp('data', path.join(dir, 'data'), { recursive: true });
  const run = spawnSync(process.execPath, [path.resolve('scripts/update.mjs')], { cwd: dir, encoding: 'utf8', env: { ...process.env, GENRANK_API_KEY: 'grk_test', GENRANK_BASE: 'http://127.0.0.1:9' } });
  assert.notEqual(run.status, 0);
  const state = JSON.parse(await readFile(path.join(dir, 'data/state.json'), 'utf8')); assert.equal(state.why, 'down');
  assert.deepEqual(await readdir(path.join(dir, 'data/weeks')), await readdir('data/weeks'));
  const shown = page({ ...D, state }, 'cube26', { site: 'https://example.com', version: 'x', now: Date.now() });
  assert.match(shown, /GenRank\.com에서 응답을 못 받아서 새 측정 주를 더하지 못했다/);
});

test('초대장: 등을 켠 벽에서는 모든 기계로 안 읽히고, 다 끄면 모두 읽힌다', () => { for (const p of Object.values(projectors)) { assert.ok(clear(p.lumen, ALL) < 1.06, p.name); assert.ok(clear(p.lumen, PLACES[2].lux) < READ, p.name); assert.ok(clear(p.lumen, LUX.rest) > READ * 2, p.name); } });
test('초대장 주소: 담은 그대로 꺼내고, 잘리거나 바꿔 쓴 주소는 안 연다', () => {
  const at = Date.parse('2027-01-09T17:50:00+09:00'), one = { id: 'cube26', city: '서울', at, film: '8월의 크리스마스 & <b>#1</b>' }; assert.deepEqual(unpack(`#${pack(one)}`, projectors), one);
  assert.equal(unpack(`#${pack({ ...one, film: '가'.repeat(99) })}`, projectors).film.length, LONG); assert.equal(unpack(`#${pack({ ...one, film: 'a\u202eb\n c' })}`, projectors).film, 'ab c');
  for (const bad of ['', '#', '#p=cube26', `#${pack({ ...one, id: 'constructor' })}`, `#${pack({ ...one, city: '런던' })}`, `#${pack({ ...one, at: NaN })}`, `#${pack(one).slice(0, 30)}`]) assert.equal(unpack(bad, projectors), null, bad);
  assert.deepEqual(lines(one, '큐브').slice(0, 2), ['1월 9일 토요일', '17시 50분부터']);
});

test('폰을 벽에 대는 거리: 벽을 재는 셈과 같은 식이고, 밝은 기계일수록 가깝다', () => {
  for (const dy of [0, 0.05, PHONE.h / 2]) assert.ok(Math.abs(part(0, dy * 100, PHONE.d * 100) / share(PHONE, dy) - 1) < 0.002);
  const row = Object.values(projectors).sort((a, b) => a.lumen - b.lumen).map((p) => [p.lumen, cmFor(p.lumen)]);
  for (const [l, d] of row) { assert.ok(Math.abs(lumenAt(d) / l - 1) < 0.001); assert.ok(d >= 1.5, `${l}루멘은 ${d}cm라 못 댄다`); }
  for (let i = 1; i < row.length; i++) assert.ok(row[i][1] <= row[i - 1][1]);
  assert.equal(cm(cmFor(600)), '15'); assert.equal(ruler(cmFor(600)), '폰 길이만큼'); assert.equal(ruler(7), '폰 너비만큼');
});
test('벽에 켜는 동안 1초에 세 번 넘게 번쩍이지 않고, 저절로 끝난다', () => {
  assert.equal(phase(0), 'wait'); assert.equal(phase(SHOW.wait), 'white'); assert.equal(phase(SHOW.end + 1), 'end'); let n = 0, was = '';
  for (let t = SHOW.wait; t < SHOW.wait + 36000; t += 20) { const p = phase(t); if (p === 'white' && was !== p) n++; was = p; } assert.equal(n, 10);
});
