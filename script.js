/* ═══════════════════════════════════════════
   GEPREK DJ — Main JavaScript
   ═══════════════════════════════════════════ */

// ── Preloader ─────────────────────────────────────────
(function () {
  document.body.classList.add('loading');

  window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    if (!preloader) return;

    // Give the bar animation time to finish (1.8s), then exit
    setTimeout(() => {
      preloader.classList.add('hide');
      document.body.classList.remove('loading');

      // Remove from DOM after transition
      preloader.addEventListener('transitionend', () => {
        preloader.remove();
      }, { once: true });
    }, 2000);
  });
})();

// ── Navbar scroll effect ──────────────────────────────
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });

// ── Mobile menu toggle ────────────────────────────────
const hamburger  = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobile-menu');
const iconOpen   = document.getElementById('icon-open');
const iconClose  = document.getElementById('icon-close');

hamburger.addEventListener('click', () => {
  const isOpen = mobileMenu.classList.toggle('open');
  hamburger.setAttribute('aria-expanded', isOpen);
  iconOpen.classList.toggle('hidden', isOpen);
  iconClose.classList.toggle('hidden', !isOpen);
});

function closeMobileMenu() {
  mobileMenu.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
  iconOpen.classList.remove('hidden');
  iconClose.classList.add('hidden');
}

document.addEventListener('click', (e) => {
  if (!hamburger.contains(e.target) && !mobileMenu.contains(e.target)) {
    closeMobileMenu();
  }
});

// ── Scroll reveal (single + stagger) ─────────────────
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -48px 0px' });

document.querySelectorAll('.reveal, .reveal-scale, .stagger-children, .cta-section-reveal')
  .forEach(el => revealObserver.observe(el));

// ── Smooth scroll ─────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top, behavior: 'smooth' });
      closeMobileMenu();
    }
  });
});

// ── Active nav link on scroll ─────────────────────────
const sections = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav-link');

function setActiveLink(id) {
  const matchingLink = [...navLinks].find(
    link => link.getAttribute('href') === `#${id}`
  );
  if (matchingLink) {
    navLinks.forEach(link => link.classList.remove('active'));
    matchingLink.classList.add('active');
  }
}

function updateActiveNav() {
  const navHeight = 72;
  let currentId = null;
  let minDistance = Infinity;

  sections.forEach(section => {
    const rect = section.getBoundingClientRect();
    const distance = Math.abs(rect.top - navHeight);
    // Section is visible and closest to the top of viewport
    if (rect.top <= navHeight + 10 && rect.bottom > navHeight) {
      if (distance < minDistance) {
        minDistance = distance;
        currentId = section.getAttribute('id');
      }
    }
  });

  // Fallback: if no section is "active" (e.g. between sections),
  // pick the last section that scrolled past the navbar
  if (!currentId) {
    sections.forEach(section => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= navHeight) {
        currentId = section.getAttribute('id');
      }
    });
  }

  if (currentId) setActiveLink(currentId);
}

window.addEventListener('scroll', updateActiveNav, { passive: true });
updateActiveNav();

// ── Parallax on hero & CTA background ────────────────
function applyParallax() {
  const scrollY = window.scrollY;

  // Hero parallax
  const heroImg = document.querySelector('.parallax-img');
  if (heroImg) {
    heroImg.style.transform = `translateY(${scrollY * 0.28}px) scale(1.08)`;
  }

  // CTA bg parallax
  const ctaBg = document.querySelector('.cta-bg-img');
  if (ctaBg) {
    const ctaSection = ctaBg.closest('section');
    if (ctaSection) {
      const rect = ctaSection.getBoundingClientRect();
      const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * 0.15;
      ctaBg.style.transform = `translateY(${offset}px) scale(1.1)`;
    }
  }
}

window.addEventListener('scroll', applyParallax, { passive: true });
applyParallax();

// ── Button ripple effect ──────────────────────────────
document.querySelectorAll('.btn-primary').forEach(btn => {
  btn.addEventListener('click', function (e) {
    // Remove any existing ripple
    const existing = this.querySelector('.ripple');
    if (existing) existing.remove();

    const ripple = document.createElement('span');
    const rect   = this.getBoundingClientRect();
    const size   = Math.max(rect.width, rect.height) * 1.4;
    const x      = e.clientX - rect.left - size / 2;
    const y      = e.clientY - rect.top  - size / 2;

    ripple.className = 'ripple';
    Object.assign(ripple.style, {
      position:     'absolute',
      width:        `${size}px`,
      height:       `${size}px`,
      left:         `${x}px`,
      top:          `${y}px`,
      borderRadius: '50%',
      background:   'rgba(255,255,255,0.2)',
      transform:    'scale(0)',
      animation:    'rippleAnim 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards',
      pointerEvents:'none',
    });

    this.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
  });
});

// Inject ripple keyframe once
if (!document.getElementById('ripple-style')) {
  const s = document.createElement('style');
  s.id = 'ripple-style';
  s.textContent = `@keyframes rippleAnim {
    to { transform: scale(1); opacity: 0; }
  }`;
  document.head.appendChild(s);
}

// ── Menu card stagger on section enter ────────────────
const menuGrid = document.querySelector('#menu .grid');
if (menuGrid) {
  menuGrid.classList.add('stagger-children');
  const menuObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        menuObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  menuObserver.observe(menuGrid);
}

// ── Promo & testimonial card stagger ─────────────────
['#promo .grid', '#testimonial .grid'].forEach(sel => {
  const grid = document.querySelector(sel);
  if (grid) {
    grid.classList.add('stagger-children');
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    obs.observe(grid);
  }
});
