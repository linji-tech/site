/* 首屏粒子、数据波和三叶结。所有动画共用一条时间轴，静止时只绘制一帧。 */
(() => {
  "use strict";
  const hero = document.querySelector(".showcase");
  const horse = document.querySelector(".horse");
  const horseImage = horse?.querySelector("img");
  const cover = document.querySelector(".cover-art");
  const knot = document.querySelector(".knot");
  const flow = document.querySelector(".flow");
  const target = hero || knot;
  if (!target) return;

  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const { sin, cos, PI } = Math;
  const tau = PI * 2;
  let playing = !media.matches;
  let visible = true;
  let scene = hero ? 0 : 1;
  let frame,
    last,
    time = 0;
  let width, height, field, points, portrait, horseBox;
  let x = 0,
    y = 0,
    aimX = 0,
    aimY = 0;
  let ripple = null;

  if (hero) {
    const slides = hero.querySelectorAll(".slide");
    const controls = hero.querySelector(".scene-controls");
    const change = (step) => {
      scene = (scene + slides.length + step) % slides.length;
      slides.forEach((slide, i) => {
        slide.hidden = i !== scene;
      });
      hero.dataset.scene = scene;
      controls.querySelector("b").textContent = String(scene + 1).padStart(2, "0");
      render();
    };
    controls.hidden = false;
    controls.querySelector(".next").onclick = () => change(1);
    controls.querySelector(".prev").onclick = () => change(-1);
    controls.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") change(1);
      if (event.key === "ArrowLeft") change(-1);
    });

    let touch;
    hero.addEventListener(
      "touchstart",
      (event) => {
        touch = event.touches.length === 1 ? event.touches[0] : null;
      },
      { passive: true },
    );
    hero.addEventListener("touchend", (event) => {
      if (!touch) return;
      const end = event.changedTouches[0];
      const dx = touch.clientX - end.clientX;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(touch.clientY - end.clientY) * 2) {
        change(Math.sign(dx));
      }
      touch = null;
    });
  }

  target.addEventListener("pointermove", (event) => {
    const rect = target.getBoundingClientRect();
    aimX = (event.clientX - rect.left) / rect.width - 0.5;
    aimY = (event.clientY - rect.top) / rect.height - 0.5;
  });
  target.addEventListener("pointerleave", () => {
    aimX = aimY = 0;
  });
  target.addEventListener("pointerdown", (event) => {
    if (!hero || !playing || event.target.closest("a,button")) return;
    const rect = target.getBoundingClientRect();
    ripple = { x: event.clientX - rect.left, y: event.clientY - rect.top, start: time };
  });

  // 在透视投影前采样三维曲线的管状表面。各截面沿曲线切线旋转。
  function buildKnot() {
    const tube = [];
    const rings = 440;
    for (let i = 0; i < rings; i++) {
      const t = (tau * i) / rings;
      const center = [sin(t) + 2 * sin(2 * t), cos(t) - 2 * cos(2 * t), -sin(3 * t)];
      const dx = cos(t) + 4 * cos(2 * t),
        dy = -sin(t) + 4 * sin(2 * t),
        dz = -3 * cos(3 * t);
      const length = Math.hypot(dx, dy, dz),
        flat = Math.hypot(dx, dy);
      const nx = -dy / flat,
        ny = dx / flat;
      for (let j = 0; j < 64; j++) {
        const a = (j / 64) * tau + 4 * t;
        const r = 0.47 + 0.095 * cos(3 * a - 7 * t);
        const u = r * cos(a),
          v = (r * sin(a)) / length;
        tube.push(
          center[0] + nx * u - ny * dz * v,
          center[1] + ny * u + nx * dz * v,
          center[2] + flat * v,
          j % 8 === 0 ? 1.5 : 0.7 + 0.21 * cos(7 * a - 4 * t),
        );
      }
    }
    return new Float32Array(tube);
  }

  function drawKnot() {
    if (!points) points = buildKnot();
    const ctx = knot.getContext("2d");
    if (!ctx) return;
    const w = knot.width,
      h = knot.height;
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    const yaw = sin(time * 0.34) * 0.91 + x * 1.2;
    const pitch = sin(time * 0.36) * 0.42 - y - 0.3;
    const cy = cos(yaw),
      sy = sin(yaw),
      cp = cos(pitch),
      sp = sin(pitch);
    const colors = ["#1744be", "#1768eb", "#238bff", "#38bdff", "#41e4ff", "#85fff9", "#ecffff"];
    for (let i = 0; i < points.length; i += 4) {
      const a = cy * points[i] + sy * points[i + 2];
      const b = -sy * points[i] + cy * points[i + 2];
      const c = points[i + 1] * cp - sp * b;
      const z = points[i + 1] * sp + cp * b;
      const scale = 1 / (1 - z * 0.053);
      const size = (scale * points[i + 3] * w) / 440;
      ctx.fillStyle = colors[Math.max(0, Math.min(6, (3.4 + z + a * 0.42) | 0))];
      ctx.globalAlpha = Math.min(1, (0.51 + 0.1 * z) * points[i + 3]);
      ctx.fillRect(w / 2 + (a * scale * h) / 7.5, h / 2 + (c * scale * h) / 7.5, size, size);
    }
  }

  // 流动的曲面网格，横向为采样位置，纵深控制振幅与亮度。
  function drawWaves(ctx) {
    const t = time * 0.38;
    const rows = portrait ? 22 : 36;
    const columns = Math.ceil(width / 4.5);
    const amplitude = portrait ? width * 0.085 : Math.min(height * 0.105, width * 0.075);
    const base = portrait ? horseBox.height + 25 : height * 0.807;
    const ribbon = ctx.createLinearGradient(0, 0, width, 0);
    ribbon.addColorStop(0, "#196bbc");
    ribbon.addColorStop(0.3, "#42ccff");
    ribbon.addColorStop(0.59, "#5cffff");
    ribbon.addColorStop(1, "#154bdb");
    ctx.fillStyle = ctx.strokeStyle = ribbon;
    ctx.lineWidth = 0.6;
    for (let row = 0; row < rows; row++) {
      const z = row / rows;
      const phase = t + z * 2.1 + x * 0.75;
      const strength = 0.5 + 0.5 * cos(phase * 2.9 - t * 3.6);
      ctx.globalAlpha = 0.1 + strength * 0.27;
      ctx.beginPath();
      for (let col = -3; col <= columns + 3; col++) {
        const u = col / columns;
        const px = u * width + 12 * sin(phase + u * 3);
        const py =
          base +
          amplitude *
            ((z - 0.5) * 0.65 +
              0.43 * sin(u * 7 + phase - 1.8) +
              0.22 * sin(u * 10.5 - z * 2.3 - t + y) -
              0.88 * u * u * u);
        const r = 0.65 + 0.8 * strength;
        if (row % 4) ctx.rect(px, py, r, r);
        else ctx.lineTo(px, py);
      }
      if (row % 4) ctx.fill();
      else ctx.stroke();
    }
  }

  // 三次贝塞尔曲线使用原图的坐标。光点沿鬃毛与轮廓流动，图片本身保留原始比例。
  const paths = [
    [435, 149, 680, -180, 935, 538, 1448, 115],
    [504, 107, 880, 4, 885, 642, 1448, 240],
    [566, 129, 822, 160, 882, 543, 1448, 472],
    [737, 175, 937, 661, 1320, 71, 1448, 189],
    [428, 221, 891, 250, 885, 521, 1425, 587],
    [368, 181, 558, 96, 705, 72, 850, 154],
    [299, 188, 454, 81, 846, 487, 433, 664],
    [142, 769, 200, 615, 189, 349, 276, 221],
    [379, 999, 738, 556, 807, 530, 1383, 630],
    [529, 992, 848, 638, 939, 714, 1412, 732],
  ];

  function drawSparks(ctx) {
    ctx.save();
    const scale = horseBox.width / 1448;
    const dx = x * 16 + 3 * sin(time * 0.57);
    const dy = y * 14 + 4 * sin(time * 0.8);
    horseImage.style.transform = `translate3d(${dx}px,${dy}px,0)`;
    ctx.translate(horseBox.left + dx, horseBox.top + dy);
    ctx.scale(scale, scale);
    ctx.fillStyle = "#a2ffff";
    for (let i = 0; i < paths.length; i++) {
      const p = paths[i];
      const count = i < 5 ? 100 : 38;
      for (let j = 0; j < count; j++) {
        const angle = j * 123.4 + i * 45;
        const t = (j * 0.618 + time * (0.16 + 0.06 * sin(angle))) % 1;
        const u = 1 - t;
        const a = u * u * u,
          b = 3 * u * u * t,
          c = 3 * u * t * t,
          d = t * t * t;
        const drift = 18 * sin(angle + time) * sin(j * 2);
        const px = p[0] * a + p[2] * b + p[4] * c + p[6] * d;
        const py = p[1] * a + p[3] * b + p[5] * c + p[7] * d + drift;
        const size = (0.6 + 0.4 * sin(angle + time * 4)) * (j % 6 ? 3 : 5);
        ctx.globalAlpha = sin(PI * t) * 0.83;
        ctx.fillRect(px, py, size, size);
        if (size > 4) {
          ctx.globalAlpha *= 0.18;
          ctx.beginPath();
          ctx.arc(px, py, 8, 0, tau);
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  function drawField() {
    const ctx = flow.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = "lighter";
    drawWaves(ctx);
    if (scene === 0) drawSparks(ctx);
    const age = ripple && time - ripple.start;
    if (age > 1.5) ripple = null;
    for (const star of field) {
      const f = time * star.speed + star.phase;
      const stream = star.trail;
      let px = star.u * width + (x * 45 + 8 * sin(f)) * star.size;
      let py = star.v * height + (y * 35 + 9 * cos(f)) * star.size;
      if (stream) {
        const along = (star.u + time * 0.058) % 1;
        px = width * (0.56 + along * 0.45);
        py =
          height * (0.24 + 0.21 * along + star.v * 0.4 - 0.19 + 0.065 * sin(along * 7 + f * 0.35));
      }
      let size = star.size;
      if (ripple) {
        const dx = px - ripple.x,
          dy = py - ripple.y;
        const d = Math.hypot(dx, dy) || 1;
        const push = Math.max(0, 1 - Math.abs(d - age * 375) / 100) * (1 - age / 1.5);
        px += (dx / d) * push * 46;
        py += (dy / d) * push * 46;
        size *= 1 + push * 4;
      }
      ctx.fillStyle = star.color;
      ctx.globalAlpha = (0.54 + 0.38 * sin(f * 2)) * (px < width * 0.43 ? 0.46 : 1);
      ctx.fillRect(px, py, size, size);
      if (size > 1.8) {
        ctx.globalAlpha *= 0.12;
        ctx.beginPath();
        ctx.arc(px, py, size * 2.2, 0, tau);
        ctx.fill();
      }
    }
  }

  function render() {
    if (scene === 1) drawKnot();
    if (!hero) return;
    if (scene === 2) {
      cover.style.setProperty("--rx", -y * 18 + "deg");
      cover.style.setProperty("--ry", x * 25 + 5 * sin(time) + "deg");
    }
    drawField();
  }

  function resize() {
    const ratio = Math.min(devicePixelRatio, 2);
    knot.width = Math.round(knot.clientWidth * ratio);
    knot.height = Math.round(knot.width * 0.9);
    if (hero) {
      width = flow.clientWidth;
      height = flow.clientHeight;
      const rect = horse.getBoundingClientRect();
      const bounds = flow.getBoundingClientRect();
      horseBox = {
        left: rect.left - bounds.left,
        top: rect.top - bounds.top,
        width: rect.width,
        height: rect.height,
      };
      portrait = !!getComputedStyle(hero).getPropertyValue("--art-height");
      flow.width = Math.round(width * ratio);
      flow.height = Math.round(height * ratio);
      flow.getContext("2d")?.setTransform(ratio, 0, 0, ratio, 0, 0);
      const random = Math.random;
      field = Array.from({ length: Math.min(1400, width * 0.95) | 0 }, () => ({
        u: random(),
        v: random(),
        size: 0.45 + 1.65 * random() ** 3,
        phase: tau * random(),
        speed: 0.25 + random(),
        trail: width > 760 && random() < 0.38,
        color: random() > 0.3 ? "#319dfb" : "#9cfbff",
      }));
    }
    render();
  }

  function tick(now) {
    if (last == null || now - last >= 1000 / 30 - 1) {
      time += last == null ? 0 : Math.min(0.06, (now - last) / 1000);
      last = now;
      x += (aimX - x) * 0.08;
      y += (aimY - y) * 0.08;
      render();
    }
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    last = null;
    if (visible && playing && !document.hidden) frame = requestAnimationFrame(tick);
  }

  const pause = document.createElement("button");
  pause.className = "motion-toggle";
  const updateMotion = () => {
    pause.title = playing ? "暂停动效" : "播放动效";
    pause.setAttribute("aria-label", pause.title);
    document.body.classList.toggle("still", !playing);
    sync();
  };
  pause.onclick = () => {
    playing = !playing;
    updateMotion();
  };
  document.querySelector(".header-inner .contact-link").before(pause);
  media.addEventListener("change", () => {
    playing = !media.matches;
    updateMotion();
  });
  document.addEventListener("visibilitychange", sync);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(target);
  }
  window.addEventListener("resize", resize);
  resize();
  updateMotion();
})();
