/* 纯静态正文默认可见。脚本仅增强筛选、年谱翻页和当前导航。 */
(() => {
  "use strict";
  for (const group of document.querySelectorAll(".tags")) {
    const items = group.closest(".anthology").querySelectorAll(".posts li");
    group.hidden = false;
    group.addEventListener("click", (e) => {
      const current = e.target.closest("button");
      if (!current) return;
      for (const b of group.querySelectorAll("button"))
        b.setAttribute("aria-pressed", String(b === current));
      const tag = current.dataset.filter;
      for (const item of items) item.hidden = !!tag && tag !== item.dataset.tag;
    });
  }

  const years = document.querySelector(".years");
  if (years) {
    const buttons = [...years.querySelectorAll("button")];
    const entries = [...document.querySelectorAll(".turn-pages .timeline > li")];
    function select(index) {
      entries.forEach((item, i) => {
        item.hidden = i !== index;
        buttons[i].setAttribute("aria-pressed", String(i === index));
      });
    }
    buttons.forEach((b, i) => {
      b.addEventListener("click", () => select(i));
      b.addEventListener("keydown", (e) => {
        if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
        e.preventDefault();
        const next = (i + (e.key === "ArrowRight" ? 1 : -1) + entries.length) % entries.length;
        select(next);
        buttons[next].focus();
      });
    });
    years.hidden = false;
    const sync = () => {
      const index = entries.findIndex((item) => "#" + item.id === location.hash);
      if (index >= 0) select(index);
    };
    select(0);
    sync();
    addEventListener("hashchange", sync);
  }

  const links = [...document.querySelectorAll("[data-nav] a[href^='#']")];
  if (links.length) {
    const sections = links.map((a) => document.getElementById(a.hash.slice(1)));
    let scheduled = false;
    function update() {
      const threshold = Math.min(innerHeight * 0.4, 300);
      let current;
      sections.forEach((section, i) => {
        if (!section) return;
        const box = section.getBoundingClientRect();
        if (box.top <= threshold && box.bottom > threshold) current = links[i];
      });
      links.forEach((link) => {
        if (link === current) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
      scheduled = false;
    }
    const schedule = () => {
      if (!scheduled) requestAnimationFrame(update);
      scheduled = true;
    };
    update();
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
  }
})();
