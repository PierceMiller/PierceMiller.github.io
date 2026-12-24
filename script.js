// Pierce Miller — portfolio interactions (native scroll, IO reveals; no Lenis/GSAP)
(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Mobile nav
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") { links.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && links.classList.contains("open")) { links.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); toggle.focus(); }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 820) { links.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
    });
  }

  // "Leave me a message" buttons open the chat widget
  document.querySelectorAll("[data-open-chat]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!document.body.classList.contains("show-chatbot")) {
        var toggler = document.querySelector(".chatbot-toggler");
        if (toggler) toggler.click();
      }
    });
  });

  // Cursor-reveal terminal overlay on hero photo (+ idle sweep on touch)
  var photo = document.getElementById("heroPhoto");
  if (photo) {
    if (finePointer && !reduced) {
      photo.addEventListener("pointermove", function (e) {
        var r = photo.getBoundingClientRect();
        photo.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100) + "%");
        photo.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100) + "%");
      });
    } else if (!reduced) {
      var t = 0;
      setInterval(function () {
        t += 0.35;
        photo.style.setProperty("--mx", (50 + Math.sin(t) * 32) + "%");
        photo.style.setProperty("--my", (50 + Math.cos(t * 0.8) * 30) + "%");
        photo.classList.toggle("reveal-term", Math.sin(t * 0.5) > 0.2);
      }, 900);
    }
  }

  // Magnetic CTAs (fine pointer only)
  if (finePointer && !reduced) {
    document.querySelectorAll(".magnetic").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        el.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.18) + "px," + ((e.clientY - r.top - r.height / 2) * 0.28) + "px)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
  }

  // Scroll-reveal via IntersectionObserver only (lightweight, no scroll hijacking)
  var revealEls = document.querySelectorAll(".reveal,.reveal-lines,.split-entrance");
  if (reduced || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, i) {
        if (entry.isIntersecting) {
          entry.target.style.transitionDelay = (i % 3) * 0.04 + "s";
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: "0px 0px -4% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  // Pokonami easter egg: Konami code
  var seq = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  var pos = 0;
  document.addEventListener("keydown", function (e) {
    pos = (e.key === seq[pos]) ? pos + 1 : (e.key === seq[0] ? 1 : 0);
    if (pos === seq.length) {
      pos = 0;
      var egg = document.querySelector(".pokonami");
      if (egg) {
        egg.textContent = "⚡ Pika! You found the easter egg.";
        egg.style.cssText = "position:fixed;bottom:110px;left:24px;z-index:999;background:#0A0E14;color:#facc15;border:1px solid #facc15;padding:.7rem 1.1rem;font-weight:600;box-shadow:0 10px 40px rgba(0,0,0,.5)";
        setTimeout(function () { egg.textContent = ""; egg.style.cssText = ""; }, 4000);
      }
    }
  });
})();

// Carbon Capture Tree Donation Box widget (recreated from Pierce's CodePen PoezabO)
(function () {
  var range = document.getElementById("ccRange");
  if (!range) return;
  var amount = document.getElementById("ccAmount"), trees = document.getElementById("ccTrees"),
      treesLabel = document.getElementById("ccTreesLabel"),
      co2 = document.getElementById("ccCo2"), cars = document.getElementById("ccCars"),
      tree = document.getElementById("ccTree"), note = document.getElementById("ccNote"),
      cta = document.getElementById("ccCta");
  function render() {
    var monthly = +range.value;
    var treeCount = Math.max(1, Math.round(monthly / 5));       // ~$5 plants a tree
    var co2Kg = Math.round(treeCount * 21);                      // ~21kg CO2/tree/year
    amount.textContent = "$" + monthly;
    trees.textContent = treeCount;
    if (treesLabel) treesLabel.textContent = (treeCount === 1 ? "Tree" : "Trees") + " / month";
    co2.textContent = co2Kg.toLocaleString() + " kg";
    cars.textContent = (co2Kg / 4600).toFixed(2);
    tree.style.transform = "scale(" + (0.8 + Math.min(monthly, 100) / 100 * 0.55) + ")";
    tree.textContent = monthly >= 75 ? "🌳🌳" : monthly >= 35 ? "🌳" : "🌱";
  }
  range.addEventListener("input", function () { note.textContent = ""; render(); });
  cta.addEventListener("click", function () {
    note.textContent = "🌿 Nice — that's " + trees.textContent + (trees.textContent === "1" ? " tree" : " trees") + " planted every month. (Demo widget — no payment taken.)";
  });
  render();
})();
