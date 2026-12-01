/* Admin page behaviour shared by all admin pages. Kept in this file (not inline in the pages) because the
   Content-Security-Policy only allows scripts from the site's own files. */

/* Filter, rows-per-page and other dropdowns that open a new address when changed. */
document.querySelectorAll("select[data-nav]").forEach(function (sel) {
  sel.addEventListener("change", function () { if (sel.value) window.location = sel.value; });
});
/* Close "More filters" when clicking anywhere else. */
document.addEventListener("click", function (e) {
  document.querySelectorAll(".fb-more[open]").forEach(function (d) { if (!d.contains(e.target)) d.removeAttribute("open"); });
});
/* Forms that ask "Are you sure?" first. */
document.querySelectorAll("form[data-confirm]").forEach(function (f) {
  f.addEventListener("submit", function (e) { if (!window.confirm(f.dataset.confirm)) e.preventDefault(); });
});
/* Add user: show the password boxes only when "Set a password now" is chosen. */
(function () {
  var radios = document.querySelectorAll('input[name="password_setup"]');
  if (!radios.length) return;
  function sync() {
    var chosen = document.querySelector('input[name="password_setup"]:checked');
    var show = chosen && chosen.value === "set";
    document.querySelectorAll(".field-password1, .field-password2").forEach(function (row) { row.style.display = show ? "" : "none"; });
  }
  radios.forEach(function (r) { r.addEventListener("change", sync); });
  sync();
})();

/* Live search: lists filter by themselves once you stop typing (no need to press Enter). The page reloads
   with the results and the cursor goes back to the end of the search box, so typing can carry on. */
(function () {
  var DELAY = 500, KEY = "sd_live_search";
  try {  // after a live-search reload: put the cursor back in the box
    var back = JSON.parse(sessionStorage.getItem(KEY) || "null");
    sessionStorage.removeItem(KEY);
    if (back && back.path === location.pathname) {
      var box = document.querySelector('form[data-live-search] input[name="q"]');
      if (box) { box.focus(); var n = box.value.length; box.setSelectionRange(n, n); }
    }
  } catch (e) {}
  document.querySelectorAll("form[data-live-search]").forEach(function (form) {
    var input = form.querySelector('input[name="q"]');
    if (!input) return;
    var timer = null, sent = input.value.trim();
    input.addEventListener("input", function () {
      clearTimeout(timer);
      form.classList.add("is-typing");
      timer = setTimeout(function () {
        var v = input.value.trim();
        form.classList.remove("is-typing");
        if (v === sent || v.length === 1) return;  // unchanged, or wait for at least two letters
        sent = v;
        try { sessionStorage.setItem(KEY, JSON.stringify({path: location.pathname})); } catch (e) {}
        var page = form.querySelector('input[name="page"], input[name="p"]');
        if (page) page.disabled = true;  // a new search starts on the first page
        if (form.requestSubmit) form.requestSubmit(); else form.submit();
      }, DELAY);
    });
  });
})();

/* Admin messages: close with ✕; success and info messages fade away after 6 seconds (not while hovered). */
(function () {
  function dismiss(note) {
    note.classList.add("is-leaving");
    setTimeout(function () { note.remove(); }, 300);
  }
  document.querySelectorAll(".sd-note").forEach(function (note) {
    var close = note.querySelector(".sd-note__close");
    if (close) close.addEventListener("click", function () { dismiss(note); });
    if (!note.hasAttribute("data-autohide")) return;
    var timer = setTimeout(function () { dismiss(note); }, 6000);
    note.addEventListener("mouseenter", function () { clearTimeout(timer); });
    note.addEventListener("mouseleave", function () { timer = setTimeout(function () { dismiss(note); }, 2500); });
  });
})();
