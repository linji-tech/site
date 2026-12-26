# 林骥的个人网站 · linji.tech

## 先看四个版本

在 Finder 里双击 [compare.html](compare.html)。点画面试用，切换电脑和手机尺寸，或点「查看原版」。书签只在当前浏览器标记首选，随时可以取消。浏览器未允许本地存储时，标记仅在这次预览中有效。

| 版本 | 从哪里开始 |
| --- | --- |
| [A　清晨书房](styles/dawn.html) | 从一则晨读记录，读到学习、写作和出版第一本书的经历。 |
| [B　思维实验室](styles/lab.html) | 选一种思维，读它对应的问题，再试算一周的写作计划。拖动曲面旋转，空格暂停，方向键转动，Home 复位。图形仅为数学插画。 |
| [C　骥行山水](styles/ink.html) | 点「展卷」，点年份或用左右方向键翻阅年谱。 |
| [D　林骥的桌面](styles/desk.html) | 单击文件图标，用「开始」找便签。电脑上可以拖动标题栏，双击标题栏切换最大化。 |
| [原版](index.html) | 原首页和关于、思维、著作、写作页面继续沿用原有地址。 |

所有版本都可以离线打开。公众号原文、阅读记录出处和书店链接需要联网。选稿页和候选版标了 `noindex`，没有加入站点地图。选中书签不会发布网站，也不会替换原首页。

## 加一篇文章或一段经历

**在这台 Mac 上**，双击 [添加内容.command](添加内容.command)，在终端选择文章链接、站内文章或个人经历。按提示填写，站内正文每行一段，用独占一行的英文句点 `.` 结束。预览后输入 `y`，脚本将更新 [data/content.json](data/content.json) 和对应网页，并在浏览器打开对比页。录入时可按 Control + C 取消。整个过程在本机完成。

- 新文章排在第一篇，分类按钮从 `tag` 自动生成。
- 经历按四位数年份排列，放在「至今」之前。同一个年份可以有多条经历。
- 想改已有文字或顺序，直接编辑 [data/content.json](data/content.json)，保存后双击 [更新网站.command](更新网站.command)。浏览器已打开时，刷新页面查看。
- 所有字段均为将要公开的内容。请勿写入私人备注、账号密钥或尚未决定公开的信息。

### 直接编辑数据

使用 UTF-8 保存。列表中各项之间加英文逗号，最后一项后面不加。内容按纯文本显示，不写 HTML。不要直接改生成后的 HTML，下次更新会从数据重新生成。

`articles` 数组支持以下两种写法。`url` 和 `paragraphs` 二选一。

```json
[
  {
    "title": "文章标题",
    "summary": "一句话告诉读者能读到什么",
    "tag": "读书",
    "url": "https://example.com/article"
  },
  {
    "title": "另一篇文章",
    "summary": "这篇直接在网站里展开阅读",
    "tag": "随笔",
    "paragraphs": ["第一段正文。", "第二段正文。"]
  }
]
```

`timeline` 数组中的单条经历可参照下面的结构。

```json
{
  "year": "2026",
  "title": "在这里填写真实的经历",
  "paragraphs": ["当时我想做什么。", "我做了哪些尝试，有了什么结果。"]
}
```

| 数据字段 | 管理的内容 |
| --- | --- |
| `author`、`about` | 个人介绍、头像、公众号、身份介绍、记录天数和记录条数。统计截止月份在 `about.recordsThrough`，两项数字在 `about.records` |
| `articles`、`timeline` | 精选文章、个人经历 |
| `book`、`writing` | 书封、书目、成书过程、公众号和写作主题 |
| `thinking`、`example` | 三组九种思维、对应问题、写作计算器的数字与提示文本 |
| `moment` | 晨读记录、日期、开始时间、时长和出处。结束时间自动换算 |
| `home`、`editions` | 原版及四个候选版的开场文字和插画 |
| `site` | 域名、图标、导航文字、搜索和分享说明 |

编辑计算器提示时保留 `{goal}`、`{actual}` 等占位符。四种风格对人物经历有不同取舍，完整的原版正文仍保留在数据里。调整事实时，也请检查 `editions` 中的短介绍和 `site.pages` 的分享文案。

## 命令行维护

查看网站只需浏览器。录入和重新生成使用 Node.js 18 或以上版本，无需安装 npm 依赖。

```bash
node tools/add.mjs             # 按提示新增一条内容
node tools/build.mjs           # 检查数据，重新生成有变化的页面
node tools/build.mjs --check   # 只检查，不改文件
node tools/check.mjs           # 检查本地资源、锚点和临时副本中的录入流程
```

## 目录结构

- `data/content.json` 是唯一需要维护的内容文件。
- `tools/` 包含页面生成、录入和检查脚本。`classic.mjs` 生成原版，`reading.mjs` 提供共用阅读组件，四个候选版分别由同名模块生成。
- `index.html`、`about.html`、`thinking.html`、`book.html`、`writing.html` 和 `404.html` 为原版页面。
- `styles/` 放四个候选版，`compare.html` 直接嵌入实时页面。更新内容后无需重做缩略图。
- `assets/css/`、`assets/js/`、`assets/img/` 分别放样式、交互和原有图片。`assets/editions/` 放新插画及[创作说明](assets/editions/ART.md)。
- `CNAME`、`.nojekyll`、`sitemap.xml` 和 `robots.txt` 继续供原站使用。

## 本地预览

可以双击 `compare.html` 或 `index.html`。也可以在项目根目录运行以下命令，访问 [本地对比页](http://127.0.0.1:8788/compare.html)。

```bash
python3 -m http.server 8788 --bind 127.0.0.1
```

## 用 VS Code 编辑

仓库已内置 `.vscode/` 与 `.prettierrc`，装上编辑器后基本不用再配置：

- 打开文件夹后 VS Code 会提示安装推荐扩展（**Live Server** + **Prettier**），点安装即可
- 右键 `index.html` → **Open with Live Server** → 存盘自动刷新浏览器
- 保存时自动格式化（`editor.formatOnSave`，规则见 `.prettierrc`）
- 缩进与换行由 `.editorconfig` 统一为 2 空格 + LF

推荐扩展写在 `.vscode/extensions.json`，换机器时会被提示重装。

## 部署到 GitHub Pages

### 1. 核对待发布文件

这个仓库由 GitHub Pages 从 `main` 发布。发布前运行 `node tools/check.mjs` 并核对 `git status --short`，只提交准备公开的文件。提交源码、候选页、数据文件或素材说明，也会使相应文件可被访问。不要把本机的草稿目录一起提交。两个本地维护脚本均不会推送。

### 2. 开启 Pages

仓库 → **Settings → Pages**

- **Source**：`Deploy from a branch`
- **Branch**：`main` / `/ (root)`
- **Custom domain**：填 `linji.tech`，保存

> 免费账号要求仓库为 **public** 才能使用 Pages；私有仓库需 GitHub Pro。

### 3. 配置 DNS

在域名服务商处添加以下记录（`linji.tech` 是裸域，用 A / AAAA 记录）：

| 类型    | 主机记录  | 记录值                    |
| ----- | ----- | ---------------------- |
| A     | `@`   | `185.199.108.153`      |
| A     | `@`   | `185.199.109.153`      |
| A     | `@`   | `185.199.110.153`      |
| A     | `@`   | `185.199.111.153`      |
| CNAME | `www` | `linji-tech.github.io` |

IPv6（可选）：

| 类型 | 主机记录 | 记录值 |
| --- | --- | --- |
| AAAA | `@` | `2606:50c0:8000::153` |
| AAAA | `@` | `2606:50c0:8001::153` |
| AAAA | `@` | `2606:50c0:8002::153` |
| AAAA | `@` | `2606:50c0:8003::153` |

### 4. 等证书、开 HTTPS

DNS 生效后（通常几分钟到几小时），回到 Settings → Pages：

- 确认提示 `DNS check successful`
- 勾选 **Enforce HTTPS**（证书签发可能需要等待一段时间）

### 5. 验证

```bash
dig +short linji.tech A        # 应返回上面的 4 个 GitHub IP
curl -I https://linji.tech     # 应返回 200
```

## 维护说明

- 改原版样式请编辑 `assets/css/style.css`。四个候选版共用 `reading.css` 和各自的样式表。
- 调整正文后运行更新脚本。若提示格式错误，根据错误定位数据字段，修好后再运行。数据检查未通过时，已有页面会保留。
- 新增图片放入 `assets/img/`，在数据中使用以 `assets/` 开头的项目相对路径。
- 原版首页支持左右按钮和滑动切换。系统开启「减少动态效果」时，原版动画和数学曲面默认静止。

## 内容来源与边界

站内事实性内容（学历、履历、著作信息、思维体系、写作数据）均来自林骥公开发布的资料：
公众号「林骥」文章、《数据化分析》一书作者简介与后记、《数据化分析 Python 实战》前言等。

站内未包含任何未经确认的私人信息。如需补充个人经历、项目或作品，请先核对事实再写入。

2018 年记录时间、早起学习和写书的经历根据本人访谈整理。2022 年 2 月 9 日的晨读记录来自[林骥公开的时间记录示例](https://github.com/sjhfx/linji)。书房、骏马和像素风景均为插画，像素头像按站内原头像特征绘制。
