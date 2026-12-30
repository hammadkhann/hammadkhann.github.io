(function () {
  var DOCS = [
    {
      id: "late",
      title: "Late interaction",
      tokens: ["ColBERT", "scores", "a", "query", "by", "matching", "each", "query", "token", "to", "its", "best", "document", "token"],
    },
    {
      id: "cls",
      title: "CLS storage",
      tokens: ["A", "single", "CLS", "vector", "is", "cheaper", "to", "store", "than", "one", "vector", "per", "token"],
    },
    {
      id: "yomu",
      title: "Spaced repetition",
      tokens: ["Spaced", "repetition", "brings", "a", "card", "back", "sooner", "when", "you", "guessed", "the", "answer"],
    },
    {
      id: "graph",
      title: "Graph merge",
      tokens: ["An", "LWW", "element", "graph", "merges", "concurrent", "updates", "by", "keeping", "the", "latest", "timestamp"],
    },
  ];

  var QUERIES = [
    { id: "match", label: "best token match", tokens: ["best", "token", "match"] },
    { id: "store", label: "cheaper to store", tokens: ["cheaper", "to", "store"] },
    { id: "time", label: "latest timestamp", tokens: ["latest", "timestamp"] },
  ];

  function norm(token) {
    return String(token).toLowerCase().replace(/[^a-z0-9]/g, "");
  }

  function similar(a, b) {
    var x = norm(a);
    var y = norm(b);
    if (!x || !y) return 0;
    if (x === y) return 1;
    if ((x === "match" && y === "matching") || (x === "matching" && y === "match")) return 0.8;
    if (x.length >= 4 && y.length >= 4 && (x.indexOf(y) === 0 || y.indexOf(x) === 0)) return 0.6;
    return 0;
  }

  function scoreDoc(queryTokens, doc, keep, activeToken) {
    var tokenState = doc.tokens.map(function (token, i) {
      return { token: token, match: false, dropped: keep > 1 && i >= keep };
    });
    var total = 0;

    queryTokens.forEach(function (qt) {
      var best = 0;
      var bestIndex = -1;
      if (keep <= 1) {
        doc.tokens.forEach(function (dt) {
          best = Math.max(best, similar(qt, dt));
        });
        total += best * 0.45;
        return;
      }
      doc.tokens.forEach(function (dt, di) {
        if (di >= keep) return;
        var s = similar(qt, dt);
        if (s > best) {
          best = s;
          bestIndex = di;
        }
      });
      total += best;
      if (bestIndex >= 0 && best > 0 && (!activeToken || activeToken === qt)) {
        tokenState[bestIndex].match = true;
      }
    });

    return { score: total, tokenState: tokenState, clsHit: keep <= 1 && total > 0 };
  }

  function formatScore(n) {
    return n.toFixed(2);
  }

  function reducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  document.addEventListener("DOMContentLoaded", function () {
    var root = document.querySelector("[data-ranker]");
    if (!root) return;

    var queryTokensEl = root.querySelector("[data-query-tokens]");
    var resultsEl = root.querySelector("[data-results]");
    var picksEl = root.querySelector("[data-query-picks]");
    var slider = root.querySelector("[data-keep]");
    var keepValue = root.querySelector("[data-keep-value]");
    var statusEl = root.querySelector("[data-status]");
    var liveEl = root.querySelector("[data-live]");

    var maxKeep = DOCS.reduce(function (m, d) {
      return Math.max(m, d.tokens.length);
    }, 1);

    var state = {
      query: QUERIES[0],
      keep: maxKeep,
      activeToken: null,
      visible: true,
    };

    slider.min = "1";
    slider.max = String(maxKeep);
    slider.value = String(state.keep);

    QUERIES.forEach(function (q) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "query-pick";
      btn.textContent = q.label;
      btn.setAttribute("aria-pressed", q.id === state.query.id ? "true" : "false");
      btn.addEventListener("click", function () {
        state.query = q;
        state.activeToken = null;
        render(true);
      });
      picksEl.appendChild(btn);
    });

    slider.addEventListener("input", function () {
      state.keep = Number(slider.value);
      render(true);
    });

    function renderQueryTokens() {
      queryTokensEl.innerHTML = "";
      state.query.tokens.forEach(function (token) {
        var li = document.createElement("li");
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "token";
        btn.textContent = token;
        btn.setAttribute("aria-pressed", state.activeToken === token ? "true" : "false");
        btn.addEventListener("click", function () {
          state.activeToken = state.activeToken === token ? null : token;
          render(false);
        });
        li.appendChild(btn);
        queryTokensEl.appendChild(li);
      });
    }

    function ranked() {
      return DOCS.map(function (doc) {
        return { doc: doc, result: scoreDoc(state.query.tokens, doc, state.keep, state.activeToken) };
      }).sort(function (a, b) {
        if (b.result.score !== a.result.score) return b.result.score - a.result.score;
        return a.doc.title.localeCompare(b.doc.title);
      });
    }

    function paintResults(rows) {
      resultsEl.innerHTML = "";
      rows.forEach(function (row, i) {
        var li = document.createElement("li");
        li.className = "result";
        li.dataset.id = row.doc.id;
        li.dataset.rank = String(i + 1);

        var rank = document.createElement("span");
        rank.className = "rank";
        rank.textContent = String(i + 1).padStart(2, "0");

        var body = document.createElement("div");
        var title = document.createElement("p");
        title.className = "doc-title";
        title.textContent = row.doc.title;
        var tokens = document.createElement("ul");
        tokens.className = "doc-tokens";

        if (state.keep <= 1) {
          var cls = document.createElement("li");
          cls.textContent = "[CLS]";
          if (row.result.clsHit) cls.className = "is-match";
          tokens.appendChild(cls);
        }

        row.result.tokenState.forEach(function (st) {
          var t = document.createElement("li");
          t.textContent = st.token;
          if (state.keep <= 1 || st.dropped) t.className = "is-dropped";
          else if (st.match) t.className = "is-match";
          tokens.appendChild(t);
        });

        body.appendChild(title);
        body.appendChild(tokens);

        var score = document.createElement("span");
        score.className = "score";
        score.textContent = formatScore(row.result.score);

        li.appendChild(rank);
        li.appendChild(body);
        li.appendChild(score);
        resultsEl.appendChild(li);
      });
    }

    function describe(rows) {
      var keepLabel = state.keep <= 1 ? "one [CLS] vector per document" : state.keep + " tokens per document";
      var tokenBit = state.activeToken ? " Matching on “" + state.activeToken + "”." : "";
      statusEl.textContent =
        "Toy ranker, token overlap only. Query “" +
        state.query.label +
        "”, " +
        keepLabel +
        ". First: " +
        rows[0].doc.title +
        "." +
        tokenBit;
      liveEl.textContent = rows
        .map(function (row, i) {
          return i + 1 + " " + row.doc.title;
        })
        .join(", ");
      keepValue.textContent =
        state.keep <= 1 ? "[CLS] only" : state.keep >= maxKeep ? "all tokens" : state.keep + " tokens";
      slider.setAttribute("aria-valuetext", keepValue.textContent);
      Array.prototype.forEach.call(picksEl.children, function (btn) {
        btn.setAttribute("aria-pressed", btn.textContent === state.query.label ? "true" : "false");
      });
    }

    function snapshot() {
      var first = {};
      Array.prototype.forEach.call(resultsEl.children, function (el) {
        first[el.dataset.id] = el.getBoundingClientRect();
      });
      return first;
    }

    function playFlip(first) {
      if (!state.visible || reducedMotion()) return;
      Array.prototype.forEach.call(resultsEl.children, function (el) {
        var prev = first[el.dataset.id];
        if (!prev) return;
        var last = el.getBoundingClientRect();
        var dx = prev.left - last.left;
        var dy = prev.top - last.top;
        if (!dx && !dy) return;
        el.animate(
          [{ transform: "translate(" + dx + "px," + dy + "px)" }, { transform: "translate(0,0)" }],
          { duration: 280, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }
        );
      });
    }

    function render(animate) {
      var first = animate ? snapshot() : null;
      renderQueryTokens();
      var rows = ranked();
      paintResults(rows);
      describe(rows);
      if (first) playFlip(first);
    }

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          state.visible = !!(entries[0] && entries[0].isIntersecting);
          if (!state.visible) {
            Array.prototype.forEach.call(resultsEl.children, function (el) {
              if (el.getAnimations) {
                el.getAnimations().forEach(function (anim) {
                  anim.cancel();
                });
              }
            });
          }
        },
        { threshold: 0.05 }
      );
      io.observe(root);
    }

    render(false);
  });
})();
