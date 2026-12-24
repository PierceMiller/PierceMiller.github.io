// Pierce Miller — portfolio v2 interactions (GSAP/Lenis enhanced, vanilla fallback)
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

  // Smooth scroll (Lenis) + GSAP ScrollTrigger, with graceful fallback
  var hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  if (!reduced && typeof window.Lenis !== "undefined") {
    var lenis = new window.Lenis({ lerp: 0.09 });
    if (hasGsap) {
      lenis.on("scroll", window.ScrollTrigger.update);
      window.gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      var raf = function (time) { lenis.raf(time); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var target = document.querySelector(a.getAttribute("href"));
        if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: -76 }); }
      });
    });
  }

  if (!reduced && hasGsap) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    // Hero entrance
    window.gsap.from(".hero-line-back", { yPercent: 60, opacity: 0, duration: 1, ease: "power4.out" });
    window.gsap.from(".hero-photo", { y: 50, opacity: 0, scale: 0.96, duration: 0.9, delay: 0.15, ease: "power4.out", clearProps: "transform,opacity" });
    window.gsap.from(".hero-line-front", { yPercent: 60, opacity: 0, duration: 1, delay: 0.3, ease: "power4.out" });
    window.gsap.from(".hero-status,.hero-sub,.hero-ctas", { y: 30, opacity: 0, duration: 0.8, delay: 0.55, stagger: 0.12, ease: "power3.out" });
    // Hero photo shrinks/parallaxes away as you scroll into About
    // Scrub only transform (never opacity) and clear on return to top,
    // so the photo always restores without a reload.
    window.gsap.to(".hero-photo", {
      scale: 0.88, y: -36, ease: "none", overwrite: "auto", immediateRender: false,
      scrollTrigger: {
        trigger: ".hero", start: "top top", end: "bottom top", scrub: true,
        invalidateOnRefresh: true,
        onLeaveBack: function () { window.gsap.set(".hero-photo", { clearProps: "transform,opacity" }); }
      }
    });
    window.gsap.to(".hero-line-back", {
      xPercent: -6, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });
    window.gsap.to(".hero-line-front", {
      xPercent: 6, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });
    // Headline block reveals
    document.querySelectorAll(".reveal-lines").forEach(function (h) {
      window.gsap.from(h, {
        y: 36, opacity: 0, duration: 0.55, ease: "power4.out",
        scrollTrigger: { trigger: h, start: "top 86%" }
      });
    });
    // Split SUPPORT / BUILD entrance
    window.gsap.from(".split-left", { xPercent: -35, opacity: 0, duration: 0.6, ease: "power4.out", scrollTrigger: { trigger: ".split-entrance", start: "top 88%" } });
    window.gsap.from(".split-right", { xPercent: 35, opacity: 0, duration: 0.6, ease: "power4.out", scrollTrigger: { trigger: ".split-entrance", start: "top 88%" } });
  }

  // Scroll-reveal (works with or without GSAP)
  var revealEls = document.querySelectorAll(".reveal");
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
