/* ============================================================
   נגישות — תפריט נגישות לפי תקן ישראלי 5568 (WCAG 2.0 AA)
   בונה את כפתור והפאנל דינמית, שומר העדפות ב-localStorage,
   תומך בניווט מקלדת (Tab / Esc) ובמלכודת פוקוס בפאנל.
   ============================================================ */
(function () {
  "use strict";

  var STORAGE_KEY = "a11y-prefs";
  var html = document.documentElement;

  /* ---- הגדרת האפשרויות ---- */
  var TOGGLES = [
    { id: "contrast",  cls: "a11y-contrast",  label: "ניגודיות גבוהה", icon: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18" fill="currentColor" stroke="none"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none"/>' },
    { id: "invert",    cls: "a11y-invert",    label: "ניגודיות הפוכה", icon: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor" stroke="none"/>' },
    { id: "grayscale", cls: "a11y-grayscale", label: "גווני אפור", icon: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9 9v6M15 9v6"/>' },
    { id: "links",     cls: "a11y-links",     label: "הדגשת קישורים", icon: '<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>' },
    { id: "readable",  cls: "a11y-readable",  label: "פונט קריא", icon: '<path d="M4 20l6-16 6 16M6 14h8M18 8v12M16 10h4"/>' },
    { id: "bigcursor", cls: "a11y-bigcursor", label: "סמן גדול", icon: '<path d="M5 3l14 8-6 1.5L10 19z"/>' },
    { id: "nomotion",  cls: "a11y-no-motion", label: "עצירת אנימציות", icon: '<rect x="5" y="4" width="5" height="16" rx="1"/><rect x="14" y="4" width="5" height="16" rx="1"/>' }
  ];
  var FONT_CLASSES = ["a11y-fs-1", "a11y-fs-2", "a11y-fs-3"]; // 3 דרגות הגדלה

  /* ---- טעינת העדפות שמורות ---- */
  var prefs = {};
  try { prefs = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); } catch (e) { prefs = {}; }
  function save() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs)); } catch (e) {} }

  function applyFont() {
    FONT_CLASSES.forEach(function (c) { html.classList.remove(c); });
    var lvl = prefs.font || 0;
    if (lvl > 0) html.classList.add(FONT_CLASSES[lvl - 1]);
  }
  function applyToggles() {
    TOGGLES.forEach(function (t) { html.classList.toggle(t.cls, !!prefs[t.id]); });
  }
  applyFont();
  applyToggles();

  /* ---- בניית ה-DOM ---- */
  function svg(inner) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + inner + "</svg>";
  }

  var fab = document.createElement("button");
  fab.className = "a11y-fab";
  fab.setAttribute("aria-label", "פתיחת תפריט נגישות");
  fab.setAttribute("aria-haspopup", "dialog");
  fab.innerHTML = svg('<circle cx="12" cy="4" r="2" fill="currentColor" stroke="none"/><path d="M5 8h14M12 8v6m0 0l-3 6m3-6l3 6"/>');

  var overlay = document.createElement("div");
  overlay.className = "a11y-overlay";

  var panel = document.createElement("aside");
  panel.className = "a11y-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-label", "תפריט נגישות");
  panel.setAttribute("aria-hidden", "true");
  panel.hidden = false;

  var fontButtons =
    '<div class="a11y-group-title">גודל טקסט</div>' +
    '<div class="a11y-grid">' +
      '<button class="a11y-btn" data-font="down" type="button"><span class="ico">' + svg('<path d="M4 19h7M5.5 15l3-9 3 9M6.2 12h4.6M16 12h5"/>') + '</span>הקטנת טקסט</button>' +
      '<button class="a11y-btn" data-font="up" type="button"><span class="ico">' + svg('<path d="M3 19h7M4.5 15l3-9 3 9M5.2 12h4.6M18 9v6M15 12h6"/>') + '</span>הגדלת טקסט<span class="state" data-font-state></span></button>' +
    '</div>';

  var toggleButtons = '<div class="a11y-group-title">התאמות תצוגה</div><div class="a11y-grid">';
  TOGGLES.forEach(function (t) {
    toggleButtons +=
      '<button class="a11y-btn" type="button" data-toggle="' + t.id + '" aria-pressed="false">' +
      '<span class="ico">' + svg(t.icon) + "</span>" + t.label + "</button>";
  });
  toggleButtons += "</div>";

  panel.innerHTML =
    '<div class="a11y-head">' +
      '<h2>' + svg('<circle cx="12" cy="4" r="2" fill="currentColor" stroke="none"/><path d="M5 8h14M12 8v6m0 0l-3 6m3-6l3 6"/>') + " תפריט נגישות</h2>" +
      '<button class="a11y-close" type="button" aria-label="סגירת תפריט נגישות">&times;</button>' +
    "</div>" +
    '<div class="a11y-body">' +
      fontButtons +
      toggleButtons +
      '<button class="a11y-reset" type="button">' + svg('<path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5"/>') + " איפוס הגדרות נגישות</button>" +
      '<a class="a11y-statement-link" href="accessibility.html">הצהרת נגישות מלאה</a>' +
      '<p class="a11y-note">האתר עומד בתקן הישראלי 5568 (WCAG 2.0 AA). נתקלתם בבעיית נגישות? נשמח לדעת: ' +
      '<a href="tel:+972557752245">055-775-2245</a></p>' +
    "</div>";

  document.body.appendChild(fab);
  document.body.appendChild(overlay);
  document.body.appendChild(panel);

  /* ---- סנכרון מצב כפתורים ל-UI ---- */
  function syncUI() {
    TOGGLES.forEach(function (t) {
      var btn = panel.querySelector('[data-toggle="' + t.id + '"]');
      if (btn) btn.setAttribute("aria-pressed", prefs[t.id] ? "true" : "false");
    });
    var fs = panel.querySelector("[data-font-state]");
    if (fs) fs.textContent = prefs.font ? "(" + prefs.font + "/3)" : "";
  }
  syncUI();

  /* ---- פתיחה / סגירה ---- */
  var lastFocus = null;
  function openPanel() {
    lastFocus = document.activeElement;
    overlay.classList.add("open");
    panel.classList.add("open");
    panel.setAttribute("aria-hidden", "false");
    fab.setAttribute("aria-expanded", "true");
    var first = panel.querySelector(".a11y-close");
    if (first) first.focus();
    document.addEventListener("keydown", onKeydown);
  }
  function closePanel() {
    overlay.classList.remove("open");
    panel.classList.remove("open");
    panel.setAttribute("aria-hidden", "true");
    fab.setAttribute("aria-expanded", "false");
    document.removeEventListener("keydown", onKeydown);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function onKeydown(e) {
    if (e.key === "Escape") { closePanel(); return; }
    if (e.key === "Tab") {
      // מלכודת פוקוס בתוך הפאנל
      var f = panel.querySelectorAll('button, a, [tabindex]:not([tabindex="-1"])');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }

  fab.addEventListener("click", openPanel);
  overlay.addEventListener("click", closePanel);
  panel.querySelector(".a11y-close").addEventListener("click", closePanel);

  /* ---- טיפול בלחיצות ---- */
  panel.addEventListener("click", function (e) {
    var toggleBtn = e.target.closest("[data-toggle]");
    var fontBtn = e.target.closest("[data-font]");
    var resetBtn = e.target.closest(".a11y-reset");

    if (toggleBtn) {
      var id = toggleBtn.getAttribute("data-toggle");
      prefs[id] = !prefs[id];
      // ניגודיות גבוהה והפוכה אינן יכולות לפעול יחד
      if (id === "contrast" && prefs.contrast) prefs.invert = false;
      if (id === "invert" && prefs.invert) prefs.contrast = false;
      applyToggles(); syncUI(); save();
    } else if (fontBtn) {
      var dir = fontBtn.getAttribute("data-font");
      var lvl = prefs.font || 0;
      lvl = dir === "up" ? Math.min(3, lvl + 1) : Math.max(0, lvl - 1);
      prefs.font = lvl;
      applyFont(); syncUI(); save();
    } else if (resetBtn) {
      prefs = {};
      FONT_CLASSES.forEach(function (c) { html.classList.remove(c); });
      TOGGLES.forEach(function (t) { html.classList.remove(t.cls); });
      syncUI(); save();
    }
  });
})();
