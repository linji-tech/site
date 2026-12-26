#!/bin/zsh
# 在 Finder 中双击。保存后更新各版网页并打开对比页。
cd -- "$(dirname "$0")" || exit 1
export PATH="$HOME/.local/node24/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null 2>&1; then
  echo "未找到 Node.js。请安装 Node.js 18 或以上版本，再双击运行。"
  read -r "?按回车键关闭。"
  exit 1
fi
node tools/add.mjs
case $? in
  0) open "$PWD/compare.html" ;;
  2|130) exit 0 ;;
  *) read -r "?请检查上面的错误，按回车键关闭。"; exit 1 ;;
esac
