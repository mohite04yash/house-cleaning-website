document.documentElement.classList.add('js-ready');

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const header = document.querySelector('.site-header');
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.site-nav');
const navLinks = Array.from(navigation.querySelectorAll('a[href^="#"]:not(.nav-cta)'));

function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open menu');
  navigation.classList.remove('is-open');
}

menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Open menu' : 'Close menu');
  navigation.classList.toggle('is-open', !isOpen);
});

navigation.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', closeMenu);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navigation.classList.contains('is-open')) {
    closeMenu();
    menuButton.focus();
  }
});

document.addEventListener('click', (event) => {
  if (
    navigation.classList.contains('is-open') &&
    !navigation.contains(event.target) &&
    !menuButton.contains(event.target)
  ) {
    closeMenu();
  }
});

// Pre-select service in the quote form with visual highlight
document.querySelectorAll('[data-service]').forEach((link) => {
  link.addEventListener('click', () => {
    const select = document.querySelector('#service-select');
    select.value = link.dataset.service;
    select.classList.remove('is-highlighted');
    void select.offsetWidth;
    select.classList.add('is-highlighted');
    window.setTimeout(() => select.classList.remove('is-highlighted'), 1400);
  });
});

// Demo quote form submission feedback
document.querySelector('#quote-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const feedback = document.querySelector('#form-feedback');
  feedback.hidden = false;
  feedback.classList.remove('is-visible');
  void feedback.offsetWidth;
  feedback.classList.add('is-visible');
  feedback.scrollIntoView({ behavior: prefersReducedMotion.matches ? 'auto' : 'smooth', block: 'nearest' });
});

document.querySelector('#year').textContent = new Date().getFullYear();

// Staggered scroll-reveal animations
const revealElements = Array.from(document.querySelectorAll('[data-reveal]'));

document.querySelectorAll('[data-stagger]').forEach((group) => {
  const step = Number(group.dataset.stagger) || 90;
  const items = group.querySelectorAll('[data-reveal]');
  items.forEach((item, index) => {
    item.style.setProperty('--reveal-delay', `${index * step}ms`);
  });
});

if ('IntersectionObserver' in window && !prefersReducedMotion.matches) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  revealElements.forEach((el) => revealObserver.observe(el));
} else {
  revealElements.forEach((el) => el.classList.add('is-revealed'));
}

// Card pointer spotlight
document.querySelectorAll('[data-spotlight]').forEach((card) => {
  card.addEventListener('pointermove', (event) => {
    if (prefersReducedMotion.matches) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`);
    card.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`);
  });
});

// Smooth FAQ <details> open/close transitions
document.querySelectorAll('.faq-list details').forEach((details) => {
  const summary = details.querySelector('summary');
  const answer = details.querySelector('.faq-answer');
  if (!summary || !answer) return;

  let isAnimating = false;

  summary.addEventListener('click', (event) => {
    if (prefersReducedMotion.matches) return;
    event.preventDefault();

    if (isAnimating) return;

    if (!details.open) {
      isAnimating = true;
      details.classList.add('is-opening', 'is-expanding');
      details.open = true;
      void answer.offsetHeight;
      window.requestAnimationFrame(() => {
        details.classList.remove('is-opening');
      });
      window.setTimeout(() => {
        details.classList.remove('is-expanding');
        isAnimating = false;
      }, 360);
    } else {
      isAnimating = true;
      details.classList.add('is-closing');
      window.setTimeout(() => {
        details.open = false;
        details.classList.remove('is-closing');
        isAnimating = false;
      }, 340);
    }
  });
});

// Scroll progress bar, sticky header state, active nav link, and subtle parallax
const parallaxNodes = Array.from(document.querySelectorAll('[data-parallax]'));
const trackedSections = navLinks
  .map((link) => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);

let scrollTicking = false;

function updateOnScroll() {
  scrollTicking = false;
  const scrollY = window.scrollY;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;

  document.documentElement.style.setProperty('--scroll-progress', progress.toFixed(4));
  header.classList.toggle('is-scrolled', scrollY > 18);

  // Active nav highlight
  let activeId = '';
  const triggerY = scrollY + 180;
  trackedSections.forEach((section) => {
    if (section.offsetTop <= triggerY) {
      activeId = section.id;
    }
  });
  navLinks.forEach((link) => {
    const isMatch = activeId && link.getAttribute('href') === `#${activeId}`;
    link.classList.toggle('is-active', Boolean(isMatch));
  });

  // Subtle parallax on floating photo badges
  if (!prefersReducedMotion.matches) {
    const viewMid = window.innerHeight * 0.5;
    parallaxNodes.forEach((node) => {
      const speed = Number(node.dataset.parallax) || 0;
      const rect = node.getBoundingClientRect();
      const offset = (rect.top + rect.height * 0.5 - viewMid) * speed;
      const clamped = Math.max(-22, Math.min(22, offset));
      node.style.setProperty('--parallax-y', `${clamped.toFixed(1)}px`);
    });
  } else {
    parallaxNodes.forEach((node) => node.style.setProperty('--parallax-y', '0px'));
  }
}

function requestScrollUpdate() {
  if (!scrollTicking) {
    scrollTicking = true;
    window.requestAnimationFrame(updateOnScroll);
  }
}

window.addEventListener('scroll', requestScrollUpdate, { passive: true });
window.addEventListener('resize', requestScrollUpdate, { passive: true });
updateOnScroll();
