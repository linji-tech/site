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
  document.getElementById("year").textContent = new Date().getFullYear();

  // 保留静态链接，在支持 dialog 的浏览器里显示公众号信息。
  const links = document.querySelectorAll(".contact-link");
  if (links.length && "HTMLDialogElement" in window) {
    const dialog = document.createElement("dialog");
    dialog.className = "contact-dialog";
    dialog.setAttribute("aria-labelledby", "contact-title");
    dialog.innerHTML = `
      <form method="dialog"><button class="circle" aria-label="关闭">×</button></form>
      <p class="eyebrow">Contact</p>
      <h2 id="contact-title">公众号留言</h2>
      <p>在微信里搜索公众号「林骥」，可以阅读文章，也欢迎给我留言。</p>`;
    document.body.append(dialog);
    links.forEach((link) =>
      link.addEventListener("click", (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        dialog.showModal();
      }),
    );
    dialog.addEventListener("click", (e) => {
      if (e.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      )
        dialog.close();
    });
  }

  // 同一个写作例子，从差距、原因到计划。
  const example = document.querySelector(".example");
  if (example) {
    const explanation = example.querySelector(".explanation");
    const link = example.querySelector(".text-link");
    const planner = example.querySelector(".writing-days");
    const range = planner.querySelector("input");
    const rows = example.querySelectorAll(".comparison > div");
    const steps = [
      {
        title: "每周字数",
        labels: ["目标", "本周"],
        values: [3500, 2100],
        text: explanation.textContent,
        link: link.innerHTML,
      },
      {
        title: "写作天数",
        labels: ["计划", "实际"],
        values: [5, 3],
        text: "原计划写 5 天，每天 700 字。翻看记录，实际只写了 3 天，平均每天仍写了 700 字。那两天遇到了什么？",
        link: '读懂溯源、相关与假设 <span aria-hidden="true">→</span>',
      },
    ];
    function forecast() {
      const days = range.valueAsNumber;
      const daily = Math.ceil(3500 / days);
      const rounded = 3500 % days !== 0;
      const diff = Math.abs(daily - 700);
      const change =
        diff === 0
          ? "和原计划一样"
          : "比原计划每天" + (daily > 700 ? "多" : "少") + "写 " + diff + " 字";
      planner.querySelector("output").value = days + " 天";
      return {
        title: "每天需要写的字数",
        labels: ["原计划", "新计划"],
        values: [700, daily],
        text: `下周写 ${days} 天，要完成 3,500 字，每天写 ${daily.toLocaleString("zh-CN")} 字就够了，${change}。${rounded ? "每日字数已向上取整。" : ""}`,
        link: '读懂逆向、演绎与归纳 <span aria-hidden="true">→</span>',
      };
    }
    function showStep(step) {
      example.querySelector(".example-title span").textContent = step.title;
      rows.forEach((row, j) => {
        row.querySelector("span").textContent = step.labels[j];
        row.querySelector("b").textContent = step.values[j].toLocaleString("zh-CN");
        const ratio = step.values[j] / Math.max(...step.values);
        row.querySelector("i").style.setProperty("--width", ratio * 100 + "%");
      });
      explanation.textContent = step.text;
      link.innerHTML = step.link;
    }
    range.addEventListener("input", () => showStep(forecast()));
    explanation.setAttribute("aria-live", "polite");
    const questions = [...document.querySelectorAll(".question")].map((a, i) => {
      const button = document.createElement("button");
      button.className = a.className;
      button.innerHTML = a.innerHTML;
      button.setAttribute("aria-pressed", String(i === 0));
      button.addEventListener("click", () => {
        questions.forEach((q) => q.setAttribute("aria-pressed", String(q === button)));
        planner.hidden = i !== 2;
        showStep(i === 2 ? forecast() : steps[i]);
        link.href = a.href;
      });
      a.replaceWith(button);
      return button;
    });
  }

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
