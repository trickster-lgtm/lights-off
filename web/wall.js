// 폰 화면을 촛불 삼아 벽 밝기를 잰다. 화면을 켠 순간과 끈 순간의 비만 쓰므로 벽 색과 카메라 노출을 몰라도 된다
import { edgeRatio, lit, nextGray, roomLux, toLight } from './lib/light.mjs';
import { NOTICE } from './lib/notice.mjs';
const box = document.getElementById('meas'), wait = (t) => new Promise((r) => setTimeout(r, t));
const cv = document.createElement('canvas'); cv.width = cv.height = 48; const g = cv.getContext('2d', { willReadFrequently: true });
const video = Object.assign(document.createElement('video'), { playsInline: true, muted: true });
let cam = null, from = null;
const stop = () => { cam?.getTracks().forEach((t) => t.stop()); cam = null; };
export const close = () => { stop(); box.hidden = true; box.classList.remove('lit'); document.documentElement.style.overflow = ''; from?.focus(); };

function eye() { // 카메라 가운데 네모의 밝기(0~1)
  const w = video.videoWidth, h = video.videoHeight, s = Math.min(w, h) * 0.3; g.drawImage(video, (w - s) / 2, (h - s) / 2, s, s, 0, 0, 48, 48);
  const d = g.getImageData(0, 0, 48, 48).data; let q = 0; for (let i = 0; i < d.length; i += 4) q += 0.2126 * toLight(d[i]) + 0.7152 * toLight(d[i + 1]) + 0.0722 * toLight(d[i + 2]); return q / 2304;
}
async function blink(gray) {
  const frames = [], flips = []; let live = true; const next = (f) => (video.requestVideoFrameCallback ? video.requestVideoFrameCallback(f) : requestAnimationFrame(f));
  const grab = () => { if (!live) return; frames.push({ t: performance.now(), v: eye() }); next(grab); }; next(grab); await wait(700);
  for (let i = 0; i < 14; i++) { const on = i % 2 === 0; box.style.background = on ? `rgb(${gray},${gray},${gray})` : '#000'; await new Promise((r) => requestAnimationFrame(r)); flips.push({ t: performance.now(), on }); await wait(420); }
  await wait(500); live = false; return edgeRatio(frames, flips);
}
async function run(done) {
  if (!cam) try {
    if (!navigator.mediaDevices) throw new Error('none');
    cam = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } }, audio: false }); video.srcObject = cam; await video.play();
  } catch (e) { return ask(done, e.name === 'NotAllowedError' ? NOTICE.denied : NOTICE.nocam); }
  let lock = null; try { lock = await navigator.wakeLock?.request('screen'); } catch { /* 없어도 잰다 */ }
  box.classList.add('lit'); box.innerHTML = ''; box.style.background = '#000'; await wait(1500);
  let gray = 255, r = null;
  for (let k = 0; k < 3 && cam; k++) { r = await blink(gray); if (!r) break; const n = nextGray(r.ratio, gray); if (Math.abs(n - gray) < 12 || k === 2) break; gray = n; }
  box.classList.remove('lit'); box.style.background = ''; lock?.release?.();
  if (!cam) return;
  // 브라우저가 버벅여 견줄 수 있는 깜박임이 반이 안 되면 틀린 값이 나올 수 있다. 그때는 못 쟀다고 한다
  if (!r || r.edges < 7 || !(r.ratio > 1.03) || r.spread > 0.35 * Math.log(r.ratio) + 0.03) return ask(done, NOTICE.unread);
  const L = lit(innerHeight / screen.height), lux = roomLux(r.ratio, gray, L.phone, L.dy); close(); done(lux);
}
export function ask(done, why) {
  from = from ?? document.activeElement; box.hidden = false; document.documentElement.style.overflow = 'hidden';
  box.innerHTML = `<div><h2>내 벽에서 재기</h2>${why ? `<p class="why" role="alert">${why}</p>` : ''}<ol><li>폰 화면 밝기를 끝까지 올린다.</li><li>평소 영화 볼 때처럼 불을 맞춘다.</li><li>화면이 벽을 보게 폰을 세워 들고, 폰 하나 길이만큼 띄운다.</li></ol><p>20초쯤 화면이 1초에 한 번 남짓 번쩍인다. 번쩍이는 빛에 예민하면 하지 않는다. 폰마다 화면 밝기가 달라 두 배쯤 틀릴 수 있다.</p></div><p class="two"><button type="button" class="big">${why ? '다시 잰다' : '잰다'}</button><button type="button" class="off">그만둔다</button></p>`;
  if (!navigator.maxTouchPoints) { // 컴퓨터에서는 벽에 댈 수 없으니 폰으로 열게 한다
    box.innerHTML = `<div><h2>재는 것은 폰으로 한다</h2><p>폰에서 아래 주소를 열고 같은 단추를 누른다. 여기서는 켜 둔 등을 골라도 된다.</p><p class="addr">${location.href.split('#')[0]}</p></div><p class="two"><button type="button" class="big">켜 둔 등을 고른다</button><button type="button" class="off">그만둔다</button></p>`;
    const [p, q] = box.querySelectorAll('button'); p.onclick = () => { close(); document.getElementById('wall').scrollIntoView(); document.querySelector('#pick button').focus(); }; q.onclick = close; p.focus(); return;
  }
  const [a, b] = box.querySelectorAll('button'); a.onclick = () => run(done); b.onclick = close; a.focus();
}
box.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
