/* Fluted glass. Compute the light passing through each vertical lens once.
   Backdrop blur and pointer reflections remain live on separate CSS layers. */
(() => {
  const canvas = document.querySelector('.glass-caustic');
  const ctx = canvas?.getContext('2d', {alpha: true});
  if (!ctx) return;
  const n = canvas.width = canvas.height = 896;
  const field = ctx.createImageData(n,n);
  const data = field.data;
  const smooth = value => {
    const t = Math.max(0, Math.min(1, value));
    return t*t*(3-2*t);
  };
  // A shared Gaussian lookup keeps the one-time optical pass small on mobile.
  const profile = Float32Array.from({ length: 4097 }, (_,i) => Math.exp(-((i/1024)**2)));
  const bell = x => profile[Math.min(4096, Math.round(Math.abs(x)*1024))];
  const flutes = 21;
  let seed = 48235;
  for (let col = 0; col < n; col++) {
    const x = (col+.5)/n;
    const phase = (x*flutes+.10) % 1;
    const u = phase*2-1;
    const normal = u / Math.sqrt(1.24 - u*u);
    const rise = smooth((x-.21)/.47);
    const lift = smooth((x-.35)/.35);
    const seam = bell((phase-.017)*28);
    const dip = bell((phase-.951)*17);
    const rim = bell((phase-.056)*13);
    const fold = bell((phase-.86)*6);
    // The upper and lower bands have different focal lengths in each lens.
    const lens = x - (.004+.005*lift)*normal;
    const slope = 1/(1+Math.exp(-33*(lens-.594)));
    const crest = .29 + .235*smooth(lens/.38) - .267*slope + .294*smooth((lens-.78)/.31);
    const right = smooth((x-.46)/.24);
    const intensity = .31+.68*right-.17*bell((x-.255)/.15);
    const width = .135-.09*right + .04*bell((x-.55)/.1);
    const bend = .003*normal - .004*rim + .008*bell((x-.73)/.08);
    const farEdge = bell((x-1.026)/.086);
    const nearEdge = bell((x+.024)/.062);
    const crestGlow = bell((x-.79)/.31);
    const lightFall = bell((x-.632)/.194);
    const polish = .83+.4*Math.cos(16*x-3.2);
    const ends = .075*Math.sin(17*x)+.04*Math.sin(43*x+.1);
    const offset = .039*Math.cos(26*x)-.045*Math.sin(8*x);
    for (let row=0; row<n; row++) {
      const y = (row+.5)/n;
      const dy = y - crest + bend;
      const hot = bell(dy/width) * intensity;
      const bloom = bell((dy-.018)/(.165-.053*right));
      const under = bell((dy-.18-.015*normal)/.101) * right;
      const tail = bell((dy-.15)/.25);
      const pool = lightFall * bell((y-.62)/.252);
      const vertical = bell((y-.52)/.34);
      // Reflections change polarity and narrow into finely glowing edges.
      const highlight = bell((dy-.324+offset)/.205) + .32*bell((dy+.163)/.132);
      const dark = bell((dy+.058+ends)/.195)*polish * (1-.71*hot);
      const sheen = (seam+.162*rim)*highlight;
      const bevel = (dip*.61+fold*.11)*dark;
      const turn = 1 - bevel*.72 + .036*u + .05*rim - .015*fold;
      const edgeLight = (farEdge*(.16+.25*vertical) + nearEdge*.14);
      const veil = (tail*.17+pool*.44+bloom*.55+hot*.41+under*.395)*turn;
      const reflection = sheen*(.62+.53*right);
      const glow = hot*.94 + pool*.29 + .14*under;
      const red = 15 + 199*glow + 58*edgeLight + 35*tail;
      const green = 92 + 139*glow + 39*tail + 50*edgeLight;
      const blue = 247 + glow*17 - 15*bevel;
      const alpha = Math.min(.95, (.74*veil+.08*crestGlow+.41*edgeLight+.21*bevel)*(.54+.46*rise));
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const noise = (seed/4294967296-.5)*5.3;
      const idx=(row*n+col)*4;
      data[idx] = red + 134*reflection - 42*bevel + noise;
      data[idx+1] = green + 76*reflection - 62*bevel + noise;
      data[idx+2] = blue + 53*reflection + noise;
      data[idx+3] = Math.max(.015,alpha + reflection*.39) * 255;
    }
  }
  ctx.putImageData(field,0,0);
  canvas.classList.add('ready');
})();
