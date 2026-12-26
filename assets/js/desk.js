/* 文件链接就是页面锚点。手机、键盘、浏览器前进/后退均可用。 */
(() => {
  "use strict";
  const one = (s) => document.querySelector(s);
  const frame = one(".window"),
    bar = one(".titlebar"),
    content = one(".window-content");
  const launch = one(".launch"),
    menu = one(".start-menu"),
    task = one(".active-file");
  const max = one(".maximize");
  const apps = [...document.querySelectorAll("[data-app]")];
  let drag = null,
    active = "home",
    minimized = false;
  const compact = matchMedia("(max-width: 760px), (max-height: 520px)");
  document.body.classList.add("booted");

  function toggleMenu(value) {
    menu.hidden = !value;
    launch.setAttribute("aria-expanded", String(value));
    if (value) menu.querySelector("a").focus({ preventScroll: true });
  }
  function recenter() {
    frame.style.removeProperty("left");
    frame.style.removeProperty("top");
  }
  function fullscreen(value) {
    frame.classList.toggle("expanded", value);
    max.title = value ? "还原窗口" : "最大化";
    max.setAttribute("aria-label", max.title);
    recenter();
  }
  function hideWindow(close) {
    minimized = true;
    frame.hidden = true;
    task.hidden = close;
    task.setAttribute("aria-pressed", "false");
    if (close) {
      fullscreen(false);
      history.replaceState(null, "", "#desktop");
      one(".desktop-icons a").focus({ preventScroll: true });
    } else task.focus({ preventScroll: true });
  }
  function show(hash, focus = false, restore = false) {
    toggleMenu(false);
    if (hash === "desktop") {
      hideWindow(true);
      return;
    }
    const section = document.getElementById(hash)?.closest("[data-app]");
    const next = section || apps.find((item) => item.dataset.app === hash) || apps[0];
    const key = next.dataset.app;
    if (active !== key) recenter();
    active = key;
    minimized = false;
    frame.hidden = false;
    task.hidden = false;
    const file = next.dataset.filename;
    for (const el of apps) el.hidden = el !== next;
    frame.classList.toggle("file", key !== "home");
    for (const el of [one(".win-label"), task]) {
      el.querySelector("use").setAttribute("href", "#pixel-" + next.dataset.icon);
      el.querySelector("span").textContent = file;
    }
    one(".directory b").textContent = file;
    task.setAttribute("aria-pressed", "true");
    one(".statusbar span").textContent = key === "home" ? "欢迎来到我的桌面" : file;
    document.querySelectorAll(".shortcut").forEach((a) => {
      if (a.hash === "#" + key) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    if (!restore) {
      const inner = document.getElementById(hash);
      content.scrollTop = 0;
      if (inner && inner !== next && next.contains(inner)) {
        const target = inner.getBoundingClientRect().top - content.getBoundingClientRect().top - 16;
        content.scrollTop = Math.max(0, target);
      }
    }
    if (focus) content.focus({ preventScroll: true });
  }
  function navigate(id, focus = true) {
    if (location.hash !== "#" + id) history.pushState(null, "", "#" + id);
    show(id, focus);
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href^='#']");
    if (a && !e.altKey && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
      e.preventDefault();
      navigate(a.hash.slice(1));
      return;
    }
    if (!menu.contains(e.target) && !launch.contains(e.target)) toggleMenu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!menu.hidden) {
        toggleMenu(false);
        launch.focus();
      } else if (!frame.hidden) hideWindow(true);
    }
  });
  window.addEventListener("popstate", () => show(location.hash.slice(1)));
  one(".dismiss").addEventListener("click", () => hideWindow(true));
  one(".minimize").addEventListener("click", () => hideWindow(false));
  max.addEventListener("click", () => fullscreen(!frame.classList.contains("expanded")));
  bar.addEventListener("dblclick", (e) => {
    if (!compact.matches && !e.target.closest("button")) max.click();
  });
  task.addEventListener("click", () =>
    minimized ? show(location.hash.slice(1), true, true) : hideWindow(false),
  );
  launch.addEventListener("click", () => toggleMenu(menu.hidden));
  bar.addEventListener("pointerdown", (e) => {
    if (
      e.target.closest("button") ||
      compact.matches ||
      frame.classList.contains("expanded") ||
      e.button !== 0 ||
      !e.isPrimary
    )
      return;
    const r = frame.getBoundingClientRect();
    drag = { dx: e.clientX - r.left, dy: e.clientY - r.top };
    bar.setPointerCapture(e.pointerId);
  });
  bar.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const x = Math.max(0, Math.min(e.clientX - drag.dx, innerWidth - frame.offsetWidth));
    const y = Math.max(
      0,
      Math.min(e.clientY - drag.dy, one(".taskbar").offsetTop - frame.offsetHeight),
    );
    frame.style.left = x + frame.offsetWidth / 2 + "px";
    frame.style.top = y + frame.offsetHeight / 2 + "px";
  });
  bar.addEventListener("lostpointercapture", () => {
    drag = null;
  });
  window.addEventListener("resize", recenter);
  compact.addEventListener("change", () => fullscreen(false));
  function tick() {
    const now = new Date();
    one(".clock").textContent = now.toLocaleTimeString("zh-CN", {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
    one(".clock").title = now.toLocaleDateString("zh-CN");
    setTimeout(tick, 60000 - now.getSeconds() * 1000);
  }
  tick();
  show(location.hash.slice(1));
})();
