// Saturn's rings, tipped by the reader from as wide as they open to edge on. No library: one square, two maps and a few sums.
// Nothing is fetched until the reader is near. Without WebGL, or without this file, the still pictures in the page stay.
(function () {
  var RAD = Math.PI / 180;

  // How far the rings are tipped towards us on a day, in degrees. Orbits from JPL's "Approximate Positions of the Planets"
  // (good from 1800 to 2050), Saturn's pole from the IAU. Checked against JPL Horizons for 2025 to 2039: never more than 0.1 degrees out.
  function place(o, T) {
    var v = o.map(function (p) { return p[0] + p[1] * T; }); // size, stretch, slope, mean longitude, nearest point, node
    var M = (((v[3] - v[4]) % 360) * RAD), E = M, w = (v[4] - v[5]) * RAD, N = v[5] * RAD, I = v[2] * RAD;
    for (var i = 0; i < 8; i++) E -= (E - v[1] * Math.sin(E) - M) / (1 - v[1] * Math.cos(E));
    var x = v[0] * (Math.cos(E) - v[1]), y = v[0] * Math.sqrt(1 - v[1] * v[1]) * Math.sin(E);
    var a = x * Math.cos(w) - y * Math.sin(w), b = x * Math.sin(w) + y * Math.cos(w);
    return [a * Math.cos(N) - b * Math.cos(I) * Math.sin(N), a * Math.sin(N) + b * Math.cos(I) * Math.cos(N), b * Math.sin(I)];
  }
  function tiltOn(ms) {
    var T = (ms / 864e5 + 2440587.5 - 2451545) / 36525;
    var s = place([[9.53667594, -.0012506], [.05386179, -.00050991], [2.48599187, .00193609], [49.95424423, 1222.49362201], [92.59887831, -.41897216], [113.66242448, -.28867794]], T);
    var e = place([[1.00000261, .00000562], [.01671123, -.00004392], [-.00001531, -.01294668], [100.46457166, 35999.37244981], [102.93768193, .32327364], [0, 0]], T);
    var ra = 40.589 * RAD, de = 83.537 * RAD, ob = 23.43928 * RAD;
    var px = Math.cos(de) * Math.cos(ra), qy = Math.cos(de) * Math.sin(ra), qz = Math.sin(de);
    var d = [s[0] - e[0], s[1] - e[1], s[2] - e[2]];
    var up = d[0] * px + d[1] * (qy * Math.cos(ob) + qz * Math.sin(ob)) + d[2] * (qz * Math.cos(ob) - qy * Math.sin(ob));
    return -Math.asin(up / Math.hypot(d[0], d[1], d[2])) / RAD;
  }
  if (typeof document === 'undefined') { module.exports = tiltOn; return; }

  // Seen from very far away with the Sun behind us. An oblate globe (its poles nine tenths of its width) in the plane of flat rings.
  // The two brightness figures make the bright middle ring stand to the globe as it does in Hubble's picture of 12 September 2021.
  var DRAW = 'precision highp float;varying vec2 v;uniform sampler2D globe,ring;uniform float B,px;const float c=.9020;'
    + 'vec4 one(vec2 q){float s=sin(B),d=cos(B),zr=-1e9;vec4 k=vec4(0.);'
    + 'if(abs(s)>1e-4){zr=-q.y*d/s;float r=length(vec2(q.x,q.y/s)),u=(r*60268.-74500.)/65720.;'
    // the fine bands lie closer together than the screen's dots, so each dot takes the average of what it covers
    + 'if(u>0.&&u<1.){float w=px/15.*.917*length(vec2(q.x,q.y/(s*s)))/r;for(int i=0;i<5;i++){vec4 t=texture2D(ring,vec2(u+w*(float(i)-2.),.5));k+=vec4(min(t.rgb*1.8,1.)*t.a,t.a)*.2;}}}'
    + 'float a=d*d+s*s/(c*c),b=2.*q.y*s*d*(1./(c*c)-1.),e=q.x*q.x+q.y*q.y*(s*s+d*d/(c*c))-1.,D=b*b-4.*a*e,zp=-1e8;vec4 o=vec4(0.);'
    + 'if(D>0.){zp=(-b+sqrt(D))/(2.*a);float Y=(q.y*d+zp*s)/(c*c),Z=zp*d-q.y*s;vec3 n=normalize(vec3(q.x,Y,Z));'
    + 'o=vec4(texture2D(globe,vec2(fract(atan(q.x,Z)/6.2831853+.5),.5-atan(Y,length(vec2(q.x,Z)))/3.14159265)).rgb*pow(max(n.y*s+n.z*d,0.),.35)*.86,1.);}'
    + 'if(zr>zp)o=vec4(o.rgb*(1.-k.a)+k.rgb,max(o.a,k.a));return o;}'
    + 'void main(){vec2 q=v*vec2(2.42,1.2);vec4 o=vec4(0.);for(int i=0;i<3;i++)for(int j=0;j<3;j++)o+=one(q+px*(vec2(float(i),float(j))-1.)/3.);gl_FragColor=o/9.;}';
  var WIDE = 2.42 / 1.2;

  document.querySelectorAll('[data-rings]').forEach(function (fig) {
    if (!('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (seen, io) { if (seen[0].isIntersecting) { io.disconnect(); start(fig, fig.closest('section')); } }, { rootMargin: '300px 0px' }).observe(fig);
  });

  function start(fig, box) {
    var cv = document.createElement('canvas'), gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: true }), left = 2;
    if (!gl) return;
    var maps = [fig.dataset.globe, fig.dataset.rings].map(function (src) {
      var m = new Image();
      m.onload = function () { if (!--left) try { build(fig, box, cv, gl, maps); } catch (e) { /* the stills stay */ } };
      m.src = src;
      return m;
    });
  }

  function build(fig, box, cv, gl, maps) {
    var prog = gl.createProgram();
    [[gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}'], [gl.FRAGMENT_SHADER, DRAW]].forEach(function (s) { var h = gl.createShader(s[0]); gl.shaderSource(h, s[1]); gl.compileShader(h); gl.attachShader(prog, h); });
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var at = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    maps.forEach(function (m, i) {
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m);
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]].forEach(function (t) { gl.texParameteri(gl.TEXTURE_2D, t[0], t[1]); });
      gl.uniform1i(gl.getUniformLocation(prog, i ? 'ring' : 'globe'), i);
    });
    var uB = gl.getUniformLocation(prog, 'B'), uPx = gl.getUniformLocation(prog, 'px');

    var now = new Date(), today = tiltOn(+now), face = today < 0 ? -1 : 1, n = Math.round(Math.abs(today));
    var MOST = 26.9, stops = [['Widest', MOST], ['Today', Math.abs(today)], ['Edge on', 0]];
    var says = box.querySelector('.tip-says'), lines = Array.from(says.children), between = document.createElement('p');
    var line = document.createElement('p');
    line.textContent = 'Today, ' + now.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) + ', they are ' + (n ? 'tipped ' + n + (n === 1 ? ' degree' : ' degrees') + ' towards us.' : 'all but edge on to us.');
    lines[0].after(line); lines.splice(1, 0, line); says.append(between); lines.push(between);

    // the slider runs the same way as the buttons: widest on the left, edge on on the right
    var row = document.createElement('div'), pull = document.createElement('input'), set = document.createElement('div');
    row.className = 'tip-row'; set.className = 'tip-stops'; set.setAttribute('role', 'group'); set.setAttribute('aria-label', 'Tip the rings to');
    pull.type = 'range'; pull.min = 0; pull.max = MOST; pull.step = .1; pull.setAttribute('aria-label', 'Tip the rings, from widest to edge on');
    stops = stops.map(function (s) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = s[0]; set.append(b);
      b.addEventListener('click', function () { glide(s[1]); });
      return { b: b, at: s[1] };
    });
    row.append(pull, set); cv.setAttribute('role', 'img');
    fig.querySelector('.tip-stills').after(cv, row);
    box.classList.add('tip-on');

    var tilt = MOST, size = 0, going = 0, run = 0;
    function draw() {
      going = 0;
      var w = Math.round(cv.clientWidth * Math.min(devicePixelRatio || 1, 2));
      if (!w) return;
      if (w !== size) { size = cv.width = w; cv.height = Math.round(w / WIDE); gl.viewport(0, 0, w, cv.height); }
      gl.uniform1f(uB, face * tilt * RAD); gl.uniform1f(uPx, 4.84 / w); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      var k = 3;
      stops.forEach(function (s, i) { var on = Math.abs(s.at - tilt) < .06; if (on) k = i; s.b.setAttribute('aria-pressed', String(on)); });
      between.textContent = 'Tipped ' + (tilt < 1 ? 'less than one degree' : Math.round(tilt) + (Math.round(tilt) === 1 ? ' degree' : ' degrees')) + ' towards us.';
      lines.forEach(function (p, i) { p.classList.toggle('on', i === k); });
      pull.value = MOST - tilt;
      pull.setAttribute('aria-valuetext', lines[k].textContent);
      cv.setAttribute('aria-label', 'Saturn. ' + (k === 2 ? 'The rings are edge on and cannot be seen.' : 'The rings are tipped ' + tilt.toFixed(0) + ' degrees towards us.'));
    }
    function stop() { cancelAnimationFrame(run); run = 0; }
    // a button tips them there in about two seconds, or at once for a reader who has asked for less motion
    function glide(to) {
      stop();
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { tilt = to; return draw(); }
      var from = tilt, t0 = 0, ms = 500 + Math.abs(to - from) * 65;
      var step = function (t) {
        t0 = t0 || t;
        var p = Math.min(1, (t - t0) / ms);
        tilt = p < 1 ? from + (to - from) * p * p * (3 - 2 * p) : to; draw();
        run = p < 1 ? requestAnimationFrame(step) : 0;
      };
      run = requestAnimationFrame(step);
    }
    pull.addEventListener('input', function () { stop(); tilt = Math.max(0, MOST - pull.value); if (!going) going = requestAnimationFrame(draw); });
    cv.addEventListener('webglcontextlost', function () { stop(); cv.remove(); row.remove(); line.remove(); between.remove(); box.classList.remove('tip-on'); });
    addEventListener('resize', function () { if (!going) going = requestAnimationFrame(draw); });
    draw();
  }
})();
