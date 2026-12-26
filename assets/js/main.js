/* 林骥 · linji.tech */
(() => {
  "use strict";

  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector("#site-nav");
  const header = document.querySelector(".site-header");
  if (toggle && nav) {
    function openMenu(open) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "关闭导航" : "打开导航");
    }
    toggle.parentElement.classList.add("has-nav-toggle");
    toggle.addEventListener("click", () => openMenu(!nav.classList.contains("is-open")));
    document.addEventListener("click", (e) => {
      if (nav.classList.contains("is-open") && !toggle.contains(e.target)) openMenu(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        openMenu(false);
        toggle.focus();
      }
    });
    header.addEventListener("focusout", (e) => {
      if (e.relatedTarget && !header.contains(e.relatedTarget)) openMenu(false);
    });
    matchMedia("(max-width: 820px)").addEventListener("change", () => openMenu(false));
  }

  const onScroll = () => header?.classList.toggle("is-scrolled", scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  if (!motion.matches && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target;
          el.style.animationDelay = (el.dataset.delay || 0) + "ms";
          el.classList.add("is-in");
          observer.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -3% 0px" },
    );
    document.querySelectorAll(".reveal, .tl li, .stack article, .posts li").forEach((el) => {
      el.classList.add("reveal");
      observer.observe(el);
    });
  }

  for (const book of document.querySelectorAll(".book-figure")) {
    book.addEventListener("pointermove", (event) => {
      if (motion.matches || document.body.classList.contains("still")) return;
      const rect = book.getBoundingClientRect();
      book.style.setProperty("--rx", (0.5 - (event.clientY - rect.top) / rect.height) * 24 + "deg");
      book.style.setProperty("--ry", ((event.clientX - rect.left) / rect.width - 0.5) * 34 + "deg");
    });
    book.addEventListener("pointerleave", () => {
      book.style.removeProperty("--rx");
      book.style.removeProperty("--ry");
    });
  }
})();
