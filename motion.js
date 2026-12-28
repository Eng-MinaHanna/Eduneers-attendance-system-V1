/* Eduneers V1 motion + navigation layer v2.2.0 (2026-12-28).
   Whole-system completion: Android/system back undoes the last tap,
   scroll is native (no scroll-coupled animation), animation is
   transform/opacity only with NO frame-rate cap — GSAP ticker and
   WAAPI are requestAnimationFrame/compositor synced, so they run at
   the display refresh rate (up to 120Hz where the device/browser
   allows; a 60Hz screen stays 60Hz). Never call gsap.ticker.fps(n).
   Purely visual/navigation: touches no app state, backend, or config.
   Auth/session untouched: the login view never becomes a back target. */
(function () {
  "use strict";

  /* ---------- Android back = undo last tap ----------
     Observer-based so every page (index/grades/single-view tools)
     gets the same stack without renaming any id/class/function:
     view (.view-section.active) + newest overlay (modal, then
     sidebar) are recorded; back closes the overlay first, then
     returns to the previous view, and exits only from the first
     state. Choosing a view from the sidebar consumes the sidebar
     entry. Manually closing an overlay consumes its entry too, so
     back never reopens something already closed. Custom alert/
     confirm overlays are deliberately excluded: closing one via
     back would leave its promise unresolved and hang the caller. */
  var MODALS = ["dbGradeModal", "sendMonitor"];
  var applying = false;
  var grace = true; // initial restore (savedView/login) replaces, never pushes
  function snapshot() {
    var view = null;
    var act = document.querySelector(".view-section.active");
    if (act && act.id && act.id.indexOf("view-") === 0) view = act.id.slice(5);
    var overlay = null;
    for (var i = 0; i < MODALS.length; i++) {
      var m = document.getElementById(MODALS[i]);
      if (m && m.style.display && m.style.display !== "none") { overlay = "modal:" + MODALS[i]; break; }
    }
    if (!overlay) {
      var sb = document.getElementById("sidebar");
      if (sb && sb.classList.contains("open")) overlay = "sidebar";
    }
    return { eduV1: 1, view: view, overlay: overlay };
  }
  var cur = snapshot();
  function same(a, b) { return a && b && a.view === b.view && (a.overlay || null) === (b.overlay || null); }
  function push(s) { try { history.pushState(s, "", location.href); } catch (e) {} }
  function replace(s) { try { history.replaceState(s, "", location.href); } catch (e) {} }
  replace(cur); // seed: back from here exits normally, no trap
  if (document.readyState === "complete") setTimeout(function () { grace = false; }, 400);
  else window.addEventListener("load", function () { setTimeout(function () { grace = false; }, 400); });

  function sync() {
    if (applying) return;
    var s = snapshot();
    if (same(s, cur)) return;
    var prev = cur; cur = s;
    if (grace || s.view === "login" || prev.view === "login") { replace(s); return; }
    if (prev.overlay && !s.overlay && prev.view === s.view) {
      // Manual close of sidebar/modal: consume its history entry.
      // popstate will land on the entry below (same view, no overlay).
      var st = history.state;
      if (st && st.eduV1 && st.overlay) { try { history.back(); } catch (e) {} }
      else replace(s);
      return;
    }
    if (prev.overlay && s.view !== prev.view) { replace(s); return; } // chose from overlay
    push(s);
  }
  var mo = new MutationObserver(function () { sync(); });
  function observe() {
    if (!document.body) return;
    mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["class", "style"] });
    sync();
  }
  if (document.body) observe();
  else document.addEventListener("DOMContentLoaded", observe);

  function applyState(s) {
    applying = true;
    try {
      // Modals first (newest layer), then sidebar, then view.
      MODALS.forEach(function (id) {
        var m = document.getElementById(id);
        if (m) m.style.display = (s.overlay === "modal:" + id) ? "flex" : "none";
      });
      var sb = document.getElementById("sidebar");
      var ov = document.getElementById("overlay");
      var openSb = s.overlay === "sidebar";
      if (sb) sb.classList.toggle("open", openSb);
      if (ov) ov.classList.toggle("show", openSb);
      var act = document.querySelector(".view-section.active");
      var actView = act && act.id ? act.id.slice(5) : null;
      if (s.view && s.view !== actView && s.view !== "login") {
        if (typeof window.switchView === "function") window.switchView(s.view);
        else if (typeof window.switchRubricView === "function") window.switchRubricView(s.view);
        else {
          document.querySelectorAll(".view-section").forEach(function (v) { v.classList.remove("active"); });
          var t = document.getElementById("view-" + s.view);
          if (t) t.classList.add("active");
        }
        // switchView may close the sidebar; re-assert the target state.
        if (sb) sb.classList.toggle("open", openSb);
        if (ov) ov.classList.toggle("show", openSb);
      }
      cur = snapshot();
    } finally { applying = false; }
  }
  window.addEventListener("popstate", function (e) {
    var s = e.state;
    if (s && s.eduV1) applyState(s);
    else { // entry from before this layer / another page: close overlays only
      applyState({ eduV1: 1, view: cur.view, overlay: null });
    }
  });

  /* ---------- Motion on action, never on scroll ----------
     No entrance stagger, no scroll-triggered animation: cards render
     in place so scrolling feels native. Only a tab/view switch gets
     a short opacity fade (transform-free, so it cannot fight touch
     scrolling). Reduced motion: no animation at all (back above
     still works). */
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.addEventListener("click", function (ev) {
    var tab = ev.target.closest && ev.target.closest(".tab-item,.tab,.top-tab,.sb-link");
    if (!tab) return;
    requestAnimationFrame(function () {
      var pane = document.querySelector(".view-section.active");
      if (!pane || pane.offsetParent === null) return;
      if (window.gsap) {
        gsap.fromTo(pane, { opacity: 0.55 }, { opacity: 1, duration: 0.18, ease: "power2.out", clearProps: "opacity" });
      } else if (pane.animate) {
        pane.animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: 180, easing: "cubic-bezier(.22,1,.36,1)" });
      }
    });
  }, true);
})();
