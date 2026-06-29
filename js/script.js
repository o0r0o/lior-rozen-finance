/* ============================================================
   ליאור רוזן | פיננסים — Interactions
   ============================================================ */
(function () {
  "use strict";

  /* ============================================================
     ⚙️ הגדרות — עדכנו כאן את מספר הוואטסאפ של ליאור
     פורמט בינלאומי ללא + וללא 0 בהתחלה.
     לדוגמה: 050-1234567  ->  "972501234567"
     ============================================================ */
  const WHATSAPP_NUMBER = "972557752245";

  /* ============================================================
     📊 כתובת ה-Google Sheets לקבלת הלידים
     הדביקו כאן את כתובת ה-Web App שתקבלו מ-Google Apps Script
     (ראו הוראות בקובץ GOOGLE-SHEETS-SETUP.md).
     כל עוד זה ריק "" — הטופס יעבוד דרך וואטסאפ כגיבוי.
     ============================================================ */
  const SHEETS_ENDPOINT = "";

  /* ---------- Header shadow + scroll progress ---------- */
  const header = document.getElementById("header");
  const progress = document.getElementById("scrollProgress");
  const onScroll = () => {
    if (header) header.classList.toggle("scrolled", window.scrollY > 30);
    if (progress) {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      progress.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0) + ")";
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile nav toggle ---------- */
  const toggle = document.getElementById("navToggle");
  const links = document.getElementById("navLinks");
  if (toggle && links) {
    toggle.addEventListener("click", () => links.classList.toggle("open"));
    links.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => links.classList.remove("open"))
    );
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll("[data-count]");
  const formatNum = (n) => n.toLocaleString("en-US");
  const runCounter = (el) => {
    const target = parseFloat(el.dataset.count);
    const prefix = el.dataset.prefix || "";
    const suffix = el.dataset.suffix || "";
    const duration = 1600;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      const val = Math.round(target * eased);
      el.textContent = prefix + formatNum(val) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ("IntersectionObserver" in window) {
    const cio = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            runCounter(e.target);
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((c) => cio.observe(c));
  } else {
    counters.forEach((c) => (c.textContent = (c.dataset.prefix || "") + c.dataset.count + (c.dataset.suffix || "")));
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll(".faq-item").forEach((item) => {
    const q = item.querySelector(".faq-q");
    const a = item.querySelector(".faq-a");
    q.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      // close others
      document.querySelectorAll(".faq-item.open").forEach((other) => {
        if (other !== item) {
          other.classList.remove("open");
          other.querySelector(".faq-a").style.maxHeight = null;
        }
      });
      item.classList.toggle("open", !isOpen);
      a.style.maxHeight = isOpen ? null : a.scrollHeight + "px";
    });
  });

  /* ---------- Lead forms ---------- */
  // Israeli phone validation (basic): 9-10 digits, may start with 0 or +972
  const validPhone = (v) => /^(\+?972|0)?[\s-]?\d{1,2}[\s-]?\d{7}$/.test(v.replace(/[\s-]/g, "").length >= 9 ? v : "") || /^0\d{8,9}$/.test(v.replace(/[\s-]/g, ""));

  document.querySelectorAll("[data-lead-form]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());

      // Basic validation
      const phoneClean = (data.phone || "").replace(/[\s-]/g, "");
      if (!data.name || data.name.trim().length < 2) {
        alert("נא להזין שם מלא תקין");
        return;
      }
      if (!/^0\d{8,9}$/.test(phoneClean) && !/^\+?972\d{8,9}$/.test(phoneClean)) {
        alert("נא להזין מספר טלפון תקין");
        return;
      }

      // מקור הליד (איזה טופס / עמוד) — לזיהוי בגיליון
      data.source = (form.closest(".hero") ? "עמוד ראשי - הירו"
        : form.closest(".lp-main") ? "דף נחיתה"
        : "עמוד ראשי - יצירת קשר");
      data.page = location.pathname + location.hash;
      console.log("📩 ליד חדש התקבל:", data);

      // גיבוי מקומי בדפדפן
      try {
        const leads = JSON.parse(localStorage.getItem("leads") || "[]");
        leads.push({ ...data, ts: new Date().toISOString() });
        localStorage.setItem("leads", JSON.stringify(leads));
      } catch (err) {}

      // הצגת מסך "תודה"
      const showSuccess = () => {
        const card = form.closest("[data-form-fields]");
        const successBox = form.closest(".lead-form-card")?.querySelector("[data-form-success]");
        if (card && successBox) {
          card.style.display = "none";
          successBox.classList.add("show");
        } else {
          form.innerHTML =
            '<div style="text-align:center;padding:20px 0;color:#fff">' +
            '<div style="font-size:2.4rem;margin-bottom:8px">✓</div>' +
            '<h3 style="color:#fff;margin-bottom:6px">תודה רבה!</h3>' +
            '<p style="color:rgba(255,255,255,.75)">הפרטים התקבלו, ניצור קשר בהקדם.</p></div>';
        }
      };

      if (SHEETS_ENDPOINT) {
        /* --- שליחה ל-Google Sheets (קליטה מובטחת בצד השרת) --- */
        const btn = form.querySelector('button[type="submit"]');
        if (btn) { btn.disabled = true; btn.textContent = "שולח..."; }
        fetch(SHEETS_ENDPOINT, {
          method: "POST",
          mode: "no-cors",
          body: new URLSearchParams(data),
        })
          .then(() => showSuccess())
          .catch(() => showSuccess()); // no-cors לא מחזיר תשובה — מציגים הצלחה בכל מקרה
      } else {
        /* --- גיבוי עד לחיבור הגיליון: שליחה דרך וואטסאפ --- */
        const lines = [
          "שלום ליאור, השארתי פרטים באתר 👋", "",
          "👤 שם: " + (data.name || ""),
          "📞 טלפון: " + (data.phone || ""),
        ];
        if (data.email) lines.push("✉️ אימייל: " + data.email);
        if (data.topic) lines.push("📌 נושא: " + data.topic);
        if (data.message) lines.push("📝 הודעה: " + data.message);
        lines.push("", "מקור: " + data.source);
        window.open("https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(lines.join("\n")), "_blank");
        showSuccess();
      }
    });
  });

  /* ---------- Set current year in footer ---------- */
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
})();
