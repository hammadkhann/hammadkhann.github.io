(function () {
  var canvas = document.getElementById("dust");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  var hits = document.getElementById("hits");
  var query = document.getElementById("query");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var WORK = [
    { id: "boost", title: "Learning to Boost", keys: ["boost", "cookpad", "ranking", "search"] },
    { id: "recall", title: "Search recall and query rewrite", keys: ["recall", "rewrite", "alibaba", "search"] },
    { id: "memory", title: "Conversational memory", keys: ["memory", "agents", "expedia"] },
    { id: "colbert", title: "ColBERT dissertation", keys: ["colbert", "retrieval", "search"] }
  ];
  var particles = [];
  var mode = "name";
  var visible = true;
  var count = window.innerWidth < 700 ? 1400 : 2400;

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(canvas.clientWidth * dpr);
    canvas.height = Math.floor(canvas.clientHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function sampleText(text) {
    var off = document.createElement("canvas");
    off.width = canvas.clientWidth;
    off.height = canvas.clientHeight;
    var o = off.getContext("2d");
    o.fillStyle = "#fff";
    o.font = "700 " + Math.floor(off.width / 9) + "px Unbounded, sans-serif";
    o.textAlign = "center";
    o.textBaseline = "middle";
    o.fillText(text, off.width / 2, off.height / 2);
    var data = o.getImageData(0, 0, off.width, off.height).data;
    var pts = [];
    for (var y = 0; y < off.height; y += 3) {
      for (var x = 0; x < off.width; x += 3) {
        if (data[(y * off.width + x) * 4 + 3] > 140) pts.push({ x: x, y: y });
      }
    }
    return pts;
  }

  function targetsFor(label) {
    if (label === "name") return sampleText("HAMMAD");
    var rows = rank(label);
    var pts = [];
    rows.forEach(function (row, i) {
      var band = sampleText(String(i + 1) + "  " + row.title.toUpperCase());
      var shift = (i - 1.5) * 36;
      band.forEach(function (p) { pts.push({ x: p.x, y: p.y + shift * 0.15 }); });
    });
    return pts.length ? pts : sampleText("HAMMAD");
  }

  function rank(q) {
    q = (q || "").toLowerCase();
    return WORK.map(function (w) {
      var score = 0;
      w.keys.forEach(function (k) { if (q && (k.indexOf(q) !== -1 || q.indexOf(k) !== -1)) score += 1; });
      if (q && w.title.toLowerCase().indexOf(q) !== -1) score += 2;
      return { title: w.title, score: score };
    }).sort(function (a, b) { return b.score - a.score; });
  }

  function paintHits(q) {
    hits.innerHTML = "";
    rank(q).forEach(function (row) {
      var li = document.createElement("li");
      li.textContent = row.title;
      hits.appendChild(li);
    });
  }

  function setMode(next) {
    mode = next || "name";
    var targets = targetsFor(mode === "name" ? "name" : mode);
    for (var i = 0; i < particles.length; i++) {
      var t = targets[i % targets.length];
      particles[i].tx = t.x;
      particles[i].ty = t.y;
      if (reduced) {
        particles[i].x = t.x;
        particles[i].y = t.y;
      } else if (mode !== "name") {
        particles[i].x += (Math.random() - 0.5) * 80;
        particles[i].y += (Math.random() - 0.5) * 80;
      }
    }
    paintHits(mode === "name" ? "" : mode);
    Array.prototype.forEach.call(document.querySelectorAll("[data-chip]"), function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-chip") === mode ? "true" : "false");
    });
    if (reduced) draw();
  }

  function draw() {
    ctx.fillStyle = "#1a1814";
    ctx.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    ctx.fillStyle = "#f3efe4";
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      if (!reduced) {
        p.x += (p.tx - p.x) * 0.08;
        p.y += (p.ty - p.y) * 0.08;
      }
      ctx.fillRect(p.x, p.y, 1.6, 1.6);
    }
  }

  function tick() {
    if (!visible) return;
    draw();
    if (!reduced) requestAnimationFrame(tick);
  }

  function boot() {
    resize();
    particles = [];
    var targets = sampleText("HAMMAD");
    for (var i = 0; i < count; i++) {
      var t = targets[i % targets.length];
      particles.push({ x: Math.random() * canvas.clientWidth, y: Math.random() * canvas.clientHeight, tx: t.x, ty: t.y });
    }
    setMode("name");
    if (!reduced) requestAnimationFrame(tick);
    else draw();
  }

  query.addEventListener("input", function () {
    var v = query.value.trim().toLowerCase();
    setMode(v || "name");
  });
  document.querySelectorAll("[data-chip]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var v = btn.getAttribute("data-chip");
      query.value = v === "name" ? "" : v;
      setMode(v);
    });
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = !!(entries[0] && entries[0].isIntersecting);
      if (visible && !reduced) requestAnimationFrame(tick);
    }).observe(canvas);
  }
  window.addEventListener("resize", function () { boot(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(boot);
  else boot();
})();
