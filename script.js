/*
  Pierce Miller — portfolio interactions (script.js)
  All homepage behaviour lives here; index.html has no inline JS.
  Native scroll + IntersectionObserver reveals only (no Lenis/GSAP).
  Sections: 1 clock/footer year · 2 mobile nav · 3 chat buttons ·
  4 magnetic CTAs · 5 scroll reveals · 6 hero quote/project chips ·
  7 Konami easter egg · 8 Lab stats from lab-stats.json
*/
(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // 1. HUD nav live clock (Auckland)
  var clockEl = document.getElementById("navClock");
  if (clockEl) {
    var tickClock = function () {
      try {
        clockEl.textContent = new Intl.DateTimeFormat("en-NZ", {
          timeZone: "Pacific/Auckland",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(new Date());
      } catch (e) {
        clockEl.textContent = new Date().toLocaleTimeString("en-NZ", { hour12: false });
      }
    };
    tickClock();
    setInterval(tickClock, 1000);
  }

  // 2. Mobile nav
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && links.classList.contains("open")) {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 820) {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // 3. "Leave me a message" buttons open the chat widget
  document.querySelectorAll("[data-open-chat]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!document.body.classList.contains("show-chatbot")) {
        var toggler = document.querySelector(".chatbot-toggler");
        if (toggler) toggler.click();
      }
    });
  });

  // 4. Magnetic CTAs (fine pointer only)
  if (finePointer && !reduced) {
    document.querySelectorAll(".magnetic").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        el.style.transform =
          "translate(" +
          (e.clientX - r.left - r.width / 2) * 0.18 +
          "px," +
          (e.clientY - r.top - r.height / 2) * 0.28 +
          "px)";
      });
      el.addEventListener("pointerleave", function () {
        el.style.transform = "";
      });
    });
  }

  // 5. Scroll-reveal via IntersectionObserver (no scroll hijacking)
  var revealEls = document.querySelectorAll(".reveal,.reveal-lines,.split-entrance");
  if (reduced || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) {
      el.classList.add("in");
    });
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry, i) {
          if (entry.isIntersecting) {
            entry.target.style.transitionDelay = (i % 3) * 0.04 + "s";
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -4% 0px" },
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });
  }

  // 6. Quote/project chips pop around the hero rings (static if reduced motion)
  var quoteChips = document.querySelectorAll(".quote-chip");
  if (quoteChips.length > 1 && !reduced) {
    var qi = 0,
      qTimer = null,
      heroEl = document.getElementById("hero");
    var cycleQuotes = function () {
      quoteChips[qi].classList.remove("show");
      qi = (qi + 1) % quoteChips.length;
      quoteChips[qi].classList.add("show");
    };
    var startQuotes = function () {
      if (!qTimer) qTimer = setInterval(cycleQuotes, 5200);
    };
    var stopQuotes = function () {
      if (qTimer) {
        clearInterval(qTimer);
        qTimer = null;
      }
    };
    if (heroEl && "IntersectionObserver" in window) {
      new IntersectionObserver(
        function (entries) {
          entries[0].isIntersecting ? startQuotes() : stopQuotes();
        },
        { threshold: 0.15 },
      ).observe(heroEl);
    } else {
      startQuotes();
    }
    document.addEventListener("visibilitychange", function () {
      document.hidden ? stopQuotes() : startQuotes();
    });
  }

  // 7. Pokonami easter egg: Konami code
  var seq = [
    "ArrowUp",
    "ArrowUp",
    "ArrowDown",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight",
    "ArrowLeft",
    "ArrowRight",
    "b",
    "a",
  ];
  var pos = 0;
  document.addEventListener("keydown", function (e) {
    pos = e.key === seq[pos] ? pos + 1 : e.key === seq[0] ? 1 : 0;
    if (pos === seq.length) {
      pos = 0;
      var egg = document.querySelector(".pokonami");
      if (egg) {
        egg.textContent = "⚡ Pika! You found the easter egg.";
        egg.style.cssText =
          "position:fixed;bottom:110px;left:24px;z-index:999;background:#0A0E14;color:#facc15;border:1px solid #facc15;padding:.7rem 1.1rem;font-weight:600;box-shadow:0 10px 40px rgba(0,0,0,.5)";
        setTimeout(function () {
          egg.textContent = "";
          egg.style.cssText = "";
        }, 4000);
      }
    }
  });

  // 8. Lab stats: single source of truth in lab-stats.json, refreshed by the
  // homelab upkeep sync (tools/update-lab-stats.py). HTML values are the
  // no-JS / fetch-failed fallback and are kept in sync by the same script.
  var labChips = document.querySelectorAll("[data-lab-stat]");
  if (labChips.length && window.fetch) {
    fetch("lab-stats.json", { cache: "no-cache" })
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .then(function (stats) {
        if (!stats) return;
        var labels = {
          services: "SERVICES",
          photos: "PHOTOS",
          domainsBlocked: "DOMAINS BLOCKED",
          openPorts: "OPEN PORTS",
        };
        labChips.forEach(function (el) {
          var key = el.getAttribute("data-lab-stat");
          if (typeof stats[key] !== "number" || !labels[key]) return;
          var value =
            key === "domainsBlocked" && stats[key] >= 1000
              ? Math.floor(stats[key] / 1000) + "K"
              : stats[key].toLocaleString("en-NZ");
          el.textContent = value + " " + labels[key];
        });
      })
      .catch(function () {
        /* keep fallback values */
      });
  }
})();
