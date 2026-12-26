import { existsSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const root = fileURLToPath(new URL("../", import.meta.url));
export const serial = (i) => String(i + 1).padStart(2, "0");
export const each = (array, fn) => array.map(fn).join("");
export const paragraphs = (parts) => each(parts, (text) => `<p>${text}</p>`);
export const generated =
  "<!-- 页面由 data/content.json 生成。请修改数据后运行 node tools/build.mjs。 -->";
export const external = 'target="_blank" rel="noopener noreferrer"';
export const slug = (group) => group.code.toLowerCase();
export const names = (group, short = false) =>
  group.items.map((x) => (short ? x.title.replace(/思维$/, "") : x.title)).join(" · ");

const required = (condition, where) => {
  if (!condition) throw new Error(`请检查 data/content.json 中的 ${where}`);
};
const string = (value) => typeof value === "string" && value.trim().length > 0;
const list = (items) => Array.isArray(items) && items.length > 0;
const lines = (items) => list(items) && items.every(string);

function web(value, where) {
  let ok = false;
  try {
    ok = string(value) && /^https?:\/\/\S+$/i.test(value) && !!new URL(value).hostname;
  } catch {
    /* 用字段在文件中的位置提示用户。 */
  }
  required(ok, where + "，请填写完整的 http(s) 链接");
}

export function validate(data) {
  const {
    author,
    articles,
    timeline,
    about,
    book,
    writing,
    thinking,
    home,
    example,
    site,
    moment,
    editions,
  } = data;
  function textFields(key, fields) {
    for (const field of fields.split(" ")) required(string(data[key]?.[field]), key + "." + field);
  }
  textFields("author", "name nameLatin account avatar bio intro contact motto byline");
  textFields(
    "about",
    "title rolesHeading rolesIntro timelineIntro recordHeading recordsThrough recordNote",
  );
  textFields(
    "book",
    "title subtitle cover publisher date format isbn topics intro summary writingStory contentsHeading decisionsHeading decisionsIntro readersHeading readersIntro note",
  );
  textFields(
    "writing",
    "title intro selectedTitle selectedIntro whyHeading note topicHeading topicIntro followHeading followIntro",
  );
  textFields(
    "home",
    "greeting intro frameworkTitle frameworkQuestion frameworkIntro bookIntro horse articleHeading",
  );
  textFields("thinking", "title formula meaning practiceHeading practiceIntro");
  textFields("example", "title question sliderLabel");
  textFields("site", "url icon error");
  textFields("moment", "date start reading description feeling");
  required(
    /^\d{4}-\d{2}-\d{2}$/.test(moment.date) &&
      /^([01]\d|2[0-3]):[0-5]\d$/.test(moment.start) &&
      Number.isInteger(moment.minutes) &&
      moment.minutes > 0,
    "moment 的日期、开始时间和分钟数",
  );
  required(Array.isArray(articles), "articles");
  articles.forEach((item, i) => {
    const ref = `articles 第 ${i + 1} 条`;
    required(
      item && [item.title, item.summary, item.tag].every(string),
      ref + "的 title、summary、tag",
    );
    if ("url" in item) web(item.url, ref + " url");
    required(
      item.url ? !("paragraphs" in item) : lines(item.paragraphs),
      ref + "，请在 url 和 paragraphs 中选一项",
    );
  });
  required(list(timeline), "timeline");
  timeline.forEach((entry, i) =>
    required(
      string(entry?.year) && string(entry.title) && lines(entry.paragraphs),
      `timeline 第 ${i + 1} 条的 year、title、paragraphs`,
    ),
  );
  for (const [where, items] of Object.entries({
    "about.roles": about.roles,
    "book.decisions": book.decisions,
    "book.readers": book.readers,
    "book.more": book.more,
    "thinking.ladder": thinking.ladder,
  }))
    required(list(items) && items.every((x) => string(x?.title) && string(x.text)), where);
  required(
    list(about.records) &&
      about.records.every((x) => Number.isFinite(x?.value) && string(x.label) && string(x.unit)),
    "about.records",
  );
  required(
    lines(book.contents) && lines(writing.why) && lines(writing.reasons) && lines(thinking.intro),
    "book.contents、writing.why、writing.reasons、thinking.intro",
  );
  required(
    list(writing.topics) && writing.topics.every((x) => string(x?.title) && string(x.english)),
    "writing.topics",
  );
  required(
    list(thinking.groups) && thinking.groups.map((item) => item.code).join() === "GAP,ORS,BDI",
    "thinking.groups 的 GAP / ORS / BDI 顺序",
  );
  for (const group of thinking.groups) {
    required(
      [
        group.title,
        group.english,
        group.toc,
        group.summary,
        group.practice?.text,
        group.practice?.title,
      ].every(string),
      group.code,
    );
    required(
      list(group.items) &&
        group.items.length === 3 &&
        group.items.every((item) =>
          [item.title, item.english, item.text, item.question].every(string),
        ),
      `${group.code} 的三种思维及问题`,
    );
  }
  required(
    list(example.steps) &&
      example.steps.length === 3 &&
      example.steps.every(
        (s) => lines(s.labels) && s.labels.length === 2 && string(s.title) && string(s.text),
      ),
    "example.steps",
  );
  const { goal, actual, actualDays, plannedDays, nextDays } = example;
  required(
    [actualDays, plannedDays, nextDays].every((n) => Number.isInteger(n) && n >= 1 && n <= 7),
    "example 中的天数（1–7）",
  );
  required(
    [goal, actual].every(Number.isSafeInteger) && goal > actual && actual > 0,
    "example，差距示例需满足目标字数 > 实际字数 > 0",
  );
  web(site.url, "site.url");
  web(book.url, "book.url");
  web(moment.source, "moment.source");
  required(site.url.endsWith("/"), "site.url，网址末尾需保留 /");
  const pages = ["index", "about", "thinking", "book", "writing"];
  required(
    pages.every((k) =>
      ["label", "description", "share", "type"].every((name) => string(site.pages?.[k]?.[name])),
    ) && Object.keys(site.pages).every((k) => pages.includes(k)),
    "site.pages",
  );
  const keys = ["dawn", "lab", "ink", "desk"];
  required(
    keys.every(
      (k) =>
        editions?.[k] &&
        [editions[k].title, editions[k].intro, editions[k].description].every(string) &&
        lines(editions[k].headline) &&
        (k === "lab" || string(editions[k].image)),
    ) && Object.keys(editions).length === keys.length,
    "editions",
  );
  for (const path of [
    author.avatar,
    book.cover,
    home.horse,
    site.icon,
    ...Object.values(editions)
      .map((s) => s.image)
      .filter(Boolean),
  ]) {
    required(
      /^assets\/(?!.*\.\.)[^\\?#]+$/.test(path) &&
        existsSync(root + path) &&
        statSync(root + path).isFile(),
      `图片地址 ${path}`,
    );
  }
}

// 只允许纯文本。正文中的尖括号、引号、& 不会作为 HTML 执行。
const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export function escapeData(value) {
  if (typeof value === "string") return value.replace(/[&<>"']/g, (ch) => entities[ch]);
  if (Array.isArray(value)) return value.map(escapeData);
  if (typeof value === "object" && value !== null)
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, escapeData(v)]));
  return value;
}

export function planPrompt(x) {
  return x.question
    .replaceAll("{goal}", x.goal.toLocaleString("zh-CN"))
    .replaceAll("{actual}", x.actual.toLocaleString("zh-CN"));
}

// 所有版本共用静态示例及可交互的三步计算器，关闭脚本仍能阅读第一步。
export function planner({ example: x, thinking: t }, base = "") {
  const [step] = x.steps,
    fmt = (n) => n.toLocaleString("zh-CN");
  const target = (g) => `${base}#${slug(g)}`;
  return `<div class="case-study" data-planner data-goal="${x.goal}" data-actual="${x.actual}"
    data-planned-days="${x.plannedDays}" data-actual-days="${x.actualDays}">
    <div class="questions">
      ${each(
        t.groups,
        (g, i) => `<a class="question" href="${target(g)}"
          data-caption="${x.steps[i].title}" data-left="${x.steps[i].labels[0]}" data-right="${x.steps[i].labels[1]}" data-detail="${x.steps[i].text}">
        <span>${g.code}</span><strong>${g.title}</strong><small>${names(g, true)}</small></a>`,
      )}
    </div>
    <div class="example">
      <p class="example-title">${x.title} <span>${step.title}</span></p>
      <div class="comparison">
        <div><span>${step.labels[0]}</span><i style="--width:100%"></i><b>${fmt(x.goal)}</b></div>
        <div><span>${step.labels[1]}</span><i style="--width:${(100 * x.actual) / x.goal}%"></i><b>${fmt(x.actual)}</b></div>
      </div>
      <div class="writing-days" hidden>
        <label for="days">${x.sliderLabel}</label>
        <input id="days" type="range" min="1" max="7" step="1" value="${x.nextDays}">
        <output for="days">${x.nextDays} 天</output>
      </div>
      <p class="explanation" aria-live="polite">${step.text.replaceAll("{gap}", fmt(x.goal - x.actual))}</p>
      <a class="text-link plan-more" href="${target(t.groups[0])}">读懂${names(t.groups[0], true).replace(" · ", "、").replace(" · ", "与")} <span aria-hidden="true">→</span></a>
    </div>
  </div>`;
}

export function articleRows(articles) {
  if (!articles.length) return '<p class="no-posts">文章整理中，欢迎在公众号留言。</p>';
  return `<ul class="posts">${each(articles, (a, i) => {
    const label = `<span class="idx">${serial(i)}</span>
       <span class="ttl">${a.title}<span>${a.summary}</span></span><span class="tag">${a.tag}</span>`;
    const row = a.url
      ? `<a class="post-row" href="${a.url}" ${external}>${label}</a>`
      : `<details class="local-article"><summary class="post-row">${label}</summary>
         <div class="article-body">${paragraphs(a.paragraphs)}</div></details>`;
    return `<li data-tag="${a.tag}">${row}</li>`;
  })}</ul>`;
}

export function contactDialog({ author: a }) {
  return `<dialog class="contact-dialog" aria-labelledby="contact-title">
    <form method="dialog"><button class="close-contact circle" aria-label="关闭">×</button></form>
    <p class="eyebrow">微信公众号</p>
    <h2 id="contact-title">公众号留言</h2><p>${a.contact}</p>
    <button type="button" class="copy-account" data-copy="${a.account}">复制公众号名称</button>
    <span role="status" class="copy-result"></span>
  </dialog>`;
}
