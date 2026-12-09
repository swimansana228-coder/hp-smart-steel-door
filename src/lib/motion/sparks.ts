// Mouse-only, demand-driven canvas. A fixed ring recycles the oldest spark at capacity.
export function startSparks() {
  const fine = matchMedia("(any-hover: hover) and (any-pointer: fine)");
  let dispose: (() => void) | undefined;
  function sync() {
    dispose?.();
    dispose = fine.matches && !document.hidden ? attachCanvas() : undefined;
  }
  sync();
  fine.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  return () => {
    dispose?.();
    fine.removeEventListener("change", sync);
    document.removeEventListener("visibilitychange", sync);
  };
}

function attachCanvas() {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.className = "weld-sparks";
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const pool = Array.from({ length: 80 }, () => ({
    x: 0, y: 0, vx: 0, vy: 0, birth: 0, life: 0, width: 0,
  }));
  let frame = 0, cursor = 0, last = 0, px = 0, py = 0, carry = 0;
  function resize() {
    const ratio = Math.min(devicePixelRatio, 1.5);
    canvas.width = Math.round(innerWidth * ratio);
    canvas.height = Math.round(innerHeight * ratio);
    ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  const paint = (now: number) => {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    let alive = false;
    for (const p of pool) {
      if (!p.life) continue;
      const age = Math.max(0, now - p.birth);
      const u = age / p.life;
      if (u >= 1) { p.life = 0; continue; }
      alive = true;
      // Integrate ballistic motion analytically, including the last 28 ms of trail.
      const t = age / 1000, tail = Math.max(0, t - 0.028);
      ctx.beginPath();
      ctx.moveTo(p.x + p.vx * tail, p.y + (p.vy + 235 * tail) * tail);
      ctx.lineTo(p.x + p.vx * t, p.y + (p.vy + 235 * t) * t);
      ctx.globalAlpha = (1 - u) * 0.19;
      ctx.strokeStyle = "#ff7417";
      ctx.lineWidth = p.width * 3;
      ctx.stroke();
      ctx.globalAlpha = Math.min(1, (1 - u) * 1.5);
      ctx.strokeStyle = u < 0.16 ? "#fff2c6" : u < 0.42 ? "#ffad45" : u < 0.7 ? "#ff7220" : "#b44d10";
      ctx.lineWidth = p.width * (1 - 0.55 * u);
      ctx.stroke();
    }
    frame = alive ? requestAnimationFrame(paint) : 0;
  };

  function move(e: PointerEvent) {
    if (e.pointerType !== "mouse" || !(e.target instanceof Element) ||
        e.target.closest("header, nav, footer, form, button:not(.cursor-zoom-in), a, input, textarea, select, [role=dialog], #contact, [contenteditable]")) {
      last = 0;
      return;
    }
    const zone = e.target.closest("#home, #about, #process, [data-photo-stage], [data-project-viewer]");
    if (!zone) { last = 0; return; }
    const now = performance.now(), dt = now - last;
    const dx = e.clientX - px, dy = e.clientY - py;
    const distance = Math.hypot(dx, dy);
    px = e.clientX; py = e.clientY;
    const fresh = !last || dt > 100;
    last = now;
    if (fresh || !distance) return;
    const speed = Math.min(1, distance / Math.max(1, dt) / 1.6);
    carry += Math.min(4, distance * (0.038 + speed * 0.042)) *
      (e.target.closest("p, h1, h2, h3, li") ? 0.25 : 1);
    if (carry < 1) return;
    while (carry >= 1) {
      carry--;
      const p = pool[cursor++ % pool.length];
      const angle = Math.random() * Math.PI * 2;
      const velocity = 34 + Math.random() * (95 + 80 * speed);
      const offset = Math.random() * 0.6;
      p.x = px - dx * offset;
      p.y = py - dy * offset;
      p.vx = Math.cos(angle) * velocity - dx / distance * 38;
      p.vy = Math.sin(angle) * velocity - 52;
      p.birth = now;
      p.life = 250 + Math.random() * 390;
      p.width = Math.random() < 0.06 ? 1.85 : 0.65 + Math.random() * 0.65;
    }
    if (!frame) frame = requestAnimationFrame(paint);
  }
  resize();
  document.body.append(canvas);
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("resize", resize);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("resize", resize);
    canvas.remove();
  };
}
