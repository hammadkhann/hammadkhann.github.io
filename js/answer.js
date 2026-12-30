(function () {
  var REQUEST = "Dinner tonight, nothing fussy.";
  var NOTES = [
    {
      id: "chicken",
      title: "Roast chicken",
      text: "A whole roast chicken for dinner tonight. Oven, about 90 minutes.",
      plan: "Roast chicken for dinner tonight, about 90 minutes.",
      vegetarian: false,
      oven: true,
      minutes: 90,
    },
    {
      id: "risotto",
      title: "Mushroom risotto",
      text: "Mushroom risotto on the hob. Vegetarian, about 35 minutes.",
      plan: "Mushroom risotto, about 35 minutes.",
      vegetarian: true,
      oven: false,
      minutes: 35,
    },
    {
      id: "salmon",
      title: "Sheet-pan salmon",
      text: "Sheet-pan salmon for tonight. Oven, about 30 minutes.",
      plan: "Sheet-pan salmon, about 30 minutes.",
      vegetarian: false,
      oven: true,
      minutes: 30,
    },
    {
      id: "stew",
      title: "Chickpea stew",
      text: "Chickpea stew in one pot. Vegetarian, about 50 minutes.",
      plan: "Chickpea stew, about 50 minutes.",
      vegetarian: true,
      oven: false,
      minutes: 50,
    },
  ];

  var REQUEST_WORDS = ["dinner", "tonight", "fussy"];

  function reducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function markText(text) {
    var out = escapeHtml(text);
    REQUEST_WORDS.forEach(function (word) {
      var re = new RegExp("\\b(" + word + ")\\b", "ig");
      out = out.replace(re, "<mark>$1</mark>");
    });
    return out;
  }

  function fails(note, constraints) {
    var reasons = [];
    if (constraints.vegetarian && !note.vegetarian) reasons.push("not vegetarian");
    if (constraints.noOven && note.oven) reasons.push("needs the oven");
    if (constraints.underHour && note.minutes > 60) reasons.push("takes more than an hour");
    return reasons;
  }

  function score(note) {
    var n = 8;
    var blob = (note.title + " " + note.text).toLowerCase();
    REQUEST_WORDS.forEach(function (word) {
      if (blob.indexOf(word) !== -1) n += 3;
    });
    if (note.minutes <= 60) n += 1;
    return n;
  }

  function ranked(constraints) {
    return NOTES.map(function (note) {
      var reasons = fails(note, constraints);
      return { note: note, reasons: reasons, score: score(note), ok: reasons.length === 0 };
    }).sort(function (a, b) {
      if (a.ok !== b.ok) return a.ok ? -1 : 1;
      if (b.score !== a.score) return b.score - a.score;
      return a.note.minutes - b.note.minutes;
    });
  }

  function planSentence(row) {
    if (!row) return "No sample listing meets every constraint.";
    return row.note.plan;
  }

  document.addEventListener("DOMContentLoaded", function () {
    var root = document.querySelector("[data-answer]");
    if (!root) return;

    var takeBtn = root.querySelector("[data-take]");
    var chips = root.querySelectorAll("[data-constraint]");
    var retrieveList = root.querySelector("[data-retrieve]");
    var recommendList = root.querySelector("[data-recommend]");
    var actPlan = root.querySelector("[data-act-plan]");
    var actCheck = root.querySelector("[data-act-check]");
    var finished = root.querySelector("[data-finished]");
    var statusEl = root.querySelector("[data-answer-status]");
    var liveEl = root.querySelector("[data-answer-live]");
    var stage = root.querySelector(".answer-stage");

    var state = {
      apart: false,
      vegetarian: false,
      noOven: false,
      underHour: false,
      visible: true,
    };

    function constraints() {
      return {
        vegetarian: state.vegetarian,
        noOven: state.noOven,
        underHour: state.underHour,
      };
    }

    function paintNotes(list, rows, mode) {
      list.innerHTML = "";
      rows.forEach(function (row, i) {
        var li = document.createElement("li");
        li.className = "note";
        if (mode === "recommend" && i === 0 && row.ok) li.classList.add("is-chosen");
        if (!row.ok) li.classList.add("is-rejected");
        var title = document.createElement("p");
        title.className = "note-title";
        title.textContent = row.note.title;
        var text = document.createElement("p");
        text.className = "note-text";
        if (mode === "retrieve") text.innerHTML = markText(row.note.text);
        else text.textContent = row.note.text;
        li.appendChild(title);
        li.appendChild(text);
        if (!row.ok) {
          var why = document.createElement("p");
          why.className = "note-why";
          why.textContent = "Rejected: " + row.reasons.join(", ") + ".";
          li.appendChild(why);
        }
        list.appendChild(li);
      });
    }

    function render(animate) {
      var rows = ranked(constraints());
      var chosen = rows.filter(function (r) {
        return r.ok;
      })[0];
      var rejected = rows.filter(function (r) {
        return !r.ok;
      })[0];

      paintNotes(retrieveList, NOTES.map(function (note) {
        return { note: note, reasons: [], ok: true, score: score(note) };
      }), "retrieve");
      paintNotes(recommendList, rows, "recommend");

      finished.textContent = planSentence(chosen);
      actPlan.textContent = planSentence(chosen);
      if (rejected) {
        actCheck.textContent =
          "Check: dropped " + rejected.note.title + " because it is " + rejected.reasons.join(" and ") + ".";
      } else {
        actCheck.textContent = "Check: every sample listing still fits the request.";
      }

      var labels = [];
      if (state.vegetarian) labels.push("vegetarian");
      if (state.noOven) labels.push("no oven");
      if (state.underHour) labels.push("under an hour");
      statusEl.textContent = labels.length
        ? "Constraints: " + labels.join(", ") + ". Plan: " + (chosen ? chosen.note.title : "none") + "."
        : "No extra constraints. Plan: " + chosen.note.title + ".";
      liveEl.textContent = statusEl.textContent;

      Array.prototype.forEach.call(chips, function (chip) {
        var key = chip.getAttribute("data-constraint");
        chip.setAttribute("aria-pressed", state[key] ? "true" : "false");
      });

      root.classList.toggle("is-apart", state.apart);
      root.classList.toggle("is-assembled", !state.apart);
      takeBtn.textContent = state.apart ? "Put it back together" : "Take it apart";
      takeBtn.setAttribute("aria-expanded", state.apart ? "true" : "false");

      if (animate && state.visible && !reducedMotion() && stage) {
        stage.animate(
          [{ opacity: 0.72 }, { opacity: 1 }],
          { duration: 220, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }
        );
      }
    }

    takeBtn.addEventListener("click", function () {
      state.apart = !state.apart;
      render(true);
    });

    Array.prototype.forEach.call(chips, function (chip) {
      chip.addEventListener("click", function () {
        var key = chip.getAttribute("data-constraint");
        state[key] = !state[key];
        if (!state.apart) state.apart = true;
        render(true);
      });
    });

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          state.visible = !!(entries[0] && entries[0].isIntersecting);
          if (!state.visible && stage && stage.getAnimations) {
            stage.getAnimations().forEach(function (anim) {
              anim.cancel();
            });
          }
        },
        { threshold: 0.05 }
      );
      io.observe(root);
    }

    var requestEl = root.querySelector("[data-request]");
    if (requestEl) requestEl.textContent = REQUEST;
    render(false);
  });
})();
