// 구름 예보로 그날 저녁이 맑은 날보다 얼마나 일찍 어두워지는지 셈한다. 예보는 브라우저가 Open-Meteo에서 바로 받는다(키 없음)
export const SOURCE = 'https://open-meteo.com/', KEEP_MS = 3 * 3600e3;
// 구름이 하늘을 덮은 몫(%)에서 바닥에 닿는 빛의 몫. Kasten, Czeplak(1980)의 식. 해가 진 뒤에도 같은 몫으로 준다고 어림했다
export const through = (pct) => 1 - 0.75 * (Math.min(100, Math.max(0, pct)) / 100) ** 3.4;
export const word = (pct) => (pct < 30 ? '맑음' : pct < 80 ? '구름' : '흐림');
export const address = ([lat, lon]) => `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=cloud_cover&timezone=Asia%2FSeoul&forecast_days=8`;
// 받은 것을 시각(밀리초)과 구름(%)의 줄로 바꾼다. 모양이 다르면 못 받은 것으로 친다
export function read(json) {
  const t = json?.hourly?.time, c = json?.hourly?.cloud_cover;
  if (!Array.isArray(t) || !Array.isArray(c) || t.length < 24 || t.length !== c.length) throw new Error('예보 모양이 다름');
  return t.map((x, i) => [Date.parse(`${x}:00+09:00`), c[i]]).filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b));
}
// 그 시각의 구름. 한 시간 사이는 곧게 잇는다. 예보가 없는 때면 null
export function cloudAt(rows, ms) {
  const i = rows?.findIndex(([t]) => t > ms) ?? -1; if (i < 1) return null;
  const [a, b] = [rows[i - 1], rows[i]]; return b[0] - a[0] > 2 * 3600e3 ? null : a[1] + (b[1] - a[1]) * (ms - a[0]) / (b[0] - a[0]);
}
export const sky = (rows) => (ms) => { const c = cloudAt(rows, ms); return c === null ? 1 : through(c); };
