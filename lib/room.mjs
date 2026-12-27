// 거실 벽에 떨어지는 빛(럭스)과 거기서 나오는 셈. 화면과 시험이 같은 값을 쓴다
import { contrast } from './light.mjs';
import { darkFrom, outdoorLux, sunAltitude } from './dusk.mjs';
export const M2 = 2.757; // 100인치 화면 넓이
export const LUX = { ceil: 95, lamp: 14, rest: 0.9 };
export const ROOM = 0.015, CURTAIN = 0.2, NOON = 43500; // 창으로 드는 몫, 커튼이 들이는 몫, 12월 말 서울 맑은 한낮의 바깥 밝기
export const PLACES = [
  { id: 'ceil', name: '밤, 거실등과 스탠드를 켠 채', pick: '거실등과 스탠드', lux: LUX.ceil + LUX.lamp + LUX.rest },
  { id: 'day', name: '겨울 한낮, 커튼만 친 채', pick: '한낮에 커튼만', lux: NOON * ROOM * CURTAIN },
  { id: 'lamp', name: '밤, 스탠드만 켠 채', pick: '스탠드만', lux: LUX.lamp + LUX.rest },
  { id: 'off', name: '밤, 다 끈 채', pick: '다 껐다', lux: LUX.rest },
];
// 글자를 읽는 최소 차이(ISO 9241-3), 발표 화면의 최소 차이(ANSI/INFOCOMM 3M-2011), 우리가 극장이라 부르는 차이
export const READ = 3, CLEAR = 15, CINEMA = 40;
export const times = (lumen, lux) => contrast(lumen, lux, M2);
export const num = (x) => (x < 10 ? (Math.floor(x * 10) / 10).toFixed(1).replace('.0', '') : String(Math.floor(x)));
export const level = (x) => (x < READ ? 0 : x < CLEAR ? 1 : x < CINEMA ? 2 : 3);
export const HEAD = ['안 보인다', '흐리게 보인다', '또렷하게 보인다', '극장이 된다'];
// 등 하나를 끄는 것과 같은 효과를 기계로 내려면 몇 루멘이어야 하나. 비가 루멘 나누기 럭스라서 그대로 나온다
export const worth = (lumen, before, after) => Math.round(lumen * before / after / 100) * 100;
export const CITIES = { 서울: [37.5665, 126.978], 인천: [37.4563, 126.7052], 강릉: [37.7519, 128.8761], 대전: [36.3504, 127.3845], 대구: [35.8714, 128.6014], 광주: [35.1595, 126.8526], 부산: [35.1796, 129.0756], 제주: [33.4996, 126.5312] };
// 그날 그 도시에서, 불을 끈 거실 벽이 그 기계로 극장이 되는 때
export function when(lumen, day, city = '서울') {
  const [lat, lon] = CITIES[city], noon = Math.floor((day + 9 * 3600e3) / 86400e3) * 86400e3 + 3 * 3600e3;
  return darkFrom({ lux: ROOM * outdoorLux(sunAltitude(noon, lat, lon)), at: noon, lat, lon, want: lumen / M2 / (CINEMA - 1) });
}
export const hm = (t) => { const d = new Date(t + 9 * 3600e3), m = d.getUTCMinutes(); return `${d.getUTCHours()}시${m ? ` ${m}분` : ''}`; };
