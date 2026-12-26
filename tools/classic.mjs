/* 保留原来的页面地址、搜索元信息与三幅主视觉。候选设计与原版使用相同数据。 */
import {
  each,
  serial,
  paragraphs,
  generated,
  external,
  slug,
  names,
  planner,
  planPrompt,
  articleRows,
  contactDialog,
} from "./content.mjs";

const arrow = '<span class="arrow" aria-hidden="true">→</span>';
const btn = (href, label, ghost = false) =>
  `<a class="btn${ghost ? " btn-ghost" : ""}" href="${href}">${label} ${arrow}</a>`;
const head = (label, title, intro = "", id = "") => `<div class="section-head reveal">
    <p class="eyebrow">${label}</p><h2${id ? ` id="${id}"` : ""}>${title}</h2>
    ${intro ? `<p>${intro}</p>` : ""}
  </div>`;
const cards = (items, prefix = "") =>
  `<div class="grid-3">${each(
    items,
    (item, i) => `
    <div class="card reveal" data-delay="${i * 80}">
      <span class="num-tag">${prefix}${serial(i)}</span>
      <h3 class="card-title">${item.title}</h3><p>${item.text}</p>
    </div>`,
  )}</div>`;
const description = ([first, ...rest]) => `<p class="lead">${first}</p>${paragraphs(rest)}`;
const portrait = (a, lazy = false) =>
  `<figure class="portrait reveal"><img src="${a.avatar}" width="220" height="220" alt="${a.name}的线描头像"${lazy ? ' loading="lazy"' : ""}></figure>`;
const icon = (path) =>
  `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;

function frame(d, key, main) {
  const { site: s, author: a, home } = d;
  const page = s.pages[key],
    url = s.url + (key === "index" ? "" : key + ".html");
  const links = (current) =>
    each(
      Object.entries(s.pages),
      ([k, p]) =>
        `<a href="${k}.html"${current === k ? ' aria-current="page"' : ""}>${p.label}</a>`,
    );
  return `<!doctype html>
${generated}
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${a.name}</title>
  <meta name="description" content="${page.description}">
  <meta name="author" content="${a.name}">
  <link rel="canonical" href="${url}">
  <link rel="icon" href="${s.icon}" type="image/svg+xml">
  <meta property="og:type" content="${page.type}">
  <meta property="og:site_name" content="${a.name}">
  <meta property="og:title" content="${a.name}">
  <meta property="og:description" content="${page.share}">
  <meta property="og:url" content="${url}">
  <meta name="theme-color" content="#060a10">
  ${key === "index" ? `<link rel="preload" href="${home.horse}" as="image">` : ""}
  <link rel="stylesheet" href="assets/css/style.css">
</head>
<body class="${key}-page">
  <a class="skip-link" href="#main">跳到正文</a>
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="index.html">
        <img src="${s.icon}" width="42" height="37" alt=""><span class="brand-name">${a.name}</span>
      </a>
      <button class="nav-toggle" aria-label="打开导航" aria-expanded="false" aria-controls="site-nav"><span></span><span></span></button>
      <nav class="nav" id="site-nav" aria-label="主导航">${links(key)}</nav>
      <a class="contact-link" href="about.html#contact">${icon("M3 19.8l1.6-4.2A8.5 8.5 0 0 1 3 10.9C3 6.6 7 3.5 12 3.5s9 3.1 9 7.5-4 8-9 8c-1.4 0-2.8-.3-4-.8L3 19.8Z M8 11.5h.15m3.85 0h.15m3.85 0h.15")} 联系我</a>
    </div>
  </header>
  <main id="main">
    ${main}
  </main>
  <footer class="site-footer">
    <div class="wrap footer-inner">
      <div class="footer-note">© <span id="year"></span> ${a.name}</div>
      <nav class="footer-nav" aria-label="页脚导航">${links()}</nav>
      <a class="back-top" href="#main" aria-label="回到顶部">↑</a>
    </div>
  </footer>
  ${contactDialog(d)}
  <script src="assets/js/interactive.js"></script>
  <script src="assets/js/main.js"></script>
  ${["index", "thinking"].includes(key) ? '<script src="assets/js/scene.js"></script>' : ""}
</body>
</html>`;
}

function index(d) {
  const { author: a, home: h, book: b } = d;
  const slides = [
    [
      "Data Analyst",
      "Author",
      h.greeting,
      a.name,
      a.motto,
      h.intro,
      btn("#framework", "探索九种思维") +
        `<a class="btn btn-ghost" href="book.html">${icon("M12 6C8 3 4 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-2-1-6-2-10 1v14")} 我的著作</a>`,
    ],
    [
      "Thinking",
      "Framework",
      h.frameworkTitle.slice(0, 2),
      h.frameworkTitle.slice(2),
      h.frameworkQuestion,
      h.frameworkIntro,
      btn("thinking.html", "阅读九种思维") +
        '<a class="btn btn-ghost" href="#framework">看一个例子</a>',
    ],
    [
      "Book",
      b.date.split(" ")[0],
      b.title.slice(0, -2),
      b.title.slice(-2),
      b.subtitle + "。",
      h.bookIntro,
      btn("book.html", "了解这本书") +
        '<a class="btn btn-ghost" href="book.html#contents">查看目录</a>',
    ],
  ];
  return `<section class="showcase" aria-label="${a.name}、思维与著作" aria-roledescription="轮播" data-scene="0">
    <div class="stage" aria-hidden="true">
      <div class="art horse"><img src="${h.horse}" alt="" width="1448" height="1086" fetchpriority="high"></div>
      <canvas class="art knot" width="660" height="560"></canvas>
      <div class="art cover-art"><figure class="book-figure"><img src="${b.cover}" alt="" width="800" height="800"></figure></div>
    </div>
    <canvas class="flow" aria-hidden="true"></canvas>
    <div class="wrap">
      <div class="slides" aria-live="polite" aria-atomic="true">
        ${each(
          slides,
          (
            [first, last, before, em, motto, intro, actions],
            i,
          ) => `<div class="slide"${i ? " hidden" : ""}>
          <p class="kicker">${first} <span>/</span> ${last}</p>
          <h${i ? 2 : 1}>${before}<em>${em}</em></h${i ? 2 : 1}>
          <p class="statement">${motto}</p><p class="summary">${intro}</p>
          <div class="btn-row">${actions}</div>
        </div>`,
        )}
      </div>
      <div class="stage-foot">
        <a class="scroll-link" href="#framework">
          <svg width="17" height="26" viewBox="0 0 20 30" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
            <rect x="1.5" y="1.5" width="17" height="27" rx="8.5"/><path d="M10 8v5" stroke-linecap="round"/>
          </svg> 向下探索
        </a>
        <div class="scene-controls" hidden>
          <span class="position" aria-hidden="true"><b>01</b><i></i>03</span>
          <button class="circle prev" aria-label="上一页" title="上一页">${icon("M20 12H4m7-7-7 7 7 7")}</button>
          <button class="circle next" aria-label="下一页" title="下一页">${icon("M4 12h16m-7-7 7 7-7 7")}</button>
        </div>
      </div>
    </div>
  </section>
  <section class="section framework" id="framework" aria-labelledby="framework-title">
    <div class="wrap">
      ${head("01 &nbsp;/&nbsp; Thinking", d.thinking.title, planPrompt(d.example), "framework-title")}
      ${planner(d, "thinking.html")}
      ${btn("thinking.html", "阅读全部九种思维", true)}
    </div>
  </section>
  <section class="section" id="featured" aria-labelledby="book-title">
    <div class="wrap home-book">
      <div class="reveal">
        <p class="eyebrow">02 &nbsp;/&nbsp; Book</p>
        <h2 id="book-title">《${b.title}》</h2>
        <p class="statement">${b.subtitle}</p><p class="summary">${b.summary}</p>
        <p class="book-meta">${b.publisher} &nbsp;·&nbsp; ${b.date} &nbsp;·&nbsp; ${b.format.replace(" · ", " ")}</p>
        ${btn("book.html", "查看内容与目录")}
      </div>
      <a href="book.html" class="book-figure reveal" aria-label="查看《${b.title}》">
        <img src="${b.cover}" width="800" height="800" alt="《${b.title}》封面" loading="lazy">
      </a>
    </div>
  </section>
  <section class="section" aria-labelledby="writing-title">
    <div class="wrap">
      ${head("03 &nbsp;/&nbsp; Writing", h.articleHeading, "", "writing-title")}
      ${articleRows(d.articles)}
      ${btn("writing.html", "关于我的写作", true)}
    </div>
  </section>
  <section class="section profile" aria-labelledby="about-title">
    <div class="wrap">
      ${portrait(a, true)}
      <div class="reveal">
        <p class="eyebrow">04 &nbsp;/&nbsp; About</p>
        <h2 id="about-title">${d.about.title}</h2><p class="summary">${a.intro}</p>
        <div class="btn-row">${btn("about.html", "了解我的经历")}
          <a class="btn btn-ghost contact-link" href="about.html#contact">公众号留言</a>
        </div>
        <p style="margin-top:22px"><a class="text-link" href="compare.html">四种风格对比 ${arrow}</a></p>
      </div>
    </div>
  </section>`;
}

function about({ author: a, about: x, timeline, book }) {
  return `<section class="hero profile"><div class="wrap">
    ${portrait(a)}
    <p class="eyebrow reveal">关于 / About</p>
    <h1 class="reveal" style="font-size:clamp(40px,6.4vw,72px);line-height:1.15;margin-bottom:24px">${x.title}</h1>
    <p class="lead reveal" data-delay="80">${a.bio}</p>
  </div></section>
  <section class="section" style="border-top:1px solid var(--line)"><div class="wrap">
    ${head("身份 / Roles", x.rolesHeading, x.rolesIntro)}
    ${cards(x.roles)}
  </div></section>
  <section class="section"><div class="wrap split">
    <div class="sticky-col reveal"><p class="eyebrow">时间线 / Timeline</p><h2>从 ${timeline[0].year}<br>到现在</h2>
      <p style="margin-top:18px;color:var(--muted);font-size:14.5px">${x.timelineIntro}</p></div>
    <div class="reveal" data-delay="80"><ol class="tl">
      ${each(
        timeline,
        (event) => `<li><span class="tl-year">${event.year}</span>
        <div class="tl-body"><h3>${event.title}</h3>${paragraphs(event.paragraphs)}</div></li>`,
      )}
    </ol></div>
  </div></section>
  <section class="section" id="records"><div class="wrap">
    ${head("记录 / In numbers", x.recordHeading, `截至 ${x.recordsThrough}<br>${x.recordNote}`)}
    <div class="stats reveal" style="margin-top:0">
      ${each(
        x.records,
        (
          r,
        ) => `<div class="stat"><span class="stat-num">${r.value}<span class="unit">${r.unit}</span></span>
          <span class="stat-label">${r.label}</span></div>`,
      )}
    </div>
  </div></section>
  <section class="section" id="contact"><div class="wrap">
    ${head("联系 / Contact", "联系方式")}
    <dl class="contact-grid reveal" style="margin:0"><div class="contact-cell"><dt>微信公众号</dt><dd>${a.account}</dd></div></dl>
    <p style="margin-top:34px">${btn("book.html", `读《${book.title}》`, true)}</p>
  </div></section>`;
}

function thinking({ thinking: t, book }) {
  return `<section class="hero"><div class="wrap">
    <canvas class="knot" width="520" height="480" aria-hidden="true"></canvas>
    <p class="eyebrow reveal">思维体系 / Framework</p>
    <h1 class="reveal" style="font-size:clamp(38px,6vw,68px);line-height:1.15;margin-bottom:24px">${t.title}</h1>
    ${each(t.intro, (text, i) => `<p class="lead reveal" data-delay="${80 + 60 * i}" style="margin-top:${i ? 18 : 0}px">${text}</p>`)}
  </div></section>
  <section class="section"><div class="wrap">
    <div class="formula reveal"><span class="g-term">${t.formula}<em>${t.meaning}</em></span>
      ${each(t.groups, (g, i) => `<span class="op">${i ? "+" : "="}</span><a href="#${slug(g)}" class="g-term">${g.code}<em>${g.title}</em></a>`)}
    </div>
    <div class="ladder reveal" data-delay="100" style="margin-top:clamp(40px,5vw,64px)">
      ${each(t.ladder, (r) => `<div class="ladder-step"><div class="ladder-bar">${r.title}</div><small>${r.text}</small></div>`)}
    </div>
  </div></section>
  ${each(
    t.groups,
    (g, i) => `<section class="section" id="${slug(g)}"><div class="wrap split">
    <div class="sticky-col reveal">
      <p class="eyebrow">${serial(i)} / ${g.code}</p><h2>${g.title}</h2>
      <p class="lead" style="font-size:15px;margin-top:16px;color:var(--muted)">${g.summary}</p>
      <p class="mono small" style="color:var(--accent);margin-top:18px;letter-spacing:.06em">${g.english}</p>
    </div>
    <div class="stack reveal" data-delay="80">
      ${each(
        g.items,
        (item, j) => `<article class="card"><div class="think-head">
        <span class="num-tag">${serial(i * 3 + j)}</span>
        <h3 class="card-title">${item.title}</h3><span class="think-en">${item.english}</span></div>
        <p>${item.text}</p></article>`,
      )}
    </div>
  </div></section>`,
  )}
  <section class="section"><div class="wrap">
    ${head("用法 / Practice", t.practiceHeading, t.practiceIntro)}
    ${cards(
      t.groups.map((g) => g.practice),
      "STEP ",
    )}
    <p style="margin-top:36px">${btn("book.html", `在《${book.title}》里读完整版`)}</p>
  </div></section>`;
}

function book({ author: a, book: b, thinking: t }) {
  const spec = [
    ["作者", a.name],
    ["出版社", b.publisher],
    ["出版时间", b.date],
    ["装帧", b.format],
    ["ISBN", b.isbn],
    ["内容", b.topics],
  ];
  return `<section class="page-head"><div class="wrap"><div class="book-wrap">
    <figure class="book-figure"><img src="${b.cover}" width="800" height="800" alt="《${b.title}：${b.subtitle}》封面"></figure>
    <div class="reveal" data-delay="100">
      <p class="eyebrow reveal">著作 / Book</p>
      <h1 class="reveal"><a class="book-title-link" href="${b.url}" aria-label="${b.title}，在京东搜索这本书">${b.title}</a><br>
        <span style="font-size:.52em;color:var(--ink-2);letter-spacing:.06em">${b.subtitle}</span></h1>
      <p class="lead" style="margin-bottom:24px">${b.intro}</p>
      <table class="spec">${each(spec, ([name, value]) => `<tr><th>${name}</th><td${name === "ISBN" ? ' class="mono" style="font-size:13px"' : ""}>${value}</td></tr>`)}</table>
      <div class="btn-row"><a class="btn" href="${b.url}" ${external}>在京东查看 <span aria-hidden="true">↗</span></a>
        <a class="btn btn-ghost" href="#contents">阅读目录</a></div>
    </div>
  </div></div></section>
  <section class="section" id="contents"><div class="wrap split">
    <div class="sticky-col reveal"><p class="eyebrow">内容 / Content</p><h2>${b.contentsHeading.replace("，", "，<br>")}</h2></div>
    <div class="reveal" data-delay="80">
      ${description(b.contents)}
      <ol class="toc" style="margin-top:30px">
        ${each(t.groups, (g) => `<li><div><b>${g.title}</b><span>${names(g)} —— ${g.toc}</span></div></li>`)}
      </ol>
      <p style="margin-top:26px"><a class="text-link" href="thinking.html">逐条读这九种思维 ${arrow}</a></p>
    </div>
  </div></section>
  <section class="section"><div class="wrap">
    ${head("取舍 / Decisions", b.decisionsHeading, b.decisionsIntro)}
    ${cards(b.decisions)}
  </div></section>
  <section class="section"><div class="wrap split">
    <div class="sticky-col reveal"><p class="eyebrow">读者 / For whom</p><h2>${b.readersHeading}</h2></div>
    <div class="reveal" data-delay="80">
      <p class="lead">${b.readersIntro}</p>
      <div class="stack" style="margin-top:26px">${each(b.readers, (r) => `<div class="card"><h3 class="card-title">${r.title}</h3><p>${r.text}</p></div>`)}</div>
      <p class="note" style="margin-top:26px">${b.note}</p>
    </div>
  </div></section>
  <section class="section"><div class="wrap"><div class="grid-2">
    ${each(
      b.more,
      (
        r,
        i,
      ) => `<div class="card reveal" data-delay="${80 * i}"><h3 class="card-title">${r.title}</h3><p style="margin-bottom:18px">${r.text}</p>
      <a class="text-link${i ? " contact-link" : ""}" href="${i ? "about.html#contact" : "thinking.html"}">${i ? "联系我" : "阅读思维体系"} ${arrow}</a></div>`,
    )}
  </div></div></section>`;
}

function writing({ writing: w, articles }) {
  return `<section class="page-head writing-head"><div class="wrap">
    <p class="eyebrow reveal">写作 / Writing</p>
    <h1 class="reveal">${w.title}</h1><p class="lead reveal" data-delay="80">${w.intro}</p>
  </div></section>
  <section class="section"><div class="wrap">
    ${head("选读 / Selected", w.selectedTitle, w.selectedIntro)}
    ${articleRows(articles)}
  </div></section>
  <section class="section"><div class="wrap split">
    <div class="sticky-col reveal"><p class="eyebrow">为什么写 / Why</p>
      <h2>${w.whyHeading.replace("一种", "一种<br>")}</h2></div>
    <div class="reveal" data-delay="80">
      ${description(w.why)}
      <div class="grid-2" style="margin-top:26px">${each(w.reasons, (text) => `<div class="card"><p style="margin:0">${text}</p></div>`)}</div>
      <p class="note" style="margin-top:26px">${w.note}</p>
    </div>
  </div></section>
  <section class="section"><div class="wrap">
    ${head("内容 / Topics", w.topicHeading, w.topicIntro)}
    <dl class="topics reveal">${each(w.topics, (item) => `<div class="contact-cell"><dt>${item.english}</dt><dd style="font-size:16px">${item.title}</dd></div>`)}</dl>
  </div></section>
  <section class="section"><div class="wrap">
    <div class="card reveal" style="text-align:center;padding:clamp(34px,5vw,56px)">
      <p class="eyebrow" style="justify-content:center">关注 / Follow</p>
      <h2 style="margin-bottom:14px">${w.followHeading}</h2>
      <p class="muted" style="font-size:14.5px;max-width:30em;margin:0 auto">${w.followIntro}</p>
    </div>
  </div></section>`;
}

function missing({ author, site }) {
  return `<!doctype html>
${generated}
<html lang="zh-CN">
<head>
  <meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${author.name}</title><meta name="robots" content="noindex">
  <link rel="icon" href="/${site.icon}" type="image/svg+xml">
  <link rel="stylesheet" href="/assets/css/style.css">
</head>
<body>
  <header class="site-header"><div class="wrap header-inner">
    <a class="brand" href="/"><img src="/${site.icon}" width="42" height="37" alt=""><span class="brand-name">${author.name}</span></a>
  </div></header>
  <main><section class="hero" style="min-height:60vh;display:flex;align-items:center"><div class="wrap">
    <p class="eyebrow">Error 404</p>
    <h1 style="font-size:clamp(64px,14vw,140px);line-height:1;margin-bottom:26px">404</h1>
    <p class="lead">${site.error}</p>
    <div class="btn-row">${btn("/", "回到首页")}<a class="btn btn-ghost" href="/thinking.html">看看九种思维</a></div>
  </div></section></main>
  <footer class="site-footer"><div class="wrap footer-inner"><div class="footer-note">© <span id="year"></span> ${author.name}</div></div></footer>
  <script src="/assets/js/interactive.js"></script>
</body>
</html>`;
}

export function classic(d) {
  const templates = { index, about, thinking, book, writing };
  return {
    ...Object.fromEntries(
      Object.entries(templates).map(([key, fn]) => [key + ".html", frame(d, key, fn(d))]),
    ),
    "404.html": missing(d),
  };
}
