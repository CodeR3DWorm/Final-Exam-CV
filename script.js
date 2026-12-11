/* ============================================================
   AIZEN FORD S. REMO — CV
   Vanilla JavaScript. No frameworks, no build step.

   1. Config + contact injection
   2. Icons
   3. Sidebar: mobile drawer and scroll spy
   4. Skills filter
   5. Soft scroll reveal
   6. Copy email + toast
   7. Download CV
   ============================================================ */

(function () {
  "use strict";

  /* ----------------------------------------------------------
     1. CONFIG — edit these three values to update the site
     ---------------------------------------------------------- */
  var CONFIG = {
    email: "aizenfordremo@gmail.com",
    github: "https://github.com/coder3dworm",
    linkedin: "https://www.linkedin.com/in/aizenfordremo"
  };

  document.querySelectorAll(".js-email-address, .js-email-text").forEach(function (el) {
    el.textContent = CONFIG.email;
  });
  document.querySelectorAll(".js-email-link").forEach(function (el) {
    el.setAttribute("href", "mailto:" + CONFIG.email);
  });

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ----------------------------------------------------------
     2. Icons
     ---------------------------------------------------------- */
  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }
  refreshIcons();

  /* Photo fallback when profile.png is missing */
  var portraitImg = document.getElementById("portraitImg");
  if (portraitImg) {
    portraitImg.addEventListener("error", function () {
      portraitImg.style.display = "none";
    });
    if (portraitImg.complete && portraitImg.naturalWidth === 0) {
      portraitImg.style.display = "none";
    }
  }

  /* ----------------------------------------------------------
     3. Sidebar
     ---------------------------------------------------------- */
  var menuToggle = document.getElementById("menuToggle");
  var sidebarBody = document.getElementById("sidebarBody");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-link"));

  function setDrawer(open) {
    if (!sidebarBody || !menuToggle) return;
    sidebarBody.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("is-locked", open);
  }

  if (menuToggle && sidebarBody) {
    menuToggle.addEventListener("click", function () {
      setDrawer(!sidebarBody.classList.contains("is-open"));
    });

    sidebarBody.addEventListener("click", function (e) {
      if (e.target.closest("a")) setDrawer(false);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && sidebarBody.classList.contains("is-open")) {
        setDrawer(false);
        menuToggle.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 900 && sidebarBody.classList.contains("is-open")) {
        setDrawer(false);
      }
    });
  }

  /* Scroll spy */
  var spySections = navLinks
    .map(function (link) { return document.getElementById(link.getAttribute("data-spy")); })
    .filter(Boolean);

  function markActive(id) {
    navLinks.forEach(function (link) {
      link.classList.toggle("is-active", link.getAttribute("data-spy") === id);
    });
  }

  if ("IntersectionObserver" in window && spySections.length) {
    var spyObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) markActive(entry.target.id);
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );
    spySections.forEach(function (section) { spyObserver.observe(section); });
  }

  /* ----------------------------------------------------------
     4. Skills filter
     ---------------------------------------------------------- */
  var filters = Array.prototype.slice.call(document.querySelectorAll(".filter"));
  var skills = Array.prototype.slice.call(document.querySelectorAll(".skill"));

  function showSkills(filter) {
    skills.forEach(function (skill) {
      var cat = skill.getAttribute("data-cat");
      var visible = filter === "all" || cat === filter;
      skill.classList.toggle("is-hidden", !visible);
    });

    filters.forEach(function (btn) {
      var active = btn.getAttribute("data-filter") === filter;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
      btn.setAttribute("tabindex", active ? "0" : "-1");
    });
  }

  filters.forEach(function (btn, index) {
    btn.addEventListener("click", function () {
      showSkills(btn.getAttribute("data-filter"));
    });

    btn.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowRight") next = filters[(index + 1) % filters.length];
      if (e.key === "ArrowLeft") next = filters[(index - 1 + filters.length) % filters.length];
      if (next) {
        e.preventDefault();
        showSkills(next.getAttribute("data-filter"));
        next.focus();
      }
    });
  });

  /* ----------------------------------------------------------
     5. Soft scroll reveal
     ---------------------------------------------------------- */
  var revealTargets = document.querySelectorAll(
    ".hero-inner, .about-text, .highlight, .section-head, .skill, .edu-card, .cert, .project-featured, .project-card, .contact-card, .footer"
  );

  revealTargets.forEach(function (el) { el.classList.add("reveal"); });

  if ("IntersectionObserver" in window && !reducedMotion) {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          window.setTimeout(function () {
            entry.target.classList.add("in-view");
          }, Number(entry.target.dataset.revealDelay || 0));
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -5% 0px", threshold: 0.08 }
    );

    revealTargets.forEach(function (el, i) {
      if (el.classList.contains("skill") || el.classList.contains("cert")) {
        el.dataset.revealDelay = String((i % 4) * 50);
      }
      revealObserver.observe(el);
    });
  } else {
    revealTargets.forEach(function (el) { el.classList.add("in-view"); });
  }

  /* ----------------------------------------------------------
     6. Copy email + toast
     ---------------------------------------------------------- */
  var copyBtn = document.getElementById("copyEmail");
  var copyLabel = document.getElementById("copyLabel");
  var toast = document.getElementById("toast");
  var toastText = document.getElementById("toastText");
  var toastTimer = null;

  function legacyCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
    document.body.removeChild(area);
    return ok;
  }

  function showToast(message, isError) {
    if (!toast) return;
    if (toastText) toastText.textContent = message;
    toast.classList.toggle("is-error", Boolean(isError));
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2400);
  }

  function announceCopy(ok) {
    if (copyBtn) {
      copyBtn.classList.toggle("is-copied", ok);
      if (copyLabel) copyLabel.textContent = ok ? "Copied" : "Retry";
    }
    showToast(ok ? "Email copied" : "Copy failed — please select the address", !ok);

    window.setTimeout(function () {
      if (copyBtn) copyBtn.classList.remove("is-copied");
      if (copyLabel) copyLabel.textContent = "Copy";
    }, 2200);
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(CONFIG.email).then(
          function () { announceCopy(true); },
          function () { announceCopy(legacyCopy(CONFIG.email)); }
        );
      } else {
        announceCopy(legacyCopy(CONFIG.email));
      }
    });
  }

  /* ----------------------------------------------------------
     7. Download CV — simple print-ready document
     ---------------------------------------------------------- */
  function buildCvDocument() {
    var certifications = [
      ["Good Agricultural Practices (GAP) for Coconut Training", "Lala, Lanao del Norte", "October 2026"],
      ["Basic Programming Training (7-Day Intensive)", "Municipal Gym, Lala, Lanao del Norte", "June 2026"],
      ["TESDA Driving NC II", "Lanao del Norte Agro-Industrial School", "January 2026"],
      ["Tour Spiel Development Training Program", "Provincial Tourism Office", "August 2025"],
      ["TESDA Agricultural Crops Production NC II", "Lanao del Norte Agro-Industrial School", "April – June 2025"]
    ];

    var skills = [
      ["Languages", "Python, JavaScript (ES6+), Luau, HTML5, CSS3"],
      ["Systems &amp; Tools", "Linux Mint (XFCE), VirtualBox, Git &amp; GitHub, VS Code, Roblox Studio"],
      ["Core IT Concepts", "Object-Oriented Programming, CPU Scheduling and OS Management, Subnetting and Networking, Three-Schema Database Architecture"]
    ];

    var projects = [
      ["Interactive Scientific &amp; Standard Calculator", "HTML5, CSS3, JavaScript", "Hand-written expression parser, scientific keypad, keyboard input, responsive layout."],
      ["Roblox Luau Gameplay Mechanics Suite", "Luau, Roblox Studio", "Ragdoll physics toggles, underwater oxygen depletion, AI mimic behaviours."],
      ["OS &amp; Networking Lab Toolkit", "Python", "CPU scheduling simulators (FCFS, SJF, Round Robin) and an IPv4 subnetting calculator."]
    ];

    var certHtml = certifications.map(function (c) {
      return '<li><div><strong>' + c[0] + '</strong><span>' + c[1] + '</span></div>' +
        '<span class="date">' + c[2] + '</span></li>';
    }).join("");

    var skillHtml = skills.map(function (s) {
      return '<div class="skill"><span class="kicker">' + s[0] + '</span><p>' + s[1] + '</p></div>';
    }).join("");

    var projectHtml = projects.map(function (p) {
      return '<div class="project"><strong>' + p[0] + '</strong><em>' + p[1] + '</em><p>' + p[2] + '</p></div>';
    }).join("");

    return '<!DOCTYPE html>\n<html lang="en"><head><meta charset="UTF-8">' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<title>Aizen Ford S. Remo — Curriculum Vitae</title>' +
      '<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">' +
      '<style>' +
      '*{box-sizing:border-box}' +
      'body{margin:0;background:#FBFAF9;color:#141014;font-family:"Plus Jakarta Sans",sans-serif;line-height:1.65}' +
      '.page{max-width:820px;margin:0 auto;padding:52px 44px 64px;background:#fff;box-shadow:0 0 0 1px #E8E2E4}' +
      'h1,h2,h3,h4{font-family:"Plus Jakarta Sans",sans-serif;margin:0;line-height:1.25;letter-spacing:-.01em}' +
      'header{border-bottom:2px solid #DC143C;padding-bottom:20px;margin-bottom:26px}' +
      'h1{font-size:2rem;font-weight:700}' +
      '.tag{font-size:.8rem;color:#DC143C;margin:6px 0 14px}' +
      '.lead{font-size:.88rem;color:#4A4148;max-width:60ch}' +
      '.meta{display:flex;flex-wrap:wrap;gap:6px 20px;margin-top:14px;font-size:.78rem;color:#6B6068}' +
      'h2{font-size:1rem;font-weight:600;margin:26px 0 12px;padding-bottom:6px;border-bottom:1px solid #E2DCE0}' +
      'p{margin:0}' +
      '.skill{display:grid;grid-template-columns:150px 1fr;gap:14px;padding:7px 0;border-bottom:1px dotted #E8E2E4;font-size:.82rem}' +
      '.kicker{font-size:.78rem;font-weight:500;color:#A5142A}' +
      'ol{list-style:none;margin:0;padding:0}' +
      'ol li{display:grid;grid-template-columns:1fr auto;gap:14px;padding:9px 0;border-bottom:1px dotted #E8E2E4;font-size:.82rem}' +
      'ol li strong{display:block;font-weight:600}' +
      'ol li span{display:block;font-size:.76rem;color:#6B6068}' +
      'ol li .date{font-size:.74rem;color:#6B6068;white-space:nowrap}' +
      '.edu{border:1px solid #E2DCE0;border-radius:10px;padding:14px 16px;background:#FCFAFB}' +
      '.edu strong{display:block;font-weight:600;font-size:.95rem}' +
      '.edu span{display:block;font-size:.8rem;color:#5A5158;margin-top:4px}' +
      '.edu em{display:inline-block;margin-top:8px;font-style:normal;font-size:.74rem;color:#8A6A00;border:1px solid #EAB308;border-radius:999px;padding:2px 8px}' +
      '.project{padding:9px 0;border-bottom:1px dotted #E8E2E4;font-size:.82rem}' +
      '.project strong{display:block;font-weight:600}' +
      '.project em{display:block;font-style:normal;font-size:.74rem;color:#A5142A;margin:2px 0 3px}' +
      '.project p{color:#5A5158;font-size:.78rem}' +
      'footer{margin-top:28px;padding-top:12px;border-top:1px solid #E2DCE0;font-size:.74rem;color:#8A8089;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}' +
      '@media print{body{background:#fff}.page{box-shadow:none;padding:0;max-width:none}}' +
      '</style></head><body><main class="page">' +
      '<header><h1>Aizen Ford S. Remo</h1>' +
      '<p class="tag">BSIT Student &amp; Developer · Curriculum Vitae 2026</p>' +
      '<p class="lead">Second-year Bachelor of Science in Information Technology (BSIT) student at NMSC Labuyo with hands-on foundations in Python, JavaScript, Linux OS administration, Networking, and Roblox Luau scripting. Focused on building decisive, functional software and custom game mechanics.</p>' +
      '<p class="meta"><span>Lanao del Norte, PH</span><span>' + CONFIG.email + '</span><span>github.com/aizenremo</span><span>in/aizenfordremo</span></p>' +
      '</header>' +
      '<h2>Education</h2>' +
      '<div class="edu"><strong>Bachelor of Science in Information Technology</strong>' +
      '<span>Northwestern Mindanao State College of Science and Technology (NMSC Labuyo)</span>' +
      '<em>2nd Year · In Progress</em></div>' +
      '<h2>Certifications &amp; Training</h2><ol>' + certHtml + '</ol>' +
      '<h2>Technical Skills</h2>' + skillHtml +
      '<h2>Featured Projects</h2>' + projectHtml +
      '<footer><span>© 2026 Aizen Ford S. Remo</span><span>HTML5 · CSS3 · Vanilla JS</span></footer>' +
      '</main></body></html>';
  }

  function downloadCv() {
    var blob = new Blob([buildCvDocument()], { type: "text/html;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = "Aizen-Ford-Remo-CV.html";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    showToast("CV downloaded");
  }

  document.querySelectorAll(".js-download-cv").forEach(function (btn) {
    btn.addEventListener("click", function () { downloadCv(); });
  });

  /* Year stamp */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
