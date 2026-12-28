// 해 높이와 바깥 밝기. 낮에 벽을 한 번 재 두면 창으로 드는 몫이 정해지고, 그 뒤로 몇 시에 어두워지는지 셈할 수 있다
const R = Math.PI / 180;
export function sunAltitude(ms, lat, lon) {
  const d = ms / 86400000 + 2440587.5 - 2451545, g = (357.529 + 0.98560028 * d) * R, q = 280.459 + 0.98564736 * d;
  const l = (q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * R, e = (23.439 - 0.00000036 * d) * R;
  const ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), dec = Math.asin(Math.sin(e) * Math.sin(l));
  const h = ((280.46062 + 360.98564737 * d + lon) * R - ra);
  return Math.asin(Math.sin(lat * R) * Math.sin(dec) + Math.cos(lat * R) * Math.cos(dec) * Math.cos(h)) / R;
}
// 맑은 날 바깥 바닥 밝기(럭스). 해 높이 구간마다 쓰는 다항식(Seidelmann 1992). 원래 표를 못 구해 해 질 때와 시민박명 끝의 알려진 밝기로 맞는지 봤다
const T = [[20, 3.74, 3.97, -4.07, 1.47], [5, 3.05, 13.28, -45.98, 64.33], [-0.8, 2.88, 22.26, -207.64, 1034.30], [-5, 2.88, 21.81, -258.11, -858.36], [-12, 2.70, 12.17, -431.69, -1899.83], [-18, 13.84, 262.72, 1447.42, 2797.93]];
export function outdoorLux(alt) {
  const p = T.find((x) => alt >= x[0]); if (!p) return 0.0006;
  const x = alt / 90; return 10 ** (p[1] + p[2] * x + p[3] * x * x + p[4] * x ** 3);
}
// 낮에 잰 벽 밝기(불은 끈 채)에서, 벽이 want럭스보다 어두워지는 때
export function darkFrom({ lux, at, lat, lon, want, day = at, sky = () => 1 }) {
  const k = lux / outdoorLux(sunAltitude(at, lat, lon)), noon = Math.floor((day + 9 * 3600e3) / 86400e3) * 86400e3 + 3 * 3600e3;
  for (let t = noon; t < noon + 12 * 3600e3; t += 60e3) if (k * outdoorLux(sunAltitude(t, lat, lon)) * sky(t) <= want) return t;
  return null;
}
