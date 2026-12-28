/* ==========================================================================
   Mageshwaran — Portfolio Interactions
   Lightweight vanilla JS: Theme toggle, mobile drawer, text decode,
   interactive particle sphere, 3D card tilt, scroll reveal & form feedback.
   ========================================================================== */

(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Dynamic Year */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* 2. Theme Toggle (Dark / Light persisted in localStorage) */
  const root = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('portfolio-theme');
  if (savedTheme === 'light' || savedTheme === 'dark') {
    root.setAttribute('data-theme', savedTheme);
  }

  themeToggle?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    localStorage.setItem('portfolio-theme', next);
  });

  /* 3. Mobile Navigation Drawer */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  const setDrawerOpen = (open) => {
    menuToggle?.setAttribute('aria-expanded', String(open));
    menuToggle?.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileDrawer?.classList.toggle('is-open', open);
    mobileDrawer?.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  menuToggle?.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    setDrawerOpen(!isOpen);
  });

  mobileDrawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setDrawerOpen(false));
  });

  /* 4. Cyberpunk Text Decode Effect */
  const glyphs = '!<>-_\\/[]{}—=+*^?#________';
  function decodeText(el, finalText, duration = 650) {
    if (!el || prefersReducedMotion) {
      if (el) el.textContent = finalText;
      return;
    }
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const revealed = Math.floor(progress * finalText.length);
      let output = '';
      for (let i = 0; i < finalText.length; i++) {
        if (finalText[i] === ' ') {
          output += ' ';
        } else if (i < revealed) {
          output += finalText[i];
        } else {
          output += glyphs[Math.floor(Math.random() * glyphs.length)];
        }
      }
      el.textContent = output;
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = finalText;
      }
    };
    requestAnimationFrame(tick);
  }

  const eyebrow = document.querySelector('[data-decode]');
  if (eyebrow) {
    decodeText(eyebrow, eyebrow.dataset.decode, 900);
  }

  /* 5. Rotating Hero Role */
  const roleEl = document.getElementById('role-rotator');
  const roles = ['Developer', 'Builder', 'Problem Solver', 'Designer'];
  let roleIndex = 0;

  if (roleEl && !prefersReducedMotion) {
    setInterval(() => {
      roleIndex = (roleIndex + 1) % roles.length;
      decodeText(roleEl, roles[roleIndex], 600);
    }, 3200);
  }

  /* 6. Scroll Reveal & Active Sidebar Link Highlight */
  const reveals = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );
  reveals.forEach((el) => revealObserver.observe(el));

  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav__link');
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    },
    { rootMargin: '-40% 0px -45% 0px' }
  );
  sections.forEach((sec) => navObserver.observe(sec));

  /* 7. Subtle 3D Tilt on Project Preview Frames */
  if (!prefersReducedMotion) {
    document.querySelectorAll('.tilt-card').forEach((card) => {
      const frame = card.querySelector('.project__frame');
      if (!frame) return;

      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        frame.style.transform = `rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
      });

      card.addEventListener('pointerleave', () => {
        frame.style.transform = 'rotateY(0deg) rotateX(0deg)';
      });
    });
  }

  /* 8. Lightweight 3D-Projected Particle Sphere (Hero Background) */
  const canvas = document.getElementById('sphere-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let pointerX = 0;
    let pointerY = 0;
    let time = 0;

    const POINTS = 260;
    const pts = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < POINTS; i++) {
      const y = 1 - (i / (POINTS - 1)) * 2;
      const radius = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      pts.push({
        x: Math.cos(theta) * radius,
        y,
        z: Math.sin(theta) * radius,
        phase: Math.random() * Math.PI * 2,
      });
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', (e) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 0.45;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 0.45;
    }, { passive: true });

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const isLight = root.getAttribute('data-theme') === 'light';
      const baseColor = isLight ? '0, 140, 168' : '0, 229, 255';
      const cx = width > 768 ? width * 0.72 : width * 0.5;
      const cy = height * 0.5;
      const r = Math.min(width, height) * (width > 768 ? 0.34 : 0.42);

      const rotY = time * 0.25 + pointerX;
      const rotX = 0.22 + pointerY;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      for (const p of pts) {
        const wave = 1 + 0.08 * Math.sin(time * 1.4 + p.phase + p.y * 4);
        const px = p.x * wave;
        const py = p.y * wave;
        const pz = p.z * wave;

        // Rotate Y then X
        const x1 = px * cosY - pz * sinY;
        const z1 = px * sinY + pz * cosY;
        const y2 = py * cosX - z1 * sinX;
        const z2 = py * sinX + z1 * cosX;

        const scale = 2.6 / (2.6 + z2);
        const sx = cx + x1 * r * scale;
        const sy = cy + y2 * r * scale;
        const alpha = Math.max(0.08, Math.min(0.85, (1 - z2) * 0.42));
        const size = Math.max(1, 2.3 * scale);

        ctx.beginPath();
        ctx.arc(sx, sy, size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${baseColor}, ${alpha.toFixed(2)})`;
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        time += 0.012;
        requestAnimationFrame(draw);
      }
    };

    draw();
  }

  /* 9. Contact Form Validation & Feedback */
  const form = document.getElementById('contact-form');
  const statusEl = document.getElementById('form-status');

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();

    if (!name || !email || !message) {
      statusEl.textContent = 'Please fill in all fields before sending.';
      statusEl.classList.add('is-error');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      statusEl.textContent = 'Please enter a valid email address.';
      statusEl.classList.add('is-error');
      return;
    }

    statusEl.classList.remove('is-error');
    statusEl.textContent = `Thanks, ${name}! Your message has been validated and is ready to send.`;
    form.reset();
  });
})();
