
document.documentElement.classList.add('js');
const menu = document.querySelector('.menu'), nav = document.getElementById('nav');
menu.addEventListener('click', () => menu.setAttribute('aria-expanded', nav.classList.toggle('open')));
document.getElementById('year').textContent = new Date().getFullYear();

const form = document.getElementById('form');
if (form) form.addEventListener('submit', e => {
  e.preventDefault();
  const d = new FormData(form), enc = encodeURIComponent;
  const subject = enc(d.get('subject'));
  const body = enc(`${d.get('message')}\n\nFrom: ${d.get('name')} (${d.get('email')})`);
  const to = form.dataset.to;
  if (e.submitter && e.submitter.value === 'app') location.href = `mailto:${to}?subject=${subject}&body=${body}`;
  else window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${subject}&body=${body}`, '_blank');
  document.getElementById('status').textContent = 'Draft requested. Press Send in your email to deliver it.';
});

nav.addEventListener('click', e => { if (e.target.closest('a')) { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); } });
const links = [...nav.querySelectorAll('a[href^="#"]')];
function spy() {
  let current = links[0];
  links.forEach(a => { if (document.querySelector(a.getAttribute('href')).getBoundingClientRect().top < 140) current = a; });
  if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = links[links.length - 1];
  links.forEach(a => a.classList.toggle('active', a === current));
}
if (links.length) { window.addEventListener('scroll', spy, { passive: true }); spy(); }

// Cursor effects: mouse only, off when the visitor prefers reduced motion
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('fx');
  const glow = document.createElement('div'), ring = document.createElement('div');
  glow.className = 'glow'; ring.className = 'ring';
  document.body.append(glow, ring);
  let x = 0, y = 0, rx = 0, ry = 0;
  document.addEventListener('mousemove', e => {
    x = e.clientX; y = e.clientY;
    glow.style.transform = `translate(${x}px, ${y}px)`;
    glow.style.opacity = ring.style.opacity = 1;
    ring.classList.toggle('big', !!e.target.closest('a, button'));
    const card = e.target.closest('.card');
    if (card) {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--x', `${x - r.left}px`);
      card.style.setProperty('--y', `${y - r.top}px`);
    }
  });
  document.documentElement.addEventListener('mouseleave', () => glow.style.opacity = ring.style.opacity = 0);
  (function follow() {
    rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
    ring.style.transform = `translate(${rx}px, ${ry}px)`;
    requestAnimationFrame(follow);
  })();
}

// Particle network: dots drift and connect to each other and to the cursor
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const mouse = { x: -999, y: -999 };
  let w, h, dots;
  function resize() {
    w = canvas.width = innerWidth; h = canvas.height = innerHeight;
    dots = Array.from({ length: Math.min(90, Math.floor(w * h / 14000)) }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - .5) * .6, vy: (Math.random() - .5) * .6
    }));
  }
  function line(a, b, max) {
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (d > max) return;
    ctx.strokeStyle = `rgba(183,162,240,${(1 - d / max) * .6})`;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  function draw() {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#b7a2f0';
    dots.forEach((p, i) => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, Math.PI * 2); ctx.fill();
      for (let j = i + 1; j < dots.length; j++) line(p, dots[j], 120);
      line(p, mouse, 190);
    });
    requestAnimationFrame(draw);
  }
  addEventListener('resize', resize);
  addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  document.documentElement.addEventListener('mouseleave', () => { mouse.x = mouse.y = -999; });
  resize(); draw();
})();
