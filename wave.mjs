export function draw(canvas) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    d = devicePixelRatio;
  canvas.width = w * d;
  canvas.height = h * d;
  const ctx = canvas.getContext("2d");
  ctx.scale(d, d);
  ctx.fillStyle = "#bafa59";
  for (let row = 0; row < 62; row++) {
    const t = row / 62;
    for (let x = w * 0.36; x < w; x += 4) {
      const u = (x / w - 0.36) / 0.64;
      const y =
        h *
        (0.5 +
          0.3 * (t - 0.5) +
          0.2 * Math.sin(9 * u + 3 * t) +
          0.09 * Math.sin(16 * u - 4 * t));
      ctx.globalAlpha = Math.max(
        0,
        Math.sin(u * Math.PI) ** 0.6 *
          (0.18 + 0.8 * (1 - t)) *
          Math.min(1, u * 3),
      );
      ctx.beginPath();
      ctx.arc(x, y, 1.1 - 0.46 * t, 0, 7);
      ctx.fill();
    }
  }
}
