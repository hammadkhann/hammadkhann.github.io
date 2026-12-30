(function () {
  var canvas = document.getElementById("space");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  var hits = document.getElementById("hits");
  var query = document.getElementById("query");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var points = [
    { name: "Alibaba Group", tags: ["search", "ranking", "recommendation", "recall"], x: -1.6, y: 0.3, z: 0.2 },
    { name: "Cookpad", tags: ["search", "ranking", "recommendation", "boost"], x: -0.5, y: -0.9, z: 0.9 },
    { name: "Expedia Group", tags: ["agents", "memory", "ranking", "evaluation"], x: 1.3, y: 0.2, z: -0.4 },
    { name: "Flo Health", tags: ["forecast", "value"], x: 1.7, y: -0.8, z: 0.5 },
    { name: "Huawei", tags: ["recommendation"], x: 0.3, y: 1.3, z: -0.8 },
    { name: "FetchSky", tags: ["recommendation"], x: -1.1, y: 1.2, z: -0.2 },
    { name: "Learning to Boost", tags: ["search", "ranking", "boost"], x: -0.1, y: -1.5, z: 0.1 },
    { name: "ColBERT", tags: ["search", "retrieval"], x: -0.8, y: 0.0, z: 1.4 },
    { name: "Diet labels", tags: ["search", "classification"], x: 1.5, y: 1.0, z: 0.3 },
    { name: "EG-LLM", tags: ["agents", "lodging"], x: 0.8, y: -0.4, z: -1.3 },
    { name: "SPLADE", tags: ["search", "retrieval"], x: -1.3, y: -1.2, z: 0.8 },
    { name: "Memory service", tags: ["agents", "memory"], x: -1.8, y: -0.6, z: -0.6 }
  ];
  var rotX = 0.35, rotY = 0.6, dragging = false, lastX = 0, lastY = 0, downX = 0, downY = 0;
  var active = "";
  var visible = true;

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function project(p) {
    var cy = Math.cos(rotY), sy = Math.sin(rotY);
    var cx = Math.cos(rotX), sx = Math.sin(rotX);
    var x = p.x * cy - p.z * sy;
    var z = p.x * sy + p.z * cy;
    var y = p.y * cx - z * sx;
    z = p.y * sx + z * cx;
    var pull = active && matches(p, active) ? 0.55 : 0;
    var scale = Math.min(canvas.clientWidth, canvas.clientHeight) * 0.42 / (2.6 + z - pull);
    return { x: canvas.clientWidth / 2 + x * scale, y: canvas.clientHeight / 2 + y * scale, z: z, scale: scale };
  }

  function matches(p, q) {
    q = q.toLowerCase();
    if (!q) return false;
    if (p.name.toLowerCase().indexOf(q) !== -1) return true;
    return p.tags.some(function (t) { return t.indexOf(q) !== -1 || q.indexOf(t) !== -1; });
  }

  function draw() {
    var w = canvas.clientWidth, h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);
    var drawn = points.map(function (p) { return { p: p, s: project(p) }; }).sort(function (a, b) { return a.s.z - b.s.z; });
    if (active) {
      var near = drawn.filter(function (d) { return matches(d.p, active); });
      ctx.strokeStyle = "rgba(224,122,61,0.7)";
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
      var hot = active && matches(d.p, active);
      ctx.beginPath();
      ctx.fillStyle = hot ? "#e07a3d" : "#f6efe6";
      ctx.arc(d.s.x, d.s.y, hot ? 7 : 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = hot ? "#f6efe6" : "#d2c2b0";
      ctx.font = (canvas.clientWidth < 420 ? "11px" : "13px") + " Syne, sans-serif";
      ctx.fillText(d.p.name, d.s.x + 10, d.s.y + 4);
    });
  }

  function rank() {
    var q = (query.value || active || "").trim();
    var rows = points.map(function (p) {
      var score = 0;
      if (q && matches(p, q)) score += 2;
      p.tags.forEach(function (t) { if (q && q.toLowerCase().indexOf(t) !== -1) score += 1; });
      return { p: p, score: score };
    }).sort(function (a, b) { return b.score - a.score || a.p.name.localeCompare(b.p.name); });
    hits.innerHTML = "";
    rows.slice(0, 5).forEach(function (row) {
      var li = document.createElement("li");
      li.textContent = row.p.name + (row.score ? " · near the query" : "");
      hits.appendChild(li);
    });
  }

  function setQuery(q) {
    active = q;
    query.value = q;
    Array.prototype.forEach.call(document.querySelectorAll("[data-chip]"), function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-chip") === q ? "true" : "false");
    });
    rank();
    draw();
  }

  canvas.addEventListener("pointerdown", function (e) {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    downX = e.clientX;
    downY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", function (e) {
    if (!dragging) return;
    rotY += (e.clientX - lastX) * 0.008;
    rotX += (e.clientY - lastY) * 0.008;
    lastX = e.clientX;
    lastY = e.clientY;
    draw();
  });
  canvas.addEventListener("pointerup", function (e) {
    var moved = Math.abs(e.clientX - downX) + Math.abs(e.clientY - downY);
    dragging = false;
    if (moved > 6) return;
    var rect = canvas.getBoundingClientRect();
    var x = e.clientX - rect.left;
    var y = e.clientY - rect.top;
    var best = null;
    var bestDist = 28;
    points.forEach(function (p) {
      var s = project(p);
      var d = Math.hypot(s.x - x, s.y - y);
      if (d < bestDist) { bestDist = d; best = p; }
    });
    if (best) setQuery(best.name);
  });
  canvas.addEventListener("pointercancel", function () { dragging = false; });
  query.addEventListener("input", function () { setQuery(query.value.trim()); });
  document.querySelectorAll("[data-chip]").forEach(function (btn) {
    btn.addEventListener("click", function () { setQuery(btn.getAttribute("data-chip")); });
  });

  function tick() {
    if (!visible) return;
    if (!reduced && !dragging) rotY += 0.003;
    draw();
    if (!reduced) requestAnimationFrame(tick);
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = !!(entries[0] && entries[0].isIntersecting);
      if (visible && !reduced) requestAnimationFrame(tick);
    }, { threshold: 0.05 }).observe(canvas);
  }

  window.addEventListener("resize", function () { resize(); draw(); });
  resize();
  rank();
  draw();
  if (!reduced) requestAnimationFrame(tick);
})();
