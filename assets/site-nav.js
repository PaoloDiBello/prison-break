/* Prison Break — sections menu (mobile toggle, search filter, keyboard access).
   ES module. No dependencies. */

export function initNav() {
  var btn = document.getElementById("menuToggle");
  var nav = document.getElementById("siteNav");
  if (!btn || !nav) return;
  var search = document.getElementById("navSearch");
  var empty = document.getElementById("navEmpty");
  var scrim = document.getElementById("navScrim");
  var closeBtn = document.getElementById("navClose");
  var groups = Array.prototype.slice.call(nav.querySelectorAll(".nav-group"));
  var isOpen = false;
  var mobile = window.matchMedia("(max-width: 760px)");

  function visibleLinks() {
    return Array.prototype.slice.call(nav.querySelectorAll(".nav-grid a")).filter(function (a) {
      return !a.hidden && !a.parentNode.hidden;
    });
  }

  function setOpen(open, returnFocus) {
    if (open === isOpen) return;
    isOpen = open;
    nav.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.setAttribute("aria-label", open ? "Close sections menu" : "Open sections menu");
    if (scrim) scrim.hidden = !open;
    document.body.classList.toggle("nav-open", open);
    if (open) {
      if (search) { search.value = ""; filter(""); }
      window.setTimeout(function () {
        if (mobile.matches) { if (closeBtn) closeBtn.focus(); }
        else if (search) search.focus();
      }, 0);
    } else if (returnFocus) {
      btn.focus();
    }
  }

  function filter(q) {
    q = (q || "").trim().toLowerCase();
    var shown = 0;
    groups.forEach(function (g) {
      var any = false;
      Array.prototype.forEach.call(g.querySelectorAll("a"), function (a) {
        var match = !q || a.textContent.toLowerCase().indexOf(q) !== -1;
        a.hidden = !match;
        if (match) any = true;
      });
      g.hidden = !any;
      if (any) shown += 1;
    });
    if (empty) empty.hidden = shown !== 0;
  }

  btn.addEventListener("click", function (e) {
    e.stopPropagation();
    setOpen(!isOpen, false);
  });

  nav.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () { setOpen(false, false); });
  });

  if (closeBtn) closeBtn.addEventListener("click", function () { setOpen(false, true); });

  if (scrim) scrim.addEventListener("click", function () { setOpen(false, true); });

  function outside(target) {
    return !nav.contains(target) && !btn.contains(target);
  }
  document.addEventListener("click", function (e) {
    if (isOpen && outside(e.target)) setOpen(false, false);
  });

  if (search) {
    search.addEventListener("input", function () { filter(search.value); });
    search.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        var first = visibleLinks()[0];
        if (first) { e.preventDefault(); first.click(); }
      } else if (e.key === "ArrowDown") {
        var firstLink = visibleLinks()[0];
        if (firstLink) { e.preventDefault(); firstLink.focus(); }
      } else if (e.key === "Escape" && search.value) {
        e.preventDefault();
        e.stopPropagation();
        search.value = "";
        filter("");
      }
    });
  }

  document.addEventListener("keydown", function (e) {
    if (!isOpen) {
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        var t = e.target;
        var tag = t && t.tagName ? t.tagName.toLowerCase() : "";
        if (tag !== "input" && tag !== "textarea" && tag !== "select" && !(t && t.isContentEditable)) {
          e.preventDefault();
          setOpen(true, false);
        }
      }
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false, true);
      return;
    }
    if (e.key === "Tab") {
      var items = Array.prototype.slice.call(nav.querySelectorAll("input, button, a")).filter(function (n) {
        return !n.hidden && !n.closest("[hidden]") && n.offsetParent !== null;
      });
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || !nav.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !nav.contains(document.activeElement))) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}
