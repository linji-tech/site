import { each, external } from "./content.mjs";
import {
  page,
  contact,
  links,
  arrow,
  avatar,
  volume,
  years,
  record,
  roles,
  methods,
  exercise,
  writing,
  footer,
  timeRange,
} from "./reading.mjs";

// 沿书脊升起的太阳。
const sunrise = `<svg class="sunrise" width="56" height="46" viewBox="0 0 64 50" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M18 26a14 14 0 0 1 28 0" fill="currentColor" stroke="none"/>
  ${each(Array.from({ length: 13 }), (_, i) => `<path d="M32 9V${i % 2 ? 4 : 1}" transform="rotate(${(i - 6) * 14} 32 26)"/>`)}
  <path d="M32 36Q21 27 3 28v13q17-1 29 6 12-7 29-6V28q-18-1-29 8v11M8 32q12 0 20 6m28-6q-12 0-20 6M8 36q11 0 20 6m28-6q-11 0-20 6"/>
</svg>`;
const quill = `<svg class="quill" width="44" height="44" viewBox="0 0 52 52" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">
  <path d="M6 45Q28 21 41 12M14 37Q19 8 47 5q-1 9-10 18l-7 1 4 2Q25 37 14 37M5 46h24m3 0h8M23 27l1-8m3 4 6-1"/>
</svg>`;
const subhead = (num, english, title) =>
  `<div class="d-head"><p>${num} <i></i> ${english}</p><h2>${title}</h2></div>`;
const headline = (text) => text.replace(/([，。])$/, "<em>$1</em>");

export function dawn(d) {
  const {
    author: a,
    moment: m,
    editions: { dawn: e },
  } = d;
  return page(
    d,
    "dawn",
    `<header class="journal">
    <div class="wrap">
      <a class="wordmark" href="#top">${sunrise}<span>${a.name}<small>${a.nameLatin}</small></span></a>
      <nav data-nav aria-label="主导航">${links([
        ["main", "首页"],
        ["story", "我的故事"],
        ["book", "著作"],
        ["thinking", "九种思维"],
        ["writing", "文章"],
      ])}</nav>
      ${contact()}
    </div>
  </header>
  <main>
    <section id="main" class="opening wrap">
      <div class="front">
        <div class="intro">
          <p class="byline">${a.byline}</p>
          <h1>${each(e.headline, (text) => `<span>${headline(text)}</span>`)}</h1>
          <p class="preface">${e.intro.replace(/《[^》]+》|\d{4} 年/g, (text) => `<span>${text}</span>`)}</p>
          <div class="actions">
            <a class="primary" href="#story">读我的故事 ${arrow}</a>
            <a class="text-link" href="#book">翻开《${d.book.title}》</a>
          </div>
        </div>
        <figure class="print">
          <img src="../${e.image}" width="1536" height="1024" alt="插画，日出时分，作家坐在临河的窗边写作" fetchpriority="high">
        </figure>
      </div>
      <aside class="entry" aria-label="一则晨读记录">
        <div class="entry-date">${quill}<div><h2>晨读手记</h2><time datetime="${m.date}">${m.date.replaceAll("-", ".")}</time></div></div>
        <div class="entry-time"><strong>${timeRange(m)}</strong><small>阅读 ${m.minutes} 分钟</small></div>
        <div class="entry-text"><h3>${m.reading}</h3><p>${m.description}</p></div>
        <a href="${m.source}" ${external}>查看原始记录 <span aria-hidden="true">↗</span></a>
      </aside>
    </section>
    <section id="story" class="spread wrap">
      <div class="margin">
        ${subhead("01", "My story", "我的故事")}
        ${avatar(a)}
        <p>${a.intro}</p>
        <a class="text-link" href="#writing">读我的文章 ${arrow}</a>
      </div>
      <div class="story-text">
        <p class="opener">${d.about.timelineIntro}</p>
        ${years(d)}${roles(d)}${record(d)}
      </div>
    </section>
    <section id="book" class="leaf"><div class="wrap">
      ${subhead("02", "My book", "我的第一本书")}
      ${volume(d)}
    </div></section>
    <section id="thinking" class="leaf wrap">
      ${subhead("03", "Thinking", d.thinking.title)}
      <p class="opener">${d.home.frameworkIntro}</p>
      ${methods(d)}${exercise(d)}
    </section>
    <section id="writing" class="leaf wrap">
      ${subhead("04", "Selected writing", d.writing.selectedTitle)}
      ${writing(d)}
    </section>
  </main>
  ${footer(d)}`,
  );
}
