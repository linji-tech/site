/* Node.js 18+，只有内置模块。整站先在内存中生成，数据不合格时保留上次页面。 */
import { readFileSync, writeFileSync, mkdirSync, renameSync, rmSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { root, validate, escapeData } from "./content.mjs";
import { classic } from "./classic.mjs";
import { dawn } from "./dawn.mjs";
import { lab } from "./lab.mjs";
import { ink } from "./ink.mjs";
import { desk } from "./desk.mjs";
import { compare } from "./compare.mjs";

export const getData = () =>
  JSON.parse(readFileSync(root + "data/content.json", "utf8").replace(/^\uFEFF/, ""));
export function render(raw) {
  validate(raw);
  const d = escapeData(raw);
  const files = {
    ...classic(d),
    "styles/dawn.html": dawn(d),
    "styles/lab.html": lab(d),
    "styles/ink.html": ink(d),
    "styles/desk.html": desk(d),
    "compare.html": compare(d),
  };
  return Object.fromEntries(
    Object.entries(files).map(([name, html]) => {
      const clean = html.trim().replace(/[ \t]+$/gm, "") + "\n";
      return [name, clean];
    }),
  );
}

export function update(check = false, files = render(getData())) {
  const pending = Object.keys(files).filter(
    (name) => !existsSync(root + name) || readFileSync(root + name, "utf8") !== files[name],
  );
  if (pending.length && check)
    throw new Error("以下文件需要更新，请运行 node tools/build.mjs\n" + pending.join("\n"));
  if (!pending.length) {
    console.log("数据检查通过，" + Object.keys(files).length + " 个页面都是最新的。");
    return;
  }
  for (const name of pending) {
    const file = resolve(root, name),
      temp = file + ".tmp-" + process.pid;
    mkdirSync(dirname(file), { recursive: true });
    try {
      writeFileSync(temp, files[name], "utf8");
      renameSync(temp, file);
    } finally {
      rmSync(temp, { force: true });
    }
  }
  console.log(
    `已更新 ${pending.length} 个页面。\n${pending.join("\n")}\n打开 compare.html 即可预览。`,
  );
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    if (process.argv.slice(2).some((arg) => arg !== "--check"))
      throw new Error("用法：node tools/build.mjs [--check]");
    update(process.argv.includes("--check"));
  } catch (e) {
    console.error(
      "网站更新未完成。" +
        (e instanceof SyntaxError ? "请检查 data/content.json 的逗号、括号和双引号。\n" : "") +
        e.message,
    );
    process.exitCode = 1;
  }
}
