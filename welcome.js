(() => {
  const loader = document.getElementById('loader');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || location.hash || !loader.showModal) return;

  const cvs = document.createElement('canvas');
  cvs.className = 'loader-boom-canvas';
  cvs.setAttribute('aria-hidden', 'true');
  loader.append(cvs);
  const ctx = cvs.getContext('2d');
  let frame;
  const skip = () => loader.close();

  loader.showModal();
  const collapse = setTimeout(() => loader.classList.add('exiting'), 5000);
  const finish = setTimeout(skip, 5900);
  loader.querySelector('button').onclick = skip;
  window.addEventListener('pagehide', skip);
  window.addEventListener('hashchange', skip);
  motion.addEventListener('change', skip);
  loader.addEventListener('close', () => {
    clearTimeout(collapse);
    clearTimeout(finish);
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', sonicResize);
    window.removeEventListener('pagehide', skip);
    window.removeEventListener('hashchange', skip);
    motion.removeEventListener('change', skip);
    loader.remove();
  }, { once: true });

  if (!ctx) return;
  window.addEventListener('resize', sonicResize);
  frame = requestAnimationFrame(sonicFrame);

  const boomCycle = 5600;
  let boomW = 0, boomH = 0, boomCX = 0, boomCY = 0, boomDiag = 0, boomDpr = 1;
  let boomStart = null, boomParticles = [], boomShards = [];

  function sonicResize() {
    boomDpr = Math.min(window.devicePixelRatio || 1, 2);
    boomW = loader.offsetWidth || window.innerWidth;
    boomH = loader.offsetHeight || window.innerHeight;
    boomCX = boomW / 2; boomCY = boomH / 2;
    boomDiag = Math.hypot(boomW, boomH);
    cvs.width  = Math.round(boomW * boomDpr);
    cvs.height = Math.round(boomH * boomDpr);
    cvs.style.width  = `${boomW}px`;
    cvs.style.height = `${boomH}px`;
    ctx.setTransform(boomDpr, 0, 0, boomDpr, 0, 0);
  }

  function buildBoom() {
    boomParticles = Array.from({ length: 680 }, (_, i) => {
      const spoke   = (i % 96) / 96;
      const angle   = spoke * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
      const longRay = Math.random() > 0.58;
      return {
        angle, delay: 2050 + Math.random() * 760, life: 2300 + Math.random() * 1850,
        speed: (longRay ? 0.34 : 0.2) + Math.random() * (longRay ? 0.32 : 0.18),
        drift: (Math.random() - 0.5) * 0.015,
        radius: Math.pow(Math.random(), 1.9) * 2.4 + 0.45,
        trail: longRay ? 34 + Math.random() * 70 : 10 + Math.random() * 24,
        alpha: longRay ? 0.9 : 0.55, hue: Math.random(),
      };
    });
    boomShards = Array.from({ length: 42 }, () => ({
      angle: Math.random() * Math.PI * 2,
      delay: 2000 + Math.random() * 640, life: 900 + Math.random() * 1400,
      speed: 0.28 + Math.random() * 0.34, width: 26 + Math.random() * 72,
      alpha: 0.16 + Math.random() * 0.24,
    }));
  }

  function easeOutExpo(x) { return x === 1 ? 1 : 1 - Math.pow(2, -10 * x); }
  function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }
  function clamp01(x) { return Math.max(0, Math.min(1, x)); }

  function boomColor(hue, alpha) {
    const blue = [74, 154, 255], cyan = [142, 231, 255], white = [255, 255, 255];
    const mixA = hue < 0.62 ? cyan : white;
    const f    = hue < 0.62 ? hue / 0.62 : (hue - 0.62) / 0.38;
    const base = hue < 0.62 ? blue : cyan;
    const r = Math.round(base[0] + (mixA[0] - base[0]) * f);
    const g = Math.round(base[1] + (mixA[1] - base[1]) * f);
    const b = Math.round(base[2] + (mixA[2] - base[2]) * f);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  function drawSonicRing(radius, alpha, width) {
    if (alpha <= 0 || radius <= 0) return;
    ctx.beginPath();
    ctx.arc(boomCX, boomCY, radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(196,232,255,${alpha})`;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function drawPressureLens(localT) {
    const blastT = Math.max(0, localT - 1900);
    if (blastT <= 0) return;
    const burst = easeOutExpo(clamp01(blastT / 1350));
    const settle = 1 - clamp01((localT - 3600) / 1600);
    const lensAlpha = Math.max(0, 0.3 * Math.sin(clamp01(blastT / 1800) * Math.PI) + 0.08 * settle);
    const lensRadius = boomDiag * (0.05 + burst * 0.28);
    const lens = ctx.createRadialGradient(boomCX, boomCY, 0, boomCX, boomCY, lensRadius);
    lens.addColorStop(0,    `rgba(255,255,255,${0.2 * lensAlpha})`);
    lens.addColorStop(0.18, `rgba(141,218,255,${0.42 * lensAlpha})`);
    lens.addColorStop(0.42, `rgba(60,145,255,${0.26 * lensAlpha})`);
    lens.addColorStop(1,     'rgba(0,0,0,0)');
    ctx.fillStyle = lens;
    ctx.fillRect(0, 0, boomW, boomH);
    drawSonicRing(boomDiag * (0.025 + burst * 0.36), 0.78 * (1 - clamp01(blastT / 1900)), 2.2);
  }

  function sonicFrame(ts) {
    frame = requestAnimationFrame(sonicFrame);
    if (!boomW || !boomH) sonicResize();
    if (boomStart === null) { boomStart = ts; buildBoom(); }

    const localT = Math.min(ts - boomStart, boomCycle);
    ctx.clearRect(0, 0, boomW, boomH);

    const universeT = easeOutCubic(clamp01((localT - 2100) / 2400));
    if (universeT > 0) {
      const bg = ctx.createRadialGradient(boomCX, boomCY, 0, boomCX, boomCY, boomDiag * 0.55);
      bg.addColorStop(0, `rgba(9,28,55,${0.32 * universeT})`);
      bg.addColorStop(0.48, `rgba(4,12,24,${0.2 * universeT})`);
      bg.addColorStop(1, 'rgba(2,4,10,0)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, boomW, boomH);
    }

    drawPressureLens(localT);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    boomShards.forEach(shard => {
      const age = Math.max(0, localT - shard.delay);
      if (age <= 0 || age >= shard.life) return;
      const t = age / shard.life;
      const dist = boomDiag * 0.5 * shard.speed * easeOutExpo(t);
      const fade = Math.sin(t * Math.PI);
      const x2 = boomCX + Math.cos(shard.angle) * dist;
      const y2 = boomCY + Math.sin(shard.angle) * dist;
      const x1 = boomCX + Math.cos(shard.angle) * Math.max(0, dist - shard.width);
      const y1 = boomCY + Math.sin(shard.angle) * Math.max(0, dist - shard.width);
      const grad = ctx.createLinearGradient(x1, y1, x2, y2);
      grad.addColorStop(0, `rgba(80,160,255,0)`);
      grad.addColorStop(1, `rgba(200,230,255,${shard.alpha * fade})`);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      ctx.strokeStyle = grad; ctx.lineWidth = 1.5; ctx.stroke();
    });

    boomParticles.forEach(p => {
      const age = Math.max(0, localT - p.delay);
      if (age <= 0 || age >= p.life) return;
      const t = age / p.life;
      const dist = boomDiag * 0.52 * p.speed * easeOutExpo(t);
      const a = p.angle + p.drift * t;
      const fade = Math.sin(Math.min(t * Math.PI, Math.PI));
      const x = boomCX + Math.cos(a) * dist;
      const y = boomCY + Math.sin(a) * dist;
      const tx = boomCX + Math.cos(a) * Math.max(0, dist - p.trail);
      const ty = boomCY + Math.sin(a) * Math.max(0, dist - p.trail);
      const g = ctx.createLinearGradient(tx, ty, x, y);
      const c = boomColor(p.hue, p.alpha * fade);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, c);
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(x, y);
      ctx.strokeStyle = g; ctx.lineWidth = p.radius; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, p.radius * 1.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${p.alpha * fade * 0.75})`; ctx.fill();
    });
    ctx.restore();
  }
})();
