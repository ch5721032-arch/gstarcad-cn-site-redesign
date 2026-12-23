/* PAGE 01. Prism JS-CSS, classic preset. Only the surrounding frame is scaled.
   For framing, edit --light-axis, --scene-width, --scene-height and
   --light-floor in store.css. The top light follows the same coordinates. */
(() => {
  const settings = Object.freeze({
    animationType: 'rotate',
    timeScale: 0.5,
    height: 3.5,
    baseWidth: 5.5,
    scale: 3.6,
    hueShift: 0,
    colorFrequency: 1,
    glow: 1,
    saturation: 1.5,
    noise: 0,
    hoverStrength: 2,
    inertia: 0.05,
    resolution: 0.5,
    interactive: true,
    intro: true,
    lightMode: false
  });

  const plane = document.querySelector('.prism-plane');
  const root = document.getElementById('prism');
  const base = .5 + settings.height * .025 * settings.scale;
  plane.style.setProperty('--prism-base', (100 * base) + '%');

  // Use the reference aspect ratio and 600px logical height at every breakpoint.
  // The camera may extend beyond the viewport without adding scrollbars.
  const art = document.querySelector('.hero-art');
  const rays = document.querySelector('.ray-plane');
  const tip = base - settings.height * .1 * settings.scale;
  const layout = () => {
    const css = getComputedStyle(plane);
    const width = parseFloat(css.width);
    const height = parseFloat(css.height);
    const floor = parseFloat(css.getPropertyValue('--light-floor'));
    // The top-center preset projects from 20% above the LightRays canvas.
    // Keep both projections centred even if the ray field is enlarged.
    const emitter = -.2 * rays.getBoundingClientRect().height;
    const projectedRise = floor * art.getBoundingClientRect().height - emitter;
    const span = base - tip;
    const ratio = projectedRise / (span * height);
    const depth = ratio * (1 - span/base) / (1 - ratio * span/base);
    const perspective = (depth - 1) / (height * base);
    plane.style.setProperty('--camera',
      'matrix3d(1,0,0,0, 0,' + depth + ',0,' + (-perspective) + ', 0,0,1,0, 0,0,0,1)');
    root.style.setProperty('--scale-x', width / root.offsetWidth);
    root.style.setProperty('--scale-y', height / root.offsetHeight);
  };
  layout();
  const view = new ResizeObserver(layout);
  view.observe(plane);
  view.observe(rays);
  window.mountStorePrism?.(root, settings);
})();
