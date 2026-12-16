(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const precise = matchMedia('(hover: hover) and (pointer: fine)');

  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver((entries, observer) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        if (!reduced.matches) target.classList.add('motion-enter');
        observer.unobserve(target);
      }
    }, { threshold: 0.12 });
    document.querySelectorAll('[data-motion-reveal]').forEach(el => reveal.observe(el));
  }

  document.querySelectorAll('[data-motion-tilt]').forEach(card => {
    const reset = () => card.classList.remove('motion-hover');
    card.addEventListener('pointermove', event => {
      if (reduced.matches || !precise.matches || event.pointerType !== 'mouse') return;
      const { x, y, width, height } = card.getBoundingClientRect();
      card.style.setProperty('--motion-x', ((.5 - (event.clientY - y) / height) * 9) + 'deg');
      card.style.setProperty('--motion-y', (((event.clientX - x) / width - .5) * 9) + 'deg');
      card.classList.add('motion-hover');
    });
    card.addEventListener('pointerleave', reset);
    card.addEventListener('focusin', reset);
    precise.addEventListener('change', reset);
    reduced.addEventListener('change', reset);
  });

  if (!('IntersectionObserver' in window && 'ResizeObserver' in window)) return;

  document.querySelectorAll('[data-motion-scene]').forEach(scene => {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) return;
    canvas.className = 'motion-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    scene.prepend(canvas);

    const points = [];
    for (let ring = 0; ring < 72; ring++) {
      const u = ring / 72 * Math.PI * 2;
      for (let strand = 0; strand < 12; strand++) {
        const v = strand / 12 * Math.PI * 2 + u * 2;
        const radius = 1.05 + .29 * Math.cos(v);
        points.push([radius * Math.cos(u), radius * Math.sin(u), .53 * Math.sin(v)]);
      }
    }

    const pause = scene.querySelector('[data-motion-pause]');
    let paused = false;
    let width = 0, height = 0, inView = false, frame = 0, previous = 0, angle = 0;
    let aimX = 0, aimY = 0, currentX = 0, currentY = 0;
    const update = () => {
      const active = !paused && inView && !reduced.matches && !document.hidden;
      if (active && !frame) frame = requestAnimationFrame(draw);
      if (!active && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
        previous = 0;
      }
    };

    function draw(time) {
      const dt = previous ? Math.min((time - previous) / 1000, .04) : 0;
      previous = time;
      angle += dt * .24;
      currentX += (aimX - currentX) * dt * 5;
      currentY += (aimY - currentY) * dt * 5;
      context.clearRect(0, 0, width, height);
      const scale = Math.min(width * .22, height * .28);
      const centerX = width * (width > 680 ? .76 : .56);
      const centerY = height * (width > 680 ? .50 : .72);
      const yaw = angle + currentX * .55;
      const pitch = .42 + currentY * .32;
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      for (const [x, y, z] of points) {
        const horizontal = x * cy + z * sy;
        const depth = z * cy - x * sy;
        const vertical = y * cp - depth * sp;
        const distance = y * sp + depth * cp;
        const perspective = 3.7 / (3.7 - distance);
        const light = .26 + (distance + 1.5) * .19;
        context.fillStyle = `rgba(${distance > 0 ? '92,78,235' : '72,156,246'},${light})`;
        context.beginPath();
        context.arc(centerX + horizontal * scale * perspective,
          centerY + vertical * scale * perspective, 1.75 * perspective, 0, Math.PI * 2);
        context.fill();
      }
      frame = requestAnimationFrame(draw);
    }

    pause?.addEventListener('click', () => {
      paused = !paused;
      pause.setAttribute('aria-pressed', String(paused));
      update();
    });

    new ResizeObserver(() => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const pixelRatio = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    }).observe(scene);
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    }).observe(scene);
    scene.addEventListener('pointermove', event => {
      if (!precise.matches || event.pointerType !== 'mouse' || reduced.matches) return;
      const bounds = scene.getBoundingClientRect();
      aimX = (event.clientX - bounds.left) / bounds.width - .5;
      aimY = (event.clientY - bounds.top) / bounds.height - .5;
    });
    scene.addEventListener('pointerleave', () => { aimX = aimY = 0; });
    precise.addEventListener('change', () => { aimX = aimY = 0; });
    reduced.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
  });
})();
