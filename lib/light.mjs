// 폰 화면을 촛불로 써서 벽에 떨어지는 방 빛(럭스)을 어림한다.
// 흰 화면을 켠 순간과 끈 순간의 벽 밝기 비만 쓰므로 벽 색과 카메라 노출값을 몰라도 된다.

// 화면 크기(m)와 벽까지 거리(m). 카메라는 화면 위쪽 끝에 있다고 본다
export const PHONE = { w: 0.070, h: 0.150, d: 0.155, nits: 550 };

// 벽의 한 점에서 본 화면의 몫(0~1). 점은 화면 가운데에서 위로 dy만큼 떨어져 있다
export function share({ w, h, d } = PHONE, dy = h / 2, n = 40) {
  let s = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const x = ((i + 0.5) / n - 0.5) * w, y = ((j + 0.5) / n - 0.5) * h - dy;
    s += d * d / (x * x + y * y + d * d) ** 2;
  }
  return s * w * h / (n * n) / Math.PI;
}

// 0~255 화면 회색이 내는 빛의 몫과 그 거꾸로
export const toLight = (g) => { const v = g / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
export const toGray = (l) => Math.round(255 * (l <= 0.0031308 ? l * 12.92 : 1.055 * l ** (1 / 2.4) - 0.055));

const mid = (a) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n ? (s[(n - 1) >> 1] + s[n >> 1]) / 2 : NaN; };

// frames: [{t, v}] v는 벽 가운데의 빛(0~1, 감마를 푼 값). flips: [{t, on}] 화면을 바꾼 때(ms).
// 화면을 바꾼 바로 앞뒤 장면은 카메라 노출이 같으므로 그 비만 쓴다. 카메라가 늦게 오는 만큼(lag)은 스스로 찾는다.
export function edgeRatio(frames, flips) {
  let best = null;
  for (let lag = 0; lag <= 500; lag += 10) {
    const logs = [];
    for (const f of flips) {
      const at = f.t + lag;
      const a = frames.filter((x) => x.t < at && x.t > at - 130).slice(-3), b = frames.filter((x) => x.t >= at && x.t < at + 130).slice(0, 3);
      if (a.length < 2 || b.length < 2) continue;
      const line = (p) => { // 노출이 천천히 따라오는 것을 곧게 이어 바꾼 순간으로 되돌림
        const n = p.length, tm = p.reduce((s, x) => s + x.t, 0) / n, y = p.map((x) => Math.log(Math.max(x.v, 1e-5))), ym = y.reduce((s, v) => s + v, 0) / n;
        const q = p.reduce((s, x) => s + (x.t - tm) ** 2, 0); const k = q ? p.reduce((s, x, i) => s + (x.t - tm) * (y[i] - ym), 0) / q : 0;
        return ym + 0.5 * k * (at - tm);
      };
      logs.push((line(b) - line(a)) * (f.on ? 1 : -1));
    }
    if (logs.length < 4) continue;
    const m = mid(logs), spread = mid(logs.map((x) => Math.abs(x - m)));
    if (!best || m > best.m) best = { m, spread, lag, n: logs.length };
  }
  if (!best) return null;
  return { ratio: Math.exp(best.m), spread: best.spread, lag: best.lag, edges: best.n };
}

// 비에서 방 빛(럭스). gray는 그때 화면 회색(0~255)
// 화면 위쪽이 브라우저 줄로 가려졌을 때, 실제로 빛나는 면과 카메라에서 그 가운데까지
export function lit(seen, phone = PHONE) {
  const k = Math.max(0.3, Math.min(1, seen));
  return { phone: { ...phone, h: phone.h * k }, dy: phone.h - phone.h * k / 2 };
}

export function roomLux(ratio, gray, phone = PHONE, dy = phone.h / 2) {
  if (!(ratio > 1)) return Infinity;
  const f = share(phone, dy);
  return Math.PI * phone.nits * toLight(gray) * f / (ratio - 1) / (1 - share());
}

// 다음에 쓸 회색. 비가 2쯤이면 카메라의 색 보정이 비를 덜 망가뜨린다
export function nextGray(ratio, gray) {
  if (!(ratio > 1)) return 255;
  return Math.max(16, Math.min(255, toGray(Math.min(1, toLight(gray) / (ratio - 1)))));
}

// 100인치 화면에서 흰 곳이 검은 곳의 몇 배인가
export const contrast = (lumen, lux, m2 = 2.757) => 1 + lumen / m2 / Math.max(lux, 0.05);
