// ===== IMAGE SEQUENCE INTRO (canvas + GSAP ScrollTrigger) =====
(function () {
  const canvas = document.getElementById('hero-canvas');
  const eyeIntro = document.getElementById('eye-intro');
  const portfolio = document.getElementById('portfolio');
  const loadingEl = document.getElementById('loadingText');
  const sequenceVisuals = document.getElementById('sequenceVisuals');
  const sequenceOverlay = document.getElementById('sequenceOverlay');
  const sequenceRevealHost = document.getElementById('sequenceRevealHost');
  const sequenceScrollHint = document.getElementById('sequenceScrollHint');

  if (!canvas || !eyeIntro || !portfolio || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    if (portfolio) portfolio.classList.remove('hidden');
    return;
  }

  const ctx = canvas.getContext('2d');
  gsap.registerPlugin(ScrollTrigger);

  function smoothstep01(t, e0, e1) {
    if (t <= e0) return 0;
    if (t >= e1) return 1;
    const x = (t - e0) / (e1 - e0);
    return x * x * (3 - 2 * x);
  }

  function cloneHeroIntoSequence() {
    const source = document.querySelector('#portfolio .hero-content');
    if (!source || !sequenceRevealHost) return;
    sequenceRevealHost.innerHTML = '';

    const wrap = document.createElement('div');
    wrap.className = 'sequence-reveal-layout';

    const left = document.createElement('div');
    left.className = 'sequence-reveal-panel sequence-reveal-left';

    const center = document.createElement('div');
    center.className = 'sequence-reveal-center';
    center.setAttribute('aria-hidden', 'true');

    const right = document.createElement('div');
    right.className = 'sequence-reveal-panel sequence-reveal-right';

    const copyBlock = (selector) => {
      const n = source.querySelector(selector);
      if (!n) return;
      const c = n.cloneNode(true);
      c.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
      if (selector === '.hero-role') {
        const typed = c.querySelector('.typed-text');
        if (typed) typed.textContent = 'Software Developer';
      }
      return c;
    };

    ['.hero-greeting', '.hero-name', '.hero-role'].forEach((sel) => {
      const node = copyBlock(sel);
      if (node) left.appendChild(node);
    });

    ['.hero-bio', '.hero-actions', '.hero-socials'].forEach((sel) => {
      const node = copyBlock(sel);
      if (node) right.appendChild(node);
    });

    wrap.appendChild(left);
    wrap.appendChild(center);
    wrap.appendChild(right);
    sequenceRevealHost.appendChild(wrap);
  }

  function updateSequenceLayers(frameProgress01) {
    const local = Math.min(1, Math.max(0, frameProgress01));
    if (sequenceOverlay) {
      const vig = 1 - smoothstep01(local, 0.15, 0.92) * 0.62;
      sequenceOverlay.style.opacity = String(vig);
    }
    if (sequenceRevealHost) {
      const rev = smoothstep01(local, 0.05, 0.36);
      sequenceRevealHost.style.opacity = String(rev);
      sequenceRevealHost.classList.toggle('is-interactive', rev > 0.52);
      if (rev > 0.08) sequenceRevealHost.setAttribute('aria-hidden', 'false');
    }
    if (sequenceScrollHint) {
      sequenceScrollHint.style.opacity = String((1 - smoothstep01(local, 0, 0.12)) * 0.95);
    }
  }

  /**
   * Change these when your asset pipeline changes.
   * totalFrames: how many numbered frames exist (1 … totalFrames)
   * fileExtension: e.g. 'png', 'jpg', 'webp'
   * padWidth: zero-pad width (001 → 3)
   */
  const SEQUENCE_CONFIG = {
    totalFrames: 22,
    fileExtension: 'png',
    imageFolder: 'myphotos',
    fileNamePrefix: 'ezgif-frame-',
    padWidth: 3,
    /** Viewport heights of scroll distance (sequence scrub + exit fade live in this range) */
    scrollDistanceVh: 5.5,
    /** Portion of scroll (0–1) used to scrub from frame 1 → last frame; rest is fade-out */
    scrubPortion: 0.78,
  };

  let images = [];
  let currentFrameIndex = 0;
  let introScrollTrigger = null;
  let introFinalized = false;

  function padFrameNumber(n) {
    return String(n).padStart(SEQUENCE_CONFIG.padWidth, '0');
  }

  function buildFrameUrl(index1Based) {
    const { imageFolder, fileNamePrefix, fileExtension } = SEQUENCE_CONFIG;
    return `${imageFolder}/${fileNamePrefix}${padFrameNumber(index1Based)}.${fileExtension}`;
  }

  /**
   * Preload all sequence images in parallel; returns Promise<HTMLImageElement[]>
   */
  function preloadSequenceImages() {
    const { totalFrames } = SEQUENCE_CONFIG;
    const tasks = [];

    for (let i = 1; i <= totalFrames; i++) {
      tasks.push(
        new Promise((resolve, reject) => {
          const img = new Image();
          img.decoding = 'async';
          img.onload = () => resolve(img);
          img.onerror = () =>
            reject(new Error(`Failed to load frame ${i}: ${buildFrameUrl(i)}`));
          img.src = buildFrameUrl(i);
        })
      );
    }

    return Promise.all(tasks);
  }

  function resizeCanvasToViewport() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawFrame(index) {
    const img = images[index];
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const cw = window.innerWidth;
    const ch = window.innerHeight;
    ctx.clearRect(0, 0, cw, ch);

    const imgAspect = img.naturalWidth / img.naturalHeight;
    const canvasAspect = cw / ch;
    let drawW;
    let drawH;
    let drawX;
    let drawY;

    if (imgAspect > canvasAspect) {
      drawH = ch;
      drawW = drawH * imgAspect;
      drawX = (cw - drawW) / 2;
      drawY = 0;
    } else {
      drawW = cw;
      drawH = drawW / imgAspect;
      drawX = 0;
      drawY = (ch - drawH) / 2;
    }

    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    currentFrameIndex = index;
  }

  function showPortfolioUnderIntro() {
    portfolio.classList.remove('hidden');
    portfolio.style.visibility = 'hidden';
    portfolio.style.pointerEvents = 'none';
    portfolio.setAttribute('aria-hidden', 'true');
  }

  function finalizeIntro() {
    if (introFinalized) return;
    introFinalized = true;

    if (introScrollTrigger) {
      introScrollTrigger.kill();
      introScrollTrigger = null;
    }

    gsap.killTweensOf(eyeIntro);
    if (sequenceVisuals) gsap.killTweensOf(sequenceVisuals);

    const finishCleanup = () => {
      eyeIntro.style.display = 'none';
      eyeIntro.style.pointerEvents = 'none';
      if (sequenceRevealHost) {
        sequenceRevealHost.innerHTML = '';
        sequenceRevealHost.setAttribute('aria-hidden', 'true');
      }
      portfolio.style.visibility = '';
      portfolio.style.pointerEvents = '';
      portfolio.removeAttribute('aria-hidden');
      document.body.style.overflow = '';
      ScrollTrigger.refresh();
    };

    const visOp = sequenceVisuals ? parseFloat(String(gsap.getProperty(sequenceVisuals, 'opacity'))) || 1 : 0;
    if (visOp <= 0.04) {
      finishCleanup();
    } else if (sequenceVisuals) {
      gsap.to(sequenceVisuals, {
        opacity: 0,
        duration: 0.5,
        ease: 'power2.out',
        onComplete: finishCleanup,
      });
    } else {
      finishCleanup();
    }
  }

  function setupScrollScrub() {
    const { totalFrames, scrubPortion, scrollDistanceVh } = SEQUENCE_CONFIG;
    const last = totalFrames - 1;

    introScrollTrigger = ScrollTrigger.create({
      trigger: eyeIntro,
      start: 'top top',
      end: () => `+=${window.innerHeight * scrollDistanceVh}`,
      pin: true,
      pinSpacing: true,
      scrub: 1,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = self.progress;
        const scrubEnd = scrubPortion;

        if (p <= scrubEnd) {
          const local = scrubEnd > 0 ? p / scrubEnd : 1;
          const idx = Math.round(local * last);
          drawFrame(Math.min(last, Math.max(0, idx)));
          if (sequenceVisuals) gsap.set(sequenceVisuals, { opacity: 1 });
          updateSequenceLayers(local);
        } else {
          drawFrame(last);
          const fadeT = (p - scrubEnd) / (1 - scrubEnd);
          if (sequenceVisuals) gsap.set(sequenceVisuals, { opacity: 1 - fadeT });
          updateSequenceLayers(1);
          if (sequenceScrollHint) sequenceScrollHint.style.opacity = '0';
        }

        if (p >= 1) finalizeIntro();
      },
      onLeave: (self) => {
        if (self.progress >= 1) finalizeIntro();
      },
    });
  }

  async function initSequence() {
    showPortfolioUnderIntro();
    initPortfolio();
    cloneHeroIntoSequence();
    updateSequenceLayers(0);

    loadingEl.style.display = '';
    document.body.style.overflow = '';

    try {
      images = await preloadSequenceImages();

      loadingEl.style.display = 'none';

      resizeCanvasToViewport();
      drawFrame(0);

      window.addEventListener(
        'resize',
        () => {
          resizeCanvasToViewport();
          drawFrame(currentFrameIndex);
          ScrollTrigger.refresh();
        },
        { passive: true }
      );

      setupScrollScrub();
      ScrollTrigger.refresh();
    } catch (e) {
      console.error(e);
      loadingEl.style.display = 'none';
      finalizeIntro();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSequence);
  } else {
    initSequence();
  }
})();

// ===== THEME TOGGLE =====
function initThemeToggle() {
  const btn = document.getElementById('themeToggle');
  if (!btn) return;

  // Load saved preference or default to dark
  const saved = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);

  btn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  });
}

// ===== INIT PORTFOLIO =====
function initPortfolio() {
  initThemeToggle();
  initParticles();
  initTyped();
  initScrollReveal();
  initNavbar();
  initHamburger();
  initContactForm();
  initProjectFilter();
}

// ===== PARTICLES =====
function initParticles() {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const container = document.getElementById('particles');
  if (!container) return;
  container.appendChild(canvas);

  let W = (canvas.width = container.offsetWidth);
  let H = (canvas.height = container.offsetHeight);

  const particles = Array.from({ length: 60 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    r: Math.random() * 2 + 0.5,
    dx: (Math.random() - 0.5) * 0.4,
    dy: (Math.random() - 0.5) * 0.4,
    alpha: Math.random() * 0.5 + 0.1,
  }));

  function draw() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(108,99,255,${p.alpha})`;
      ctx.fill();
      p.x += p.dx;
      p.y += p.dy;
      if (p.x < 0 || p.x > W) p.dx *= -1;
      if (p.y < 0 || p.y > H) p.dy *= -1;
    });

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dist = Math.hypot(particles[i].x - particles[j].x, particles[i].y - particles[j].y);
        if (dist < 100) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(108,99,255,${0.08 * (1 - dist / 100)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }
  draw();

  window.addEventListener('resize', () => {
    W = canvas.width = container.offsetWidth;
    H = canvas.height = container.offsetHeight;
  });
}

// ===== TYPED TEXT =====
function initTyped() {
  const el = document.getElementById('typedText');
  if (!el) return;
  const roles = ['Software Developer', 'MERN Stack Developer', 'Cloud Enthusiast', 'Problem Solver'];
  let roleIdx = 0,
    charIdx = 0,
    deleting = false;

  function type() {
    const current = roles[roleIdx];
    if (!deleting) {
      el.textContent = current.slice(0, ++charIdx);
      if (charIdx === current.length) {
        deleting = true;
        setTimeout(type, 2000);
        return;
      }
    } else {
      el.textContent = current.slice(0, --charIdx);
      if (charIdx === 0) {
        deleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
      }
    }
    setTimeout(type, deleting ? 60 : 100);
  }
  type();
}

// ===== SCROLL REVEAL =====
function initScrollReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add('visible'), i * 100);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
}

// ===== NAVBAR =====
function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });

  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');
  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach((s) => {
      if (window.scrollY >= s.offsetTop - 100) current = s.id;
    });
    navLinks.forEach((a) => {
      a.style.color = a.getAttribute('href') === `#${current}` ? 'var(--accent)' : '';
    });
  });
}

// ===== HAMBURGER =====
function initHamburger() {
  const btn = document.getElementById('hamburger');
  const links = document.querySelector('.nav-links');
  if (!btn || !links) return;
  btn.addEventListener('click', () => links.classList.toggle('open'));
  document.querySelectorAll('.nav-links a').forEach((a) => {
    a.addEventListener('click', () => links.classList.remove('open'));
  });
}

// ===== CONTACT FORM =====
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;
  const btn = form.querySelector('button');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    btn.textContent = 'Sending...';
    btn.disabled = true;

    const name    = form.querySelector('input[name="name"]').value;
    const email   = form.querySelector('input[name="email"]').value;
    const subject = form.querySelector('input[name="subject"]').value;
    const message = form.querySelector('textarea[name="message"]').value;

    emailjs.send('service_wra4aei', 'template_egc0s4r', {
      name:    name,
      email:   email,
      subject: subject,
      message: message
    })
    .then(() => {
      btn.innerHTML = '✓ Message Sent!';
      btn.style.background = '#22c55e';
      form.reset();
      setTimeout(() => {
        btn.innerHTML = 'Send Message <i class="fas fa-paper-plane"></i>';
        btn.style.background = '';
        btn.disabled = false;
      }, 4000);
    })
    .catch((err) => {
      const msg = err?.text || err?.message || JSON.stringify(err);
      console.error('EmailJS error:', msg);
      btn.innerHTML = `✗ Error: ${msg}`;
      btn.style.background = '#ef4444';
      btn.style.fontSize = '0.75rem';
      btn.disabled = false;
      setTimeout(() => {
        btn.innerHTML = 'Send Message <i class="fas fa-paper-plane"></i>';
        btn.style.background = '';
        btn.style.fontSize = '';
      }, 6000);
    });
  });
}

// ===== PROJECT FILTER =====
function initProjectFilter() {
  const btns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.project-card[data-cat]');
  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      btns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      cards.forEach((card) => {
        if (filter === 'all' || card.dataset.cat === filter) {
          card.classList.remove('hidden-filter');
        } else {
          card.classList.add('hidden-filter');
        }
      });
    });
  });
}
