import { each } from "./content.mjs";
import {
  page,
  volume,
  years,
  roles,
  record,
  avatar,
  methods,
  exercise,
  writing,
  footer,
} from "./reading.mjs";

const seal = `<span class="chop" aria-hidden="true"><span>之林</span><span>印骥</span></span>`;
const chapter = (id, number, label, inner) => `<section class="scroll-chapter wrap" id="${id}">
  <div class="chapter-label"><span>${number}</span><h2>${label}</h2><i aria-hidden="true"></i></div>
  <div class="chapter-text">${inner}</div>
</section>`;

export function ink(d) {
  const {
    author: a,
    editions: { ink: e },
  } = d;
  const items = [
    ["story", "年谱"],
    ["book", "著作"],
    ["thinking", "思维"],
    ["writing", "文章"],
  ];
  return page(
    d,
    "ink",
    `<header class="rail">
    <a class="seal-home" aria-label="${a.name}，返回卷首" href="#top">${seal}</a>
    <nav aria-label="主导航" data-nav>
      ${each(items, ([id, label]) => `<a href="#${id}">${label}</a>`)}
      <a class="contact-link" href="#contact">留言</a>
    </nav>
    <a class="back-up" href="#top" aria-label="回到卷首">↑</a>
  </header>
  <main id="main">
    <div class="painting">
      <img src="../${e.image}" width="1774" height="887" fetchpriority="high" alt="水墨画，红日从远山升起，一匹骏马踏水而行">
      <div class="inscription">
        <h1>${a.name}</h1>
        <div class="couplet">${each(e.headline, (part) => `<p>${part}</p>`)}${seal}</div>
        <p class="ink-byline">${a.byline}</p>
      </div>
      <a class="unroll" href="#story">
        <span class="down-seal" aria-hidden="true"><svg viewBox="0 0 24 30" width="18" height="24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 1v27m-8-9 8 9 8-9"/></svg></span>
        <b>展卷</b><i></i>${e.intro}
      </a>
    </div>
    ${chapter(
      "story",
      "壹",
      "我的年谱",
      `
      <div class="ink-intro">${avatar(a)}<div><h3>${d.about.title}</h3>
        <p>${a.bio}</p><p>${d.about.timelineIntro}</p></div></div>
      ${years(d, true)}
      ${roles(d)}${record(d)}`,
    )}
    ${chapter("book", "贰", "我的著作", volume(d))}
    ${chapter(
      "thinking",
      "叁",
      "九种思维",
      `
      <h3 class="chapter-prologue">${d.home.frameworkQuestion}</h3>
      <p>${d.home.frameworkIntro}</p>${methods(d)}${exercise(d)}`,
    )}
    ${chapter("writing", "肆", "文章选读", writing(d))}
  </main>
  ${footer(d)}`,
  );
}
