// cppwrf.org: colour theme toggle and the small-screen menu. Everything works without this file.
(function () {
  var root = document.documentElement;
  var KEY = "cppwrf-theme";
  var dark = window.matchMedia("(prefers-color-scheme: dark)");

  function current() {
    return root.getAttribute("data-theme") || (dark.matches ? "dark" : "light");
  }
  function label(btn) {
    var next = current() === "dark" ? "light" : "dark";
    btn.setAttribute("aria-label", "Switch to " + next + " theme");
    btn.setAttribute("title", "Switch to " + next + " theme");
  }

  var toggle = document.querySelector(".theme-toggle");
  if (toggle) {
    label(toggle);
    toggle.addEventListener("click", function () {
      var next = current() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
      label(toggle);
    });
    dark.addEventListener("change", function () { label(toggle); });
  }

  var header = document.querySelector(".site-header");
  var menu = document.querySelector(".menu-btn");
  if (header && menu) {
    function set(open) {
      header.classList.toggle("open", open);
      menu.setAttribute("aria-expanded", open ? "true" : "false");
    }
    menu.addEventListener("click", function () { set(!header.classList.contains("open")); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && header.classList.contains("open")) { set(false); menu.focus(); }
    });
  }
})();
