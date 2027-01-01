// 불을 꺼야 읽히는 초대장. 내용은 주소의 # 뒤에만 들어 있어 서버로 가지 않는다
import { ALL, CITIES, LUX, M2, hm } from './room.mjs';
export const LONG = 24, FAINT = 1.05; // 제목 글자 수, 등을 켠 벽에서 글씨가 벽보다 몇 배 밝은가(1이면 아예 안 보임)
// 어두운 장면에 쓴 글씨다. 가장 밝은 흰색의 몇 몫으로 쓰면 거실등을 켠 벽에 묻히나
export const ink = (lumen) => Math.min(0.2, (FAINT - 1) * ALL * M2 / lumen);
// 글씨가 벽보다 몇 배 밝은가
export const clear = (lumen, lux) => 1 + lumen * ink(lumen) / M2 / lux;
const clean = (s) => String(s ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim().slice(0, LONG);
export const pack = ({ id, city, at, film }) => new URLSearchParams({ p: id, c: city, t: Math.round(at / 60e3), ...(clean(film) && { m: clean(film) }) }).toString();
// 주소가 잘렸거나 없는 프로젝터, 없는 도시면 null
export function unpack(hash, known) {
  const q = new URLSearchParams(String(hash).replace(/^#/, '')), id = q.get('p'), city = q.get('c'), at = Number(q.get('t')) * 60e3;
  if (!Object.hasOwn(known, id ?? '') || !Object.hasOwn(CITIES, city ?? '') || !(at > Date.UTC(2026, 0, 1) && at < Date.UTC(2100, 0, 1))) return null;
  return { id, city, at, film: clean(q.get('m')) };
}
export const date = (t) => { const d = new Date(t + 9 * 3600e3); return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 ${'일월화수목금토'[d.getUTCDay()]}요일`; };
export const lines = ({ city, at, film }, name) => [date(at), `${hm(at)}부터`, film || '불 끄고 영화', `${city}, ${name}`];
export const DARK = LUX.rest;
