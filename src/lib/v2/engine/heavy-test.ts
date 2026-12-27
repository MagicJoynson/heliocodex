/**
 * The test address for heavy effects: /explore?heavy=test. A plain cloud with four stars in it is drawn in front of
 * you, and one line says how smooth this device draws it, so that a person can read it out; then the cloud fades
 * away. Nobody else sees it, and none of it is loaded without that address.
 */
import * as THREE from 'three/webgpu';
import { float, mix, smoothstep, texture3D, vec3 } from 'three/tsl';
import { createHeavy, type HeavyEffect } from './heavy';
import { plainResult } from './heavy-budget';
import { noiseVolume } from './noise-volume';

type V3 = [number, number, number];

export function createHeavyTest(renderer: THREE.WebGPURenderer, camera: THREE.PerspectiveCamera, o: { tier: 0 | 1 | 2 | 3; target: number; engine: string }) {
  const noise = noiseVolume();
  const R = 1e9;
  let from: V3 | null = null;
  const thick = (p: any) => {
    const n = texture3D(noise, p.mul(0.23).add(0.13)).level(float(0)).r.mul(0.66).add(texture3D(noise, p.mul(0.61)).level(float(0)).r.mul(0.34));
    return smoothstep(float(0.44), float(0.66), n).mul(float(1).sub(p.dot(p)).clamp(0, 1));
  };
  const effect: HeavyEffect = {
    // held just in front of where you were looking when it began, so that it fills the view: the hardest case
    place() {
      if (!from) { const f = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).multiplyScalar(R * 1.9); from = [f.x, f.y, f.z]; }
      return { from, radius: R };
    },
    density: thick,
    glow: (p: any) => mix(vec3(0.62, 0.11, 0.17), vec3(0.1, 0.36, 0.42), smoothstep(float(0.4), float(0.62), texture3D(noise, p.mul(0.17).add(0.41)).level(float(0)).r)),
    thickness: 3.2,
    stars: [
      { at: [0.06, 0.04, 0.05], colour: [3.2, 3.6, 4.4] }, { at: [-0.09, 0.02, -0.04], colour: [3.2, 3.4, 4] },
      { at: [0.01, -0.08, 0.12], colour: [2.8, 3, 3.8] }, { at: [-0.03, 0.09, -0.15], colour: [2.6, 2.8, 3.4] },
    ],
  };
  const heavy = createHeavy(renderer, effect, o);

  // the line to read out
  const box = document.createElement('div');
  box.setAttribute('role', 'status');
  box.id = 'heavy-result';
  Object.assign(box.style, { position: 'fixed', left: '50%', transform: 'translateX(-50%)', top: '22%', zIndex: '60', width: 'min(92vw, 26rem)', padding: '14px 18px', background: 'rgba(7,8,13,.92)', border: '1px solid rgba(233,196,138,.55)', borderRadius: '10px', color: '#ebe6db', textAlign: 'center', font: "400 1rem/1.45 Spectral, Georgia, serif", pointerEvents: 'auto' });
  const line = document.createElement('div'), detail = document.createElement('div'), note = document.createElement('div');
  line.style.fontSize = '1.35rem';
  detail.style.opacity = note.style.opacity = '.75';
  line.textContent = 'Measuring, about ten seconds';
  // shown once there is a result. The reader copies it and sends it themselves: nothing is sent or stored here
  const ask = document.createElement('div'), copy = document.createElement('button'), shownText = document.createElement('div');
  ask.textContent = 'Please send this line to the Heliocodex team';
  ask.style.marginTop = '10px';
  copy.type = 'button';
  copy.textContent = 'Copy the result';
  Object.assign(copy.style, { marginTop: '8px', minHeight: '44px', padding: '0 20px', borderRadius: '999px', border: '1px solid rgba(233,196,138,.7)', background: 'transparent', color: 'inherit', font: 'inherit', cursor: 'pointer' });
  shownText.style.userSelect = 'all';
  shownText.style.marginTop = '8px';
  shownText.hidden = ask.hidden = copy.hidden = true;
  const toSend = () => `${line.textContent}. ${detail.textContent} Screen ${screen.width} by ${screen.height} at ${devicePixelRatio}x, window ${innerWidth} by ${innerHeight}. Drawn with ${o.engine}.`;
  copy.addEventListener('click', () => {
    // where copying is refused, the line is shown to be selected by hand
    const byHand = () => { shownText.textContent = toSend(); shownText.hidden = false; };
    if (!navigator.clipboard) return byHand();
    navigator.clipboard.writeText(toSend()).then(() => { copy.textContent = 'Copied'; }, byHand);
  });
  // it moves with you wherever you go, so it has to say that it is not out there
  const what = document.createElement('div');
  what.textContent = 'This cloud is only a speed test, not something in space';
  what.style.marginTop = '8px';
  box.append(line, detail, note, what, ask, copy, shownText);
  document.body.append(box);
  // the hint and the place names step aside, so that the answer is the only thing to read
  document.body.classList.add('heavy-test');

  let settled = 0, seconds = 0, pictures = 0, total = 0, level = heavy.level;
  let left = 1, done = false; // once there is a result, the cloud goes over two seconds
  return {
    heavy,
    draw(ms: number, rested: boolean) {
      if (done) {
        if (left <= 0) return;
        left -= Math.min(ms, 100) / 2000;
        heavy.fade(Math.max(0, left));
      }
      // for the measurement every frame is marched, as it is while someone is moving
      heavy.draw(camera, ms, rested, { always: true });
      if (rested || done) return;
      const s = Math.min(ms, 1000) / 1000;
      total += s;
      if (heavy.level !== level) { level = heavy.level; settled = seconds = pictures = 0; return; }
      // the first moments are the page starting up: not counted
      if ((settled += s) < 1.5) return;
      seconds += s; pictures++;
      if (seconds >= 4 || (total > 30 && seconds >= 1)) {
        const said = plainResult(pictures / seconds, heavy.off ? 5 : heavy.level);
        line.textContent = said.line;
        detail.textContent = said.detail;
        note.textContent = heavy.off ? `This is a flat picture, not the cloud. Drawn with ${o.engine}.` : `Drawn with ${o.engine}.`;
        ask.hidden = copy.hidden = false;
        done = true;
      }
    },
  };
}
