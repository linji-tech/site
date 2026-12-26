# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概况

linji.tech 是林骥的个人网站：纯静态 HTML/CSS/JS，无构建步骤、无依赖、无测试。推送到 `main` 分支后由 GitHub Pages 自动发布（根目录 `/`，自定义域名由 `CNAME` 决定，`.nojekyll` 关闭 Jekyll 处理，两者都不要删）。

## 常用命令

```bash
# 本地预览（在仓库根目录执行）
python3 -m http.server 8788   # 打开 http://127.0.0.1:8788

# 格式化（规则见 .prettierrc：printWidth 100、2 空格、LF）
npx prettier --write "*.html" "assets/**/*.{css,js}"
```

VS Code 用户也可以用 Live Server（端口 5500，见 `.vscode/settings.json`），并在保存时自动跑 Prettier。

## 架构要点

- **没有模板系统**：每个页面（`index` / `about` / `thinking` / `book` / `writing` / `404`）都是完整的独立 HTML。页头导航（`.nav`）和页脚导航（`.footer-nav`）在每页重复，改一处要同步改所有页面。当前页的导航链接用 `aria-current="page"` 标记。
- **新增页面**要同时更新三处：所有页面的页头导航、页脚导航，以及 `sitemap.xml`。每页 `<head>` 里有 `title`、`description`、`canonical`、`og:*` 等元信息，需按页面改写；全站 `<title>` 统一为「林骥」。
- **样式**：全部在 `assets/css/style.css`。配色、字体、宽度等设计变量集中在顶部 `:root`，改视觉风格优先改变量。
- **脚本**：`assets/js/main.js` 是无依赖的 IIFE，负责移动端导航开关、滚动后页头加 `is-scrolled`、页脚 `#year` 年份，以及入场动画：给元素加 `class="reveal"`（可选 `data-delay="毫秒"`），进入视口时会被加上 `is-in`。
- **资源路径**：图片放在 `assets/img/`，一律用相对路径引用，不要用 `/` 开头的绝对路径。

## 内容规则

- 站内事实性内容（学历、履历、著作、思维体系、写作数据）都来自林骥公开发布的资料（公众号「林骥」、《数据化分析》等书的作者简介、前言与后记）。不要编造或补充未经确认的个人信息。需要新增经历、数字或作品时，先向用户确认事实。
- 文案和提交信息使用中文。提交历史的习惯是一次只做一处改动，提交信息直接描述改了什么，例如「导航「思维体系」简化为「思维」」。
