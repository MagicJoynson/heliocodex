// A globe the reader turns by hand: the Moon, from the face we know to the far side. No library: one square, a map and a few sums.
// Nothing is fetched until the reader is near. Without WebGL, or without this file, the still pictures in the page stay.
(function () {
  var RAD = Math.PI / 180;
  var DRAW = 'precision highp float;varying vec2 v;uniform sampler2D map;uniform float lon,px;'
    + 'void main(){vec2 q=v*(1.+px);float r=length(q),e=clamp((1.-r)/px+.5,0.,1.);if(e<=0.){gl_FragColor=vec4(0.);return;}'
    + 'float z=sqrt(max(0.,1.-r*r)),a=atan(q.x,z)+lon;' // straight on, from very far away
    + 'vec3 c=texture2D(map,vec2(fract(a/6.2831853),.5-asin(clamp(q.y,-1.,1.))/3.14159265)).rgb;'
    + 'gl_FragColor=vec4(clamp((c-.1)*1.25,0.,1.)*e,e);}'; // the same light all over, a little more contrast than the map

  document.querySelectorAll('[data-turn]').forEach(function (fig) {
    if (!('IntersectionObserver' in window)) return;
    var box = fig.closest('section');
    new IntersectionObserver(function (seen, io) { if (seen[0].isIntersecting) { io.disconnect(); start(fig, box); } }, { rootMargin: '300px 0px' }).observe(box);
  });

  function start(fig, box) {
    var disc = document.createElement('div'), cv = document.createElement('canvas');
    var gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: true });
    if (!gl) return;
    var map = new Image();
    map.onload = function () { try { build(fig, box, disc, cv, gl, map); } catch (e) { /* the stills stay */ } };
    map.src = matchMedia('(max-width: 760px)').matches ? fig.dataset.small : fig.dataset.turn;
  }

  function build(fig, box, disc, cv, gl, map) {
    var prog = gl.createProgram();
    [[gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}'], [gl.FRAGMENT_SHADER, DRAW]].forEach(function (s) { var h = gl.createShader(s[0]); gl.shaderSource(h, s[1]); gl.compileShader(h); gl.attachShader(prog, h); });
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var at = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, map);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]].forEach(function (t) { gl.texParameteri(gl.TEXTURE_2D, t[0], t[1]); });
    var uLon = gl.getUniformLocation(prog, 'lon'), uPx = gl.getUniformLocation(prog, 'px');

    // what stands round it: the names on the ball, a slider and three buttons
    disc.className = 'turn-disc'; cv.setAttribute('role', 'img'); disc.append(cv);
    var names = JSON.parse(fig.dataset.names).map(function (n) {
      var dot = document.createElement('i'), s = document.createElement('span');
      s.textContent = n[0]; dot.append(s); disc.append(dot);
      return { dot: dot, s: s, lat: n[1] * RAD, lon: n[2] };
    });
    var row = document.createElement('div'), pull = document.createElement('input'), set = document.createElement('div');
    row.className = 'turn-row'; set.className = 'turn-stops'; set.setAttribute('role', 'group'); set.setAttribute('aria-label', 'Turn to');
    pull.type = 'range'; pull.min = 0; pull.max = 360; pull.setAttribute('aria-label', 'Turn the Moon');
    row.append(pull, set);
    var says = Array.from(box.querySelectorAll('.turn-says p')), lon = 0, going = 0;
    var stops = JSON.parse(fig.dataset.stops).map(function (s) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = s[0]; set.append(b);
      b.addEventListener('click', function () { glide(s[1]); });
      return { b: b, name: s[0] };
    });
    fig.querySelector('.turn-stills').after(disc, row);
    box.classList.add('turn-on');

    var size = 0;
    function draw() {
      going = 0;
      var w = disc.clientWidth, R = w / 2, n = Math.round(w * Math.min(devicePixelRatio || 1, 2));
      if (!w) return;
      if (n !== size) { size = cv.width = cv.height = n; gl.viewport(0, 0, n, n); }
      gl.uniform1f(uLon, lon * RAD); gl.uniform1f(uPx, 2 / n); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      names.forEach(function (o) {
        var d = (o.lon - lon) * RAD, x = Math.cos(o.lat) * Math.sin(d), y = Math.sin(o.lat), wide = o.wide || (o.wide = o.s.offsetWidth + 14);
        o.dot.style.transform = 'translate(' + (R + R * x).toFixed(1) + 'px,' + (R - R * y).toFixed(1) + 'px)';
        // a name lies on whichever side of its dot keeps it on the ball
        var edge = R * Math.sqrt(1 - y * y), right = edge - R * x, left = edge + R * x;
        o.dot.classList.toggle('to-left', right < wide && left > right);
        o.dot.classList.toggle('gone', Math.cos(o.lat) * Math.cos(d) < .3 || Math.max(left, right) < wide);
      });
      var off = Math.abs(((lon + 540) % 360) - 180), k = off < 50 ? 0 : off < 130 ? 1 : 2; // how far from the face we know
      says.forEach(function (p, i) { p.classList.toggle('on', i === k); });
      stops.forEach(function (s, i) { s.b.setAttribute('aria-pressed', String(i === k)); });
      pull.value = lon;
      pull.setAttribute('aria-valuetext', stops[k].name + ', turned ' + Math.round(lon) + ' degrees');
      cv.setAttribute('aria-label', 'The Moon, turned to show: ' + stops[k].name.toLowerCase());
    }
    var ask = function () { if (!going) going = requestAnimationFrame(draw); };

    // a button turns it there in under a second and a half, or at once for a reader who has asked for less motion
    var run = 0;
    function stop() { cancelAnimationFrame(run); run = 0; }
    function glide(to) {
      stop();
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { lon = to; return draw(); }
      var from = lon, way = to - from, t0 = 0, ms = 400 + Math.abs(way) * 5;
      if (way > 180) way -= 360; if (way < -180) way += 360;
      var step = function (t) {
        t0 = t0 || t;
        var p = Math.min(1, (t - t0) / ms), e = p * p * (3 - 2 * p);
        lon = (from + way * e + 360) % 360; draw();
        run = p < 1 ? requestAnimationFrame(step) : 0;
      };
      run = requestAnimationFrame(step);
    }
    pull.addEventListener('input', function () { stop(); lon = +pull.value; ask(); });

    // a finger or the mouse pulls the ground along with it. Up and down is left to the page (touch-action in the styles), and so is the wheel.
    var last = null;
    disc.addEventListener('pointerdown', function (e) { if (e.button) return; if (e.pointerType === 'mouse') e.preventDefault(); stop(); last = e.clientX; disc.setPointerCapture(e.pointerId); disc.classList.add('pulled'); });
    disc.addEventListener('pointermove', function (e) { if (last === null) return; lon = (lon - (e.clientX - last) / (disc.clientWidth / 2) / RAD + 720) % 360; last = e.clientX; ask(); });
    ['pointerup', 'pointercancel'].forEach(function (n) { disc.addEventListener(n, function () { last = null; disc.classList.remove('pulled'); }); });
    cv.addEventListener('webglcontextlost', function () { stop(); disc.remove(); row.remove(); box.classList.remove('turn-on'); });
    addEventListener('resize', function () { names.forEach(function (o) { o.wide = 0; }); ask(); });
    if (document.fonts) document.fonts.ready.then(function () { names.forEach(function (o) { o.wide = 0; }); ask(); });
    draw();
  }
})();
