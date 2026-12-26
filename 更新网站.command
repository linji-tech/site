#!/bin/zsh
# 在 Finder 中双击。本脚本只在本机生成网页，不发布。
cd -- "$(dirname "$0")" || exit 1
export PATH="$HOME/.local/node24/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null 2>&1; then
  echo "未找到 Node.js。请安装 Node.js 18 或以上版本，再双击运行。"
  read -r "?按回车键关闭。"
  exit 1
fi
if node tools/build.mjs; then
  open "$PWD/compare.html"
else
  read -r "?请检查上面的错误，按回车键关闭。"
  exit 1
fi
