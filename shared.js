// Eduneers — shared helpers (V1). Loaded on every page before page scripts.
// Keep this dependency-free and side-effect-light.
(function () {
  'use strict';

  // Escape backend/user data before injecting it via innerHTML.
  // Student names, codes, group names etc. come from Google Sheets and
  // must never be able to break out into markup (stored XSS).
  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Escape a value used inside a single-quoted JS string in an inline
  // onclick="fn('...')" attribute. Prefer data-* + addEventListener for
  // new code; this exists for the existing inline-handler templates.
  function escapeJsString(value) {
    return String(value == null ? '' : value)
      .replace(/\\/g, '\\\\')
      .replace(/'/g, "\\'")
      .replace(/"/g, '&quot;')
      .replace(/</g, '\\x3c')
      .replace(/\r/g, '\\r')
      .replace(/\n/g, '\\n');
  }

  // fetch + JSON with a timeout, so a hung Apps Script call surfaces as
  // an error instead of an endless spinner. Throws on network/timeout/
  // non-JSON; callers keep their existing .catch handling.
  function fetchJson(url, options, timeoutMs) {
    var controller = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var opts = Object.assign({}, options || {});
    var timer = null;
    if (controller && !opts.signal) {
      opts.signal = controller.signal;
      timer = setTimeout(function () { controller.abort(); }, timeoutMs || 30000);
    }
    return fetch(url, opts)
      .then(function (r) { return r.json(); })
      .finally(function () { if (timer) clearTimeout(timer); });
  }

  function safeJsonParse(text, fallback) {
    try { var v = JSON.parse(text); return v == null ? fallback : v; }
    catch (e) { return fallback; }
  }

  window.safeJsonParse = safeJsonParse;
  window.escapeHtml = escapeHtml;
  window.escapeJsString = escapeJsString;
  window.fetchJson = fetchJson;
})();
