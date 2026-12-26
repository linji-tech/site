/* 四幅缩略图直接显示最新生成的页面，避免编辑后还得重新截图。 */
(() => {
  "use strict";
  const one = (s) => document.querySelector(s),
    all = (s) => [...document.querySelectorAll(s)];
  const gallery = one(".overview"),
    viewer = one(".viewer"),
    display = one(".live iframe");
  const tabs = all(".viewer [data-view]");
  const keyName = "linji.site.preferred";
  let choice = "",
    view = "",
    mobile = false,
    position = 0,
    timer;
  try {
    choice = localStorage.getItem(keyName) || "";
  } catch {}
  const option = (key) => tabs.find((a) => a.dataset.view === key);
  function reflect() {
    all(".pick").forEach((button) => {
      const key = button.dataset.pick;
      const chosen = key === choice;
      button.hidden = !key || key === "original";
      button.setAttribute("aria-pressed", String(chosen));
      button.setAttribute(
        "aria-label",
        (chosen ? "取消首选" : "选为首选 ") + (option(key)?.dataset.name || ""),
      );
      button.title = chosen ? "取消首选" : "标记首选，仅在此浏览器中保存";
      button.querySelector("span").textContent = chosen ? "已选" : "首选";
    });
  }
  function mark(key) {
    choice = choice === key ? "" : key;
    let message = choice ? "已选「" + option(choice).dataset.name + "」" : "已取消首选";
    try {
      localStorage.setItem(keyName, choice);
    } catch {
      message += "，仅本次预览有效";
    }
    reflect();
    one(".feedback").textContent = message;
    clearTimeout(timer);
    timer = setTimeout(() => {
      one(".feedback").textContent = "";
    }, 1900);
  }
  function fit() {
    if (!view) {
      for (const box of all(".screen")) {
        const frame = box.querySelector("iframe");
        const scale = box.getBoundingClientRect().width / (mobile ? 390 : 1440);
        frame.style.transform = "scale(" + scale + ")";
      }
    } else {
      const stage = one(".stage"),
        live = one(".live");
      const w = stage.clientWidth,
        h = stage.clientHeight;
      // 大屏自然宽度阅读，窄屏可通过切换预览另一类设备。
      const width = mobile ? 390 : w < 960 ? 1440 : w;
      const height = mobile ? 844 : w < 960 ? 900 : h;
      const scale = mobile
        ? Math.min(1, (w - 24) / width, (h - 20) / height)
        : Math.min(1, w / width);
      live.style.width = width * scale + "px";
      live.style.height = height * scale + "px";
      display.width = width;
      display.height = height;
      display.style.transform = "scale(" + scale + ")";
    }
  }
  function size(phone) {
    mobile = phone;
    document.body.classList.toggle("mobile", mobile);
    all("[data-size]").forEach((b) =>
      b.setAttribute("aria-pressed", String((b.dataset.size === "mobile") === mobile)),
    );
    fit();
  }
  function load() {
    const tab = option(location.hash.slice(1));
    if (tab) {
      if (!view) position = scrollY;
      view = tab.dataset.view;
      viewer.hidden = false;
      gallery.hidden = true;
      tabs.forEach((a) =>
        a === tab ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"),
      );
      const path = tab.getAttribute("href");
      one(".standalone").href = path;
      display.title = tab.dataset.name + " · 交互预览";
      display.src = path;
      one(".viewer .pick").dataset.pick = view;
      document.title = display.title;
      window.scrollTo(0, 0);
    } else {
      const old = view;
      view = "";
      viewer.hidden = true;
      gallery.hidden = false;
      display.removeAttribute("src");
      document.title = one("h1").textContent + " · 风格对比";
      if (old) {
        window.scrollTo(0, position);
        const focus = one('.overview [data-view="' + old + '"]');
        focus?.focus({ preventScroll: true });
      }
    }
    reflect();
    fit();
  }
  function go(key) {
    if (view === key) return;
    const url = location.pathname.split("/").pop() + location.search + (key ? "#" + key : "");
    if (!view) history.pushState(null, "", url);
    else history.replaceState(null, "", url);
    load();
  }
  all("a[data-view]").forEach((a) =>
    a.addEventListener("click", (e) => {
      if (e.ctrlKey || e.shiftKey || e.altKey || e.metaKey) return;
      e.preventDefault();
      go(a.dataset.view);
    }),
  );
  all(".pick").forEach((b) => b.addEventListener("click", () => mark(b.dataset.pick)));
  all("[data-size]").forEach((b) =>
    b.addEventListener("click", () => size(b.dataset.size === "mobile")),
  );
  one(".back").addEventListener("click", () => go(""));
  addEventListener("keydown", (e) => {
    if (!view || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
    if (e.key === "Escape") go("");
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      const next =
        (tabs.indexOf(option(view)) + (e.key === "ArrowLeft" ? -1 : 1) + tabs.length) % tabs.length;
      go(tabs[next].dataset.view);
    }
  });
  addEventListener("popstate", load);
  addEventListener("resize", fit);
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(fit);
    for (const node of all(".screen, .stage")) observer.observe(node);
  }
  size(innerWidth < 660);
  load();
})();
