import { each, external, generated } from "./content.mjs";
const deviceSwitch = () => `<div class="devices" role="group" aria-label="预览尺寸">
  <button type="button" data-size="wide" aria-pressed="true"><svg aria-hidden="true" viewBox="0 0 22 22"><rect x="1.5" y="3" width="19" height="13" rx="1.6"/><path d="M11 16v3m-5 0h10"/></svg>电脑</button>
  <button type="button" data-size="mobile" aria-pressed="false"><svg aria-hidden="true" viewBox="0 0 22 22"><rect x="5" y="1" width="12" height="20" rx="2"/><path d="M9 18h4"/></svg>手机</button>
</div>`;
const bookmark = (
  key,
  title,
) => `<button class="pick" type="button" data-pick="${key}" aria-label="选中${title}" title="选为首选" aria-pressed="false" hidden>
  <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 3.5h12v17L12 16l-6 4.5z"/></svg><span>首选</span>
</button>`;

export function compare({ author: a, editions, site }) {
  const versions = ["dawn", "lab", "ink", "desk"].map((key, i) => ({
    ...editions[key],
    key,
    url: `styles/${key}.html`,
    letter: "ABCD"[i],
  }));
  const options = versions.concat({
    key: "original",
    url: "index.html",
    title: "原版",
    letter: "",
  });
  return `<!doctype html>
${generated}
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="robots" content="noindex">
  <title>${a.name} · 个人网站选稿</title>
  <link rel="icon" href="${site.icon}" type="image/svg+xml">
  <link rel="stylesheet" href="assets/css/compare.css">
</head>
<body>
  <main class="overview">
    <header>
      <div class="heading"><h1>${a.name}的个人网站</h1><span>风格对比</span></div>
      ${deviceSwitch()}
      <a class="original" data-view="original" href="index.html">查看原版 <span aria-hidden="true">→</span></a>
    </header>
    <div class="gallery">
      ${each(
        versions,
        (e) => `<article data-choice="${e.key}">
        <a class="preview" data-view="${e.key}" href="${e.url}" aria-label="打开 ${e.letter} · ${e.title}">
          <div class="screen"><iframe tabindex="-1" title="${e.title}首屏" aria-hidden="true" inert src="${e.url}?thumb"></iframe></div>
        </a>
        <div class="caption">
          <a data-view="${e.key}" href="${e.url}"><strong>${e.letter}</strong><h2>${e.title}</h2></a>
          <p>${e.description}</p>
          ${bookmark(e.key, e.title)}
          <a class="external" href="${e.url}" ${external} aria-label="单独打开${e.title}" title="单独打开">↗</a>
        </div>
      </article>`,
      )}
    </div>
    <footer><span>点画面试用，点书签标记首选。选择仅保存在当前浏览器。</span>
      <a href="data/content.json" ${external}>查看内容数据 ↗</a></footer>
  </main>
  <section class="viewer" hidden aria-label="单独预览">
    <header>
      <button type="button" class="back">← <span>全部方案</span></button>
      <nav aria-label="切换版本">${each(options, (e) => `<a href="${e.url}" data-view="${e.key}" data-name="${e.title}" aria-label="${e.title}">${e.letter ? `<b>${e.letter}</b><span>${e.title}</span>` : e.title}</a>`)}</nav>
      ${deviceSwitch()}
      ${bookmark("", "当前方案")}
      <a class="standalone" href="index.html" ${external} aria-label="单独打开" title="单独打开"><span>单独打开</span> ↗</a>
    </header>
    <div class="stage"><div class="live"><iframe title="浏览完整网站"></iframe></div></div>
  </section>
  <div class="feedback" aria-live="polite" role="status"></div>
  <script src="assets/js/compare.js"></script>
</body>
</html>`;
}
