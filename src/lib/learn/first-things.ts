// The things to do at the top of a first look (components/learn/FirstThing.astro). Kept in one file, so that it is sent
// as a script of its own and adds no hash to the security policy, whose line has a fixed length.

{
  const root = document.querySelector<HTMLElement>('.first-thing[data-light]');
  if (root) {
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const leg = (id: string) => root.querySelector<HTMLElement>(`[data-leg="${id}"]`)!;
    // sent today, four and a quarter years on: the month is worked out from the reader's own date
    const there = new Date();
    there.setMonth(there.getMonth() + 51, 1);
    leg('star').querySelector('[data-when]')!.textContent = `Send it today, and it gets there in ${there.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}.`;
    leg('sun').hidden = leg('star').hidden = true;
    for (const id of ['moon', 'sun']) {
      const part = leg(id), secs = (id === 'moon' ? 384400 : 149597871) / 299792.458;
      const send = part.querySelector<HTMLButtonElement>('[data-send]')!, skip = part.querySelector<HTMLButtonElement>('[data-skip]');
      const say = part.querySelector<HTMLElement>('.first-thing[data-say]')!, status = part.querySelector<HTMLElement>('[data-status]')!;
      const flashes = [...part.querySelectorAll<SVGCircleElement>('[data-flash]')], beams = [...part.querySelectorAll<SVGLineElement>('[data-beam]')];
      const arrived = id === 'moon' ? 'Arrived, after 1.3 seconds. An answer would reach you 2.6 seconds after you sent.' : 'Arrived, after 8 minutes 19 seconds. The sunlight you see is that old.';
      let from = 0, timer = 0;
      const place = (share: number) => {
        flashes.forEach((f) => { f.style.visibility = 'visible'; f.setAttribute('upright' in f.dataset ? 'cy' : 'cx', String(Number(f.dataset.flash) * share)); });
        beams.forEach((l) => l.setAttribute('upright' in l.dataset ? 'y2' : 'x2', String(Number(l.dataset.beam) * share)));
      };
      const clear = () => { clearInterval(timer); cancelAnimationFrame(timer); };
      const end = () => {
        clear();
        place(1);
        // the flash has landed: put it out, so that what it reached can be seen
        flashes.forEach((f) => (f.style.visibility = 'hidden'));
        say.textContent = status.textContent = arrived;
        if (skip) { if (document.activeElement === skip) send.focus(); skip.hidden = true; }
      };
      const tick = () => {
        const gone = (performance.now() - from) / 1000;
        if (gone >= secs) return end();
        if (!still.matches) place(gone / secs);
        const left = Math.ceil(secs - gone);
        const words = id === 'moon' ? `On its way: ${(secs - gone).toFixed(1)} seconds left.` : `On its way: ${Math.floor(left / 60)} min ${left % 60} s left. Leave it running, or skip.`;
        if (say.textContent !== words) say.textContent = words;
        if (id === 'moon' && !still.matches) timer = requestAnimationFrame(tick);
      };
      send.hidden = false;
      send.addEventListener('click', () => {
        clear();
        from = performance.now();
        send.textContent = 'Send again';
        if (skip) skip.hidden = false;
        flashes.forEach((f) => (f.style.visibility = 'hidden'));
        beams.forEach((l) => { l.setAttribute('x2', '0'); l.setAttribute('y2', '0'); });
        status.textContent = `Light sent to the ${id === 'moon' ? 'Moon' : 'Sun'}.`;
        timer = id === 'moon' && !still.matches ? requestAnimationFrame(tick) : window.setInterval(tick, 200);
        tick();
        leg(id === 'moon' ? 'sun' : 'star').hidden = false;
      });
      skip?.addEventListener('click', end);
    }
  }
}

{
  const root = document.querySelector<HTMLElement>('.first-thing[data-crater]');
  if (root) {
    const canvas = root.querySelector('canvas')!, ground = canvas.getContext('2d')!;
    const turn = root.querySelector('input')!, round = root.querySelector<HTMLButtonElement>('[data-round]')!;
    const say = root.querySelector<HTMLElement>('.first-thing[data-say]')!, sun = root.querySelector<HTMLElement>('.ft-sun')!;
    const load = (src: string) => { const i = new Image(); i.src = src; return i.decode().then(() => i); };
    // the pictures are only fetched once the reader is near them
    new IntersectionObserver((seen, watch) => {
      if (!seen[0].isIntersecting) return;
      watch.disconnect();
      Promise.all([load('/img/learn/shackleton-relief.webp'), load('/img/learn/shackleton-shadows.png')]).then(([relief, sheet]) => {
        const tile = document.createElement('canvas'), t = tile.getContext('2d', { willReadFrequently: true })!;
        tile.width = tile.height = 300;
        const shades = new Map<number, { picture: HTMLCanvasElement; lit: number }>();
        const shade = (a: number) => {
          let s = shades.get(a);
          if (s) return s;
          t.drawImage(sheet, (a % 6) * 300, Math.floor(a / 6) * 300, 300, 300, 0, 0, 300, 300);
          const d = t.getImageData(0, 0, 300, 300);
          let lit = 0;
          for (let i = 0; i < d.data.length; i += 4) { const dark = d.data[i] > 127; d.data[i] = d.data[i + 1] = d.data[i + 2] = 0; d.data[i + 3] = dark ? 255 : 0; if (!dark) lit++; }
          const picture = document.createElement('canvas');
          picture.width = picture.height = 300;
          picture.getContext('2d')!.putImageData(d, 0, 0);
          s = { picture, lit: lit / 90000 };
          shades.set(a, s);
          return s;
        };
        const draw = () => {
          // seen from above the south pole the Sun goes round against the clock, and the pictures are numbered with it;
          // the round starts at picture 2, which has the most ground in sunlight
          const step = Number(turn.value), a = (38 - step) % 36, s = shade(a), angle = (a * 10 * Math.PI) / 180;
          ground.drawImage(relief, 0, 0, 300, 300);
          ground.drawImage(s.picture, 0, 0);
          sun.style.left = `${50 + 46 * Math.sin(angle)}%`;
          sun.style.top = `${50 - 46 * Math.cos(angle)}%`;
          const day = Math.floor(1 + (step * 29.5) / 36);
          const words = `Day ${day} of the round: sunlight reaches ${Math.round(s.lit * 100)}% of this square, and none of it reaches the floor of the crater.`;
          say.textContent = words;
          turn.setAttribute('aria-valuetext', `Day ${day} of 29 and a half. ${Math.round(s.lit * 100)}% in sunlight. The floor is dark.`);
        };
        canvas.hidden = sun.hidden = false;
        root.querySelectorAll<HTMLElement>('.ft-controls, [data-do]').forEach((c) => { c.hidden = false; });
        let going = 0;
        const stop = () => { clearInterval(going); going = 0; round.textContent = 'Go round once'; };
        turn.addEventListener('input', () => { stop(); draw(); });
        const still = matchMedia('(prefers-reduced-motion: reduce)');
        round.hidden = still.matches;
        still.addEventListener('change', () => { round.hidden = still.matches; stop(); });
        round.addEventListener('click', () => {
          if (going) return stop();
          round.textContent = 'Stop';
          let steps = 0;
          going = window.setInterval(() => { turn.value = String((Number(turn.value) + 1) % 36); draw(); if (++steps === 36) stop(); }, 220);
        });
        draw();
      });
    }, { rootMargin: '600px' }).observe(root);
  }
}

{
  const root = document.querySelector<HTMLElement>('.first-thing[data-tide]');
  if (root) {
    const controls = root.querySelector<HTMLElement>('.ft-controls')!, lap = root.querySelector('input')!, round = root.querySelector<HTMLButtonElement>('[data-lap]')!;
    const moon = root.querySelector<SVGGElement>('[data-moon]')!, svg = root.querySelector('svg')!, say = root.querySelector<HTMLElement>('.first-thing[data-say]')!;
    const orbit: number[][] = JSON.parse(controls.dataset.orbit!);
    const draw = () => {
      const k = Number(lap.value), [x, y, rx, ry, turn] = orbit[k];
      moon.setAttribute('transform', `translate(${x} ${y}) rotate(${turn}) scale(${rx} ${ry}) rotate(${-turn})`);
      const words = k === 0 ? 'Nearest Jupiter: stretched most.' : k === 36 ? 'Furthest from Jupiter: stretched least.' : k < 36 ? 'Moving away: the stretch is easing.' : 'Coming closer: the stretch is growing.';
      if (say.textContent !== words) say.textContent = words;
      lap.setAttribute('aria-valuetext', words);
    };
    controls.hidden = false;
    let going = 0;
    const stop = () => { clearInterval(going); going = 0; round.textContent = 'Go round once'; };
    lap.addEventListener('input', () => { stop(); draw(); });
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    round.hidden = still.matches;
    still.addEventListener('change', () => { round.hidden = still.matches; stop(); });
    round.addEventListener('click', () => {
      if (going) return stop();
      round.textContent = 'Stop';
      let steps = 0;
      going = window.setInterval(() => { lap.value = String((Number(lap.value) + 1) % 72); draw(); if (++steps === 72) stop(); }, 70);
    });
    // drag the moon itself: the nearest place on the drawn path follows the finger
    const follow = (e: PointerEvent) => {
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
      let best = 0;
      orbit.forEach((o, i) => { if (Math.hypot(o[0] - p.x, o[1] - p.y) < Math.hypot(orbit[best][0] - p.x, orbit[best][1] - p.y)) best = i; });
      lap.value = String(best);
      draw();
    };
    moon.addEventListener('pointerdown', (e) => { stop(); moon.setPointerCapture(e.pointerId); });
    // touch-action does nothing on part of a drawing, so without this the page scrolls and the drag is lost
    moon.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    moon.addEventListener('pointermove', (e) => { if (moon.hasPointerCapture(e.pointerId)) follow(e); });
    draw();
  }
}

{
  const root = document.querySelector<HTMLElement>('.first-thing[data-dips]');
  if (root) {
    const dips: number[] = JSON.parse(root.dataset.dips!), days = Number(root.dataset.days);
    const day = root.querySelector('input')!, plot = root.querySelector<HTMLElement>('.ft-plot')!, say = root.querySelector<HTMLElement>('.first-thing[data-say]')!;
    const cursor = root.querySelector<HTMLElement>('.first-thing[data-cursor]')!, marks = root.querySelector<HTMLElement>('[data-marks]')!;
    const found = new Set<number>();
    const planet = root.querySelector<SVGCircleElement>('[data-planet]')!;
    const look = (at: number) => {
      cursor.hidden = false;
      cursor.style.left = `${(at / days) * 100}%`;
      // the planet's place beside the star: it crosses as the days pass the middle of a dip
      const off = dips.map((d) => at - d).reduce((a, b) => (Math.abs(b) < Math.abs(a) ? b : a));
      planet.setAttribute('cx', String(200 + Math.max(-1, Math.min(1, off / 0.45)) * 150));
      planet.style.visibility = Math.abs(off) <= 0.5 ? 'visible' : 'hidden';
      const hit = dips.findIndex((d) => Math.abs(d - at) <= 0.25);
      if (hit >= 0) {
        found.add(hit);
        // two dips give the time between them, and with it where all the others are
        const shown = found.size >= 2 ? dips : [dips[hit]];
        marks.replaceChildren(...shown.map((d) => Object.assign(document.createElement('i'), { style: `left:${(d / days) * 100}%` })));
        say.textContent = found.size >= 2
          ? 'The dips come every 3.2 days. That is one trip of the planet, Kepler-6 b, round its star.'
          : `A dip, at day ${dips[hit].toFixed(1)}. The planet was crossing. Find another.`;
      } else if (!found.size) say.textContent = `Day ${at.toFixed(1)}: the light is at its usual level.`;
      day.setAttribute('aria-valuetext', hit >= 0 ? `Day ${at.toFixed(1)}: a dip` : `Day ${at.toFixed(1)}: usual light`);
    };
    root.querySelector<HTMLElement>('.ft-controls')!.hidden = false;
    say.textContent = 'Tap the chart, or move along the days, until you are on a dip.';
    day.addEventListener('input', () => look(Number(day.value) / 50));
    plot.addEventListener('click', (e) => {
      const box = plot.getBoundingClientRect(), at = ((e.clientX - box.left) / box.width) * days;
      // a finger is wider than a dip
      const near = dips.find((d) => Math.abs(d - at) <= (14 / box.width) * days) ?? at;
      day.value = String(Math.round(near * 50));
      look(near);
    });
  }
}

{
  // look round from the rock: the view already scrolls by touch and by the arrow keys; this adds a mouse drag
  // and joins the two copies of the turn, so that it has no end
  const look = document.querySelector<HTMLElement>('.first-thing[data-rock] .ft-look');
  if (look) {
    const turn = () => look.scrollWidth / 2;
    look.scrollLeft = turn() * (900 / 3600) - look.clientWidth * 0.75;
    look.addEventListener('scroll', () => {
      if (look.scrollLeft < 2) look.scrollLeft += turn();
      else if (look.scrollLeft > turn() + 2) look.scrollLeft -= turn();
    }, { passive: true });
    let from: number | undefined;
    look.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') { from = e.clientX; look.setPointerCapture(e.pointerId); e.preventDefault(); } });
    look.addEventListener('pointermove', (e) => {
      if (from === undefined) return;
      look.scrollLeft = (look.scrollLeft - (e.clientX - from) + turn()) % turn();
      from = e.clientX;
    });
    look.addEventListener('pointerup', () => { from = undefined; });
    look.addEventListener('pointercancel', () => { from = undefined; });

    // the answer waits until the reader has looked all the way round, or asks for it
    const root = look.closest<HTMLElement>('[data-rock]')!;
    const seen = root.querySelector<HTMLElement>('.first-thing[data-seen]')!, words = seen.querySelector<HTMLElement>('[data-seen-words]')!;
    const answer = root.querySelector<HTMLElement>('.first-thing[data-answer]')!, more = root.querySelector<HTMLElement>('[data-more]')!, tell = seen.querySelector<HTMLButtonElement>('[data-tell]')!;
    const searched = new Set<number>();
    let told = false;
    // the answer lands on the sky the reader is searching
    const reveal = () => { told = true; answer.classList.add('ft-over'); answer.hidden = more.hidden = false; seen.hidden = true; };
    const note = () => {
      if (told || !look.clientWidth) return;
      const degree = turn() / 360; // pixels of scroll to one degree
      for (let d = Math.ceil(look.scrollLeft / degree); d <= (look.scrollLeft + look.clientWidth) / degree; d++) searched.add(d % 360);
      words.textContent = `No other asteroid yet. Looked: ${Math.min(360, searched.size)} of 360 degrees.`;
      if (searched.size >= 359) reveal();
    };
    answer.hidden = more.hidden = true;
    seen.hidden = false;
    look.addEventListener('scroll', note, { passive: true });
    tell.addEventListener('click', () => { reveal(); answer.focus(); });
    note();
  }
}

{
  // the harbour: slide the time from the Moon's passing to high water. The data comes only to readers of this lesson.
  const root = document.querySelector<HTMLElement>('.first-thing[data-tides]');
  if (root) Promise.all([import('../../data/tides-eastport.json'), import('./tide-view')]).then(([{ default: T }, { tideList, scene, down, moonAt }]) => {
    const input = root.querySelector('input')!, el = (n: string) => root.querySelector<HTMLElement>(`[data-${n}]`)!;
    const list = tideList(T), still = matchMedia('(prefers-reduced-motion: reduce)');
    let at = list.findIndex((u) => u.h > 8 * 24 + 6), tide = list[at], frame = 0;
    const set = (n: string, attrs: Record<string, string>) => Object.entries(attrs).forEach(([k, v]) => el(n).setAttribute(k, v));
    const show = () => {
      const v = scene(T, tide, +input.value);
      set('water', { y: `${v.water}%`, height: `${96.5 - v.water}%` });
      set('boat', { y: `${v.water - 22.1}%` });
      set('glint', { y: `${v.water}%` });
      set('rope', { y1: `${v.water - 4.6}%` });
      set('peakname', { opacity: String(v.label(tide.cm)) });
      el('person').style.strokeOpacity = String(v.sky.stars);
      set('skytop', { 'stop-color': v.sky.top });
      set('skylow', { 'stop-color': v.sky.low });
      set('stars', { opacity: String(v.sky.stars) });
      set('surface', { y1: `${v.water}%`, y2: `${v.water}%` });
      set('disc', { cx: `${v.moon.x}%`, cy: `${v.moon.y}%` });
      set('moon', { display: v.moon.alt > 0 ? 'inline' : 'none' });
      el('time').textContent = v.time;
      el('say').textContent = v.say;
      input.setAttribute('aria-valuetext', `${v.time}. ${v.say}`);
    };
    const stop = () => { cancelAnimationFrame(frame); frame = 0; el('play').textContent = 'Play the wait'; };
    const choose = (i: number) => {
      stop();
      at = (i + list.length) % list.length;
      tide = list[at];
      input.min = (tide.moon.h - 1).toFixed(2);
      input.max = (tide.h + 2).toFixed(2);
      input.value = String(tide.moon.h);
      const from = +input.min, to = +input.max;
      set('track', { d: Array.from({ length: 30 }, (_, k) => moonAt(T, from + ((to - from) * k) / 29)).map((m, k, all) => (m.alt > 0 ? `${k && all[k - 1].alt > 0 ? 'L' : 'M'}${m.x} ${m.y}` : '')).join('') });
      const y = down(tide.cm / 100);
      set('peak', { y1: `${y}%`, y2: `${y}%` });
      set('peakname', { y: `${y - 1}%` });
      el('cursor').style.left = `${(tide.h / 720) * 100}%`;
      show();
    };
    input.addEventListener('input', () => { stop(); show(); });
    root.querySelectorAll<HTMLButtonElement>('[data-step]').forEach((b) => b.addEventListener('click', () => choose(at + +b.dataset.step!)));
    el('play').addEventListener('click', () => {
      if (frame) return stop();
      let from = +input.value >= tide.h - 0.1 ? tide.moon.h : +input.value, then = performance.now();
      el('play').textContent = 'Pause';
      const tick = (now: number) => {
        from = Math.min(tide.h, from + (now - then) / 800); // an hour of the sea in eight tenths of a second
        then = now;
        input.value = String(from);
        show();
        if (from < tide.h) frame = requestAnimationFrame(tick);
        else stop();
      };
      frame = requestAnimationFrame(tick);
    });
    const motion = () => { el('play').hidden = still.matches; if (still.matches) stop(); };
    still.addEventListener('change', motion);
    motion();
    root.querySelectorAll<HTMLElement>('.ft-controls, [data-do]').forEach((c) => { c.hidden = false; });
    choose(at);
  });
}

{
  // the Sun's spectrum, a strip at a time, under a lamp's bright lines
  const root = document.querySelector<HTMLElement>('.first-thing[data-lines]');
  if (root) {
    type Atom = { id: string; name: string; ink: string; strip: number; at: number[]; lead: string; find: string };
    const atoms = JSON.parse(root.dataset.lines!) as Atom[];
    const el = (n: string) => root.querySelector<HTMLElement>(`[data-${n}]`)!;
    const input = root.querySelector('input')!, buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-atom]')];
    let atom = atoms[0];
    const show = (strip: number) => {
      input.value = String(strip);
      el('row').style.setProperty('--row', String(strip - 1));
      el('mark').style.setProperty('--row', String(strip - 1));
      el('row-name').textContent = `The Sun: strip ${strip} of 50`;
      const found = strip === atom.strip;
      root.classList.toggle('ft-found', found);
      const name = atom.name.toLowerCase(), away = Math.abs(strip - atom.strip);
      el('say').textContent = found
        ? `They match: ${atom.at.length === 1 ? 'a dark gap' : `${atom.at.length === 2 ? 'two' : 'three'} dark gaps`}, just where ${atom.id === 'hydrogen' ? 'hydrogen’s red line' : name} shines. There is ${name} in the Sun.${atom.id === 'hydrogen' ? ' Its blue-green line is further down, in strip 36.' : ''}`
        : away <= 4 ? 'Close. The gaps under the lines are not quite there yet.' : 'No match in this strip.';
    };
    const lamp = () => {
      el('lamp').style.color = atom.ink;
      el('lamp').replaceChildren(...atom.at.map((x) => Object.assign(document.createElement('i'), { style: `left:${x}%` })));
      el('lamp-name').textContent = `The lamp: ${atom.id === 'hydrogen' ? 'hydrogen’s red line' : atom.name.toLowerCase()}`;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.atom === atom.id)));
      el('title').textContent = `Find ${atom.name.toLowerCase()} in sunlight`;
      el('lead').textContent = `${atom.lead} The Sun’s light, spread out, is below, cut into fifty strips. Find the strip with ${atom.find}.`;
    };
    input.addEventListener('input', () => show(+input.value));
    buttons.forEach((b) => b.addEventListener('click', () => { atom = atoms.find((a) => a.id === b.dataset.atom)!; lamp(); show(+input.value); }));
    el('mark').parentElement!.addEventListener('click', (e) => {
      const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
      show(Math.max(1, Math.min(50, Math.floor(((e.clientY - box.top) / box.height) * 50.07) + 1)));
    });
    root.querySelectorAll<HTMLElement>('.ft-controls').forEach((c) => { c.hidden = false; });
    show(9);
  }
}

export {};

{
  // the first gravitational wave, played only when asked
  const root = document.querySelector<HTMLElement>('.first-thing[data-gw-sound]');
  if (root) import('../../data/gw150914.json').then(({ default: W }) => {
    const say = root.querySelector<HTMLElement>('.first-thing[data-say]')!, cursor = root.querySelector<HTMLElement>('[data-cursor]')!;
    const hanford = root.querySelector<SVGElement>('[data-hanford]')!, both = root.querySelector<HTMLButtonElement>('[data-both]')!;
    const rate = 1 / W.step, n = W.clear.livingston.length;
    // The signal is split into its pitches and rebuilt: slowed without dropping in pitch, and raised if asked.
    const voice = (x: number[], slow: number, hz: number) => {
      const re = new Float64Array(n), im = new Float64Array(n);
      for (let k = 0; k <= n / 2; k++) {
        const w = k === 0 || k === n / 2 ? 1 : 2;
        let a = 0, b = 0;
        for (let t = 0; t < n; t++) { const p = (2 * Math.PI * k * t) / n; a += x[t] * Math.cos(p); b -= x[t] * Math.sin(p); }
        for (let t = 0; t < n; t++) { const p = (2 * Math.PI * k * t) / n; re[t] += (w * (a * Math.cos(p) - b * Math.sin(p))) / n; im[t] += (w * (a * Math.sin(p) + b * Math.cos(p))) / n; }
      }
      const size = Array.from(re, (v, t) => Math.hypot(v, im[t]));
      const turn: number[] = [];
      re.forEach((v, t) => { const p = Math.atan2(im[t], v); turn.push(t ? p + 2 * Math.PI * Math.round((turn[t - 1] - p) / (2 * Math.PI)) : p); });
      // 16,384 samples a second, which every browser can play
      const up = 16384 * W.step, out = new Float32Array(Math.round(n * slow * up));
      for (let i = 0; i < out.length; i++) {
        const t = Math.min(i / up / slow, n - 1.001), a = Math.floor(t), f = t - a;
        out[i] = (size[a] + (size[a + 1] - size[a]) * f) * Math.cos(slow * (turn[a] + (turn[a + 1] - turn[a]) * f) + (2 * Math.PI * hz * i) / 16384);
      }
      // a gentle level, with soft ends so there is no click
      const top = out.reduce((m, v) => Math.max(m, Math.abs(v)), 0), ramp = 300;
      for (let i = 0; i < out.length; i++) out[i] *= (0.3 / top) * Math.min(1, i / ramp, (out.length - i) / ramp);
      return out;
    };
    let audio: AudioContext | undefined, source: AudioBufferSourceNode | undefined, playing: HTMLButtonElement | undefined, frame = 0;
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const stop = () => {
      cancelAnimationFrame(frame);
      cursor.hidden = true;
      if (playing) playing.textContent = playing.dataset.label!;
      playing = undefined;
      if (source) { source.onended = null; source.stop(); source = undefined; }
    };
    const play = (b: HTMLButtonElement) => {
      const again = playing === b;
      stop();
      if (again) return;
      const slow = +b.dataset.slow!, hz = +b.dataset.hear!;
      audio ??= new AudioContext();
      audio.resume();
      const samples = voice(W.clear.livingston, slow, hz), buffer = audio.createBuffer(1, samples.length, 16384);
      buffer.copyToChannel(samples, 0);
      source = audio.createBufferSource();
      source.buffer = buffer;
      source.connect(audio.destination);
      source.onended = stop;
      source.start();
      playing = b;
      b.dataset.label ??= b.textContent!;
      b.textContent = 'Stop';
      say.textContent = slow === 1 ? 'Playing at true speed: a fifth of a second.' : hz ? 'Playing eight times slower, every pitch raised.' : 'Playing eight times slower, at the same pitches.';
      if (still.matches) return;
      const from = audio.currentTime;
      cursor.hidden = false;
      const step = () => {
        const f = (audio!.currentTime - from) / buffer.duration;
        cursor.style.left = `${Math.min(1, Math.max(0, f)) * 100}%`;
        if (f < 1) frame = requestAnimationFrame(step);
      };
      step();
    };
    root.querySelectorAll<HTMLButtonElement>('[data-hear]').forEach((b) => b.addEventListener('click', () => play(b)));
    both.addEventListener('click', () => {
      const on = both.getAttribute('aria-pressed') !== 'true';
      both.setAttribute('aria-pressed', String(on));
      both.textContent = on ? 'Hide the second detector' : 'Show the second detector';
      hanford.style.display = on ? '' : 'none';
      say.textContent = on
        ? 'Two machines about 3,000 km apart drew the same shape. Blue is Hanford, Washington: the wave reached it about 7 thousandths of a second later, so its line is moved back, and turned over to match.'
        : 'Orange: the detector at Livingston, Louisiana.';
    });
    root.querySelector<HTMLElement>('.ft-controls')!.hidden = false;
  });
}

{
  // the neighbours: take away all that eyes cannot find
  const root = document.querySelector<HTMLElement>('.first-thing[data-near]');
  if (root) {
    const button = root.querySelector<HTMLButtonElement>('[data-eyes]')!, say = root.querySelector<HTMLElement>('.first-thing[data-say]')!;
    const all = say.textContent!;
    button.addEventListener('click', () => {
      const on = root.toggleAttribute('data-eyes-only');
      button.setAttribute('aria-pressed', String(on));
      button.textContent = on ? 'Show them all again' : 'Only what your eyes can see';
      say.textContent = on ? 'Two points of light are left: Alpha Centauri and Sirius. From Britain only Sirius is left: Alpha Centauri never rises there.' : all;
    });
    button.parentElement!.hidden = false;
  }
}
