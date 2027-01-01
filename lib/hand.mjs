// 폰 흰 화면을 벽에 가까이 대면, 그 거리에 따라 프로젝터가 벽에 보내는 빛과 세기가 같아진다.
// 그림은 못 비춘다. 벽 한가운데에 떨어지는 빛의 양(럭스)만 같다. 화면은 6인치대 폰, 가장 밝게 550니트로 잡은 어림
import { PHONE } from './light.mjs';
import { M2 } from './room.mjs';
const W = PHONE.w * 100, H = PHONE.h * 100; // cm
// 화면과 나란한 벽의 한 점이 받는 몫(0~1). 점은 화면 가운데에서 가로 x, 세로 y(cm), 벽까지는 d(cm)
const corner = (a, b, d) => { const p = Math.sqrt(a * a + d * d), q = Math.sqrt(b * b + d * d); return (a / p * Math.atan(b / p) + b / q * Math.atan(a / q)) / (2 * Math.PI); };
export const part = (x, y, d) => corner(W / 2 - x, H / 2 - y, d) + corner(W / 2 + x, H / 2 - y, d) + corner(W / 2 - x, H / 2 + y, d) + corner(W / 2 + x, H / 2 + y, d);
export const luxAt = (d, x = 0, y = 0, nits = PHONE.nits) => Math.PI * nits * part(x, y, d);
export const lumenAt = (d, nits) => luxAt(d, 0, 0, nits) * M2; // 그 빛을 100인치 화면에 고루 보내는 프로젝터의 밝기
export function cmFor(lumen, nits) { let a = 0.1, b = 200; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (lumenAt(m, nits) > lumen) a = m; else b = m; } return a; }
export const cm = (d) => (d < 10 ? `${Math.round(d * 2) / 2}` : `${Math.round(d)}`);
export const round = (l) => (l < 1000 ? Math.round(l / 10) * 10 : Math.round(l / 100) * 100);
// 자 없이 재는 말. 폰이 곧 자다
export const ruler = (d) => (d < 2.5 ? '손가락 하나 두께만큼' : d < 5.5 ? '폰 너비의 반만큼' : d < 9 ? '폰 너비만큼' : d < 12.5 ? '폰 너비보다 조금 더' : d < 17.5 ? '폰 길이만큼' : d < 26 ? '폰 길이의 한 배 반만큼' : '폰 길이의 두 배쯤');
export const NEAR = W, FAR = H;
// 벽에 켜 보는 순서. 벽으로 돌릴 틈 3초, 그 뒤 흰 장면 2.4초와 검은 장면 1.2초를 번갈아
export const SHOW = { wait: 3000, white: 2400, black: 1200, hold: 1000, end: 180e3 };
export const phase = (ms) => (ms < SHOW.wait ? 'wait' : ms > SHOW.end ? 'end' : (ms - SHOW.wait) % (SHOW.white + SHOW.black) < SHOW.white ? 'white' : 'black');
