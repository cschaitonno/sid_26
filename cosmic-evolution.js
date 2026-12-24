/* Cosmic evolution: a quiet, continuously evolving scientific atmosphere.
   This is an additive background layer. It does not alter page content or controls. */
(() => {
  if (window.__sidCosmicEvolution) return;
  window.__sidCosmicEvolution = true;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  canvas.className = 'cosmic-evolution-background';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;display:block;contain:strict;opacity:.78;';
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d', { alpha: true, desynchronized: true });
  if (!ctx) { canvas.remove(); return; }

  const rand = (a, b) => a + Math.random() * (b - a);
  const state = {
    width: 0, height: 0, dpr: 1, start: performance.now(), last: 0,
    stars: [], dust: [], raf: 0, visible: !document.hidden,
    reduced: reduced.matches, dark: false, pointer: { x: -1000, y: -1000, active: false }
  };

  const css = document.createElement('style');
  css.textContent = `
    body>header,body>main,body>footer{position:relative;z-index:1}
    body>header{z-index:21}
    .cosmic-evolution-background{opacity:.72}
    :root[data-theme="dark"] .cosmic-evolution-background{opacity:.9}
    @media(max-width:760px){.cosmic-evolution-background{opacity:.62}}
    @media(prefers-reduced-motion:reduce){.cosmic-evolution-background{opacity:.35}}
  `;
  document.head.append(css);

  function theme() {
    state.dark = document.documentElement.dataset.theme === 'dark';
  }

  function resize() {
    state.width = innerWidth;
    state.height = innerHeight;
    const mobile = matchMedia('(max-width:760px)').matches;
    const memory = Number(navigator.deviceMemory || 4);
    const cores = Number(navigator.hardwareConcurrency || 4);
    const lowPower = memory <= 2 || cores <= 4;
    state.dpr = Math.min(devicePixelRatio || 1, lowPower ? 1 : mobile ? 1.25 : 1.5);
    canvas.width = Math.round(state.width * state.dpr);
    canvas.height = Math.round(state.height * state.dpr);
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);

    const count = state.reduced ? 46 : mobile ? (lowPower ? 38 : 58) : (lowPower ? 62 : 92);
    state.stars = Array.from({ length: count }, () => ({
      x: rand(0, state.width), y: rand(0, state.height),
      radius: rand(.35, 1.35), alpha: rand(.12, .5),
      phase: rand(0, Math.PI * 2), speed: rand(.15, .65),
      warm: Math.random() < .16
    }));
    const dustCount = mobile ? 36 : 64;
    state.dust = Array.from({ length: dustCount }, () => ({
      x: rand(0, state.width), y: rand(0, state.height),
      radius: rand(.5, 1.8), drift: rand(.08, .32), phase: rand(0, 7)
    }));
  }

  function smooth(a, b, x) {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function glow(x, y, radius, color, alpha) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, color.replace('ALPHA', alpha.toFixed(3)));
    g.addColorStop(.38, color.replace('ALPHA', (alpha * .32).toFixed(3)));
    g.addColorStop(1, color.replace('ALPHA', '0'));
    ctx.fillStyle = g;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  const teal = 'rgba(102,166,157,ALPHA)';
  const blue = 'rgba(105,129,183,ALPHA)';
  const gold = 'rgba(220,171,104,ALPHA)';
  const white = 'rgba(232,225,207,ALPHA)';

  function drawStars(time, motion) {
    for (const star of state.stars) {
      const twinkle = motion ? .72 + .28 * Math.sin(time * star.speed + star.phase) : .82;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fillStyle = star.warm
        ? `rgba(220,171,104,${star.alpha * twinkle})`
        : `rgba(151,177,194,${star.alpha * twinkle})`;
      ctx.fill();
    }
  }

  function drawExpansion(p, time) {
    const cx = state.width * .5, cy = state.height * .48;
    const maxR = Math.hypot(state.width, state.height) * .72;
    const radius = 2 + maxR * smooth(0, .18, p);
    glow(cx, cy, Math.max(100, radius * .72), gold, .12 * (1 - smooth(.02, .22, p)));
    for (let i = 0; i < 4; i++) {
      const r = radius * (.32 + i * .22);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(165,190,203,${.13 * (1 - smooth(.02, .23, p))})`;
      ctx.lineWidth = 1 + i * .35;
      ctx.stroke();
    }
    const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, 35 + 70 * (1 - p));
    core.addColorStop(0, 'rgba(255,238,205,.9)');
    core.addColorStop(.16, 'rgba(255,194,126,.42)');
    core.addColorStop(1, 'rgba(255,194,126,0)');
    ctx.fillStyle = core;
    ctx.fillRect(cx - 110, cy - 110, 220, 220);
  }

  function drawParticles(p, time, motion) {
    const amount = smooth(.12, .34, p) * (1 - smooth(.34, .52, p));
    const cx = state.width * .5, cy = state.height * .48;
    for (let i = 0; i < state.dust.length; i++) {
      const d = state.dust[i];
      const angle = d.phase + (motion ? time * d.drift * .15 : 0);
      const spread = 20 + (i / state.dust.length) * Math.min(state.width, state.height) * .62;
      const x = cx + Math.cos(angle) * spread;
      const y = cy + Math.sin(angle) * spread * .58;
      ctx.beginPath();
      ctx.arc(x, y, d.radius, 0, Math.PI * 2);
      ctx.fillStyle = i % 7 === 0
        ? `rgba(226,180,121,${amount * .62})`
        : `rgba(167,190,205,${amount * .42})`;
      ctx.fill();
    }
    glow(cx - state.width * .18, cy + state.height * .12, Math.min(state.width, state.height) * .48, blue, amount * .12);
    glow(cx + state.width * .2, cy - state.height * .12, Math.min(state.width, state.height) * .4, teal, amount * .1);
  }

  function drawNebula(p, time, motion) {
    const amount = smooth(.32, .53, p) * (1 - smooth(.69, .82, p));
    const drift = motion ? Math.sin(time * .12) * 18 : 0;
    const w = state.width, h = state.height;
    glow(w * .28 + drift, h * .48, Math.min(w, h) * .48, blue, amount * .18);
    glow(w * .66 - drift, h * .36, Math.min(w, h) * .4, teal, amount * .17);
    glow(w * .52, h * .72, Math.min(w, h) * .36, gold, amount * .09);

    ctx.save();
    ctx.globalAlpha = amount * .23;
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      const x = w * (.16 + i * .16) + drift * (i % 2 ? 1 : -1);
      ctx.beginPath();
      ctx.moveTo(x - 80, h * (.32 + .04 * i));
      ctx.bezierCurveTo(x - 20, h * .18, x + 50, h * .8, x + 120, h * .55);
      ctx.strokeStyle = i % 2 ? 'rgba(132,164,187,.45)' : 'rgba(218,178,128,.36)';
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawStarsBirth(p, time, motion) {
    const amount = smooth(.52, .7, p);
    const fade = 1 - smooth(.82, .91, p);
    const strength = amount * fade;
    const centers = [
      [state.width * .28, state.height * .42, .9],
      [state.width * .7, state.height * .3, .72],
      [state.width * .56, state.height * .72, .62]
    ];
    centers.forEach(([x, y, scale], i) => {
      const pulse = motion ? .82 + .18 * Math.sin(time * .55 + i * 2) : .9;
      const r = (13 + 15 * amount) * scale;
      glow(x, y, r * 8, i === 1 ? gold : teal, strength * .16);
      glow(x, y, r * 2.8, white, strength * .3 * pulse);
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1.5, r * .16), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,238,207,${strength * .92 * pulse})`;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, r * (1.5 + .08 * Math.sin(time + i)), 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(190,204,205,${strength * .15})`;
      ctx.stroke();
    });
  }

  function drawStellarDust(p, time, motion) {
    const amount = smooth(.78, .91, p);
    if (amount <= 0) return;
    const cx = state.width * .52, cy = state.height * .47;
    const r = Math.min(state.width, state.height) * .28;
    glow(cx, cy, r * 1.8, gold, amount * .12);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(motion ? time * .018 : .16);
    ctx.scale(1, .38);
    const disk = ctx.createRadialGradient(0, 0, 3, 0, 0, r);
    disk.addColorStop(0, 'rgba(255,221,166,.58)');
    disk.addColorStop(.12, 'rgba(202,157,112,.23)');
    disk.addColorStop(.42, 'rgba(105,143,159,.12)');
    disk.addColorStop(1, 'rgba(90,118,148,0)');
    ctx.fillStyle = disk;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, r * (.45 + i * .2), r * (.45 + i * .2), 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(194,174,146,${amount * (.14 - i * .025)})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();

    const planetFade = smooth(.92, .99, p);
    if (planetFade > 0) {
      const orbit = r * .76;
      const angle = motion ? time * .12 : .5;
      const x = cx + Math.cos(angle) * orbit;
      const y = cy + Math.sin(angle) * orbit * .38;
      glow(x, y, 18, blue, planetFade * .22);
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(160,185,190,${planetFade * .8})`;
      ctx.fill();
      const x2 = cx + Math.cos(angle + 2.6) * orbit * .66;
      const y2 = cy + Math.sin(angle + 2.6) * orbit * .25;
      ctx.beginPath();
      ctx.arc(x2, y2, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(219,181,135,${planetFade * .72})`;
      ctx.fill();
    }
  }

  function frame(now) {
    if (!state.visible) { state.raf = 0; return; }
    if (!state.reduced && now - state.last < 34) {
      state.raf = requestAnimationFrame(frame);
      return;
    }
    const motion = !state.reduced;
    const elapsed = motion ? (now - state.start) / 1000 : 112;
    const cycle = 170;
    const phase = Math.min(1, elapsed / cycle);
    state.last = now;

    ctx.clearRect(0, 0, state.width, state.height);
    const backgroundGlow = state.dark ? .11 : .065;
    glow(state.width * .5, state.height * .48, Math.max(state.width, state.height) * .7, blue, backgroundGlow);

    drawStars(elapsed, motion);
    if (phase < .25) drawExpansion(phase, elapsed);
    if (phase >= .12 && phase < .52) drawParticles(phase, elapsed, motion);
    if (phase >= .3 && phase < .83) drawNebula(phase, elapsed, motion);
    if (phase >= .52 && phase < .94) drawStarsBirth(phase, elapsed, motion);
    if (phase >= .78) drawStellarDust(phase, elapsed, motion);

    if (motion) {
      for (const star of state.stars) {
        star.phase += .0008;
      }
    }
    if (motion) state.raf = requestAnimationFrame(frame);
    else state.raf = 0;
  }

  function start() {
    if (!state.raf && state.visible && !state.reduced) state.raf = requestAnimationFrame(frame);
    if (state.reduced) frame(performance.now());
  }
  function stop() {
    if (state.raf) cancelAnimationFrame(state.raf);
    state.raf = 0;
  }

  theme();
  resize();
  start();
  addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => {
    state.visible = !document.hidden;
    state.visible ? start() : stop();
  });
  reduced.addEventListener ? reduced.addEventListener('change', () => {
    state.reduced = reduced.matches;
    state.start = performance.now();
    state.reduced ? (stop(), start()) : start();
  }) : reduced.addListener(() => {
    state.reduced = reduced.matches;
    state.start = performance.now();
    state.reduced ? (stop(), start()) : start();
  });
  new MutationObserver(theme).observe(document.documentElement, {
    attributes: true, attributeFilter: ['data-theme']
  });
})();