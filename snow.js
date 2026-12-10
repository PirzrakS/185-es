/* Снег на фоне: декабрь, январь и февраль включительно.
   С 1 марта снегопад выключается сам — канвас просто не запускается. */
(() => {
  "use strict";

  const canvas = document.getElementById("snow");
  if (!canvas) return;

  const month = new Date().getMonth(); // 0 — январь, 11 — декабрь
  const isWinter = month === 11 || month === 0 || month === 1;
  if (!isWinter) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  let width = 0;
  let height = 0;
  let flakes = [];
  let frame = 0;
  let running = true;
  let lastTime = 0;

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function makeFlake(randomY) {
    const depth = Math.random(); // 0 — далеко, 1 — близко
    return {
      x: rand(0, width),
      y: randomY ? rand(0, height) : rand(-40, -4),
      r: rand(0.8, 2.1) + depth * 1.55,
      speed: rand(0.2, 0.65) + depth * 0.75,
      drift: rand(-0.2, 0.2),
      phase: rand(0, Math.PI * 2),
      swing: rand(0.28, 1.0),
      alpha: 0.42 + depth * 0.4,
      sparkle: depth > 0.76,
    };
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const target = reduceMotion ? 36 : Math.min(150, Math.round((width * height) / 13500));
    flakes = Array.from({ length: target }, () => makeFlake(true));
  }

  function drawFlake(flake) {
    /* Голубоватый ореол и тонкий контур делают снежинку заметной
       не только на голубом небе, но и на белых карточках. */
    ctx.beginPath();
    ctx.arc(flake.x, flake.y, flake.r * 2.6, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(95, 151, 192, ${flake.alpha * 0.22})`;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${flake.alpha})`;
    ctx.fill();
    ctx.strokeStyle = `rgba(98, 154, 195, ${flake.alpha * 0.62})`;
    ctx.lineWidth = 0.7;
    ctx.stroke();

    if (flake.sparkle) {
      const ray = flake.r * 2.2;
      ctx.strokeStyle = `rgba(104, 158, 198, ${flake.alpha * 0.5})`;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      for (let angle = 0; angle < Math.PI; angle += Math.PI / 3) {
        const dx = Math.cos(angle) * ray;
        const dy = Math.sin(angle) * ray;
        ctx.moveTo(flake.x - dx, flake.y - dy);
        ctx.lineTo(flake.x + dx, flake.y + dy);
      }
      ctx.stroke();
    }
  }

  function draw(time) {
    const delta = lastTime ? Math.min((time - lastTime) / 16.67, 2.5) : 1;
    lastTime = time;

    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < flakes.length; i += 1) {
      const flake = flakes[i];
      const sway = Math.sin(time / 3200 + flake.phase) * flake.swing;

      if (!reduceMotion) {
        flake.y += flake.speed * delta;
        flake.x += (flake.drift + sway * 0.22) * delta;
      }

      if (flake.y - flake.r > height) {
        flakes[i] = makeFlake(false);
        continue;
      }
      if (flake.x < -14) flake.x = width + 12;
      if (flake.x > width + 14) flake.x = -12;

      drawFlake(flake);
    }

    if (running) frame = window.requestAnimationFrame(draw);
  }

  function start() {
    if (frame) return;
    running = true;
    lastTime = 0;
    canvas.hidden = false;
    frame = window.requestAnimationFrame(draw);
  }

  function stop() {
    running = false;
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
  }

  resize();
  start();

  let resizeTimer = 0;
  window.addEventListener(
    "resize",
    () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 180);
    },
    { passive: true }
  );

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });

  window.addEventListener("pagehide", stop);
})();
