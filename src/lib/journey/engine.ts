import * as THREE from 'three';
import { clamp01, ease, potato } from './noise';
import { createPlanet } from './planet';
import { createStars } from './stars';
import type { World, Pointer } from './types';

/**
 * Scroll-driven descent: orbit -> low altitude -> a short haze -> the lower scene.
 * progress 0 = high orbit, 1 = bottom of the page.
 *
 * The Sun is fixed in space. The landing site is chosen near the terminator so that, as you fall,
 * you also travel from full daylight into the low light the lower scene is set in. On the way
 * down the camera turns from looking straight at the planet to looking along the horizon, in the
 * direction the lower scene faces, so the handover is a short blink rather than a cut.
 */
export interface Journey {
  setProgress(p: number): void;
  setPointer(x: number, y: number): void;
  readout(): string;
}

export const HANDOVER = 0.5;
/** 0 to 1 at one speed, gathering it over the first `s` and losing it over the last */
const even = (x: number, s = 0.16) => (x < s ? x * x / (2 * s) : x > 1 - s ? 1 - s - (1 - x) ** 2 / (2 * s) : x - s / 2) / (1 - s);
/** for a world with `wide`: the share of the descent spent pulling back, and where the fall begins */
const WIDE_OUT = 0.24, WIDE_HOLD = 0.44;

export function createJourney(canvas: HTMLCanvasElement, haze: HTMLElement, world: World): Journey {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, logarithmicDepthBuffer: true });
  const small = innerWidth < 760;
  const ruler = document.querySelector<HTMLElement>('.altitude');
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 2 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const o = world.orbit;
  haze.style.background = world.hazeCss;

  // ---- orbit scene --------------------------------------------------------
  const A = new THREE.Scene();
  const camA = new THREE.PerspectiveCamera(38, 1, 0.0005, 600);
  // the page shows a still of the globe (public/globe-still.js) until the maps are in and drawn
  // (the Sun has no maps at all, so what is watched is whether any are still coming)
  let drawn = 0, mapsComing = false;
  THREE.DefaultLoadingManager.onStart = () => { mapsComing = true; };
  THREE.DefaultLoadingManager.onLoad = () => { mapsComing = false; };
  const stars = createStars();
  A.add(stars.group);
  const planet = createPlanet(o.look, renderer.capabilities.maxTextureSize, !small);
  A.add(planet.group, planet.sky);
  const sunLight = new THREE.DirectionalLight(0xfff4e8, 3.2);
  A.add(sunLight, new THREE.AmbientLight(0x22201c, 0.5));

  const up = new THREE.Vector3(0, 1, 0);
  const lat = THREE.MathUtils.degToRad(o.target.lat), lon = THREE.MathUtils.degToRad(o.target.lon);
  const target = new THREE.Vector3(Math.cos(lat) * Math.cos(lon), Math.sin(lat), -Math.cos(lat) * Math.sin(lon));
  const startDir = target.clone().applyAxisAngle(up, o.startYaw).applyAxisAngle(new THREE.Vector3(1, 0, 0), o.startTilt).normalize();

  // local frame at the landing site
  const travel = startDir.clone().addScaledVector(target, -startDir.dot(target)).negate().normalize(); // direction of travel at the end
  const east = new THREE.Vector3().crossVectors(travel, target).normalize();

  // the Sun: o.landing.sunElev above the landing horizon, sitting o.landing.sunYaw to the right of where we end up facing
  const L = o.landing;
  const faceDir = L.faceSouth
    ? new THREE.Vector3(0, -1, 0).addScaledVector(target, target.y).normalize()
    : travel.clone().applyAxisAngle(target, THREE.MathUtils.degToRad(L.faceYaw)).normalize();
  const faceRight = new THREE.Vector3().crossVectors(faceDir, target).normalize();
  const el = THREE.MathUtils.degToRad(L.sunElev), az = THREE.MathUtils.degToRad(L.sunYaw);
  const sunDir = L.sun ? new THREE.Vector3(...L.sun).normalize() : new THREE.Vector3()
    .addScaledVector(faceDir, Math.cos(el) * Math.cos(az))
    .addScaledVector(faceRight, Math.cos(el) * Math.sin(az))
    .addScaledVector(target, Math.sin(el))
    .normalize();
  planet.setSun(sunDir);
  sunLight.position.copy(sunDir).multiplyScalar(20);
  void east;

  // moons, drawn on a plane that keeps them in shot from the start view
  const mRight = new THREE.Vector3().crossVectors(up, startDir).normalize();
  const mUp = new THREE.Vector3().crossVectors(startDir, mRight).normalize();
  // seen from a little above the plane; a world with `wide` is seen from higher so its orbits read as rings
  const mTilt = o.wide ? 0.26 : 0.1, mDepth = Math.sqrt(1 - mTilt * mTilt);
  const moons = o.moons.map((m) => {
    const mesh = m.map
      ? new THREE.Mesh(new THREE.SphereGeometry(m.size, 48, 32), new THREE.MeshStandardMaterial({ color: m.color, roughness: 1 }))
      : potato(m.size, m.seed, m.color);
    A.add(mesh);
    // a faint ring along the orbit, shown only while the camera is pulled back far enough to see it whole
    let ring: THREE.LineLoop | null = null;
    if (o.wide && !m.map) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i < 160; i++) pts.push(moonPos((i / 160) * Math.PI * 2, m.orbitR, new THREE.Vector3()));
      ring = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xd8d2c4, transparent: true, opacity: 0, depthWrite: false }));
      A.add(ring);
    }
    // a small name beside the moon, in the page's own type, while pulled back
    let tag: HTMLDivElement | null = null;
    if (o.wide && m.name) {
      tag = document.createElement('div');
      tag.className = 'print-hide'; // it hangs over the screen, so it would be printed at the head of every sheet
      tag.textContent = m.name;
      tag.setAttribute('aria-hidden', 'true');
      tag.style.cssText = 'position:fixed;left:0;top:0;z-index:3;pointer-events:none;opacity:0;font:500 13px/1 "IBM Plex Mono",monospace;letter-spacing:.06em;color:#efe6d4;text-shadow:0 0 6px #000,0 0 2px #000;white-space:nowrap;will-change:transform,opacity';
      document.body.appendChild(tag);
    }
    return { m, mesh, ring, tag };
  });
  function moonPos(a: number, r: number, out: THREE.Vector3) {
    return out.copy(mRight).multiplyScalar(Math.cos(a) * r).addScaledVector(startDir, Math.sin(a) * r * mDepth).addScaledVector(mUp, Math.sin(a) * r * mTilt);
  }

  // a moon's map is fetched when the fall begins, and by its own loader, so the first screen never waits for it
  let mapped = false;
  function mapMoons() {
    mapped = true;
    for (const { m, mesh } of moons) {
      if (!m.map) continue;
      new THREE.TextureLoader(new THREE.LoadingManager()).load(m.map, (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        mat.map = t; mat.needsUpdate = true;
      });
    }
  }

  // ---- lower scene --------------------------------------------------------
  const lower = world.buildLower();
  const lowerFov = lower.camera.fov;

  // ---- driver -------------------------------------------------------------
  let progress = 0;
  const wideHold = o.wide?.hold ?? WIDE_HOLD;
  // with motion reduced the fall is a set of still views, one for each block of words: scrolling picks the nearest and it fades in
  const stops = reduce ? [...document.querySelectorAll<HTMLElement>('.beat[data-p]')].map((b) => Number(b.dataset.p)) : [];
  const pointer: Pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  let text = '';

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    for (const c of [camA, lower.camera]) { c.aspect = w / h; }
    // on a tall phone screen the lower scene would be a narrow slot; open it up so at least ~36 degrees fit across
    const minH = THREE.MathUtils.degToRad(36);
    const need = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(minH / 2) / (w / h)));
    lower.camera.fov = Math.min(Math.max(lowerFov, need), 72);
    for (const c of [camA, lower.camera]) c.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();

  const pos = new THREE.Vector3(), dir = new THREE.Vector3(), fwd = new THREE.Vector3(), look = new THREE.Vector3(), q = new THREE.Quaternion();
  const endAlt = o.handoverAlt;
  // on a wide window the planet starts whole, in the free space beside the opening words, so nothing is printed across it. The words are measured now and then, as a font arriving late moves them.
  const rings = !!o.look.rings;
  const RINGS = 2.35; // Saturn's rings reach well beyond the globe
  const beside = { W: 0, H: 0, at: 0, x: 0, zoom: 1 };
  const discRadius = (H: number, h = o.startAltRadii) => ((H / 2) * Math.tan(Math.asin(1 / (1 + h)))) / Math.tan(THREE.MathUtils.degToRad(camA.fov / 2));
  function placeBeside(W: number, H: number, now: number) {
    if (beside.W === W && beside.H === H && now - beside.at < 700) return beside;
    beside.W = W; beside.H = H; beside.at = now;
    const copy = document.querySelector<HTMLElement>('.beat[data-p="0"] .copy'), name = copy?.querySelector('h1');
    if (!copy || !name) return beside;
    const box = copy.getBoundingClientRect(), r = document.createRange();
    r.selectNodeContents(name);
    const letters = r.getBoundingClientRect(), left = Math.min(box.left, letters.left), right = Math.max(box.right, letters.right);
    const onRight = left > W - right, room = onRight ? left : W - right;
    // a clear gap beside the words, and a small one at the edge of the window
    const gap = Math.max(28, W * 0.04), edge = Math.max(14, W * 0.015), free = room - gap - edge;
    const across = Math.max(80, Math.min(free, H * (rings ? 1.15 : 0.74)));
    beside.x = (onRight ? edge + free / 2 : W - edge - free / 2) - W / 2;
    beside.zoom = Math.min(1, across / 2 / (discRadius(H) * (rings ? RINGS : 1)));
    return beside;
  }
  // words and pictures never pass over the globe while it is still a ball in the window, nor over a moon's name: it goes dark as
  // they come to it and is back once they are clear. Close to, it fills the window and is the ground they stand on.
  const passing = [...document.querySelectorAll<HTMLElement>('.beat:not([data-p="0"]) > *, .pphoto')];
  const middleOf = new THREE.Vector3();
  function keepClear(h: number, r: number, wideOn: number) {
    const ball = clamp01((h - 0.15) / 0.35), going = ball ? passing.map((e) => e.getBoundingClientRect()).filter((b) => b.bottom > 0 && b.top < innerHeight) : [];
    const room = (l: number, t: number, r2: number, b2: number) => going.reduce((least, b) => Math.min(least, clamp01(Math.max((l - b.right) / 24, (b.left - r2) / 24, (t - b.bottom) / 60, (b.top - b2) / 60))), 1);
    middleOf.set(0, 0, 0).project(camA);
    const x = ((middleOf.x + 1) / 2) * innerWidth, y = ((1 - middleOf.y) / 2) * innerHeight;
    canvas.style.opacity = String(1 - ball * (1 - room(x - r, y - r, x + r, y + r)));
    canvas.dataset.ball = ball > 0.9 ? [x, y, r].map(Math.round).join() : ''; // for scripts/check-moons.mjs
    if (wideOn > 0.02) for (const { m, mesh, tag } of moons) if (tag) {
      const b = tag.getBoundingClientRect(), free = room(b.left, b.top, b.right, b.bottom);
      tag.style.opacity = String(wideOn * free);
      if (!m.map) mesh.scale.multiplyScalar(Math.max(free, 0.001)); // a small moon goes with its name
    }
  }
  // the lean towards the pointer waits until the still picture has faded out (public/globe-still.js), or the two would
  // not sit in the same place
  let handed = Infinity;
  let clock = performance.now(), tSim = 0, shifted = 0, shiftedY = 0, zoomed = 1;
  function frame(now: number) {
    const dt = Math.min((now - clock) / 1000, 0.1);
    clock = now;
    if (!reduce) tSim += dt;
    const p = progress;
    if (p > 0.001 || now > handed + 600) {
      pointer.sx += (pointer.x - pointer.sx) * 0.05;
      pointer.sy += (pointer.y - pointer.sy) * 0.05;
    }

    if (!mapped && p > 0.02) mapMoons();
    if (p < HANDOVER + 0.03) {
      const e0 = clamp01(p / HANDOVER);
      let e = e0, h: number, out = 0; // out: how far pulled back, 0 to 1
      if (o.wide) {
        // pull back until the widest orbit fits across the screen (with a margin), hold there, then fall
        const half = Math.atan(Math.tan(THREE.MathUtils.degToRad(camA.fov / 2)) * camA.aspect);
        const wideAlt = Math.max(o.startAltRadii, ((camA.aspect < 1 && o.wide.fitTall || o.wide.fit) * 1.15) / Math.tan(half));
        if (e0 < wideHold) {
          e = 0;
          h = o.startAltRadii * Math.pow(wideAlt / o.startAltRadii, ease(clamp01(e0 / WIDE_OUT)));
        } else {
          e = (e0 - wideHold) / (1 - wideHold);
          // an even fall, soft only at its two ends: every stretch of scroll shrinks the height by the same share, so the air's edge is not rushed past
          h = endAlt * Math.pow(wideAlt / endAlt, 1 - even(e));
        }
        out = ease(clamp01((h - o.startAltRadii) / (wideAlt - o.startAltRadii)));
      } else {
        // altitude falls off exponentially so each stretch of scroll covers a similar change in view
        h = endAlt * Math.pow(o.startAltRadii / endAlt, Math.pow(1 - ease(e), 1.15));
      }
      text = fmtAlt(h * o.radiusKm);
      // ground track: most of the sideways travel happens high up
      const k = 1 - Math.pow(1 - ease(Math.min(1, e * 1.08)), 2.2);
      dir.copy(startDir).lerp(target, k).normalize();
      // the surface radius under us (a squashed globe is lower towards the poles)
      const fl = 1 - (o.look.flattening ?? 0);
      const rs = 1 / Math.sqrt(dir.x * dir.x + dir.z * dir.z + (dir.y / fl) * (dir.y / fl));
      pos.copy(dir).multiplyScalar(rs + h);
      camA.position.copy(pos);
      camA.near = Math.max(h * 0.25, 1e-6);
      camA.far = 600;
      camA.updateProjectionMatrix();

      // where to look: the planet's centre, turning to the horizon as we get low
      const dip = Math.acos(1 / (1 + h));
      const pitch = THREE.MathUtils.lerp(Math.PI / 2, dip + THREE.MathUtils.degToRad(L.pitch), ease(clamp01(o.wide?.hold ? (e - 0.36) / 0.34 : (e - 0.5) / 0.5)));
      // facing: blend travel direction into the final facing direction
      q.setFromUnitVectors(target, dir);
      fwd.copy(faceDir).applyQuaternion(q);
      fwd.addScaledVector(dir, -fwd.dot(dir)).normalize();
      look.copy(fwd).multiplyScalar(Math.cos(pitch)).addScaledVector(dir, -Math.sin(pitch));
      const toCentre = dir.clone().negate();
      // a long fall turns to the horizon sooner, so that the edge of the air is seen from a few hundred kilometres up
      const w = ease(clamp01(o.wide?.hold ? (e - 0.34) / 0.26 : (e - 0.45) / 0.35));
      look.lerp(toCentre, 1 - w).normalize();
      camA.up.copy(w > 0.01 ? dir : up);
      camA.lookAt(pos.clone().add(look));
      // a little parallax from the pointer
      camA.rotateY(-pointer.sx * 0.02);
      camA.rotateX(-pointer.sy * 0.015);
      // on a tall phone screen the words fill the top half, so while pulled back, tip the view up and the moons sit below them
      if (o.wide && camA.aspect < 1) camA.rotateX(clamp01((h - 6) / 10) * Math.atan(Math.tan(THREE.MathUtils.degToRad(camA.fov / 2)) * 0.6));

      stars.group.position.copy(pos);
      stars.setFade(o.look.airDensity <= 0 ? 1 : 1 - clamp01((o.look.skyTop - h) / (o.look.skyTop * 0.6)) * (o.look.airDensity > 0.6 ? 1 : 0.6));
      planet.update(camA, h, tSim);
      // far out, the moons are drawn larger than life so they stay visible (the page says their sizes are not to scale)
      const grow = o.wide ? Math.min(7, Math.max(1, h / 12)) : 1;
      // a phone is often read in daylight, so out there the rings and moons are drawn brighter on a small screen
      const wideOn = o.wide ? clamp01((h - 6) / 10) : 0;
      const ringOn = wideOn * (small ? 0.62 : 0.32);
      camA.updateMatrixWorld();
      let inView = 0;
      const middle = new THREE.Vector3().project(camA).x; // the planet's own place across the screen
      // names stop short of the altitude ruler, or of the edge of the screen where there is no ruler
      const rightEdge = ruler?.offsetWidth ? ruler.offsetLeft - 16 : innerWidth - 8;
      const named: [number, number, number][] = []; // where the names stand this frame, so that none is written over another
      for (const { m, mesh, ring, tag } of moons) {
        const a = m.phase + tSim * m.speed;
        moonPos(a, m.orbitR, mesh.position);
        // a round moon keeps its near side (the middle of its map) towards the planet
        mesh.rotation.y = m.map ? Math.atan2(mesh.position.z, -mesh.position.x) : a;
        if (!m.map) mesh.scale.setScalar(grow);
        if (ring) {
          (ring.material as THREE.LineBasicMaterial).opacity = ringOn; ring.visible = ringOn > 0.005;
          const mat = mesh.material as THREE.MeshStandardMaterial;
          mat.emissive.setHex(m.color); mat.emissiveIntensity = wideOn * (small ? 0.7 : 0.3);
        }
        const v = mesh.position.clone().project(camA);
        if (wideOn > 0.02 && v.z < 1 && Math.abs(v.x) < 0.98 && v.y > -0.98 && v.y < 0.86) inView++;
        if (tag) {
          const show = wideOn > 0.02 && v.z < 1;
          tag.style.opacity = show ? String(wideOn) : '0';
          if (show) {
            // the name stands on the side of its moon away from the planet, unless the edge of the screen would cut it off there
            const x = ((v.x + 1) / 2) * innerWidth, w = tag.offsetWidth;
            const off = 8 + (m.map ? (m.size / (1 + h) / Math.tan(THREE.MathUtils.degToRad(camA.fov / 2))) * innerHeight / 2 : 0);
            const right = x + off + w <= rightEdge, fits = x - off - w >= 8;
            const left = right && (v.x >= middle || !fits) ? x + off : x - off - w;
            const behind = left + w > rightEdge; // its moon is passing behind the ruler
            tag.style.visibility = behind ? 'hidden' : '';
            if (behind) continue;
            let top = ((1 - v.y) / 2) * innerHeight - 16;
            for (let i = 0; i < 4 && named.some(([l, r, t]) => left < r + 6 && left + w > l - 6 && Math.abs(top - t) < 15); i++) top += 15;
            named.push([left, left + w, top]);
            tag.style.transform = `translate(${left}px, ${top}px)`;
          }
        }
      }
      // for scripts/check-moons.mjs: how many moons stand inside the picture just now
      if (o.wide && canvas.dataset.moons !== String(inView)) canvas.dataset.moons = String(inView);
      // while it is a ball against a black sky the page keeps its shades off it (World.astro)
      canvas.toggleAttribute('data-far', !!o.wide && p > 0.05 && h > 0.4);
      renderer.toneMapping = THREE.NoToneMapping;
      renderer.toneMappingExposure = 1;
      renderer.shadowMap.enabled = false;
      // on a wide screen the planet starts clear of the words, and eases back to the middle as the fall begins
      {
        const W = innerWidth, H = innerHeight, upright = W / H <= 10 / 11; // the same line as in World.astro
        const k = W >= 761 && !upright ? 1 - ease(clamp01(p / 0.12)) : 0;
        let sh = 0, zm = 1, sy = 0;
        if (k > 0) { const b = placeBeside(W, H, now); sh = b.x * k; zm = 1 - (1 - b.zoom) * k; }
        // on a phone or an upright tablet the planet starts as a whole disc in the space above the words, not behind them, and eases to full size as the fall begins
        // while the opening words are on the screen it goes up the page with them, so they never pass over it; the figures cover the screen before it is wanted again
        const opening = upright && scrollY < (document.querySelector<HTMLElement>('.beat[data-p="0"]')?.offsetHeight ?? 0);
        const kp = opening ? 1 : upright ? 1 - ease(clamp01(p / 0.12)) : 0;
        planet.setOpening?.(W >= 761 ? Math.max(k, kp) : 0); // a phone keeps the shade over the scene instead
        if (upright) {
          if (kp > 0) {
            const first = document.querySelector<HTMLElement>('.beat[data-p="0"] .copy');
            const top = 66, bottom = (first ? first.getBoundingClientRect().top + scrollY : H * 0.4) - 12;
            // Saturn is measured across its rings, which are seen at a slant and so are only about half as tall as they are wide
            const D = Math.max(80, rings ? Math.min((bottom - top) / 0.5, W * 0.96) : Math.min(bottom - top, W * 0.78)), cy = top + Math.max(0, bottom - top) / 2;
            const z0 = Math.min(1, D / 2 / (discRadius(H, h) * (rings ? RINGS : 1)));
            zm = 1 - (1 - z0) * kp; sy = (H / 2 - cy) * kp + (opening ? scrollY : 0);
          }
        }
        if (out > 0) sh += out * W * ((W < H ? o.wide!.asideTall : o.wide!.aside) ?? 0);
        if (Math.abs(sh - shifted) > 0.25 || Math.abs(sy - shiftedY) > 0.25 || Math.abs(zm - zoomed) > 0.002) {
          shifted = sh; shiftedY = sy; zoomed = zm; camA.zoom = zm;
          if (sh === 0 && sy === 0) camA.clearViewOffset(); else camA.setViewOffset(W, H, -sh, sy, W, H);
          camA.updateProjectionMatrix();
        }
      }
      if (p > 0.05) keepClear(h, discRadius(innerHeight, h) * camA.zoom, wideOn);
      renderer.render(A, camA);
      if (!mapsComing && drawn < 3 && ++drawn === 3) { handed = now; dispatchEvent(new Event('hc-globe')); }
    }
    else { canvas.style.opacity = ''; if (canvas.dataset.moons) canvas.dataset.moons = '0'; canvas.removeAttribute('data-far'); for (const { tag } of moons) if (tag) tag.style.opacity = '0'; }
    const hz = p < HANDOVER ? ease(clamp01((p - (HANDOVER - 0.035)) / 0.035)) : 1 - ease(clamp01((p - HANDOVER) / 0.05));
    haze.style.opacity = String(hz);

    if (p >= HANDOVER) {
      const g = clamp01((p - HANDOVER) / (1 - HANDOVER));
      lower.update(g, dt, tSim, pointer, reduce);
      text = lower.readout(g);
      renderer.toneMapping = lower.toneMapping ?? THREE.NoToneMapping;
      renderer.toneMappingExposure = lower.exposure ?? 1;
      renderer.shadowMap.enabled = !!lower.shadows;
      renderer.render(lower.scene, lower.camera);
      // for scripts/check-moons.mjs: where the moons in this sky stand on the screen, in pixels
      if (lower.moons) {
        const at = lower.moons.map((d) => d.clone().add(lower.camera.position).project(lower.camera)).filter((q) => q.z < 1 && Math.abs(q.x) < 1 && Math.abs(q.y) < 1);
        const s = at.map((q) => `${Math.round((q.x + 1) / 2 * innerWidth)},${Math.round((1 - q.y) / 2 * innerHeight)}`).join(' ');
        if (canvas.dataset.sky !== s) canvas.dataset.sky = s;
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  return {
    setProgress(p) {
      if (!stops.length) { progress = p; return; }
      const stop = stops.reduce((a, b) => (Math.abs(b - p) < Math.abs(a - p) ? b : a));
      if (stop !== progress) { progress = stop; canvas.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 350 }); }
    },
    setPointer(x, y) { pointer.x = x; pointer.y = y; },
    readout: () => text,
  };
}

function fmtAlt(km: number) {
  if (km >= 1000) return `${Math.round(km).toLocaleString('en-GB')} km`;
  if (km >= 1) return `${km.toFixed(km >= 100 ? 0 : 1)} km`;
  return `${Math.max(1, km * 1000).toFixed(0)} m`;
}
