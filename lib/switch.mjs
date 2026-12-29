// 카메라가 보는 방이 갑자기 어두워진 순간을 알아채고, 몇 배 어두워졌는지 어림한다.
// 카메라는 곧 노출을 올려 어두워진 것을 감춘다. 그래서 등을 끈 바로 뒤, 노출이 따라오기 전의 가장 어두운 장면만 쓴다.
const mid = (a) => { const s = a.slice().sort((x, y) => x - y), n = s.length; return n ? (s[(n - 1) >> 1] + s[n >> 1]) / 2 : NaN; };
// 카메라가 구별하는 가장 어두운 값, 하얗게 날아간 값, 견줄 만큼 밝은 칸, 등을 껐다고 볼 가장 작은 비
const FLOOR = 0.0012, CLIP = 0.9, SEEN = 0.02; export const LEAST = 1.5, SETTLE = 1500;
// 견줄 수 있는 칸이 열에 둘도 안 되면 방이 이미 어둡거나 하얗게 날아간 것이다
export const usable = (v) => v.filter((x) => x > SEEN && x < CLIP).length >= v.length * 0.2;
// 돌려준 함수에 장면 { t: 밀리초, v: 칸마다의 빛(0~1, 감마를 푼 값) }을 차례로 넣는다. 등이 꺼지면 몇 배 어두워졌는지를, 다시 켜지면 Infinity를, 아니면 null을 준다
export function watch() {
  let past = [], hit = null, rest = 0; // rest: 등이 바뀐 뒤 카메라가 노출을 다시 맞추는 동안은 보지 않는다
  const fall = (a, b) => mid(a.flatMap((x, i) => (x > SEEN && x < CLIP ? [Math.log(Math.max(b[i], FLOOR) / x)] : [])));
  return (f) => {
    if (f.t < rest) return null;
    past = [...past.filter((x) => x.t > f.t - 1300), f];
    if (hit) { hit.low = Math.min(hit.low, fall(hit.ref, f.v)); if (f.t < hit.t + 260) return null; const r = Math.exp(-hit.low); hit = null; past = []; rest = f.t + SETTLE; return r >= LEAST ? r : null; }
    const old = past.filter((x) => x.t <= f.t - 330).slice(-6); if (old.length < 5) return null;
    const ref = f.v.map((_, i) => old.reduce((s, x) => s + x.v[i], 0) / old.length); if (!usable(ref)) return null;
    // 손이나 사람이 가린 것은 한쪽만 어두워진다. 열에 여덟 칸이 함께 어두워졌을 때만 등으로 본다
    const seen = ref.map((x, i) => [x, f.v[i]]).filter(([x]) => x > SEEN), low = fall(ref, f.v);
    if (low < -0.35 && seen.filter(([x, y]) => Math.log(Math.max(y, FLOOR) / x) < -0.2).length > seen.length * 0.8) hit = { t: f.t, ref, low };
    // 다시 켠 것. 하얗게 날아가 몇 배인지는 모르므로 켰다는 것만 알린다
    else if (seen.length && seen.filter(([x, y]) => Math.log(y / x) > 0.4).length > seen.length * 0.8) { past = []; rest = f.t + SETTLE; return Infinity; }
    return null;
  };
}
