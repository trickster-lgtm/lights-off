// 늦거나, 못 받거나, 비었거나, 못 쟀을 때 화면에 띄우는 말을 여기 모았다. 쓰는 곳: web/app.js, web/wall.js, web/myroom.js, lib/page.mjs
export const SLOW_MS = 2500, STALE_DAYS = 14;
export const NOTICE = {
  slow: '그림을 받는 중이다. 숫자와 단추는 지금도 맞다.',
  failed: '그림을 못 받았다. 숫자와 단추는 그대로 쓸 수 있다.',
  offline: '인터넷이 끊겼다. 이어지면 그림을 다시 받는다.',
  flat: '이 브라우저는 움직이는 그림을 못 그려 멈춘 그림으로 보인다.',
  empty: '이번 주 AI 답에는 이 제품 이름이 없다.',
  stale: '새 측정 주 자료를 아직 못 받았다. 아래 주까지 센 것이다.',
  skyslow: '날씨를 받는 중이다. 먼저 맑은 날로 셈했다.',
  skyfail: '날씨를 못 받아 맑은 날로 셈했다.',
  denied: '카메라를 허용해야 잴 수 있다. 허용했으면 다시 잰다를 누른다.',
  nocam: '카메라를 못 열었다. 다른 앱이 카메라를 쓰고 있으면 닫고 다시 잰다를 누른다.',
  nosee: '카메라를 허용해야 벽에 걸 수 있다. 허용했으면 다시 비춘다를 누른다.',
  noroom: '이 브라우저는 벽에 영화를 못 얹는다. 아래 그림 벽에서는 그대로 된다.',
  already: '벽이 어둡거나 너무 밝아 견줄 수 없다. 등을 켜고 벽을 비춘다.',
  still: '아직 등이 꺼진 것을 못 알아챘다. 벽을 그대로 비춘 채 켰다가 다시 끈다.',
  unread: '못 쟀다. 폰 화면을 가장 밝게 하고 벽에 더 가까이 대고 다시 잰다.',
};
// GenRank.com에 새 주가 있는지 마지막으로 확인한 날과 그 결과(data/state.json, scripts/update.mjs가 적는다)를 화면에 적는다
const WHY = { quota: '하루에 받을 수 있는 양을 다 써서', short: '답이 아직 덜 모여서', down: 'GenRank.com에서 응답을 못 받아서' };
export const fresh = ({ at, why }) => {
  const [, m, d] = at.split('-').map(Number);
  return why ? `${m}월 ${d}일에 ${WHY[why] ?? WHY.down} 새 측정 주를 더하지 못했다. 앞선 주까지 센 것이다.` : `새 측정 주가 있는지 ${m}월 ${d}일에 확인했다.`;
};
// 그림 하나를 받는다. 늦으면 알리고, 못 받으면 알리고 다시 받을 길을 준다
export async function picture(url, show, again) {
  const late = setTimeout(() => show('slow'), SLOW_MS);
  try {
    const img = new Image(); img.src = url; await img.decode(); show(null); return img;
  } catch {
    const off = navigator.onLine === false; show(off ? 'offline' : 'failed', again);
    if (off) addEventListener('online', again, { once: true });
    return null;
  } finally { clearTimeout(late); }
}
