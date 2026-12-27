// The things to do at the top of a first look (components/learn/FirstThing.astro). Kept in one file, so that it is sent
// as a script of its own and adds no hash to the security policy, whose line has a fixed length.

{
  const root = document.querySelector<HTMLElement>('[data-light]');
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
      const say = part.querySelector<HTMLElement>('[data-say]')!, status = part.querySelector<HTMLElement>('[data-status]')!;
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
  const root = document.querySelector<HTMLElement>('[data-crater]');
  if (root) {
    const canvas = root.querySelector('canvas')!, ground = canvas.getContext('2d')!;
    const turn = root.querySelector('input')!, round = root.querySelector<HTMLButtonElement>('[data-round]')!;
    const say = root.querySelector<HTMLElement>('[data-say]')!, sun = root.querySelector<HTMLElement>('.ft-sun')!;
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
        root.querySelector<HTMLElement>('.ft-controls')!.hidden = false;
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
  const root = document.querySelector<HTMLElement>('[data-tide]');
  if (root) {
    const controls = root.querySelector<HTMLElement>('.ft-controls')!, lap = root.querySelector('input')!, round = root.querySelector<HTMLButtonElement>('[data-lap]')!;
    const moon = root.querySelector<SVGGElement>('[data-moon]')!, svg = root.querySelector('svg')!, say = root.querySelector<HTMLElement>('[data-say]')!;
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
  const root = document.querySelector<HTMLElement>('[data-dips]');
  if (root) {
    const dips: number[] = JSON.parse(root.dataset.dips!), days = Number(root.dataset.days);
    const day = root.querySelector('input')!, plot = root.querySelector<HTMLElement>('.ft-plot')!, say = root.querySelector<HTMLElement>('[data-say]')!;
    const cursor = root.querySelector<HTMLElement>('[data-cursor]')!, marks = root.querySelector<HTMLElement>('[data-marks]')!;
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
  const look = document.querySelector<HTMLElement>('[data-rock] .ft-look');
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
    const seen = root.querySelector<HTMLElement>('[data-seen]')!, words = seen.querySelector<HTMLElement>('[data-seen-words]')!;
    const answer = root.querySelector<HTMLElement>('[data-answer]')!, more = root.querySelector<HTMLElement>('[data-more]')!, tell = seen.querySelector<HTMLButtonElement>('[data-tell]')!;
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

export {};
