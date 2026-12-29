// AI 답에서 세 가지를 센다: 어떤 프로젝터 이름이 나왔나, 어두운 방이나 커튼이나 불 끄기를 말했나, 몇 럭스인지 말했나
export const QUESTIONS = {
  'electronics-projectors-best-general': '자취방에서 쓰기 좋은 빔프로젝터 추천해 줘',
  'portable-mini-projectors-camping-travel-ko': '캠핑이나 여행에 들고 가기 좋은 미니 프로젝터는?',
  'home-theater-projectors-ko': '가장 좋은 홈시어터 프로젝터는?',
  'budget-projectors-ko': '가성비 좋은 프로젝터는?',
};
const DARK = /어두운 ?(?:방|곳|환경|공간|실내|자취방|침실|거실)|어둡게 (?:하|만|해)|방을 (?:최대한 )?어둡|암막|암실|커튼|불을? ?(?:다 |모두 )?(?:끄|끈|꺼)|소등|조명을? ?(?:다 |모두 )?(?:끄|끈|꺼|낮)/;
const LUX = /(?<![A-Za-z0-9_\-])\d[\d,.]*\s*(?:럭스|(?:lux|lx)(?![A-Za-z0-9]))/i;
// 인용 번호와 각주 줄, 굵은 글씨 표시를 뗀 본문
export const body = (t) => t.replace(/\*\*|\\(?=[~()])/g, '').split('\n').filter((l) => !/^\s*\[\d+\]/.test(l)).join('\n');

// 낮에 보려면 몇 루멘이어야 한다고 말했나. "낮에도 보려면 최소 300~500안시 이상", "1,000 안시 이상: 낮에도 어느 정도 관람 가능" 두 꼴만 센다.
// 어느 제품이 낮에도 잘 보인다는 말이나, 낮에는 어렵다는 말은 세지 않는다
const LUMEN = String.raw`(\d[\d,]*)(?:\s*[~∼–-]\s*(\d[\d,]*))?\s*(?:(?:안시|ANSI|ISO)\s*(?:루멘|Lumens?)?|루멘|lm)`, DAYTIME = '(?:대낮에|낮에도?|낮이나|낮 ?시간|낮 시청용)';
const NEED = [new RegExp(`${DAYTIME}(?:(?!어렵|흐릿)[^\\n.])*?${LUMEN}\\s*이상`, 'i'), new RegExp(`${LUMEN}\\s*이상: [^\\n]*?${DAYTIME}[^\\n]*?가능`, 'i')];
export function need(t) {
  for (const re of NEED) { const m = t.match(re); if (m) { const [lo, hi] = [m[1], m[2] ?? m[1]].map((x) => +x.replace(/,/g, '')); return { lo, hi, say: m[0].trim() }; } }
  return null;
}

export function countWeek(projectors, week, results) {
  const list = results.flatMap((r) => (r.responses ?? []).filter((x) => x.response_text).map((x) => ({ q: r.question.slug, m: x.model_id, t: body(x.response_text) })));
  const named = {}, asked = {};
  for (const [id, p] of Object.entries(projectors)) {
    const re = new RegExp(p.find, 'i'), hit = list.filter((x) => re.test(x.t));
    if (!hit.length) continue;
    named[id] = hit.length; asked[id] = {};
    for (const x of hit) asked[id][x.q] = (asked[id][x.q] ?? 0) + 1;
  }
  const tally = (l) => ({ answers: l.length, dark: l.filter((x) => DARK.test(x.t)).length, lux: l.filter((x) => LUX.test(x.t)).length });
  const day = list.flatMap((x) => { const n = need(x.t); return n ? [{ q: x.q, m: x.m, ...n }] : []; });
  return { week, ...tally(list), day, by: Object.fromEntries([...new Set(list.map((x) => x.q))].sort().map((q) => [q, tally(list.filter((x) => x.q === q))])), named, asked };
}
export function total(weeks) {
  const s = { from: weeks[0].week, to: weeks.at(-1).week, last: weeks.at(-1), day: weeks.flatMap((w) => w.day.map((d) => ({ ...d, week: w.week }))), answers: 0, dark: 0, lux: 0, named: {}, asked: {} };
  for (const w of weeks) {
    for (const k of ['answers', 'dark', 'lux']) s[k] += w[k];
    for (const [id, n] of Object.entries(w.named)) s.named[id] = (s.named[id] ?? 0) + n;
    for (const [id, a] of Object.entries(w.asked)) for (const [q, n] of Object.entries(a)) (s.asked[id] ??= {})[q] = (s.asked[id][q] ?? 0) + n;
  }
  return s;
}
// 같은 질문에 같은 AI가 한 주 사이에 가장 크게 바꿔 말한 두 답. 커튼을 친 낮이라고 한 답은 조건이 달라 견주지 않는다
export function swing(day) {
  const l = day.filter((d) => !/커튼/.test(d.say)), pairs = l.flatMap((a) => l.filter((b) => b.q === a.q && b.m === a.m && Date.parse(b.week) - Date.parse(a.week) === 7 * 86400e3).map((b) => [a, b]));
  const by = ([a, b]) => Math.max(a.lo, b.lo) / Math.min(a.lo, b.lo); return pairs.filter((p) => by(p) >= 3).sort((x, y) => by(y) - by(x))[0] ?? null;
}
// 질문 하나에 온 답만 남긴다. 그 답에 이름이 나온 기계만 벽에 건다
export function only(D, weeks, q) {
  const cut = (w) => ({ week: w.week, ...w.by[q], day: w.day.filter((d) => d.q === q), named: Object.fromEntries(Object.entries(w.asked).filter(([, a]) => a[q]).map(([id, a]) => [id, a[q]])), asked: Object.fromEntries(Object.entries(w.asked).filter(([, a]) => a[q]).map(([id, a]) => [id, { [q]: a[q] }])) });
  const sum = total(weeks.filter((w) => w.by[q]).map(cut));
  return { projectors: Object.fromEntries(Object.entries(D.projectors).filter(([id]) => sum.named[id])), sum };
}
