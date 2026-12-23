/* Store LightRays settings from 光线配置.txt.
   Edit --beam-width and --beam-height in store.css to adjust the coverage
   independently of the supplied light model and mouse response. */
(() => {
  const rays = document.getElementById('light-rays');
  if (!rays) return;
  const detail = Boolean(rays.closest('.detail-sky'));
  const settings = Object.freeze({
    raysOrigin: 'top-center',
    raysColor: '#90b2ff',
    raysSpeed: detail ? .6 : 1,
    lightSpread: 0.5,
    rayLength: 3,
    glow: 0.6,
    haze: 0.25,
    followMouse: true,
    mouseInfluence: detail ? .05 : .1,
    clickPulse: !detail,
    cursorShadow: !detail
  });

  window.mountStoreRays?.(rays, settings);
})();
