// 폰으로 우리 집 벽을 비추면 그 벽에 이 프로젝터의 영화가 걸린다. 진짜 거실등을 끄면 그만큼 살아난다.
// 영화를 "벽 빛의 몇 배"로 얹는다. 카메라 노출은 벽과 영화에 똑같이 곱해져 지워지므로, 노출을 잠글 수 없는 폰에서도 맞다
import { toLight } from './lib/light.mjs';
import { HEAD, M2, level, num, times } from './lib/room.mjs';
import { usable, watch } from './lib/switch.mjs';
import { NOTICE } from './lib/notice.mjs';
const FS = `precision highp float;varying vec2 q;uniform sampler2D cam,film;uniform vec2 S,V;uniform vec4 M;uniform float K,G,B,T;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 p=q*S;float k=max(S.x/V.x,S.y/V.y);vec2 c=(p-S*.5)/k/V+.5;vec3 w=pow(texture2D(cam,c).rgb,vec3(2.2)),L=w;
 vec2 m=(p-M.xy)/M.zw;float e=1.2/M.z;float in1=smoothstep(0.,e,m.x)*smoothstep(1.,1.-e,m.x)*smoothstep(0.,e*1.78,m.y)*smoothstep(1.,1.-e*1.78,m.y);
 vec3 f=pow(texture2D(film,clamp(m,0.,1.)).rgb,vec3(2.2));float s=0.;for(int i=0;i<3;i++){vec2 g=vec2(m.x*1.78,m.y)*(16.+float(i)*9.);g.y-=T*(1.6+.35*float(i));vec2 a=floor(g),o=fract(g)-.5,j=vec2(h(a+float(i)),h(a+9.+float(i)))-.5;s+=smoothstep(.085,.02,length(o-j*.7))*step(.62,h(a+3.));}
 vec3 wall=mix(vec3(dot(w,vec3(.33))),vec3(B),.6);
 L+=(f+s*vec3(.12,.13,.16))*K*wall*in1; // 영화는 벽에 닿아 벽만큼 되비친다
 L+=vec3(.5,.6,.85)*K*B*.05*(1.-in1)*exp(-length((p-M.xy-M.zw*.5)/M.zw)*1.6)*(.3+w/B*.7); // 영화 빛이 방에 번진다
 L*=G;L=L*(1.+L*.12)/(1.+L*.22);gl_FragColor=vec4(pow(clamp(L,0.,1.),vec3(1./2.2))+(h(p+fract(T))-.5)/220.,1.);}`;
const W = 16, H = 12, box = document.getElementById('meas'), $ = (q) => box.querySelector(q), SETTLE = 1500, PATIENCE = 25000;
let cam = null, from = null, lock = null;
const video = Object.assign(document.createElement('video'), { playsInline: true, muted: true }), small = document.createElement('canvas'); small.width = W; small.height = H; const g2 = small.getContext('2d', { willReadFrequently: true });
const cells = () => { g2.drawImage(video, 0, 0, W, H); const d = g2.getImageData(0, 0, W, H).data; return Array.from({ length: W * H }, (_, i) => 0.2126 * toLight(d[i * 4]) + 0.7152 * toLight(d[i * 4 + 1]) + 0.0722 * toLight(d[i * 4 + 2])); };
const close = () => { lock?.release?.(); lock = null; cam?.getTracks().forEach((t) => t.stop()); cam = null; box.hidden = true; box.className = ''; document.documentElement.style.overflow = ''; from?.focus({ preventScroll: true }); from = null; };
// room: { lumen, name, lux, img, ink }. ink가 있으면 영화가 아니라 초대장이다. 어두운 글씨(흰색의 ink만큼)라 등을 켠 벽에 묻혀 있다가, 진짜 등이 꺼지면 켜진다.
// lux는 등을 켠 벽을 몇 럭스로 놓았나. done(배)는 닫을 때, 진짜 등을 몇 배 끄고 나왔는지 알린다
export function ask(room, done, why) {
  from = from ?? document.activeElement; box.hidden = false; box.className = ''; document.documentElement.style.overflow = 'hidden';
  box.innerHTML = `<div><h2>우리 집 벽에 건다</h2>${why ? `<p class="why" role="alert">${why}</p>` : ''}<ol><li>해가 진 뒤, 등을 켜 둔다.</li><li>${navigator.maxTouchPoints ? '스위치 옆에서 폰으로 벽을 비춘다.' : '웹캠에 벽이 보이게 한다.'}</li><li>비춘 채로 스위치를 끈다.</li></ol><p>카메라 영상은 기기 밖으로 나가지 않고 저장하지 않는다.</p></div><p class="two"><button type="button" class="big">${why ? '다시 비춘다' : '벽을 비춘다'}</button><button type="button" class="off">그만둔다</button></p>`;
  const [a, b] = box.querySelectorAll('button'); a.onclick = () => open(room, done); b.onclick = close; a.focus();
}
async function open(room, done) {
  const fail = (why) => { cam?.getTracks().forEach((t) => t.stop()); cam = null; ask(room, done, why); };
  try { if (!navigator.mediaDevices) throw new Error('none'); cam = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } }, audio: false }); video.srcObject = cam; await video.play(); } catch (e) { return fail(e.name === 'NotAllowedError' ? NOTICE.nosee : NOTICE.nocam); }
  const mine = cam; navigator.wakeLock?.request('screen').then((l) => { if (cam === mine) lock = l; else l.release(); }).catch(() => {});
  let lux = room.lux, fell = 1; box.className = 'room';
  box.innerHTML = `<canvas></canvas><div aria-live="polite"><p class="now"></p><p class="how"></p></div><p class="do" aria-live="polite"></p><button type="button" class="off"></button>`; $('.off').onclick = () => { const f = fell; close(); if (f > 1) done(f); }; $('.off').focus();
  const cv = $('canvas'), gl = cv.getContext('webgl', { alpha: false }); if (!gl) return fail(NOTICE.noroom); const U = {}, sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 q;void main(){q=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  for (const n of ['cam', 'film', 'S', 'V', 'M', 'K', 'G', 'B', 'T']) U[n] = gl.getUniformLocation(pr, n);
  const tex = (i) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); };
  tex(0); tex(1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, room.img); gl.uniform1i(U.cam, 0); gl.uniform1i(U.film, 1); gl.activeTexture(gl.TEXTURE0);
  const say = () => { const x = times(room.lumen, lux); if (room.ink) { const o = fell > 1; $('.now').textContent = o ? '읽힌다' : '안 읽힌다'; $('.how').textContent = o ? `등을 끄니 적어도 ${num(fell)}배 어두워졌다` : '불 켜진 벽빛에 글씨가 묻혔다'; $('.do').textContent = o ? '' : '그 방 스위치를 끈다'; $('.off').textContent = o ? '초대장을 연다' : '그만둔다'; return; } $('.now').textContent = HEAD[level(x)]; $('.how').textContent = fell > 1 ? `등을 끄니 적어도 ${num(fell)}배 어두워졌다. ${room.lumen.toLocaleString('ko-KR')}루멘이 ${(Math.round(room.lumen * fell / 100) * 100).toLocaleString('ko-KR')}루멘이 된 셈이다` : `${room.name}, 우리 집 벽에 어림 ${num(x)}배`; $('.do').textContent = level(x) < 2 ? (fell > 1 ? '남은 등도 끈다' : '진짜 거실등 스위치를 끈다') : '등을 켜면 처음으로 돌아간다'; $('.off').textContent = fell > 1 ? '오늘 몇 시부터인지 본다' : '그만둔다'; };
  const film = () => room.lumen / M2 / lux * (fell > 1 ? 1 : room.ink ?? 1); say(); const add = watch(); let B = 0.3, K = film(), E = 0, last = 0, told = null; const t0 = performance.now();
  const frame = (t) => {
    if (cam !== mine) return; requestAnimationFrame(frame); const dt = Math.min(0.1, (t - last) / 1000 || 0.016); last = t; const v = cells(), r = t - t0 > SETTLE ? add({ t, v }) : null;
    if (r) { if (r === Infinity) { lux = room.lux; fell = 1; } else { fell *= r; lux /= r; } say(); navigator.vibrate?.(30); } else if (fell === 1 && t - t0 > SETTLE) { const no = !usable(v) ? NOTICE.already : t - t0 > PATIENCE ? NOTICE.still : null; if (no !== told) { told = no; if (no) $('.do').textContent = no; else say(); } }
    const midv = v.filter((_, i) => { const x = i % W, y = (i / W) | 0; return x > 3 && x < 12 && y > 2 && y < 7; }).sort((a, b) => a - b); B = Math.max(0.0008, midv[midv.length >> 1]);
    K += (film() - K) * (1 - Math.exp(-dt / (room.ink ? 0.5 : 0.06))); const g = Math.min(1.15, 2.4 / (B * (1 + K * 0.8))); E = E ? E * (g / E) ** (1 - Math.exp(-dt / 0.35)) : g;
    const k = Math.min(devicePixelRatio || 1, 2), w = innerWidth * k, h = innerHeight * k; if (cv.width !== w) { cv.width = w; cv.height = h; } gl.viewport(0, 0, w, h); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
    const mw = Math.min(w * 0.86, h * 0.8), mh = mw * 9 / 16; gl.uniform2f(U.S, w, h); gl.uniform2f(U.V, video.videoWidth, video.videoHeight); gl.uniform4f(U.M, (w - mw) / 2, h * (w > h ? 0.52 : 0.4) - mh / 2, mw, mh); gl.uniform1f(U.K, K); gl.uniform1f(U.G, E); gl.uniform1f(U.B, B); gl.uniform1f(U.T, t / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }; requestAnimationFrame(frame);
}
box.addEventListener('keydown', (e) => { if (e.key === 'Escape' && box.className === 'room') $('.off').click(); });
