/* 数学曲面是思维的图形索引。以闭合空间曲线为轴，沿法平面扫出管面。 */
(() => {
  "use strict";
  const canvas = document.getElementById("sculpture");
  const ctx = canvas.getContext("2d");
  const one = (s) => document.querySelector(s);
  const buttons = [...document.querySelectorAll(".sequence button")];
  const spin = one(".spin");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const thumb = new URLSearchParams(location.search).has("thumb");
  const TAU = Math.PI * 2,
    { cos, sin, hypot } = Math;
  const presets = [
    // 圆周圈数、纵向波数、径向振幅、高度、管径、初始俯仰与转角
    [2, 3, 0.88, 1.22, 0.84, 0.48, -0.18],
    [1, 2, 0.3, 1.47, 0.72, 0.72, 0.6],
    [3, 4, 0.94, 1.05, 0.59, 0.56, -0.1],
    [2, 5, 0.76, 0.97, 0.66, 0.72, 0.3],
    [3, 2, 1.07, 1.13, 0.77, 0.27, 0.12],
    [1, 3, 0.71, 0.95, 0.66, 0.35, 0.27],
    [4, 3, 1.04, 1.06, 0.58, 0.32, -0.18],
    [3, 5, 0.7, 1.16, 0.52, 0.57, 0.6],
    [1, 5, 0.57, 0.71, 0.64, 0.59, 0.22],
  ];
  const rings = 312,
    facets = 52,
    count = rings * facets;
  const point = new Float32Array(count * 3);
  const screen = new Float32Array(count * 3);
  const order = Array.from({ length: rings }, (_, i) => i);
  const stops = [
    [179, 255, 170],
    [68, 255, 224],
    [51, 209, 255],
    [78, 125, 255],
    [131, 96, 255],
    [207, 142, 255],
    [125, 122, 255],
    [50, 195, 255],
    [179, 255, 170],
  ];
  const colors = order.map((i) => {
    const f = (i / rings) * (stops.length - 1),
      n = Math.floor(f);
    const rgb = stops[n].map((v, j) => Math.round(v + (stops[n + 1][j] - v) * (f - n)));
    return `rgb(${rgb.join(",")})`;
  });

  let index = 0,
    pitch = 0,
    yaw = 0,
    roll = 0,
    w = 0,
    h = 0,
    auto = false,
    dragging = null;
  let raf = 0,
    previous = 0,
    visible = true;
  function reset() {
    pitch = presets[index][5];
    yaw = 0;
    roll = presets[index][6];
  }
  function model() {
    const [p, q, amp, height, radius] = presets[index];
    for (let i = 0; i < rings; i++) {
      const t = (TAU * i) / rings;
      const r = 1.89 + amp * cos(q * t),
        s = p * t;
      const x = r * cos(s),
        y = r * sin(s),
        z = height * sin(q * t);
      const dr = -amp * q * sin(q * t);
      const dx = dr * cos(s) - p * r * sin(s),
        dy = dr * sin(s) + p * r * cos(s),
        dz = height * q * cos(q * t);
      const a = hypot(dx, dy),
        b = hypot(a, dz);
      const nx = -dy / a,
        ny = dx / a,
        bx = (-dx * dz) / (a * b),
        by = (-dy * dz) / (a * b),
        bz = a / b;
      for (let j = 0; j < facets; j++) {
        const f = (TAU * j) / facets + t * 2;
        const rad = radius * (1 + 0.1 * sin(t * q + 0.9) + 0.055 * cos(3 * f + t * 4));
        const l = rad * cos(f),
          m = rad * sin(f);
        const k = (i * facets + j) * 3;
        point[k] = x + nx * l + bx * m;
        point[k + 1] = y + ny * l + by * m;
        point[k + 2] = z + bz * m;
      }
    }
  }

  function draw() {
    if (!ctx || !w || !h) return;
    ctx.clearRect(0, 0, w, h);
    const cy = cos(yaw),
      sy = sin(yaw),
      cx = cos(pitch),
      sx = sin(pitch),
      cr = cos(roll),
      sr = sin(roll);
    let xmin = Infinity,
      xmax = -Infinity,
      ymin = Infinity,
      ymax = -Infinity;
    for (let k = 0; k < count * 3; k += 3) {
      const x = point[k] * cr - point[k + 1] * sr,
        y = point[k] * sr + point[k + 1] * cr,
        z = point[k + 2];
      const y1 = y * cx + z * sx,
        z1 = -y * sx + z * cx;
      const x2 = x * cy + z1 * sy,
        z2 = z1 * cy - x * sy;
      const perspective = 12 / (12 - z2);
      const u = x2 * perspective,
        v = y1 * perspective;
      screen[k] = u;
      screen[k + 1] = v;
      screen[k + 2] = z2;
      if (u < xmin) xmin = u;
      if (u > xmax) xmax = u;
      if (v < ymin) ymin = v;
      if (v > ymax) ymax = v;
    }
    const compact = w < 530,
      available = h - (compact ? 34 : 22);
    const size = Math.min((w * 0.94) / (xmax - xmin), (available * 0.96) / (ymax - ymin));
    ctx.save();
    ctx.translate(w * 0.5, available * 0.5);
    ctx.scale(size, size);
    ctx.translate(-(xmax + xmin) / 2, -(ymax + ymin) / 2);
    // 远处的截面先画，近处的各圈用半透明底色压暗背面的线条。
    const stride = facets * 3;
    order.sort(
      (i, j) =>
        screen[i * stride + 2] +
        screen[i * stride + stride / 2 + 2] -
        (screen[j * stride + 2] + screen[j * stride + stride / 2 + 2]),
    );
    const width = compact ? 0.76 : 1.04;
    const dark = "#0b1021";
    ctx.lineJoin = "round";
    for (const i of order) {
      const start = i * stride,
        end = start + stride,
        step = i === rings - 1 ? -(rings - 1) * stride : stride;
      const depth = Math.min(1, Math.max(0, 0.58 + screen[start + 2] * 0.12));
      const color = colors[i];
      ctx.globalCompositeOperation = "source-over";
      ctx.beginPath();
      for (let k = start; k < end; k += 3) ctx.lineTo(screen[k], screen[k + 1]);
      ctx.closePath();
      ctx.fillStyle = dark;
      ctx.globalAlpha = 0.135;
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = width / size;
      ctx.globalAlpha = 0.25 + 0.55 * depth;
      ctx.stroke();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.18 + depth * 0.45;
      ctx.lineWidth = (width * 0.81) / size;
      ctx.beginPath();
      for (let k = start; k < end; k += 3) {
        ctx.moveTo(screen[k], screen[k + 1]);
        ctx.lineTo(screen[k + step], screen[k + step + 1]);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function resize() {
    if (!ctx) return;
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    const ratio = thumb ? 1 : Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  }
  function tick(now) {
    if (now - previous >= 32) {
      const dt = Math.min(70, now - previous);
      yaw += dt * 0.00016;
      roll += dt * 0.00008;
      previous = now;
      draw();
    }
    raf = requestAnimationFrame(tick);
  }
  function schedule() {
    cancelAnimationFrame(raf);
    if (auto && visible && !document.hidden && !dragging) {
      previous = performance.now();
      raf = requestAnimationFrame(tick);
    }
  }
  function play(value) {
    auto = !!ctx && value && !thumb;
    spin.dataset.playing = String(auto);
    spin.title = auto ? "暂停旋转" : "开始旋转";
    spin.setAttribute("aria-label", spin.title);
    schedule();
  }
  function select(n) {
    index = n;
    const { series, title, q, note } = buttons[n].dataset;
    const code = String(n + 1).padStart(2, "0");
    buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === n)));
    one(".plot-label span").textContent = code;
    one(".plot-label b").textContent = title;
    one(".result .readout").textContent = `${series} / ${code}   ${title}`;
    one(".result h3").textContent = q;
    one(".result p").textContent = note;
    reset();
    model();
    draw();
  }
  buttons.forEach((b, i) =>
    b.addEventListener("click", () => {
      select(i);
      const result = one(".result");
      const bottom = result.getBoundingClientRect().bottom;
      if (bottom > innerHeight)
        result.scrollIntoView({ block: "end", behavior: motion.matches ? "instant" : "smooth" });
    }),
  );
  spin.addEventListener("click", () => play(!auto));
  canvas.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || !e.isPrimary) return;
    canvas.setPointerCapture(e.pointerId);
    dragging = { id: e.pointerId, x: e.clientX, y: e.clientY };
    schedule();
  });
  canvas.addEventListener("pointermove", (e) => {
    if (dragging?.id !== e.pointerId) return;
    yaw += (e.clientX - dragging.x) * 0.011;
    pitch += (e.clientY - dragging.y) * 0.011;
    dragging.x = e.clientX;
    dragging.y = e.clientY;
    draw();
  });
  canvas.addEventListener("lostpointercapture", () => {
    dragging = null;
    schedule();
  });
  canvas.addEventListener("keydown", (e) => {
    if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", " "].includes(e.key)) return;
    e.preventDefault();
    if (e.key === " ") {
      play(!auto);
      return;
    }
    play(false);
    if (e.key === "Home") reset();
    if (e.key === "ArrowLeft") yaw -= 0.18;
    if (e.key === "ArrowRight") yaw += 0.18;
    if (e.key === "ArrowUp") pitch -= 0.18;
    if (e.key === "ArrowDown") pitch += 0.18;
    draw();
  });
  motion.addEventListener("change", () => play(!motion.matches));
  document.addEventListener("visibilitychange", schedule);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }).observe(canvas);
  }
  one(".instruments").hidden = false;
  spin.hidden = !ctx;
  select(0);
  resize();
  play(!motion.matches);
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas);
  else addEventListener("resize", resize);
})();
