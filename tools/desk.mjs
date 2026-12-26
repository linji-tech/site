import { each, external } from "./content.mjs";
import { page, volume, profile, methods, writing, exercise, timeRange } from "./reading.mjs";
import { symbols, pixel, pixelPortrait } from "./pixels.mjs";

const shortcut = (id, label, css = "shortcut", icon = id) =>
  `<a class="${css}" href="#${id}">${pixel(icon)}<span>${label}</span></a>`;
function welcome({ author: a, editions: { desk: e } }) {
  return `<div class="desktop-welcome">
    <div class="photo">${pixelPortrait(a.name)}</div>
    <div class="hello"><h1>${e.headline.join("")}</h1>
      <p class="role-line">${a.byline}</p>
      <p>${e.intro}</p>
    </div>
  </div>
  <div class="folder-links">
    ${shortcut("story", "我的经历", "retro-btn")}
    ${shortcut("book", "我的书", "retro-btn")}
    ${shortcut("writing", "读文章", "retro-btn")}
  </div>`;
}

function memo({ moment: m }) {
  return `<div class="memo-page">
    <p>${m.date} &nbsp; · &nbsp; ${timeRange(m)}</p>
    <h2>${m.reading}</h2><p>${m.description}</p>
    <dl><div><dt>阅读时长</dt><dd>${m.minutes} 分钟</dd></div><div><dt>当时的感受</dt><dd>${m.feeling}</dd></div></dl>
    <a class="text-link" href="${m.source}" ${external}>查看原始记录 ↗</a>
  </div>`;
}

export function desk(d) {
  const {
    author: a,
    moment: m,
    editions: { desk: e },
  } = d;
  const apps = [
    ["home", "自我介绍", "自我介绍.txt", welcome(d)],
    ["story", "我的经历", "我的经历", `<h2>${d.about.title}</h2>${profile(d)}`],
    ["book", "我的书", `《${d.book.title}》`, volume(d)],
    [
      "thinking",
      "九种思维",
      "九种思维",
      `<h2>${d.thinking.title}</h2><p>${d.home.frameworkIntro}</p>
      ${shortcut("plan", "试算写作计划", "retro-btn")}${methods(d)}`,
    ],
    ["writing", "精选文章", "精选文章", `<h2>${d.writing.title}</h2>${writing(d)}`],
    ["plan", "写作试算", "写作计划计算器", exercise(d)],
    [
      "contact",
      "联系我",
      "联系我",
      `<div class="letter">${pixel("contact")}<h2>${d.writing.followHeading}</h2>
      <p>${a.contact}</p>
      <button class="retro-btn" data-copy="${a.account}" type="button">复制公众号名称</button>
      <span role="status" class="copy-result"></span></div>`,
    ],
    ["memo", "晨读便签", "清晨记录.txt", memo(d), "sun"],
  ];
  return page(
    d,
    "desk",
    `${symbols}
  <div class="sky" aria-hidden="true"><img src="../${e.image}" width="1672" height="941" alt="" fetchpriority="high"></div>
  <nav class="desktop-icons" aria-label="桌面文件">
    ${each(apps.slice(0, 7), ([id, label]) => shortcut(id, label))}
  </nav>
  <a class="memo" href="#memo" aria-label="打开晨读便签">
    <span class="pin" aria-hidden="true"></span>
    <time datetime="${m.date}">${m.date.replaceAll("-", ".")}</time>
    <strong>${m.start}</strong>
    <span>${m.reading}</span>
    <small>${m.minutes} 分钟 · ${m.feeling}</small>
  </a>
  <main class="window" id="main">
    <div class="titlebar">
      <div class="win-label">${pixel("home")}<span>${apps[0][2]}</span></div>
      <div class="tools">
        <button class="minimize" aria-label="最小化" title="最小化"><span></span></button>
        <button class="maximize" aria-label="最大化" title="最大化"><span></span></button>
        <button class="dismiss" aria-label="关闭窗口" title="关闭窗口"><span></span></button>
      </div>
    </div>
    <div class="directory">
      <a class="home-link" href="#home">← 自我介绍</a>
      <span>${e.title} &nbsp;/&nbsp; <b></b></span>
    </div>
    <div class="window-content" tabindex="0" aria-label="文件正文">
      ${each(
        apps,
        ([
          id,
          label,
          title,
          body,
          icon,
        ]) => `<section id="${id === "plan" ? "calculator" : id}" data-app="${id}"
        data-icon="${icon || id}" data-filename="${title}" aria-label="${label}">${body}</section>`,
      )}
    </div>
    <div class="statusbar"><span aria-live="polite">${e.title}</span><span>${a.nameLatin.toUpperCase()} &nbsp; / &nbsp; LINJI.TECH</span></div>
  </main>
  <nav class="start-menu" aria-label="开始菜单" hidden>
    <strong>${e.title}</strong>
    ${each(apps, ([id, label, , , icon]) => shortcut(id, label, "launcher", icon || id))}
  </nav>
  <footer class="taskbar">
    <button class="launch" type="button" aria-expanded="false">${pixel("sun")} 开始</button>
    <button class="active-file" type="button" aria-label="切换窗口显示" title="最小化或还原">
      ${pixel("home")}<span>${apps[0][2]}</span>
    </button>
    <a class="tray" href="#contact" aria-label="联系我" title="联系我">${pixel("contact")}</a>
    <time class="clock" aria-label="本地时间"></time>
  </footer>`,
  );
}
