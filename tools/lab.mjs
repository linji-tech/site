import { each, serial } from "./content.mjs";
import {
  page,
  contact,
  links,
  arrow,
  profile,
  volume,
  exercise,
  methods,
  writing,
  footer,
} from "./reading.mjs";

const glyph = `<svg width="42" height="42" viewBox="0 0 48 48" stroke="currentColor" fill="none" stroke-width="1.7" aria-hidden="true">
  ${each([0, 30, 60, 90, 120, 150], (angle) => `<ellipse cx="24" cy="24" rx="22" ry="9" transform="rotate(${angle} 24 24)"/>`)}
</svg>`;

const section = (id, order, label, title, body) => `<section id="${id}" class="module wrap">
  <div class="module-head"><span class="readout">[ ${order} / ${label} ]</span><h2>${title}</h2></div>
  ${body}
</section>`;

function instruments(groups) {
  return `<div class="instruments" hidden>
    <div class="selectors" role="group" aria-label="切换九种思维">
      ${each(
        groups,
        (g, i) => `<div class="sequence">
        <h3><span>${g.code}</span>${g.title}</h3>
        <div>${each(
          g.items,
          (
            r,
            j,
          ) => `<button type="button" aria-pressed="${i + j === 0}" aria-label="${r.title}" data-series="${g.code}" data-title="${r.title}" data-q="${r.question}" data-note="${r.text}">
            <span>${serial(i * 3 + j)}</span>${r.title.replace(/思维$/, "")}</button>`,
        )}
        </div>
      </div>`,
      )}
    </div>
    <div class="result" aria-live="polite">
      <div><span class="readout"></span><h3></h3></div>
      <p></p>
    </div>
  </div>`;
}

export function lab(d) {
  const {
    author: a,
    editions: { lab: e },
    thinking: t,
  } = d;
  return page(
    d,
    "lab",
    `<header class="labbar">
    <div class="wrap">
      <a class="signature" href="#top">${glyph}<b>${a.name}</b><span>${a.nameLatin.toUpperCase()}</span></a>
      <nav aria-label="主导航" data-nav>${links([
        ["main", "实验室"],
        ["thinking", "九种思维"],
        ["book", "著作"],
        ["writing", "文章"],
        ["story", "关于我"],
      ])}</nav>
      ${contact()}
    </div>
  </header>
  <main>
    <section class="lab-intro wrap" id="main">
      <div class="lab-scene">
        <div class="formula-copy">
          <div class="readout"><i></i> ${a.byline}</div>
          <h1>${each(e.headline, (text) => `<span>${text}</span>`)}</h1>
          <p>${e.intro}</p>
          <div class="actions"><a class="primary" href="#plan">试算写作计划 ${arrow}</a>
            <a class="text-link" href="#thinking">读九种思维 <span aria-hidden="true">↓</span></a>
          </div>
        </div>
        <figure class="viewport">
          <span class="axis" aria-hidden="true"></span><span class="axis" aria-hidden="true"></span>
          <canvas id="sculpture" width="800" height="600" role="img" tabindex="0"
            aria-label="可旋转的数学曲面。拖动或用方向键旋转，按空格键暂停，按 Home 复位。"></canvas>
          <div class="plot-label" aria-hidden="true">FIG. <span>01</span> &nbsp; / &nbsp; <b>${t.groups[0].items[0].title}</b></div>
          <figcaption>
            <span class="hint"><svg width="23" height="16" viewBox="0 0 23 16" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M6 3L1 8l5 5m11-10 5 5-5 5M1 8h21"/></svg>拖动旋转</span>
            <button class="spin" aria-label="暂停旋转" type="button" hidden>
              <svg class="pause-mark" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="currentColor"><path d="M4 2h2.6v12H4zm5.5 0H12v12H9.5z"/></svg>
              <svg class="play-mark" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="currentColor"><path d="M4 2l10 6-10 6z"/></svg>
            </button>
          </figcaption>
        </figure>
      </div>
      ${instruments(t.groups)}
    </section>
    ${section(
      "thinking",
      "01",
      "Framework",
      t.title,
      `<p class="research-note">${t.intro[1]}</p>
      ${methods(d)}${exercise(d)}`,
    )}
    ${section("book", "02", "Book", "写进书里的方法", volume(d))}
    ${section("writing", "03", "Essays", d.writing.selectedTitle, writing(d))}
    ${section("story", "04", "Profile", d.about.title, profile(d))}
  </main>
  ${footer(d)}`,
  );
}
