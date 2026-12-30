(function () {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js");

  var points = [
    { name: "Alibaba Group", tags: ["retrieval", "ranking", "recommendation"], x: -1.4, y: 0.2, z: 0.4, href: "#job-alibaba" },
    { name: "Huawei", tags: ["recommendation"], x: 0.2, y: 1.35, z: -0.7, href: "#job-huawei" },
    { name: "Cookpad", tags: ["retrieval", "ranking", "recommendation"], x: -0.4, y: -0.85, z: 0.8, href: "#job-cookpad" },
    { name: "Flo Health", tags: [], x: 1.65, y: -0.7, z: 0.35, href: "#job-flo" },
    { name: "Expedia Group", tags: ["agents", "post-training"], x: 1.15, y: 0.25, z: -0.45, href: "#job-expedia" },
    { name: "ColBERT", tags: ["retrieval", "ranking"], x: -0.85, y: 0.05, z: 1.25, href: "#work-colbert" },
    { name: "Learning to Boost", tags: ["ranking", "recommendation"], x: -0.15, y: -1.45, z: 0.15, href: "#work-boost" },
    { name: "retrieval", tags: ["retrieval"], topic: true, x: -1.1, y: -0.15, z: 0.55 },
    { name: "ranking", tags: ["ranking"], topic: true, x: 0.15, y: 0.55, z: -0.2 },
    { name: "agents", tags: ["agents"], topic: true, x: 1.0, y: 0.85, z: -0.9 },
    { name: "post-training", tags: ["post-training"], topic: true, x: 0.55, y: -0.35, z: -1.3 },
    { name: "recommendation", tags: ["recommendation"], topic: true, x: -0.2, y: 1.15, z: 0.1 }
  ];

  function startShader() {
    var canvas = document.getElementById("mesh");
    var title = document.getElementById("kinetic");
    if (!canvas || !title) return;
    var gl = canvas.getContext("webgl", { antialias: false, alpha: false });
    var pointer = { x: 0.5, y: 0.4 };
    var target = { x: 0.5, y: 0.4 };
    var visible = true;
    var start = performance.now();

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.25 : 1.5);
      canvas.width = Math.floor(canvas.clientWidth * dpr);
      canvas.height = Math.floor(canvas.clientHeight * dpr);
      if (gl) gl.viewport(0, 0, canvas.width, canvas.height);
    }

    var frag = [
      "precision mediump float;",
      "uniform vec2 u_res;",
      "uniform float u_time;",
      "uniform vec2 u_ptr;",
      "uniform float u_scroll;",
      "float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}",
      "float noise(vec2 p){",
      "  vec2 i=floor(p); vec2 f=fract(p);",
      "  float a=hash(i); float b=hash(i+vec2(1.0,0.0));",
      "  float c=hash(i+vec2(0.0,1.0)); float d=hash(i+vec2(1.0,1.0));",
      "  vec2 u=f*f*(3.0-2.0*f);",
      "  return mix(a,b,u.x)+(c-a)*u.y*(1.0-u.x)+(d-b)*u.x*u.y;",
      "}",
      "void main(){",
      "  vec2 uv=gl_FragCoord.xy/u_res;",
      "  vec2 p=uv*3.0+vec2(u_scroll*0.35,u_scroll*0.15);",
      "  float n=noise(p+u_time*0.05);",
      "  float m=noise(p*1.7-u_time*0.03+u_ptr);",
      "  vec3 c1=vec3(0.62,0.28,0.10);",
      "  vec3 c2=vec3(0.22,0.34,0.16);",
      "  vec3 c3=vec3(0.86,0.58,0.22);",
      "  vec3 col=mix(c1,c2,n);",
      "  col=mix(col,c3,m*0.75);",
      "  float g=hash(gl_FragCoord.xy+u_time)*0.12;",
      "  col+=g;",
      "  float vig=smoothstep(1.15,0.15,length(uv-0.5));",
      "  col*=0.78+0.22*vig;",
      "  gl_FragColor=vec4(col,1.0);",
      "}"
    ].join("\n");

    function compile(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    }

    var prog = null;
    if (gl) {
      prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.0,1.0);}"));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, frag));
      gl.linkProgram(prog);
      var buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      var loc = gl.getAttribLocation(prog, "a");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    }

    function draw(now) {
      if (!gl || !prog) return;
      gl.useProgram(prog);
      gl.uniform2f(gl.getUniformLocation(prog, "u_res"), canvas.width, canvas.height);
      gl.uniform1f(gl.getUniformLocation(prog, "u_time"), reduced ? 0 : (now - start) / 1000);
      gl.uniform2f(gl.getUniformLocation(prog, "u_ptr"), pointer.x, pointer.y);
      gl.uniform1f(gl.getUniformLocation(prog, "u_scroll"), Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    function tick(now) {
      if (!visible) return;
      if (!reduced) {
        pointer.x += (target.x - pointer.x) * 0.14;
        pointer.y += (target.y - pointer.y) * 0.14;
      }
      draw(now || performance.now());
      if (!reduced && window.innerWidth >= 720) {
        title.style.transform = "translate(" + ((pointer.x - 0.5) * 10) + "px," + ((0.5 - pointer.y) * 6) + "px)";
        title.style.fontStretch = (112 + pointer.x * 22) + "%";
      }
      if (!reduced) requestAnimationFrame(tick);
    }

    function move(x, y) {
      var r = canvas.getBoundingClientRect();
      if (y < r.top || y > r.bottom) return;
      target.x = (x - r.left) / r.width;
      target.y = 1 - (y - r.top) / r.height;
      if (reduced) {
        pointer.x = target.x;
        pointer.y = target.y;
        draw(performance.now());
      }
    }

    window.addEventListener("pointermove", function (e) { move(e.clientX, e.clientY); }, { passive: true });
    window.addEventListener("scroll", function () { if (visible) draw(performance.now()); }, { passive: true });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = !!(entries[0] && entries[0].isIntersecting);
        if (visible) tick(performance.now());
      }).observe(canvas);
    }
    window.addEventListener("resize", function () { resize(); draw(performance.now()); });
    resize();
    draw(performance.now());
    if (!reduced) requestAnimationFrame(tick);
  }

  function projectPoint(p, rotX, rotY, width, height, pull, spread) {
    var cy = Math.cos(rotY), sy = Math.sin(rotY);
    var cx = Math.cos(rotX), sx = Math.sin(rotX);
    var x = p.x * cy - p.z * sy;
    var z = p.x * sy + p.z * cy;
    var y = p.y * cx - z * sx;
    z = p.y * sx + z * cx;
    var scale = Math.min(width, height) * (spread || 0.38) / (2.7 + z - (pull || 0));
    return { x: width / 2 + x * scale, y: height / 2 + y * scale, z: z };
  }

  function startField() {
    var canvas = document.getElementById("field");
    var copy = document.querySelector(".hero-copy");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    var pointer = { x: 0.5, y: 0.55 };
    var target = { x: 0.5, y: 0.55 };
    var visible = true;
    var rotY = 0.4;

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.25 : 1.5);
      canvas.width = Math.floor(canvas.clientWidth * dpr);
      canvas.height = Math.floor(canvas.clientHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      var w = canvas.clientWidth, h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);
      var scroll = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1);
      var yaw = rotY + (pointer.x - 0.5) * 0.55 + scroll * 0.8;
      var pitch = 0.28 + (pointer.y - 0.5) * 0.25;
      var canvasBox = canvas.getBoundingClientRect();
      var copyBottom = copy ? copy.getBoundingClientRect().bottom - canvasBox.top : h * 0.42;
      var fieldTop = Math.min(Math.max(copyBottom + 4, h * 0.46), h * 0.72);
      var fieldH = Math.max(h - fieldTop, 140);
      var drawn = points.map(function (p) {
        var s = projectPoint(p, pitch, yaw, w, fieldH, 0, w < 700 ? 0.7 : 0.92);
        s.x = Math.max(10, Math.min(w - 10, s.x));
        s.y = Math.max(fieldTop + 10, Math.min(h - 10, s.y + fieldTop));
        return { p: p, s: s };
      }).sort(function (a, b) { return a.s.z - b.s.z; });
      drawn.forEach(function (d) {
        ctx.beginPath();
        ctx.fillStyle = d.p.topic ? "rgba(240,195,106,0.95)" : "rgba(247,239,226,0.9)";
        ctx.arc(d.s.x, d.s.y, d.p.topic ? 3.6 : 5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.font = (w < 420 ? "12px" : "14px") + " Anybody, sans-serif";
      ctx.fillStyle = "#f7efe2";
      var placed = [];
      drawn.filter(function (d) { return d.p.topic; }).forEach(function (d) {
        var text = d.p.name;
        var tw = ctx.measureText(text).width;
        var spots = [
          { x: d.s.x + 8, y: d.s.y - 6 },
          { x: d.s.x - tw - 8, y: d.s.y - 6 },
          { x: d.s.x + 8, y: d.s.y + 16 }
        ];
        for (var i = 0; i < spots.length; i++) {
          var box = { x: spots[i].x, y: spots[i].y - 12, w: tw, h: 16 };
          if (box.x < 6 || box.y < fieldTop || box.x + box.w > w - 6 || box.y + box.h > h - 6) continue;
          if (placed.some(function (other) { return box.x < other.x + other.w && box.x + box.w > other.x && box.y < other.y + other.h && box.y + box.h > other.y; })) continue;
          placed.push(box);
          ctx.fillText(text, spots[i].x, spots[i].y);
          break;
        }
      });
      canvas.dataset.points = String(points.length);
    }

    function tick() {
      if (!visible) return;
      if (!reduced) {
        rotY += 0.0018;
        pointer.x += (target.x - pointer.x) * 0.14;
        pointer.y += (target.y - pointer.y) * 0.14;
      }
      draw();
      if (!reduced) requestAnimationFrame(tick);
    }

    window.addEventListener("pointermove", function (e) {
      var r = canvas.getBoundingClientRect();
      if (e.clientY < r.top || e.clientY > r.bottom) return;
      target.x = (e.clientX - r.left) / r.width;
      target.y = (e.clientY - r.top) / r.height;
      if (reduced) {
        pointer.x = target.x;
        pointer.y = target.y;
        draw();
      }
    }, { passive: true });
    window.addEventListener("scroll", function () { if (visible) draw(); }, { passive: true });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = !!(entries[0] && entries[0].isIntersecting);
        if (visible) tick();
      }).observe(canvas);
    }
    window.addEventListener("resize", function () { resize(); draw(); });
    resize();
    draw();
    if (!reduced) requestAnimationFrame(tick);
  }

  function startMap() {
    var canvas = document.getElementById("space");
    var hits = document.getElementById("hits");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    var rotX = 0.32, rotY = 0.55, dragging = false, lastX = 0, lastY = 0, downX = 0, downY = 0, lastMove = 0;
    var velX = 0, velY = 0;
    var active = "";
    var hover = null;
    var visible = true;
    var labelCount = 0;
    var pulls = {};

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(canvas.clientWidth * dpr);
      canvas.height = Math.floor(canvas.clientHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function matches(p, q) {
      if (!q) return false;
      if (p.name.toLowerCase() === q) return true;
      return p.tags.indexOf(q) !== -1;
    }

    function project(p) {
      var key = p.name;
      var want = active && matches(p, active) ? 0.62 : 0;
      if (reduced) pulls[key] = want;
      else {
        if (pulls[key] == null) pulls[key] = 0;
        pulls[key] += (want - pulls[key]) * 0.18;
      }
      return projectPoint(p, rotX, rotY, canvas.clientWidth, canvas.clientHeight, pulls[key]);
    }

    function overlaps(a, b) {
      return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    }

    function placeLabel(text, px, py, placed) {
      ctx.font = (canvas.clientWidth < 420 ? "12px" : "14px") + " Anybody, sans-serif";
      var w = ctx.measureText(text).width;
      var h = 16;
      var spots = [
        { x: px + 10, y: py - 8 },
        { x: px - w - 10, y: py - 8 },
        { x: px + 10, y: py + 16 },
        { x: px - w - 10, y: py + 16 }
      ];
      for (var i = 0; i < spots.length; i++) {
        var box = { x: spots[i].x, y: spots[i].y - 12, w: w, h: h };
        if (box.x < 4 || box.y < 4 || box.x + box.w > canvas.clientWidth - 4 || box.y + box.h > canvas.clientHeight - 4) continue;
        var hit = placed.some(function (other) { return overlaps(box, other); });
        if (hit) continue;
        placed.push(box);
        ctx.fillStyle = "#f7efe2";
        ctx.fillText(text, spots[i].x, spots[i].y);
        return true;
      }
      return false;
    }

    function draw() {
      var w = canvas.clientWidth, h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#24180f";
      ctx.fillRect(0, 0, w, h);
      var drawn = points.map(function (p) { return { p: p, s: project(p) }; }).sort(function (a, b) { return a.s.z - b.s.z; });
      if (active) {
        var near = drawn.filter(function (d) { return matches(d.p, active); });
        ctx.strokeStyle = "rgba(240,195,106,0.55)";
        ctx.lineWidth = 1;
        for (var i = 0; i < near.length; i++) {
          for (var j = i + 1; j < near.length; j++) {
            ctx.beginPath();
            ctx.moveTo(near[i].s.x, near[i].s.y);
            ctx.lineTo(near[j].s.x, near[j].s.y);
            ctx.stroke();
          }
        }
      }
      drawn.forEach(function (d) {
        var hot = (active && matches(d.p, active)) || d.p === hover;
        ctx.beginPath();
        ctx.fillStyle = d.p.topic ? "#c9843a" : hot ? "#f0c36a" : "#f7efe2";
        ctx.arc(d.s.x, d.s.y, d.p.topic ? 3.5 : hot ? 7 : 4.5, 0, Math.PI * 2);
        ctx.fill();
      });
      var placed = [];
      labelCount = 0;
      var candidates = drawn.filter(function (d) {
        return d.p === hover || (active && matches(d.p, active) && !d.p.topic);
      }).sort(function (a, b) { return a.s.z - b.s.z; });
      candidates.forEach(function (d) {
        if (placeLabel(d.p.name, d.s.x, d.s.y, placed)) labelCount += 1;
      });
      canvas.dataset.labels = String(labelCount);
    }

    function showHits(q) {
      if (!hits) return;
      Array.prototype.forEach.call(hits.children, function (li) {
        var tags = (li.getAttribute("data-tags") || "").split(/\s+/);
        li.hidden = !!(q && tags.indexOf(q) === -1);
      });
    }

    function setQuery(q) {
      active = active === q ? "" : q;
      Array.prototype.forEach.call(document.querySelectorAll("[data-chip]"), function (btn) {
        btn.setAttribute("aria-pressed", btn.getAttribute("data-chip") === active ? "true" : "false");
      });
      showHits(active);
      draw();
    }

    function nearest(x, y) {
      var best = null, bestDist = 26;
      points.forEach(function (p) {
        var s = project(p);
        var d = Math.hypot(s.x - x, s.y - y);
        if (d < bestDist) { bestDist = d; best = p; }
      });
      return best;
    }

    canvas.addEventListener("pointerdown", function (e) {
      dragging = true;
      velX = 0;
      velY = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      downX = e.clientX;
      downY = e.clientY;
      lastMove = performance.now();
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", function (e) {
      var rect = canvas.getBoundingClientRect();
      if (dragging) {
        var dx = e.clientX - lastX;
        var dy = e.clientY - lastY;
        rotY += dx * 0.008;
        rotX += dy * 0.008;
        velY = dx * 0.008;
        velX = dy * 0.008;
        lastX = e.clientX;
        lastY = e.clientY;
        lastMove = performance.now();
        draw();
        return;
      }
      var next = nearest(e.clientX - rect.left, e.clientY - rect.top);
      if (next !== hover) { hover = next; draw(); }
    });
    canvas.addEventListener("pointerleave", function () { hover = null; draw(); });
    canvas.addEventListener("pointerup", function (e) {
      var moved = Math.abs(e.clientX - downX) + Math.abs(e.clientY - downY);
      dragging = false;
      if (reduced || performance.now() - lastMove > 50) {
        velX = 0;
        velY = 0;
      }
      if (moved > 6) return;
      velX = 0;
      velY = 0;
      var rect = canvas.getBoundingClientRect();
      var best = nearest(e.clientX - rect.left, e.clientY - rect.top);
      if (!best) return;
      hover = best;
      if (best.tags.length === 1) setQuery(best.tags[0]);
      else draw();
    });
    canvas.addEventListener("pointercancel", function () {
      dragging = false;
      velX = 0;
      velY = 0;
    });
    document.querySelectorAll("[data-chip]").forEach(function (btn) {
      btn.addEventListener("click", function () { setQuery(btn.getAttribute("data-chip")); });
    });

    function tick() {
      if (!visible) return;
      if (!reduced && !dragging) {
        rotY += velY;
        rotX += velX;
        velY *= 0.92;
        velX *= 0.92;
        if (Math.abs(velY) < 0.00015) velY = 0;
        if (Math.abs(velX) < 0.00015) velX = 0;
        if (!velX && !velY) rotY += 0.0024;
      }
      draw();
      if (!reduced) requestAnimationFrame(tick);
    }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = !!(entries[0] && entries[0].isIntersecting);
        if (visible && !reduced) requestAnimationFrame(tick);
        else draw();
      }, { threshold: 0.05 }).observe(canvas);
    }
    window.addEventListener("resize", function () { resize(); draw(); });
    resize();
    draw();
    if (!reduced) requestAnimationFrame(tick);
  }

  function startMotion() {
    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll(".fig").forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) entry.target.classList.add("in");
      });
    }, { threshold: 0.2 });
    document.querySelectorAll(".fig").forEach(function (el) { io.observe(el); });
  }

  startShader();
  startField();
  startMap();
  startMotion();
})();
