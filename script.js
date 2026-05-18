/* =====================================================================
   Portfolio — script.js
   Handles: design randomization, scroll reveal, typewriter,
            mobile nav, active nav links, shuffle button.
   ===================================================================== */

// ── 1. Design Randomization ─────────────────────────────────────────────
const THEMES     = ['blue', 'dark', 'warm', 'green'];
const LAYOUTS    = ['split', 'centered', 'left', 'cards'];
const ANIMATIONS = ['fade', 'slide', 'scale', 'typewriter'];
const PATTERNS   = ['dots', 'grid', 'gradient', 'solid'];
const DESIGN_KEY = 'portfolio_design';

const FONTS = {
  modern: {
    body:    "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    heading: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  },
  geometric: {
    body:    "'Trebuchet MS', 'Century Gothic', Futura, sans-serif",
    heading: "'Trebuchet MS', 'Century Gothic', Futura, sans-serif",
  },
  serif: {
    body:    "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    heading: "Georgia, 'Times New Roman', serif",
  },
};

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function saveDesign(config) {
  try { localStorage.setItem(DESIGN_KEY, JSON.stringify(config)); } catch (_) {}
}

function applyDesignConfig({ theme, layout, animation, pattern, fontKey }) {
  const fonts = FONTS[fontKey] || FONTS.modern;
  const html  = document.documentElement;
  html.setAttribute('data-theme',     theme);
  html.setAttribute('data-layout',    layout);
  html.setAttribute('data-animation', animation);
  html.setAttribute('data-pattern',   pattern);
  html.style.setProperty('--font-body',    fonts.body);
  html.style.setProperty('--font-heading', fonts.heading);
  window.__design = { theme, layout, animation, pattern, fontKey };
  return animation;
}

function applyDesign() {
  const config = {
    theme:     pick(THEMES),
    layout:    pick(LAYOUTS),
    animation: pick(ANIMATIONS),
    pattern:   pick(PATTERNS),
    fontKey:   pick(Object.keys(FONTS)),
  };
  saveDesign(config);
  return applyDesignConfig(config);
}

function loadDesign() {
  try {
    const saved = localStorage.getItem(DESIGN_KEY);
    if (saved) {
      const c = JSON.parse(saved);
      if (
        THEMES.includes(c.theme) &&
        LAYOUTS.includes(c.layout) &&
        ANIMATIONS.includes(c.animation) &&
        PATTERNS.includes(c.pattern) &&
        c.fontKey in FONTS
      ) {
        return applyDesignConfig(c);
      }
    }
  } catch (_) {}
  return applyDesign();
}

// Apply immediately — before DOMContentLoaded to avoid FOUC
const chosenAnimation = loadDesign();


// ── 2. Scroll Reveal ────────────────────────────────────────────────────
function setupScrollReveal() {
  const elements = Array.from(document.querySelectorAll('.animate-el'));

  // Assign stagger delays based on sibling position within same parent
  elements.forEach((el) => {
    const siblings = Array.from(el.parentElement.querySelectorAll('.animate-el'));
    const idx = siblings.indexOf(el);
    el.style.animationDelay = `${idx * 75}ms`;
  });

  // Fallback for browsers without IntersectionObserver
  if (!('IntersectionObserver' in window)) {
    elements.forEach(el => { el.classList.add('in-view'); el.style.opacity = '1'; });
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -36px 0px' });

  elements.forEach(el => observer.observe(el));
}


// ── 3. Typewriter Effect ────────────────────────────────────────────────
function typewriter(el, text, speed = 85) {
  if (!el) return;
  const str = text || el.textContent.trim();
  el.textContent = '';
  el.style.opacity = '1';

  // Create blinking cursor
  const cursor = document.createElement('span');
  cursor.setAttribute('aria-hidden', 'true');
  cursor.style.cssText =
    'display:inline-block;width:3px;height:0.85em;background:currentColor;' +
    'vertical-align:middle;margin-left:2px;animation:blink 1s step-end infinite;' +
    'opacity:1;border-radius:1px;';
  el.appendChild(cursor);

  let i = 0;
  const interval = setInterval(() => {
    const char = document.createTextNode(str[i]);
    cursor.before(char);
    i++;
    if (i >= str.length) {
      clearInterval(interval);
      setTimeout(() => {
        cursor.style.transition = 'opacity 0.4s';
        cursor.style.opacity = '0';
        setTimeout(() => cursor.remove(), 500);
      }, 1800);
    }
  }, speed);
}


// ── 4. Hero Entry Animation ─────────────────────────────────────────────
function animateHero() {
  const heroEls = document.querySelectorAll('.hero .animate-el');

  // Reveal each hero element with a cascade delay
  heroEls.forEach((el, i) => {
    setTimeout(() => {
      el.classList.add('in-view');
    }, 80 + i * 90);
  });

  // Typewriter: run on the hero name accent span after the cascade
  if (chosenAnimation === 'typewriter') {
    const accentEl = document.querySelector('.hero .name-accent');
    if (accentEl) {
      setTimeout(() => typewriter(accentEl, 'AI-PM'), 600);
    }
  }
}


// ── 5. Navbar Behavior ──────────────────────────────────────────────────
function setupNavbar() {
  const navbar    = document.querySelector('.navbar');
  const hamburger = document.querySelector('.hamburger');
  const menu      = document.querySelector('.nav-menu');

  // Scroll shadow
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 12);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile hamburger toggle
  hamburger?.addEventListener('click', () => {
    const expanded = hamburger.getAttribute('aria-expanded') === 'true';
    hamburger.setAttribute('aria-expanded', String(!expanded));
    menu.classList.toggle('open', !expanded);
  });

  // Close on nav link click
  menu?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger?.setAttribute('aria-expanded', 'false');
      menu.classList.remove('open');
    });
  });
}


// ── 6. Active Nav Link ──────────────────────────────────────────────────
function setupActiveNav() {
  const sections = Array.from(document.querySelectorAll('section[id]'));
  const links    = Array.from(document.querySelectorAll('.nav-menu a[href^="#"]'));
  if (!('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        links.forEach(l => {
          l.classList.toggle('active', l.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { threshold: 0.35 });

  sections.forEach(s => observer.observe(s));
}


// ── 7. Shuffle Button ───────────────────────────────────────────────────
function setupShuffle() {
  document.querySelector('.shuffle-btn')?.addEventListener('click', () => {
    // Fade out
    document.body.style.transition = 'opacity 0.3s ease';
    document.body.style.opacity    = '0';

    setTimeout(() => {
      // Reset in-view state
      document.querySelectorAll('.animate-el').forEach(el => {
        el.classList.remove('in-view');
        el.style.animationDelay = '';
      });

      // Apply new random design
      applyDesign();

      // Fade in
      document.body.style.opacity = '1';

      // Re-run reveal pipeline
      setTimeout(() => {
        setupScrollReveal();
        animateHero();
      }, 60);
    }, 300);
  });
}


// ── 8. Smooth Scroll Polyfill (minimal) ────────────────────────────────
function setupSmoothScroll() {
  // Native scroll-behavior: smooth handles modern browsers.
  // For any browser gap, intercept anchor clicks.
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      // Let CSS scroll-behavior handle it; just ensure offset for fixed nav
      e.preventDefault();
      const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 66;
      const top  = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}


// ── 9. Init ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  setupScrollReveal();
  setupNavbar();
  setupActiveNav();
  setupShuffle();
  setupSmoothScroll();
  animateHero();
});
