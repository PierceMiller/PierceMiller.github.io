// Pierce Miller — portfolio interactions (vanilla JS)
(function () {
  "use strict";

  // Footer year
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
      if (e.target.tagName === "A") links.classList.remove("open");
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

  // Scroll-reveal sections
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  // Pokonami easter egg: Konami code summons a certain electric mouse message
  var seq = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
  var pos = 0;
  document.addEventListener("keydown", function (e) {
    pos = (e.key === seq[pos]) ? pos + 1 : (e.key === seq[0] ? 1 : 0);
    if (pos === seq.length) {
      pos = 0;
      var egg = document.querySelector(".pokonami");
      if (egg) {
        egg.textContent = "⚡ Pika! You found the easter egg.";
        egg.style.cssText = "position:fixed;bottom:110px;left:24px;z-index:999;background:#0b1220;color:#facc15;border:1px solid #facc15;padding:.7rem 1.1rem;border-radius:999px;font-weight:600;box-shadow:0 10px 40px rgba(0,0,0,.5)";
        setTimeout(function () { egg.textContent = ""; egg.style.cssText = ""; }, 4000);
      }
    }
  });
})();
