/* Eduneers theme motion layer — GSAP guarded, 150-250ms, safe if CDN fails.
   Purely visual: touches no app state, backend, or config. */
(function () {
  "use strict";
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  function ready(fn) {
    document.readyState !== "loading" ? fn() : document.addEventListener("DOMContentLoaded", fn);
  }
  ready(function () {
    var G = window.gsap;
    if (!G) return; // site works fully without the CDN
    var EASE = "expo.out";
    // Entrance for visible cards/blocks only (once, staggered, <=250ms each)
    var els = document.querySelectorAll(
      ".glass-card,.card,.mail-form-card,.form-wrapper,.table-container"
    );
    var shown = [];
    els.forEach(function (el) {
      if (el.offsetParent !== null) shown.push(el);
    });
    if (shown.length) {
      G.fromTo(shown.slice(0, 12),
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.22, ease: EASE, stagger: 0.03,
          clearProps: "transform,opacity" });
    }
    // Tab switch: gentle fade/slide of the newly visible pane
    document.addEventListener("click", function (ev) {
      var tab = ev.target.closest && ev.target.closest(".tab-item,.tab,.top-tab");
      if (!tab) return;
      setTimeout(function () {
        var pane = document.querySelector(".view-section.active") ||
                   document.querySelector(".view-section:not([hidden])");
        if (pane && pane.offsetParent !== null) {
          G.fromTo(pane, { opacity: 0.4, y: 6 },
            { opacity: 1, y: 0, duration: 0.2, ease: EASE, clearProps: "transform,opacity" });
        }
      }, 30);
    }, true);
  });
})();
