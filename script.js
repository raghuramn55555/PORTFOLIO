// ===== VIDEO INTRO =====
window.addEventListener('load', () => {
  const video = document.getElementById('introVideo');
  const eyeIntro = document.getElementById('eye-intro');
  const portfolio = document.getElementById('portfolio');
  const loadingLabel = document.getElementById('loadingText').querySelector('.loading-label');

  document.body.style.overflow = 'hidden';

  // Preload portfolio in background
  portfolio.classList.remove('hidden');
  portfolio.style.visibility = 'hidden';
  portfolio.style.position = 'fixed';
  portfolio.style.zIndex = '1';
  initPortfolio();

  function revealPortfolio() {
    if (eyeIntro.style.display === 'none') return;
    eyeIntro.style.transition = 'opacity 0.6s ease';
    eyeIntro.style.opacity = '0';
    setTimeout(() => {
      eyeIntro.style.display = 'none';
      portfolio.style.visibility = '';
      portfolio.style.position = '';
      portfolio.style.zIndex = '';
      document.body.style.overflow = 'auto';
    }, 600);
  }

  // Try autoplay
  const playPromise = video.play();
  if (playPromise !== undefined) {
    playPromise.then(() => {
      video.addEventListener('timeupdate', () => {
        if (video.duration && video.currentTime >= video.duration * 0.5) {
          loadingLabel.textContent = 'Welcome, Raghu Ram ✦';
        }
      });
      video.addEventListener('ended', revealPortfolio);
    }).catch(() => {
      // Autoplay blocked — show tap to continue
      loadingLabel.textContent = 'Tap anywhere to enter';
      eyeIntro.style.cursor = 'pointer';
      eyeIntro.addEventListener('click', () => {
        video.play().then(() => {
          video.addEventListener('ended', revealPortfolio);
        }).catch(revealPortfolio);
      }, { once: true });
    });
  }

  video.addEventListener('error', revealPortfolio);
  // Hard fallback
  setTimeout(() => { if (eyeIntro.style.display !== 'none') revealPortfolio(); }, 15000);
});

// ===== INIT PORTFOLIO =====
function initPortfolio() {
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
    x: Math.random() * W, y: Math.random() * H,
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
      p.x += p.dx; p.y += p.dy;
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
  let roleIdx = 0, charIdx = 0, deleting = false;
  function type() {
    const current = roles[roleIdx];
    if (!deleting) {
      el.textContent = current.slice(0, ++charIdx);
      if (charIdx === current.length) { deleting = true; setTimeout(type, 2000); return; }
    } else {
      el.textContent = current.slice(0, --charIdx);
      if (charIdx === 0) { deleting = false; roleIdx = (roleIdx + 1) % roles.length; }
    }
    setTimeout(type, deleting ? 60 : 100);
  }
  type();
}

// ===== SCROLL REVEAL =====
function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 100);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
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
    sections.forEach((s) => { if (window.scrollY >= s.offsetTop - 100) current = s.id; });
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
    emailjs.send('service_wra4aei', 'template_egc0s4r', {
      name:    form.querySelector('input[name="name"]').value,
      email:   form.querySelector('input[name="email"]').value,
      subject: form.querySelector('input[name="subject"]').value,
      message: form.querySelector('textarea[name="message"]').value
    }).then(() => {
      btn.innerHTML = '✓ Message Sent!';
      btn.style.background = '#22c55e';
      form.reset();
      setTimeout(() => {
        btn.innerHTML = 'Send Message <i class="fas fa-paper-plane"></i>';
        btn.style.background = ''; btn.disabled = false;
      }, 4000);
    }).catch((err) => {
      const msg = err?.text || err?.message || JSON.stringify(err);
      btn.innerHTML = `✗ Error: ${msg}`;
      btn.style.background = '#ef4444';
      btn.style.fontSize = '0.75rem';
      btn.disabled = false;
      setTimeout(() => {
        btn.innerHTML = 'Send Message <i class="fas fa-paper-plane"></i>';
        btn.style.background = ''; btn.style.fontSize = '';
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
        card.classList.toggle('hidden-filter', filter !== 'all' && card.dataset.cat !== filter);
      });
    });
  });
}
