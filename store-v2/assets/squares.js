/* Small, grouped light cells from the Squares Terminal visual reference.
   Cache intensity layers to keep the cost of flicker flat on wide displays. */
(() => {
  const canvas = document.getElementById('squares');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const phases = 18;
  const cells = [];
  let visible = true;
  let raf = 0;
  let previous = 0;
  let width = 0;
  let height = 0;

  function random(x, y, seed) {
    const value = Math.sin(x * 127.1 + y * 311.7 + seed * 41.9) * 43758.5453;
    return value - Math.floor(value);
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const dpi = Math.min(devicePixelRatio, 2, Math.sqrt(4100000 / (width * height)));
    canvas.width = Math.round(width * dpi);
    canvas.height = Math.round(height * dpi);
    ctx.setTransform(dpi, 0, 0, dpi, 0, 0);

    const step = width < 700 ? 6.4 : Math.min(9, Math.max(7.25, width / 222));
    cells.length = 0;
    for (let i = 0; i < phases; i++) cells.push(new Path2D());
    for (let row = 0; row * step < height; row++) {
      for (let col = 0; col * step < width; col++) {
        const zone = random(Math.floor(col / 5), Math.floor(row / 3), 1);
        if (random(col, row, 2) > .4 + zone * .48) continue;
        const size = step * (.14 + .223 * random(col, row, 3));
        const x = Math.round(col * step * dpi) / dpi;
        const y = Math.round(row * step * dpi) / dpi;
        const group = Math.floor(random(col, row, 5) * phases);
        cells[group].rect(x, y, size * 1.08, size);
      }
    }
    draw(0);
    wake();
  }
  function draw(time) {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#b2e5ff';
    cells.forEach((path, i) => {
      const twinkle = .5 + .5 * Math.sin(time * (1.32 + (i % 6) * .21) + i * 4.37);
      const glow = twinkle ** 4;
      ctx.globalAlpha = .054 + (i % 4) * .031 + glow * (.22 + (i % 3) * .14);
      ctx.fill(path);
    });
    ctx.globalAlpha = 1;
  }
  function frame(now) {
    raf = 0;
    if (!visible || document.hidden || motion.matches) return;
    if (now - previous > 65) {
      draw(now / 1000);
      previous = now;
    }
    raf = requestAnimationFrame(frame);
  }
  function wake() {
    if (!raf && visible && !document.hidden && !motion.matches) {
      raf = requestAnimationFrame(frame);
    }
  }
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  }).observe(canvas);
  document.addEventListener('visibilitychange', wake);
  motion.addEventListener('change', () => {
    draw(0);
    wake();
  });
  resize();
})();
