'use strict';

// ===================== THEME =====================
const themeToggle = document.getElementById('themeToggle');
const html = document.documentElement;

function applyTheme(theme) {
  html.classList.toggle('dark', theme === 'dark');
  localStorage.setItem('theme', theme);
}

function initTheme() {
  const saved = localStorage.getItem('theme');
  if (saved) {
    applyTheme(saved);
    return;
  }

  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(prefersDark ? 'dark' : 'light');
}

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    applyTheme(html.classList.contains('dark') ? 'light' : 'dark');
  });
}

initTheme();

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', event => {
  if (!localStorage.getItem('theme')) {
    applyTheme(event.matches ? 'dark' : 'light');
  }
});

// ===================== NAVIGATION =====================
const navbar = document.getElementById('navbar');
const menuToggle = document.getElementById('menuToggle');
const mobileMenu = document.getElementById('mobileMenu');
const menuIcon = document.getElementById('menuIcon');
const navLinks = document.querySelectorAll('.nav-link');
const backToTop = document.getElementById('backToTop');
const scrollProgress = document.getElementById('scrollProgress');

function closeMobileMenu() {
  mobileMenu?.classList.add('hidden');
  menuIcon?.classList.replace('fa-times', 'fa-bars');
}

if (menuToggle && mobileMenu && menuIcon) {
  menuToggle.addEventListener('click', () => {
    const isOpen = !mobileMenu.classList.contains('hidden');
    mobileMenu.classList.toggle('hidden', isOpen);
    menuToggle.classList.toggle('is-open', !isOpen);
    menuIcon.classList.toggle('fa-bars', isOpen);
    menuIcon.classList.toggle('fa-times', !isOpen);
  });
}

function updateBackToTop() {
  backToTop?.classList.toggle('visible', window.scrollY > 420);
}

function updateScrollProgress() {
  if (!scrollProgress) return;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
  scrollProgress.style.width = `${pct}%`;
}

function updateActiveNavLink() {
  const sections = document.querySelectorAll('section[id]');
  let current = 'home';

  sections.forEach(section => {
    if (window.scrollY >= section.offsetTop - 120) {
      current = section.getAttribute('id') || current;
    }
  });

  navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
  });
}

function updateScrolledNav() {
  navbar?.classList.toggle('scrolled', window.scrollY > 18);
}

window.addEventListener('scroll', () => {
  updateScrolledNav();
  updateBackToTop();
  updateActiveNavLink();
  updateScrollProgress();
}, { passive: true });

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', event => {
    const selector = anchor.getAttribute('href');
    if (!selector || selector === '#') return;

    const target = document.querySelector(selector);
    if (!target) return;

    event.preventDefault();
    const navHeight = navbar?.offsetHeight || 0;
    const top = target.getBoundingClientRect().top + window.scrollY - navHeight - 8;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

backToTop?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

updateScrolledNav();
updateBackToTop();
updateActiveNavLink();
updateScrollProgress();

// ===================== TYPED ROLE =====================
const roles = [
  'IT Technical Support',
  'Web Developer',
  'Django Developer',
  'Database Support',
  'AI-Assisted Builder'
];
const typedEl = document.getElementById('typedRole');
let roleIndex = 0;
let charIndex = 0;
let isDeleting = false;

function typeRole() {
  if (!typedEl) return;

  const current = roles[roleIndex];
  typedEl.textContent = current.slice(0, isDeleting ? charIndex - 1 : charIndex + 1);
  charIndex += isDeleting ? -1 : 1;

  if (!isDeleting && charIndex === current.length) {
    isDeleting = true;
    setTimeout(typeRole, 1700);
    return;
  }

  if (isDeleting && charIndex === 0) {
    isDeleting = false;
    roleIndex = (roleIndex + 1) % roles.length;
  }

  setTimeout(typeRole, isDeleting ? 52 : 90);
}

typeRole();

// ===================== SKILL BARS =====================
function buildSkillBars() {
  document.querySelectorAll('.skill-bar').forEach(el => {
    const skill = el.dataset.skill || '';
    const pct = el.dataset.pct || '0';

    el.innerHTML = `
      <div class="skill-bar-wrap">
        <div class="skill-bar-label">
          <span>${skill}</span>
          <span>${pct}%</span>
        </div>
        <div class="skill-bar-track">
          <div class="skill-bar-fill" data-target="${pct}"></div>
        </div>
      </div>
    `;
  });
}

buildSkillBars();

const skillObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;

    entry.target.querySelectorAll('.skill-bar-fill').forEach(fill => {
      fill.style.width = `${fill.dataset.target}%`;
    });
    observer.unobserve(entry.target);
  });
}, { threshold: 0.28 });

document.querySelectorAll('.skill-card').forEach(card => skillObserver.observe(card));

// ===================== SCROLL REVEAL =====================
const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('visible');
    observer.unobserve(entry.target);
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => {
  revealObserver.observe(el);
});

// ===================== INTERACTIVE HERO (spotlight + 3D tilt) =====================
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = window.matchMedia('(hover: hover)').matches;

const heroSection = document.getElementById('home');

if (heroSection && !prefersReducedMotion && canHover) {
  // spotlight follows the cursor
  heroSection.addEventListener('mousemove', event => {
    const rect = heroSection.getBoundingClientRect();
    heroSection.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    heroSection.style.setProperty('--my', `${event.clientY - rect.top}px`);
  }, { passive: true });
}

// ===================== COUNT-UP METRICS =====================
function animateCount(el) {
  const target = parseInt(el.dataset.target, 10) || 0;
  const suffix = el.dataset.suffix || '';
  const duration = 1300;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(target * eased) + suffix;
    if (progress < 1) requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

const metricObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.querySelectorAll('[data-target]').forEach(animateCount);
    observer.unobserve(entry.target);
  });
}, { threshold: 0.4 });

document.querySelectorAll('.metric-row').forEach(row => metricObserver.observe(row));

// ===================== CONTACT FORM =====================
function handleFormSubmit(event) {
  event.preventDefault();

  const form = document.getElementById('contactForm');
  const button = document.getElementById('submitBtn');
  const success = document.getElementById('formSuccess');
  if (!form || !button || !success) return;

  button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
  button.disabled = true;

  setTimeout(() => {
    button.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
    button.disabled = false;
    success.classList.remove('hidden');
    form.reset();

    setTimeout(() => success.classList.add('hidden'), 5000);
  }, 900);
}
