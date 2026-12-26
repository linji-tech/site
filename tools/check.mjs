/* 零依赖回归检查。录入与生成测试均使用临时目录或内存中的数据副本。 */
import assert from "node:assert/strict";
import { existsSync, readFileSync, mkdtempSync, rmSync, cpSync } from "node:fs";
import { join, dirname, normalize } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { getData, render, update } from "./build.mjs";
import { root } from "./content.mjs";

const source = getData();
const pages = render(source);
const variants = Object.keys(pages).filter((k) => k.startsWith("styles/"));
assert.equal(variants.length, 4);
update(true, pages);
let links = 0;
for (const [file, html] of Object.entries(pages)) {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, file + " 的元素 id 有重复");
  assert.doesNotMatch(html, /\bundefined\b|\[object Object\]/, file + " 缺少必要数据");
  for (const [, value] of html.matchAll(/\s(?:src|href)="([^"]*)"/g)) {
    if (/^https?:\/\//.test(value)) continue;
    const [url, fragment] = value.split("#");
    const path = url.split("?")[0];
    const dest = !path
      ? file
      : path === "/"
        ? "index.html"
        : path.startsWith("/")
          ? path.slice(1)
          : normalize(join(dirname(file), path));
    const message = file + " 链接无效 " + value;
    assert.ok(existsSync(root + dest), message);
    if (fragment) assert.ok(pages[dest]?.includes(`id="${fragment}"`), message);
    links++;
  }
}
console.log("本地链接和资源检查通过，共 " + links + " 处。");

const data = getData();
data.articles.unshift(
  {
    title: "站内试读 <标签>",
    summary: "第一行 & 第二行",
    tag: "试读",
    paragraphs: ["“站内内容”", '<script>alert("样例")</script>'],
  },
  { title: "外部链接验证", summary: "新链接", tag: "样例", url: "https://example.org/a?x=1&y=2" },
);
data.timeline.splice(-1, 0, {
  year: "样例年份",
  title: "试加条目",
  paragraphs: ["试加段落 A", "试加段落 B"],
});
const changed = render(data);
for (const name of ["writing.html", "index.html", ...variants]) {
  const html = changed[name];
  assert.ok(html.includes('class="local-article"') && html.includes("第一行 &amp; 第二行"));
  assert.ok(html.includes("https://example.org/a?x=1&amp;y=2"));
  assert.ok(html.includes("&lt;script&gt;") && !html.includes("<script>alert("));
  assert.ok(html.includes("站内试读 &lt;标签&gt;"));
}
for (const name of ["about.html", ...variants]) assert.ok(changed[name].includes("试加段落 B"));
const invalid = getData();
invalid.articles.unshift({
  title: "测试",
  summary: "非法地址",
  tag: "示范",
  url: "javascript:void(0)",
});
assert.throws(() => render(invalid), /articles/);
invalid.articles[0].url = "https://example.org/";
invalid.articles[0].paragraphs = ["同时写了两种形式"];
assert.throws(() => render(invalid), /paragraphs/);
invalid.articles = [];
assert.ok(render(invalid)["writing.html"].includes('class="no-posts"'));
invalid.timeline[0].paragraphs = [];
assert.throws(() => render(invalid), /timeline/);

const fixture = mkdtempSync(join(tmpdir(), "linji-site-test-"));
try {
  for (const name of ["tools", "data", "assets"])
    cpSync(root + name, join(fixture, name), { recursive: true });
  const read = () => JSON.parse(readFileSync(join(fixture, "data/content.json"), "utf8"));
  const run = (lines, code = 0) => {
    const r = spawnSync(process.execPath, ["tools/add.mjs"], {
      cwd: fixture,
      input: lines.join("\n") + "\n",
      encoding: "utf8",
    });
    assert.equal(r.status, code, r.stderr || r.stdout);
  };
  run(["1", "不保存", "简介", "随笔", "https://example.org/", "n"], 2);
  run(["1", "链接有误", "简介", "随笔", "错误网址", "y"], 1);
  assert.deepEqual(read(), source);
  run(["1", "试加链接", "简介", "测试", "https://example.org/", "y"]);
  run(["2", "试加站内文", "简介", "测试", "第 1 段", "", "第 2 段", ".", "y"]);
  run(["3", "2024", "录入测试", "经历段落 A", "经历段落 B", ".", "y"]);
  const updated = read();
  assert.equal(updated.articles.length, source.articles.length + 2);
  assert.deepEqual(updated.articles[0].paragraphs, ["第 1 段", "第 2 段"]);
  assert.equal(updated.articles[1].url, "https://example.org/");
  assert.ok(
    updated.timeline.some((e) => e.title === "录入测试" && e.paragraphs[1] === "经历段落 B"),
  );
  for (const [name, html] of Object.entries(render(updated)))
    assert.equal(readFileSync(join(fixture, name), "utf8"), html);
  assert.deepEqual(getData(), source);
  console.log("文章链接、站内正文、时间线、取消保存和错误输入均通过。测试未改动实际资料。");
} finally {
  rmSync(fixture, { recursive: true, force: true });
}
