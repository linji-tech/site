/* 按行录入。检查、预览与确认都发生在覆盖数据之前。 */
import { readFileSync, writeFileSync, renameSync, rmSync } from "node:fs";
import { createInterface } from "node:readline";
import { root } from "./content.mjs";
import { render, update } from "./build.mjs";

const input = createInterface({
  input: process.stdin,
  output: process.stdout,
  crlfDelay: Infinity,
});
const lines = input[Symbol.asyncIterator]();
const stop = new Error("已取消，本次输入没有保存。");
const source = root + "data/content.json";

async function ask(prompt, allowBlank = false) {
  while (true) {
    process.stdout.write(prompt);
    const { value, done } = await lines.next();
    if (done) throw stop;
    if (allowBlank || value.trim()) return value.trim();
    console.log("请填写这一项。");
  }
}
async function paragraphs() {
  console.log("请输入或粘贴正文，每一行算一段。单独输入一个英文句点 . 结束。");
  const parts = [];
  while (true) {
    const text = await ask("  ", true);
    if (text === "." && parts.length) return parts;
    if (text === ".") console.log("还没有正文，请先写一段。");
    else if (text) parts.push(text);
  }
}

async function run() {
  const original = readFileSync(source, "utf8");
  const d = JSON.parse(original.replace(/^\uFEFF/, ""));
  render(d);
  console.log(
    "\n" +
      d.author.name +
      "的个人网站 · 添加内容\n\n1  添加文章链接\n2  添加站内文章\n3  添加个人经历\n\n只更新本地文件。输入过程中可按 Control + C 取消。\n",
  );
  const type = await ask("选择 1、2 或 3，直接回车退出 > ", true);
  if (!["1", "2", "3"].includes(type)) throw stop;
  if (type === "3") {
    const year = await ask("年份 > ");
    const title = await ask("这段经历的标题 > ");
    const parts = await paragraphs();
    const i = d.timeline.findIndex(
      (e) =>
        e.year === "至今" ||
        (/^\d{4}$/.test(e.year) && /^\d{4}$/.test(year) && Number(e.year) > Number(year)),
    );
    d.timeline.splice(i < 0 ? d.timeline.length : i, 0, { year, title, paragraphs: parts });
    console.log(`\n${year} · ${title}\n${parts.join("\n\n")}`);
  } else {
    const article = {
      title: await ask("文章标题 > "),
      summary: await ask("一句话简介 > "),
      tag: await ask("分类（如思维、随笔） > "),
    };
    if (type === "1") article.url = await ask("文章的完整链接 > ");
    else article.paragraphs = await paragraphs();
    d.articles.unshift(article);
    console.log(
      `\n${article.tag} · ${article.title}\n${article.summary}\n${article.url || article.paragraphs.join("\n\n")}`,
    );
  }
  const pages = render(d);
  const answer = await ask("\n输入 y 保存并更新全部版本，其他输入取消 > ", true);
  if (!/^(y|yes|是)$/i.test(answer)) throw stop;
  if (readFileSync(source, "utf8") !== original)
    throw new Error("录入期间数据文件有其他改动，已保留这些改动。请重新添加。");
  const temp = source + ".tmp-" + process.pid;
  try {
    writeFileSync(temp, JSON.stringify(d, null, 2) + "\n", "utf8");
    renameSync(temp, source);
  } finally {
    rmSync(temp, { force: true });
  }
  console.log("已保存到 data/content.json。");
  update(false, pages);
}
try {
  await run();
} catch (err) {
  if (err === stop) {
    console.log(stop.message);
    process.exitCode = 2;
  } else {
    console.error("操作未完成。" + err.message);
    process.exitCode = 1;
  }
} finally {
  input.close();
}
