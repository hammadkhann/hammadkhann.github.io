(function () {
  var svg = document.getElementById("curves");
  if (!svg) return;
  var KEYS = {
    cookpad: ["work-boost"],
    boost: ["work-boost"],
    ranking: ["work-boost", "work-recall"],
    search: ["work-boost", "work-recall"],
    alibaba: ["work-recall"],
    recall: ["work-recall"],
    rewrite: ["work-recall"],
    expedia: ["work-memory"],
    memory: ["work-memory"],
    agents: ["work-memory"],
    lodging: ["work-memory"],
    colbert: ["work-recall"]
  };

  function wrap(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      if (!node.nodeValue || !node.parentElement) return;
      if (node.parentElement.closest("a, button, script, style, svg")) return;
      var text = node.nodeValue;
      var re = /\b(Cookpad|Boost|ranking|search|Alibaba|recall|rewrite|Expedia|memory|agents|lodging|ColBERT)\b/gi;
      if (!re.test(text)) return;
      re.lastIndex = 0;
      var frag = document.createDocumentFragment();
      var last = 0;
      var m;
      while ((m = re.exec(text))) {
        if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tok";
        btn.textContent = m[0];
        btn.dataset.key = m[0].toLowerCase();
        frag.appendChild(btn);
        last = m.index + m[0].length;
      }
      if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
      node.parentNode.replaceChild(frag, node);
    });
  }

  function clear() {
    svg.innerHTML = "";
    document.querySelectorAll(".is-hot, .is-on").forEach(function (el) {
      el.classList.remove("is-hot");
      el.classList.remove("is-on");
    });
  }

  function draw(from) {
    clear();
    from.classList.add("is-on");
    var key = from.dataset.key;
    var ids = KEYS[key] || [];
    var a = from.getBoundingClientRect();
    ids.forEach(function (id) {
      var target = document.getElementById(id);
      if (!target) return;
      target.classList.add("is-hot");
      var b = target.getBoundingClientRect();
      var x1 = a.left + a.width / 2;
      var y1 = a.top + a.height / 2;
      var x2 = b.left + 24;
      var y2 = b.top + 24;
      var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      var c1 = x1 + (x2 - x1) * 0.35;
      var c2 = x1 + (x2 - x1) * 0.7;
      path.setAttribute("d", "M" + x1 + " " + y1 + " C " + c1 + " " + (y1 + 40) + ", " + c2 + " " + (y2 - 40) + ", " + x2 + " " + y2);
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", "#0e6b4f");
      path.setAttribute("stroke-width", "2");
      svg.appendChild(path);
    });
  }

  wrap(document.querySelector("main"));
  document.querySelectorAll(".tok").forEach(function (btn) {
    btn.addEventListener("pointerenter", function () { draw(btn); });
    btn.addEventListener("focus", function () { draw(btn); });
    btn.addEventListener("click", function () { draw(btn); });
  });
  document.addEventListener("pointerdown", function (e) {
    if (!e.target.classList.contains("tok")) clear();
  });
  window.addEventListener("scroll", function () {
    var on = document.querySelector(".tok.is-on");
    if (on) draw(on);
  }, { passive: true });
})();
