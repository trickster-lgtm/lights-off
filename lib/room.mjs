// 거실 벽에 떨어지는 빛(럭스)과 거기서 나오는 셈. 화면과 시험이 같은 값을 쓴다
import { contrast } from './light.mjs';
import { darkFrom, outdoorLux, sunAltitude } from './dusk.mjs';
export const M2 = 2.757; // 100인치 화면 넓이
export const LUX = { ceil: 95, lamp: 14, rest: 0.9 };
export const ALL = LUX.ceil + LUX.lamp + LUX.rest; // 거실등과 스탠드를 다 켠 벽
export const ROOM = 0.015, CURTAIN = 0.2, NOON = 43500; // 창으로 드는 몫, 커튼이 들이는 몫, 12월 말 서울 맑은 한낮의 바깥 밝기
export const PLACES = [
  { id: 'ceil', name: '밤, 거실등과 스탠드를 켠 채', pick: '거실등과 스탠드', lux: LUX.ceil + LUX.lamp + LUX.rest },
  { id: 'day', name: '겨울 한낮, 커튼만 친 채', pick: '한낮에 커튼만', lux: NOON * ROOM * CURTAIN },
  { id: 'lamp', name: '밤, 스탠드만 켠 채', pick: '스탠드만', lux: LUX.lamp + LUX.rest },
  { id: 'off', name: '밤, 다 끈 채', pick: '다 껐다', lux: LUX.rest },
];
// 글자를 읽는 최소 차이(ISO 9241-3)와 움직이는 영상의 최소 차이(ANSI/INFOCOMM 3M-2011, full motion video)
export const READ = 3, CINEMA = 80;
// 조명을 켜고 쓰려면 이만큼은 되어야 한다고 AI가 말한 밝기
export const EXPERT = 3000;
export const times = (lumen, lux) => contrast(lumen, lux, M2);
export const num = (x) => (x < 10 ? (Math.floor(x * 10) / 10).toFixed(1).replace('.0', '') : Math.floor(x).toLocaleString('ko-KR'));
export const level = (x) => (x < READ ? 0 : x < CINEMA ? 1 : 2);
export const HEAD = ['안 보인다', '보이지만 흐리다', '극장이 된다'], BETTER = '더 또렷하다';
// 눈이 방 밝기에 맞추는 노출(로그)과, 그 빛을 화면의 0~255로 바꾸기. amb는 벽 빛(럭스), w는 흰 곳에 닿는 기계 빛
export const expo = (amb, w) => Math.log(0.66 / Math.max(amb * 0.79, 0.085 * w)), tone = (v) => 255 * Math.min(1, (v * (1 + v / 9)) / (1 + v) * 1.28) ** (1 / 2.2);
// 등 하나를 끄는 것과 같은 효과를 기계로 내려면 몇 루멘이어야 하나. 비가 루멘 나누기 럭스라서 그대로 나온다
export const worth = (lumen, before, after) => Math.round(lumen * before / after / 100) * 100;
export const CITIES = { 서울: [37.5665, 126.978], 인천: [37.4563, 126.7052], 강릉: [37.7519, 128.8761], 대전: [36.3504, 127.3845], 대구: [35.8714, 128.6014], 광주: [35.1595, 126.8526], 부산: [35.1796, 129.0756], 제주: [33.4996, 126.5312] };
// 그날 그 도시에서, 불을 끈 거실 벽이 그 기계로 영화 기준을 넘는 때. 다 꺼도 모자란 기계는 null
export function when(lumen, day, city = '서울', sky) {
  const want = lumen / M2 / (CINEMA - 1) - LUX.rest; if (want <= 0) return null;
  const [lat, lon] = CITIES[city], noon = Math.floor((day + 9 * 3600e3) / 86400e3) * 86400e3 + 3 * 3600e3;
  return darkFrom({ lux: ROOM * outdoorLux(sunAltitude(noon, lat, lon)), at: noon, lat, lon, want, sky });
}
// 지금 벌써 그만큼 어두운가. 저녁부터 다음 날 새벽까지
export function darkNow(lumen, now, city = '서울', sky = () => 1) {
  const want = lumen / M2 / (CINEMA - 1) - LUX.rest, [lat, lon] = CITIES[city];
  return want > 0 && ROOM * outdoorLux(sunAltitude(now, lat, lon)) * sky(now) <= want;
}
export const hm = (t) => { const d = new Date(t + 9 * 3600e3), m = d.getUTCMinutes(); return `${d.getUTCHours()}시${m ? ` ${m}분` : ''}`; };
