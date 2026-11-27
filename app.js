(function () {
  // 1. Mobile Navigation Drawer
  var menuBtn = document.getElementById("menu-toggle");
  var siteNav = document.getElementById("site-nav");
  if (menuBtn && siteNav) {
    menuBtn.addEventListener("click", function () {
      var open = siteNav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    siteNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        siteNav.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Theme Toggle (Light / Dark with System Fallback)
  var themeBtn = document.getElementById("theme-toggle");
  function currentEffectiveTheme() {
    var explicit = document.documentElement.getAttribute("data-theme");
    if (explicit === "dark" || explicit === "light") return explicit;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = currentEffectiveTheme() === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("sitepin-theme", next); } catch (_) {}
    });
  }

  // 3. Interactive Subcontractor Trade-Split Simulator
  var tradeBtns = document.querySelectorAll("[data-trade-filter]");
  var verifiedToggle = document.getElementById("sim-include-verified");
  var issueRows = document.querySelectorAll("[data-issue-card]");
  var cadPins = document.querySelectorAll("[data-pin-trade]");
  var bannerKicker = document.getElementById("sim-banner-kicker");
  var kpiTotal = document.getElementById("sim-kpi-total");
  var kpiOpen = document.getElementById("sim-kpi-open");
  var kpiCritical = document.getElementById("sim-kpi-critical");
  var kpiVerified = document.getElementById("sim-kpi-verified");
  var activeTrade = "all";

  function updateTradeSplit() {
    if (!issueRows.length) return;
    var includeVerified = verifiedToggle ? verifiedToggle.checked : true;
    var total = 0;
    var open = 0;
    var critical = 0;
    var verified = 0;

    issueRows.forEach(function (row) {
      var tr = row.getAttribute("data-trade");
      var st = row.getAttribute("data-status");
      var sev = row.getAttribute("data-severity");
      var matchesTrade = activeTrade === "all" || tr === activeTrade;
      var matchesVerified = includeVerified || st !== "verified";
      var show = matchesTrade && matchesVerified;
      row.hidden = !show;
      if (show) {
        total += 1;
        if (st === "verified") {
          verified += 1;
        } else {
          open += 1;
          if (sev === "critical") critical += 1;
        }
      }
    });

    cadPins.forEach(function (pin) {
      var tr = pin.getAttribute("data-pin-trade");
      var match = activeTrade === "all" || tr === activeTrade;
      pin.classList.toggle("is-dimmed", !match);
    });

    var labels = {
      all: "MERCER FIELD ARCHITECTURE · MASTER EXECUTIVE PUNCH LIST",
      electrical: "SUBCONTRACTOR WORK PACKAGE — ELECTRICAL ONLY",
      carpentry: "SUBCONTRACTOR WORK PACKAGE — CARPENTRY & TRIM ONLY",
      tile: "SUBCONTRACTOR WORK PACKAGE — FLOORING & TILE ONLY",
      hvac: "SUBCONTRACTOR WORK PACKAGE — HVAC & MECHANICAL ONLY"
    };
    if (bannerKicker) bannerKicker.textContent = labels[activeTrade] || labels.all;
    if (kpiTotal) kpiTotal.textContent = String(total);
    if (kpiOpen) kpiOpen.textContent = String(open);
    if (kpiCritical) kpiCritical.textContent = String(critical);
    if (kpiVerified) {
      var pct = total > 0 ? Math.round((verified / total) * 100) : 0;
      kpiVerified.textContent = pct + "% (" + verified + ")";
    }
  }

  tradeBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeTrade = btn.getAttribute("data-trade-filter") || "all";
      tradeBtns.forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      updateTradeSplit();
    });
  });

  if (verifiedToggle) {
    verifiedToggle.addEventListener("change", updateTradeSplit);
  }

  // 4. Device Screenshot Switcher (iPhone vs iPad)
  var deviceTabs = document.querySelectorAll("[data-device-tab]");
  var devicePanels = document.querySelectorAll("[data-device-panel]");
  deviceTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var target = tab.getAttribute("data-device-tab");
      deviceTabs.forEach(function (t) {
        t.setAttribute("aria-selected", t === tab ? "true" : "false");
      });
      devicePanels.forEach(function (panel) {
        panel.hidden = panel.getAttribute("data-device-panel") !== target;
      });
    });
  });

  // 5. Screenshot Lightbox Modal
  var lightbox = document.getElementById("screenshot-lightbox");
  var lightboxImg = document.getElementById("lightbox-img");
  var lightboxTitle = document.getElementById("lightbox-title");
  var lightboxClose = document.getElementById("lightbox-close");

  document.querySelectorAll("[data-zoom-src]").forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      if (!lightbox || !lightboxImg) return;
      var src = trigger.getAttribute("data-zoom-src");
      var caption = trigger.getAttribute("data-zoom-caption") || "SitePin App Preview";
      var wide = trigger.getAttribute("data-zoom-wide") === "true";
      lightboxImg.src = src;
      lightboxImg.alt = caption;
      if (lightboxTitle) lightboxTitle.textContent = caption;
      lightbox.classList.toggle("is-wide", wide);
      if (typeof lightbox.showModal === "function") {
        lightbox.showModal();
      }
    });
  });

  if (lightbox && lightboxClose) {
    lightboxClose.addEventListener("click", function () {
      lightbox.close();
    });
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) lightbox.close();
    });
  }
})();
