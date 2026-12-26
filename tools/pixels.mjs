/* 按像素网格绘制的桌面图标。小号和大号共用同一套图形。 */
const outline = "#142447";
const shape = (fill, d) => `<path fill="${fill}" d="${d}"/>`;
const pen = (d) => shape(outline, d);
const white = (d) => shape("#fffdf2", d);
const gold = (d) => shape("#ffbc27", d);
const blue = (d) => shape("#3884f4", d);
const sky = (d) => shape("#8bd9ff", d);
const coral = (d) => shape("#ff624c", d);

const glyphs = {
  home: [
    pen("M3 2h26v2h2v18h-2v2h-9v2h5v2h2v3H5v-3h2v-2h5v-2H3v-2H1V4h2Z"),
    white("M3 4h26v18H3zM9 28h14v1H9zM14 24h4v2h-4z"),
    shape("#abb5cb", "M3 21h25V4h1v18H3zM14 24h4v1h-4zM7 28h2v1H7zM23 28h2v1h-2z"),
    pen("M5 6h22v13H5Z"),
    blue("M6 7h20v11H6Z"),
    sky("M6 7h20v1H7v4H6zM7 8h3v1H8v2H7Z"),
    white("M11 9h2v4h-2zM19 9h2v4h-2zM12 14h2v1h4v-1h2v1h-1v1h-6v-1h-1Z"),
    shape("#25a85d", "M24 20h3v1h-3z"),
  ],
  story: [
    pen("M2 4h11v2h3v1h12v2h2v18h-2v2H3v-2H1V5h1Z"),
    gold("M3 6h9v2h3v1h13v16H3z"),
    shape("#e88528", "M4 10h24v14H4z"),
    pen("M6 9h19v3h6v6h-1v5h-1v4H3v-8h1v-5h2z"),
    white("M7 10h17v4H7Z"),
    shape("#ffdf54", "M6 14h23v4h-1v5h-1v4H4v-8h1v-4h1Z"),
    white("M6 14h23v1H6zM5 15h1v5H5z"),
    gold("M27 18h1v5h-1v4H4v-2h21v-2h1v-3h1Z"),
    shape("#fff49c", "M7 16h7v1H7zm0 2h3v1H7z"),
  ],
  book: [
    pen("M7 1h20v2h2v26h-2v2H6v-1H4v-2H2V5h2V3h3Z"),
    white("M7 3h19v3H7v2H4V5h3Z"),
    shape("#8794c6", "M7 4h18v1H7z"),
    blue("M7 7h20v22H7Z"),
    shape("#254ba7", "M4 8h2v20H4zM8 7h1v22H8Zm1 19h18v3H9zM24 8h3v18h-3z"),
    sky("M10 7h17v1H10Z"),
    gold("M11 11h12v2H11zm0 4h9v1h-9zm1 7h2v2h-2zm4-2h2v4h-2zm4-2h2v6h-2z"),
    coral("M18 2h5v6h-2V7h-2v1h-1Z"),
  ],
  thinking: [
    pen("M14 1h4v2h4v2h4v2h4v17h-4v2h-4v2h-4v2h-4v-2h-4v-2H6v-2H2V7h4V5h4V3h4Z"),
    shape("#80ffda", "M14 3h4v2h4v2h4v2h-4v2h-4v2h-4v-2h-4V9H6V7h4V5h4Z"),
    shape("#31c1ae", "M17 5h4v2h-2v2h-4V7h2zM14 11h4v2h-4zM22 7h4v2h-4z"),
    shape("#a988ff", "M4 10h2v2h4v2h4v12h-3v-2H7v-2H4z"),
    shape("#7345d6", "M4 19h3v2h4v2h3v4h-3v-2H7v-2H4Z"),
    blue("M28 10h-2v2h-4v2h-4v12h3v-2h4v-2h3Z"),
    sky("M18 14h4v-2h4v-2h2v6h-3v3h-4v2h-3Z"),
    white("M2 1h1v2h2v1H3v2H2V4H0V3h2zM28 25h1v2h2v1h-2v2h-1v-2h-2v-1h2zM14 5h-3v2h3z"),
  ],
  writing: [
    pen("M5 1h16v2h2v2h2v2h2v23H5v-1H3V3h2Z"),
    white("M5 3h14v7h6v18H5zM21 5h1v2h2v1h-3z"),
    sky("M5 26h19v2H5zm18-16h2v16h-2z"),
    blue("M8 7h8v2H8zM8 12h12v2H8zM8 16h7v2H8zM8 20h5v2H8Z"),
    pen("M29 10h-3v2h-2v2h-2v2h-2v2h-2v2h-2v2h-2v6h6v-2h2v-2h2v-2h2v-2h2v-2h2v-2h2v-3h-1v-2h-2z"),
    gold("M25 14h2v2h1v1h-2v2h-2v2h-2v2h-2v2h-1v-2h-2v-1h2v-2h2v-2h2v-2h2Z"),
    white("M16 23h1v1h1v2h-2Z"),
    coral("M27 12h2v1h1v2h-2v-1h-1Z"),
  ],
  plan: [
    pen("M6 1h20v2h2v26h-2v2H6v-2H4V3h2Z"),
    white("M6 3h20v25H6z"),
    shape("#9bb6da", "M6 27h19V3h1v26H6z"),
    pen(
      "M8 5h16v8H8zM8 15h4v3H8zm6 0h4v3h-4zm6 0h4v3h-4zM8 20h4v2H8zm6 0h4v2h-4zM8 24h4v2H8zm6 0h4v2h-4z",
    ),
    shape("#68ec87", "M9 6h14v6H9Z"),
    pen("M19 7h3v4h-3z"),
    shape("#68ec87", "M20 8h1v2h-1z"),
    coral("M20 20h4v6h-4Z"),
  ],
  contact: [
    pen("M1 6h30v21H1Z"),
    white("M3 8h26v17H3Z"),
    sky("M3 10h2v2h2v2h2v2h2v1H9v2H7v2H5v2H3zM29 10h-2v2h-2v2h-2v2h-2v1h2v2h2v2h2v2h2Z"),
    blue("M3 23h2v-2h2v-2h2v-2h2v2H9v2H7v2H5v2H3zM29 23h-2v-2h-2v-2h-2v-2h-2v2h2v2h2v2h2v2h2Z"),
    pen("M3 8h2v2h2v2h2v2h2v2H9v-2H7v-2H5v-2H3zM29 8h-2v2h-2v2h-2v2h-2v2h2v-2h2v-2h2v-2h2Z"),
    coral("M11 14h4v2h2v-2h4v5h-2v2h-2v2h-2v-2h-2v-2h-2Z"),
  ],
  sun: [
    pen(
      "M14 2h4v4h-4zM5 5h3v2h2v3H7V8H5zm19 0h3v3h-2v2h-3V7h2zM1 14h5v4H1zm25 0h5v4h-5zM14 26h4v5h-4zM6 22h4v3H8v2H5v-3h1zm16 0h3v2h2v3h-3v-2h-2zM12 7h8v2h3v3h2v8h-2v3h-3v2h-8v-2H9v-3H7v-8h2V9h3Z",
    ),
    gold("M13 9h6v2h3v2h1v6h-2v2h-2v2h-6v-2h-2v-2H9v-6h2v-2h2z"),
    shape("#fff551", "M13 9h6v2h2v5h-2v3h-6v-2h-2v-6h2z"),
    pen("M12 13h2v3h-2zm6 0h2v3h-2zm-5 5h6v1h-6Z"),
  ],
};

export const symbols = `<svg class="sprites" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" width="0" height="0">
  ${Object.entries(glyphs)
    .map(([id, paths]) => `<symbol id="pixel-${id}" viewBox="0 0 32 32">${paths.join("")}</symbol>`)
    .join("")}
</svg>`;
export const pixel = (id) =>
  `<svg class="pixel" width="48" height="48" viewBox="0 0 32 32" aria-hidden="true" shape-rendering="crispEdges"><use href="#pixel-${id}"/></svg>`;

// 黑框眼镜、白衬衫与侧分发型沿用站内头像的特征。
export function pixelPortrait(name) {
  const skin = (d) => shape("#ffcf9d", d);
  const shadow = (d) => shape("#ec996c", d);
  return `<svg class="pixel-face" role="img" aria-label="${name}的像素头像" width="192" height="192" viewBox="0 0 48 48" shape-rendering="crispEdges">
    <rect width="48" height="48" fill="#94d7ff"/>
    ${white("M0 29h5v-2h2v-2h7v11H0zM34 30h4v-4h4v-2h4v3h2v11H34zM0 10h2V8h3V6h5v3h2v3H0Z")}
    ${sky("M0 34h48v14H0Z")}
    ${shape("#6eaae9", "M0 36h48v12H0Z")}
    ${pen("M15 4h4V2h11v2h4v2h3v3h2v4h2v9h-1v7h-2v2h-3v6h3v2h5v2h3v2h2v5H0v-5h2v-2h4v-2h5v-2h3v-3h-2v-3h-2v-4H8v-7H6v-9h2V8h3V6h4Z")}
    ${shape("#28385a", "M10 10h3V8h3V6h5V4h7v2h-8v2h-4v2h-3v3h-3zM29 5h3v2h3v3h-2V8h-4Z")}
    ${skin("M14 15h4v-2h6v-2h4v2h3v3h2v4h2v3h2v-1h2v5h-2v2h-4v3h-2v2h-3v2h-9v-1h-3v-2h-2v-3h-2V20h2z")}
    ${shadow("M29 13h2v3h2v4h2v7h-2v4h-2v2h-3v2h-7v-1h5v-2h3v-3h2V18h-2zM36 24h2v2h-2zM14 29h2v1h-2zM27 28h3v1h-3Z")}
    ${pen("M13 18h5v1h-5zM24 18h5v1h-5zM8 20h12v1h2v-1h12v1h2v2h-3v3h-2v2h-7v-1h-2v-4h-2v3h-1v2h-7v-1h-2v-2H8Z")}
    ${white("M11 22h7v4h-6v-1h-1zM24 22h7v3h-1v1h-6Z")}
    ${pen("M14 23h2v3h-2zM26 23h2v3h-2zM20 26h1v2h-1v1h2v1h-3v-3h1zM18 31h6v-1h2v1h-1v1h-6v-1Z")}
    ${skin("M18 37h11v-2h3v4h-3v2h-2v2h-6v-2h-2v-2h-1Z")}
    ${shadow("M18 37h11v-2h3v2h-3v2H18Z")}
    ${white("M2 44h3v-2h5v-2h3v3h2v3h2v-1h2v-2h2v2h2v3H2zM15 38h2v2h2v2h-2v1h-1v-2h-1zM33 37h1v4h-2v2h-2v-2h-2v-1h3v-2h2Z M25 45h2v-2h2v2h2v1h2v-3h2v-3h3v2h5v2h3v4H25z")}
    ${shape("#91bcea", "M2 44h3v4H2zm3-2h5v2H5zm34 0h4v2h-4zm4 2h3v4h-3zM20 45h2v3h-2zM26 45h2v3h-2z")}
    </svg>`;
}
