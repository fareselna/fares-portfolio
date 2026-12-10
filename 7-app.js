(function () {
  "use strict";

  var root = document.documentElement;
  var params = new URLSearchParams(window.location.search);
  var still = params.get("still") === "1";
  if (still) root.classList.add("still");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches || still;

  /* ---------- language ---------- */
  var META = {
    en: {
      title: "Fares Abo El-Hassan — Full-Stack Web Developer",
      desc: "Fares Abo El-Hassan, full-stack web developer in Assiut, Egypt. Laravel, PHP, MySQL, JavaScript, React, Node.js and MongoDB. Selected work: Al-Afi, Expolm Store, NTI Admin Dashboard."
    },
    ar: {
      title: "فارس أبو الحسن — مطوّر ويب Full-Stack",
      desc: "فارس أبو الحسن، مطوّر ويب Full-Stack من أسيوط، مصر. Laravel وPHP وMySQL وJavaScript وReact وNode.js وMongoDB. أعمال مختارة: العفى، متجر Expolm، لوحة تحكم NTI."
    }
  };

  function storedLang() {
    var q = new URLSearchParams(window.location.search).get("lang");
    if (q === "ar" || q === "en") return q;
    try {
      var v = localStorage.getItem("lang");
      if (v === "ar" || v === "en") return v;
    } catch (e) {}
    var nav = (navigator.language || "").toLowerCase();
    return nav.indexOf("ar") === 0 ? "ar" : "en";
  }

  var lang = storedLang();

  function applyLang(next, animate) {
    lang = next;
    root.setAttribute("lang", lang);
    root.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");

    var nodes = document.querySelectorAll("[data-" + lang + "]");
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = nodes[i].getAttribute("data-" + lang);
    }
    var alts = document.querySelectorAll("[data-alt-" + lang + "]");
    for (var j = 0; j < alts.length; j++) {
      alts[j].setAttribute("alt", alts[j].getAttribute("data-alt-" + lang));
    }

    document.title = META[lang].title;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", META[lang].desc);
    try { localStorage.setItem("lang", lang); } catch (e) {}

    if (animate && !reduce) {
      document.body.animate(
        [{ opacity: 0.55 }, { opacity: 1 }],
        { duration: 320, easing: "cubic-bezier(.22,1,.36,1)" }
      );
    }
  }

  var toggle = document.getElementById("langToggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      applyLang(lang === "ar" ? "en" : "ar", true);
    });
  }
  applyLang(lang, false);

  /* ---------- hero load ---------- */
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      document.body.classList.add("is-loaded");
      document.body.classList.add("hero-ready");
    });
  });

  /* ---------- reveal on scroll ---------- */
  var revealItems = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || reduce) {
    for (var r = 0; r < revealItems.length; r++) revealItems[r].classList.add("in");
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });
    revealItems.forEach(function (el) { io.observe(el); });

    /* staggered children inside a revealed group */
    var groups = document.querySelectorAll(".skill-grid, .projects, .timeline, .facts");
    groups.forEach(function (group) {
      var kids = group.querySelectorAll(".reveal");
      kids.forEach(function (kid, idx) {
        if (!kid.style.getPropertyValue("--d")) {
          kid.style.setProperty("--d", idx * 70 + "ms");
        }
      });
    });
  }

  /* ---------- header + progress ---------- */
  var header = document.getElementById("siteHeader");
  var progress = document.getElementById("progress");
  var lastY = window.scrollY;
  var ticking = false;

  function onScroll() {
    var y = window.scrollY;
    var docH = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = (docH > 0 ? (y / docH) * 100 : 0) + "%";

    if (header) {
      header.classList.toggle("scrolled", y > 24);
      if (y > 340 && y > lastY + 4) header.classList.add("hidden");
      else if (y < lastY - 4 || y < 340) header.classList.remove("hidden");
    }
    lastY = y;
    ticking = false;
  }

  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();

  /* ---------- smooth anchor scroll with header offset ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (e) {
      var id = link.getAttribute("href");
      if (!id || id === "#") return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var offset = header ? header.offsetHeight + 8 : 0;
      var top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: top, behavior: reduce ? "auto" : "smooth" });
    });
  });

  /* ---------- active nav link ---------- */
  var sections = ["work", "about", "skills", "contact"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  var navLinks = document.querySelectorAll(".nav a");

  if (sections.length && "IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.style.color = a.getAttribute("href") === "#" + entry.target.id ? "var(--text)" : "";
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- year ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
