/* ============================================================
   NEXTSTEP — Main JavaScript
   ============================================================ */

'use strict';

/* ── Utilities ── */
const qs  = (s, p = document) => p.querySelector(s);
const qsa = (s, p = document) => [...p.querySelectorAll(s)];

/* ============================================================
   1. NAVBAR — Scroll + Mobile Toggle
   ============================================================ */
(function initNavbar() {
  const navbar    = qs('#navbar');
  const hamburger = qs('#hamburger');
  const navLinks  = qs('#navLinks');
  let   mobileOpen = false;

  // Scroll effect
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 30);
  }, { passive: true });

  // Hamburger toggle
  hamburger.addEventListener('click', () => {
    mobileOpen = !mobileOpen;
    hamburger.classList.toggle('open', mobileOpen);
    navLinks.classList.toggle('mobile-open', mobileOpen);
  });

  // Active link on scroll
  const sections = qsa('section[id]');
  const links    = qsa('.nav-link');

  function updateActiveLink() {
    const scrollY = window.scrollY + 120;
    sections.forEach(sec => {
      const top    = sec.offsetTop;
      const height = sec.offsetHeight;
      const id     = sec.getAttribute('id');
      if (scrollY >= top && scrollY < top + height) {
        links.forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
        });
      }
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });

  // Close mobile menu on link click
  links.forEach(link => {
    link.addEventListener('click', () => {
      mobileOpen = false;
      hamburger.classList.remove('open');
      navLinks.classList.remove('mobile-open');
    });
  });
})();

/* ============================================================
   2. SCROLL REVEAL
   ============================================================ */
(function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  qsa('[data-reveal]').forEach(el => observer.observe(el));
})();

/* ============================================================
   3. COUNTER ANIMATIONS
   ============================================================ */
(function initCounters() {
  const counters = qsa('[data-counter]');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const target = parseInt(el.dataset.counter, 10);
      const duration = 1600;
      const start = performance.now();

      function update(now) {
        const elapsed  = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased    = 1 - Math.pow(1 - progress, 4);
        el.textContent = Math.round(eased * target);
        if (progress < 1) requestAnimationFrame(update);
      }

      requestAnimationFrame(update);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
})();

/* ============================================================
   4. ANIMATED PROGRESS / DISTRIBUTION BARS
   ============================================================ */
(function initProgressBars() {
  const bars = qsa('[data-animate-bar]');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const bar    = entry.target;
      const target = bar.dataset.animateBar;
      // slight delay then animate
      setTimeout(() => {
        bar.style.width = target + '%';
      }, 200);
      observer.unobserve(bar);
    });
  }, { threshold: 0.3 });

  bars.forEach(b => observer.observe(b));
})();

/* ============================================================
   5. SKILL GAP BARS — animate on scroll
   ============================================================ */
(function initSkillGapBars() {
  const items = qsa('.sg-bar');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const bar = entry.target;
      const w   = bar.style.getPropertyValue('--w');
      bar.style.transition = 'width 1.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
      // reset to 0 then animate
      bar.style.width = '0%';
      requestAnimationFrame(() => {
        setTimeout(() => { bar.style.width = w; }, 100);
      });
      observer.unobserve(bar);
    });
  }, { threshold: 0.2 });

  items.forEach(b => observer.observe(b));
})();

/* ============================================================
   6. TESTIMONIALS AUTO-SLIDER
   ============================================================ */
(function initTestimonials() {
  const track   = qs('#testimonialsTrack');
  const prevBtn = qs('#testiPrev');
  const nextBtn = qs('#testiNext');
  const dotsWrap = qs('#testiDots');

  if (!track) return;

  const cards = qsa('.testimonial-card', track);
  let current  = 0;
  let autoTimer;

  // Build dots
  cards.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'testi-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  function getCardWidth() {
    const card = cards[0];
    const style = window.getComputedStyle(track);
    const gap = parseInt(style.gap || '20', 10);
    return card.offsetWidth + gap;
  }

  function goTo(index) {
    current = ((index % cards.length) + cards.length) % cards.length;
    const offset = current * getCardWidth();
    track.style.transform = `translateX(-${offset}px)`;
    qsa('.testi-dot', dotsWrap).forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  function startAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(next, 4000);
  }

  nextBtn.addEventListener('click', () => { next(); startAuto(); });
  prevBtn.addEventListener('click', () => { prev(); startAuto(); });

  // Pause on hover
  track.addEventListener('mouseenter', () => clearInterval(autoTimer));
  track.addEventListener('mouseleave', startAuto);

  // Touch / swipe support
  let touchStartX = 0;
  track.addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  track.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) {
      dx < 0 ? next() : prev();
      startAuto();
    }
  });

  startAuto();

  // Recalculate on resize
  window.addEventListener('resize', () => goTo(current), { passive: true });
})();

/* ============================================================
   7. FAQ ACCORDION
   ============================================================ */
(function initFAQ() {
  const items = qsa('.faq-item');

  items.forEach(item => {
    const btn = qs('.faq-question', item);
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      // Close all
      items.forEach(i => i.classList.remove('open'));
      // Open clicked (if it wasn't open)
      if (!isOpen) item.classList.add('open');
    });
  });
})();

/* ============================================================
   8. CONTACT FORM
   ============================================================ */
(function initContactForm() {
  const form    = qs('#contactForm');
  const success = qs('#formSuccess');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = qs('.form-submit', form);
    btn.textContent = 'Sending…';
    btn.disabled = true;

    setTimeout(() => {
      success.classList.add('visible');
      form.reset();
      btn.innerHTML = 'Send Message <svg xmlns="[w3.org](http://www.w3.org/2000/svg)" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>';
      btn.disabled = false;
      setTimeout(() => success.classList.remove('visible'), 5000);
    }, 1200);
  });
})();

/* ============================================================
   9. DASHBOARD SIDEBAR — Tab Interaction
   ============================================================ */
(function initDashboardNav() {
  const items = qsa('.dash-nav-item');
  items.forEach(item => {
    item.addEventListener('click', e => {
      e.preventDefault();
      items.forEach(i => i.classList.remove('active'));
      item.classList.add('active');
    });
  });
})();

/* ============================================================
   10. PARALLAX-LIKE HERO GLOW on mouse move
   ============================================================ */
(function initHeroParallax() {
  const hero = qs('.hero');
  const orb1 = qs('.hero-orb-1');
  const orb2 = qs('.hero-orb-2');
  if (!hero || !orb1 || !orb2) return;

  hero.addEventListener('mousemove', e => {
    const rect = hero.getBoundingClientRect();
    const cx   = (e.clientX - rect.left) / rect.width  - 0.5;
    const cy   = (e.clientY - rect.top)  / rect.height - 0.5;

    orb1.style.transform = `translate(${cx * 30}px, ${cy * 30}px)`;
    orb2.style.transform = `translate(${-cx * 20}px, ${-cy * 20}px)`;
  });

  hero.addEventListener('mouseleave', () => {
    orb1.style.transform = '';
    orb2.style.transform = '';
  });
})();

/* ============================================================
   11. GLOW CARD TILT EFFECT
   ============================================================ */
(function initCardTilt() {
  const cards = qsa('.feature-card, .step-card, .roadmap-card, .testimonial-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect   = card.getBoundingClientRect();
      const x      = (e.clientX - rect.left) / rect.width  - 0.5;
      const y      = (e.clientY - rect.top)  / rect.height - 0.5;
      const tiltX  = y * -8;
      const tiltY  = x *  8;
      card.style.transform = `perspective(600px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

/* ============================================================
   12. ROADMAP ITEMS — staggered reveal
   ============================================================ */
(function initRoadmapReveal() {
  const items = qsa('.roadmap-item');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, idx) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.style.opacity    = '1';
          entry.target.style.transform  = 'translateY(0)';
        }, idx * 120);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  items.forEach(item => {
    item.style.opacity   = '0';
    item.style.transform = 'translateY(24px)';
    item.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(item);
  });
})();

/* ============================================================
   13. SMOOTH SCROLL for anchor links
   ============================================================ */
(function initSmoothScroll() {
  qsa('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (href === '#') return;
      const target = qs(href);
      if (!target) return;
      e.preventDefault();
      const offset = 80; // navbar height
      const top    = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

/* ============================================================
   14. FLOATING CARDS — enhanced glow on hover
   ============================================================ */
(function initFloatingCardHover() {
  qsa('.float-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
      card.style.boxShadow = '0 0 50px rgba(255,106,0,0.35), 0 8px 40px rgba(0,0,0,0.6)';
    });
    card.addEventListener('mouseleave', () => {
      card.style.boxShadow = '';
    });
  });
})();

/* ============================================================
   15. UPGRADE BUTTON pulse on hover (Sidebar)
   ============================================================ */
(function initUpgradeBtn() {
  const btn = qs('.upgrade-btn');
  if (!btn) return;
  btn.addEventListener('mouseenter', () => {
    btn.style.boxShadow = '0 0 24px rgba(255,106,0,0.5)';
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.boxShadow = '';
  });
})();

/* ============================================================
   16. TRUSTED LOGOS — entrance animation on scroll
   ============================================================ */
(function initTrustedLogos() {
  const logos = qsa('.logo-item');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      logos.forEach((logo, i) => {
        setTimeout(() => {
          logo.style.opacity   = '1';
          logo.style.transform = 'translateY(0)';
        }, i * 80);
      });
      observer.disconnect();
    });
  }, { threshold: 0.3 });

  logos.forEach(logo => {
    logo.style.opacity   = '0';
    logo.style.transform = 'translateY(16px)';
    logo.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  });

  const section = qs('.trusted');
  if (section) observer.observe(section);
})();

/* ============================================================
   17. WEEKLY BARS — animate height on scroll
   ============================================================ */
(function initWeeklyBars() {
  const bars = qsa('.wbar');
  if (!bars.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      bars.forEach((bar, i) => {
        const targetH = getComputedStyle(bar).getPropertyValue('--h').trim();
        bar.style.height = '0';
        setTimeout(() => {
          bar.style.transition = 'height 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
          bar.style.height = targetH;
        }, 100 + i * 80);
      });
      observer.disconnect();
    });
  }, { threshold: 0.3 });

  const section = qs('.analytics-section');
  if (section) observer.observe(section);
})();

/* ============================================================
   18. SECTION HEADINGS — word-by-word reveal
   ============================================================ */
(function initHeadingReveal() {
  // Only apply to hero headline for performance
  const headline = qs('.hero-headline');
  if (!headline) return;

  // Already animated via CSS — nothing extra needed
})();

/* ============================================================
   19. PERFORMANCE — requestIdleCallback polyfill
   ============================================================ */
if (!window.requestIdleCallback) {
  window.requestIdleCallback = (fn) => setTimeout(fn, 1);
}

/* ============================================================
   20. INIT LOG
   ============================================================ */
requestIdleCallback(() => {
  console.log(
    '%c⚡ NextStep AI%c  |  Career Intelligence Platform\n%cAll systems initialized.',
    'color:#ff6a00;font-size:18px;font-weight:800;',
    'color:#888;font-size:12px;',
    'color:#555;font-size:11px;'
  );
});
