/* 各站共用正文与可操作的阅读组件，版面顺序、开场和导航由各自模板决定。 */
import {
  each,
  paragraphs,
  serial,
  slug,
  names,
  articleRows,
  external,
  planner,
  planPrompt,
  generated,
  contactDialog,
} from "./content.mjs";

const colors = { dawn: "#faf7ef", lab: "#080b11", ink: "#f3e8d3", desk: "#1293eb" };
export function page(d, key, body) {
  const e = d.editions[key];
  return `<!doctype html>
${generated}
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${key === "desk" ? e.title : d.author.name + " · " + e.title}</title>
  <meta name="description" content="${e.intro}">
  <meta name="author" content="${d.author.name}">
  <meta name="robots" content="noindex">
  <meta name="theme-color" content="${colors[key]}">
  <link rel="icon" type="image/svg+xml" href="../${d.site.icon}">
  ${e.image ? `<link rel="preload" as="image" href="../${e.image}">` : ""}
  <link rel="stylesheet" href="../assets/css/reading.css">
  <link rel="stylesheet" href="../assets/css/${key}.css">
</head>
<body class="${key}" id="top">
  <a class="skip" href="#main">跳到正文</a>
  ${body}
  ${contactDialog(d)}
  <script src="../assets/js/interactive.js"></script>
  <script src="../assets/js/reading.js"></script>
  ${key === "lab" || key === "desk" ? `<script src="../assets/js/${key}.js"></script>` : ""}
</body>
</html>`;
}

export const arrow = `<svg class="arr" width="22" height="14" aria-hidden="true" viewBox="0 0 22 14" stroke="currentColor" stroke-width="1.5" fill="none"><path d="M0 7h20m-6-6 6 6-6 6"/></svg>`;
export const mail = `<svg width="18" height="18" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M2 5h20v14H2z M2 5l10 8L22 5"/></svg>`;
export const contact = (label = "联系我") =>
  `<a class="contact-link" href="#contact">${mail}${label}</a>`;
export const links = (items) => each(items, ([id, label]) => `<a href="#${id}">${label}</a>`);
export const avatar = (a) =>
  `<img class="portrait" src="../${a.avatar}" width="180" height="180" alt="${a.name}的线描头像" loading="lazy">`;

export const timeRange = (m) => {
  const [h, min] = m.start.split(":").map(Number);
  const end = h * 60 + min + m.minutes;
  const pad = (v) => String(v).padStart(2, "0");
  return `${m.start} – ${pad(Math.floor(end / 60) % 24)}:${pad(end % 60)}`;
};

const list = (rows) =>
  `<dl class="notes">${each(rows, (r) => `<div><dt>${r.title}</dt><dd>${r.text}</dd></div>`)}</dl>`;
export const fold = (title, body, css = "") =>
  `<details class="fold ${css}"><summary>${title}</summary><div class="fold-body">${body}</div></details>`;

export function record(d) {
  const r = d.about;
  return `<aside class="record" id="records"><h3>${r.recordHeading} <small>截至 ${r.recordsThrough}</small></h3>
    <dl>${each(r.records, (s) => `<div><dt>${s.label}</dt><dd>${s.value}<small>${s.unit}</small></dd></div>`)}</dl>
    <p>${r.recordNote}</p>
  </aside>`;
}

export function roles(d) {
  const x = d.about;
  return fold(x.rolesHeading, `<p>${x.rolesIntro}</p>${list(x.roles)}`);
}

export function years(d, tabs = false) {
  return `<div class="chronicle${tabs ? " turn-pages" : ""}">
    ${
      tabs
        ? `<div class="years" role="group" aria-label="选择年份" hidden>
      ${each(d.timeline, (row, i) => `<button type="button" aria-controls="year-${i}" aria-pressed="${i === 0}">${row.year}</button>`)}
    </div>`
        : ""
    }
    <ol class="timeline">
      ${each(
        d.timeline,
        (row, i) => `<li id="year-${i}"><span class="date">${row.year}</span>
        <div><h3>${row.title}</h3>${paragraphs(row.paragraphs)}</div></li>`,
      )}
    </ol>
  </div>`;
}

export function profile(d, tabs = false) {
  return `<div class="profile-block">
    <div class="bio">${avatar(d.author)}<div><p>${d.author.bio}</p><p>${d.about.timelineIntro}</p></div></div>
    ${years(d, tabs)}
    ${roles(d)}
    ${record(d)}
  </div>`;
}

export function volume({ book: b, thinking: t, author: a }) {
  return `<div class="volume">
    <div class="cover"><img src="../${b.cover}" alt="《${b.title}》封面" loading="lazy" width="800" height="800"></div>
    <div class="binding">
      <p class="imprint">${a.name} 著 &nbsp; / &nbsp; ${b.publisher} &nbsp; / &nbsp; ${b.date}</p>
      <h3>《${b.title}》</h3><p class="book-sub">${b.subtitle}</p>
      <p>${b.writingStory}</p>
      <div class="actions">
        <a class="primary" href="#thinking">阅读九种思维 ${arrow}</a>
        <a class="text-link" href="${b.url}" ${external}>京东查看 ↗</a>
      </div>
    </div>
  </div>
  <div class="book-notes">
    ${fold(
      "内容与目录",
      `<p class="imprint">${b.format} &nbsp; / &nbsp; ISBN ${b.isbn}</p><h4>${b.contentsHeading}</h4>
       ${paragraphs(b.contents)}
       <nav class="contents" aria-label="著作目录">${each(
         t.groups,
         (g, i) => `<a href="#${slug(g)}">
         <span>${serial(i)}</span> <strong>${g.title}</strong><span>${names(g)}</span>${arrow}</a>`,
       )}</nav>`,
    )}
    ${fold(b.decisionsHeading, `<p>${b.decisionsIntro}</p>${list(b.decisions)}`)}
    ${fold(b.readersHeading, `<p>${b.readersIntro}</p>${list(b.readers)}<p>${b.note}</p>`)}
  </div>`;
}

export function methods({ thinking: t }) {
  return `<div class="methods">
    ${each(
      t.groups,
      (g, i) => `<section class="method" id="${slug(g)}">
      <div class="method-head"><small>${g.code}</small><h3>${g.title}</h3><p>${g.summary}</p></div>
      <div class="method-list">
        ${each(g.items, (r, j) => fold(`<span class="order">${serial(i * 3 + j)}</span><strong>${r.title}</strong><span class="query">${r.question}</span>`, `<p>${r.text}</p>`, "method-item"))}
      </div>
    </section>`,
    )}
    ${fold(t.practiceHeading, `<p>${t.practiceIntro}</p>${list(t.groups.map((g) => g.practice))}`, "practice")}
  </div>`;
}

export const exercise = (d) => `<div class="exercise" id="plan">
  <h3>试算一周的写作计划</h3><p>${planPrompt(d.example)}</p>${planner(d)}
  </div>`;

export function writing(d) {
  const { articles, writing: w } = d;
  const tags = [...new Set(articles.map((a) => a.tag))];
  return `<div class="anthology">
    <div class="post-tools"><p>${w.intro}</p>
      ${
        tags.length > 1
          ? `<div class="tags" role="group" aria-label="按主题选读" hidden>
        <button type="button" aria-pressed="true" data-filter="">全部</button>
        ${each(tags, (t) => `<button type="button" aria-pressed="false" data-filter="${t}">${t}</button>`)}
      </div>`
          : ""
      }
    </div>
    ${articleRows(articles)}
    ${fold(w.whyHeading, `${paragraphs(w.why)}<p>${w.note}</p>`, "why-write")}
  </div>`;
}

export function footer(d) {
  return `<footer id="contact" class="foot"><div class="wrap">
    <div><h2>${d.writing.followHeading}</h2><p>${d.writing.followIntro}</p></div>
    ${contact("公众号留言")}
    <div class="colophon"><span>© <span data-year></span> ${d.author.name} &nbsp; ${d.author.nameLatin}</span>
      <a href="#top">回到页首 ↑</a></div>
  </div></footer>`;
}
