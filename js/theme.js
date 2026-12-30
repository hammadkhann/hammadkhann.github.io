(function () {
  var root = document.documentElement;
  var stored = null;
  try {
    stored = localStorage.getItem("theme");
  } catch (e) {}
  var theme =
    stored === "light" || stored === "dark"
      ? stored
      : window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
  root.setAttribute("data-theme", theme);
  var initialMeta = document.querySelector('meta[name="theme-color"]');
  if (initialMeta) initialMeta.setAttribute("content", theme === "dark" ? "#10241F" : "#F0F1EA");

  function syncButton() {
    var btn = document.querySelector("[data-theme-toggle]");
    if (!btn) return;
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    btn.setAttribute("aria-label", "Switch to " + next + " mode");
    btn.textContent = root.getAttribute("data-theme") === "dark" ? "Light" : "Dark";
  }

  function apply(next) {
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch (e) {}
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", next === "dark" ? "#10241F" : "#F0F1EA");
    syncButton();
  }

  document.addEventListener("DOMContentLoaded", function () {
    syncButton();
    var btn = document.querySelector("[data-theme-toggle]");
    if (!btn) return;
    btn.addEventListener("click", function () {
      apply(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
    });
  });
})();
