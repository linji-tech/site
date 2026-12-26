/* 原版和候选站共用。只读取页面中的公开数据，无第三方请求。 */
(() => {
  "use strict";

  document.querySelectorAll("[data-year], #year").forEach((node) => {
    node.textContent = new Date().getFullYear();
  });

  const dialog = document.querySelector(".contact-dialog");
  if (dialog?.showModal) {
    document.querySelectorAll(".contact-link").forEach((link) => {
      link.addEventListener("click", (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        dialog.querySelector(".copy-result").textContent = "";
        dialog.showModal();
      });
    });
    dialog.addEventListener("click", (e) => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        dialog.close();
    });
  }

  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const text = button.dataset.copy;
      const result = button.nextElementSibling;
      try {
        await navigator.clipboard.writeText(text);
        result.textContent = `已复制「${text}」`;
      } catch {
        result.textContent = `请手动复制「${text}」`;
      }
    });
  });

  for (const panel of document.querySelectorAll("[data-planner]")) {
    const { goal, actual, plannedDays, actualDays } = panel.dataset;
    const plannedDaily = Math.ceil(goal / plannedDays);
    const actualDaily = Math.round(actual / actualDays);
    const find = (selector) => panel.querySelector(selector);
    const range = find("input");
    const more = find(".plan-more");
    const fmt = (n) => Number(n).toLocaleString("zh-CN");
    const questions = [...panel.querySelectorAll(".question")];
    const buttons = questions.map((a, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "question";
      button.append(...a.cloneNode(true).childNodes);
      button.addEventListener("click", () => show(i));
      a.replaceWith(button);
      return button;
    });

    function show(step) {
      const days = range.valueAsNumber;
      const daily = Math.ceil(goal / days);
      const values = [
        [goal, actual],
        [plannedDays, actualDays],
        [plannedDaily, daily],
      ][step];
      const { caption, left, right, detail } = questions[step].dataset;
      const diff = daily - plannedDaily;
      const change = diff
        ? `比原计划每天${diff > 0 ? "多" : "少"}写 ${fmt(Math.abs(diff))} 字`
        : "和原计划一样";
      const rounding = goal % days ? "每日字数已向上取整。" : "";
      const tokens = {
        goal,
        actual,
        gap: goal - actual,
        days,
        daily,
        actualDays,
        plannedDays,
        actualDaily,
        plannedDaily,
      };
      buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === step)));
      find(".example-title span").textContent = caption;
      panel.querySelectorAll(".comparison > div").forEach((row, i) => {
        row.querySelector("span").textContent = [left, right][i];
        row.querySelector("b").textContent = fmt(values[i]);
        row
          .querySelector("i")
          .style.setProperty("--width", (values[i] / Math.max(...values)) * 100 + "%");
      });
      find(".writing-days").hidden = step !== 2;
      find("output").value = days + " 天";
      find(".explanation").textContent = detail.replace(/\{(\w+)\}/g, (_, key) =>
        key === "change" ? change : key === "rounding" ? rounding : fmt(tokens[key]),
      );
      const parts = questions[step].querySelector("small").textContent.split(" · ");
      more.textContent = `读懂${parts[0]}、${parts[1]}与${parts[2]} →`;
      more.setAttribute("href", questions[step].getAttribute("href"));
    }
    range.addEventListener("input", () => show(2));
    show(0);
  }
})();
