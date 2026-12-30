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

  // 3. Sample Report: filters the page like the app's export screen (Master or one trade, with or without verified items)
  var report = document.getElementById("sim-report");
  var tradeChips = document.querySelectorAll("[data-trade-filter]");
  var verifiedSwitch = document.getElementById("sim-include-verified");
  if (report && verifiedSwitch) {
    var byId = function (id) { return document.getElementById(id); };
    var issues = Array.from(report.querySelectorAll("[data-issue]"));
    var rooms = Array.from(report.querySelectorAll("[data-zone]"));
    var kicker = byId("sim-kicker");
    var masterKicker = kicker.textContent;
    var activeTrade = "all";
    var tradeNames = {
      electrical: "Electrical",
      plumbing: "Plumbing",
      drywall: "Drywall & Paint",
      hvac: "HVAC & Mechanical",
      carpentry: "Carpentry & Trim",
      tile: "Flooring & Tile",
      doors: "Doors & Windows"
    };

    var count = function (n, noun) { return n + " " + noun + (n === 1 ? "" : "s"); };
    var setFigure = function (id, text, tag) {
      byId(id).textContent = text;
      byId(id).className = "tag-" + tag;
    };

    var updateReport = function () {
      var isMaster = activeTrade === "all";
      var shown = issues.filter(function (issue) {
        return (isMaster || issue.dataset.trade === activeTrade) &&
          (verifiedSwitch.checked || issue.dataset.status !== "verified");
      });
      var openIssues = shown.filter(function (issue) { return issue.dataset.status !== "verified"; });
      var critical = openIssues.filter(function (issue) { return issue.dataset.severity === "critical"; }).length;
      var verified = shown.length - openIssues.length;
      var issuesIn = function (room) {
        return shown.filter(function (issue) { return room.contains(issue); });
      };
      var roomTitle = function (room) {
        return "Level 4 — " + room.getAttribute("data-zone") + " (" + count(issuesIn(room).length, "item") + ")";
      };
      var usedRooms = rooms.filter(function (room) { return issuesIn(room).length > 0; });

      kicker.textContent = isMaster ? masterKicker : "Subcontractor Work Package — " + tradeNames[activeTrade];
      byId("sim-total").textContent = shown.length;
      setFigure("sim-open", openIssues.length, openIssues.length ? "action" : "verified");
      setFigure("sim-critical", critical, critical ? "critical" : "observation");
      byId("sim-verified").textContent = (shown.length ? Math.round(verified / shown.length * 100) : 0) + "% (" + verified + ")";

      // The heading above the plan names the room if there is only one; then the room needs no heading of its own.
      byId("sim-plan").hidden = !shown.length;
      if (shown.length) {
        byId("sim-plan-title").textContent = usedRooms.length === 1
          ? roomTitle(usedRooms[0])
          : "Level 4 — Floorplan (" + count(shown.length, "pin") + ")";
      }
      byId("sim-legend").classList.toggle("is-detailed", shown.length <= 5);
      var numbers = shown.map(function (issue) { return issue.dataset.issue; });
      report.querySelectorAll("[data-pin]").forEach(function (pin) {
        pin.toggleAttribute("hidden", numbers.indexOf(pin.getAttribute("data-pin")) < 0);
      });

      // Of the master report, only the first room is on this page.
      issues.forEach(function (issue) { issue.hidden = shown.indexOf(issue) < 0; });
      rooms.forEach(function (room) {
        var heading = room.querySelector("h4");
        room.hidden = isMaster ? room !== usedRooms[0] : usedRooms.indexOf(room) < 0;
        heading.hidden = usedRooms.length === 1;
        heading.textContent = roomTitle(room);
      });
      var remaining = isMaster ? shown.length - issuesIn(usedRooms[0]).length : 0;
      byId("sim-more").hidden = shown.length > 0 && !remaining;
      byId("sim-more").textContent = shown.length
        ? count(remaining, "more issue") + " follow in the full report."
        : "No open items in this package.";

      return (isMaster ? "Master report" : tradeNames[activeTrade] + " package") + ": " +
        count(shown.length, "item") + ", " + openIssues.length + " open.";
    };

    var applyFilters = function () { byId("sim-status").textContent = updateReport(); };
    tradeChips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        activeTrade = chip.getAttribute("data-trade-filter");
        tradeChips.forEach(function (c) { c.setAttribute("aria-pressed", c === chip ? "true" : "false"); });
        applyFilters();
      });
    });
    verifiedSwitch.addEventListener("change", applyFilters);

    // The sample's dates always lie around today.
    report.querySelectorAll("[data-day]").forEach(function (el) {
      var date = new Date();
      date.setDate(date.getDate() + Number(el.getAttribute("data-day")));
      el.textContent = date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    });
    updateReport(); // A reload can restore the switch to "off".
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
