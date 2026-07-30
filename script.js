/* =============================================
   AMENJ SPA – JAVASCRIPT
   ============================================= */

'use strict';

/* ===== UTILITIES ===== */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const on = (el, ev, fn, opts) => el && el.addEventListener(ev, fn, opts);

/* ===== PRELOADER ===== */
const preloader = $('#preloader');
const hidePreloader = () => {
  preloader && preloader.classList.add('hidden');
  document.body.style.overflow = '';
};
document.body.style.overflow = 'hidden';
on(window, 'load', () => setTimeout(hidePreloader, 600));

/* ===== CUSTOM CURSOR ===== */
const cursorDot = $('#cursorDot');
const cursorRing = $('#cursorRing');
let mouseX = 0, mouseY = 0;
let ringX = 0, ringY = 0;

if (window.matchMedia('(hover: hover)').matches) {
  on(document, 'mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (cursorDot) {
      cursorDot.style.left = mouseX + 'px';
      cursorDot.style.top = mouseY + 'px';
    }
  });

  const animateCursor = () => {
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    if (cursorRing) {
      cursorRing.style.left = ringX + 'px';
      cursorRing.style.top = ringY + 'px';
    }
    requestAnimationFrame(animateCursor);
  };
  animateCursor();

  on(document, 'mouseover', e => {
    const hoverable = e.target.closest('a, button, [role="button"], .gallery-item, .service-card');
    if (hoverable && cursorRing) cursorRing.classList.add('hover');
    else if (cursorRing) cursorRing.classList.remove('hover');
  });
}

/* ===== STICKY HEADER ===== */
const header = $('#siteHeader');
let lastScroll = 0;
const handleScroll = () => {
  const scroll = window.scrollY;
  if (header) {
    header.classList.toggle('scrolled', scroll > 50);
  }
  lastScroll = scroll;

  // Back to Top
  const btt = $('#backToTop');
  if (btt) btt.classList.toggle('visible', scroll > 500);
};
on(window, 'scroll', handleScroll, { passive: true });

/* ===== MOBILE MENU ===== */
const hamburger = $('#hamburger');
const navLinks = $('#navLinks');

on(hamburger, 'click', () => {
  const isOpen = navLinks.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

// Close on nav link click
$$('.nav-link').forEach(link => {
  on(link, 'click', () => {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  });
});

// Close on outside click
on(document, 'click', e => {
  if (navLinks.classList.contains('open') && !navLinks.contains(e.target) && !hamburger.contains(e.target)) {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
});

/* ===== DARK / LIGHT THEME ===== */
const themeToggle = $('#themeToggle');
const body = document.body;
const THEME_KEY = 'amenj-theme';

const applyTheme = theme => {
  body.setAttribute('data-theme', theme);
  localStorage.setItem(THEME_KEY, theme);
};

// Restore saved theme or system preference
const savedTheme = localStorage.getItem(THEME_KEY)
  || (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
applyTheme(savedTheme);

on(themeToggle, 'click', () => {
  const current = body.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
});

/* ===== ACTIVE NAV ON SCROLL ===== */
const sections = $$('section[id]');
const navLinkEls = $$('.nav-link');

const updateActiveNav = () => {
  const scrollPos = window.scrollY + 100;
  sections.forEach(section => {
    const top = section.offsetTop;
    const height = section.offsetHeight;
    const id = section.getAttribute('id');
    if (scrollPos >= top && scrollPos < top + height) {
      navLinkEls.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + id);
        link.setAttribute('aria-current', link.getAttribute('href') === '#' + id ? 'page' : '');
      });
    }
  });
};
on(window, 'scroll', updateActiveNav, { passive: true });

/* ===== COUNTER ANIMATION ===== */
const counters = $$('[data-count]');
const animateCounter = el => {
  const target = parseInt(el.dataset.count, 10);
  const duration = 1800;
  const step = (target / duration) * 16;
  let current = 0;
  const timer = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = Math.floor(current);
    if (current >= target) clearInterval(timer);
  }, 16);
};

// Trigger counter when hero is visible
const counterObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      counters.forEach(animateCounter);
      counterObs.disconnect();
    }
  });
}, { threshold: 0.5 });

const heroSection = $('#home');
if (heroSection) counterObs.observe(heroSection);

/* ===== SCROLL REVEAL ===== */
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      revealObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });

$$('.reveal-up, .reveal-left, .reveal-right').forEach(el => revealObs.observe(el));

/* ===== SERVICES FILTER ===== */
const filterBtns = $$('.filter-btn');
const serviceCards = $$('.service-card');

filterBtns.forEach(btn => {
  on(btn, 'click', () => {
    const filter = btn.dataset.filter;

    filterBtns.forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');

    serviceCards.forEach(card => {
      const match = filter === 'all' || card.dataset.category === filter;
      card.style.opacity = '0';
      card.style.transform = 'scale(0.95)';
      setTimeout(() => {
        card.classList.toggle('hidden', !match);
        if (match) {
          requestAnimationFrame(() => {
            card.style.opacity = '1';
            card.style.transform = 'scale(1)';
          });
        }
      }, 150);
    });
  });
});

/* ===== GALLERY LIGHTBOX ===== */
const galleryItems = $$('.gallery-item');
const lightbox = $('#lightbox');
const lightboxImg = $('#lightboxImg');
const lightboxCaption = $('#lightboxCaption');
const lightboxClose = $('#lightboxClose');
const lightboxPrev = $('#lightboxPrev');
const lightboxNext = $('#lightboxNext');
let currentGalleryIndex = 0;

const galleryData = galleryItems.map(item => ({
  src: item.querySelector('img')?.src || '',
  alt: item.querySelector('img')?.alt || '',
  caption: item.querySelector('.gallery-item-overlay span')?.textContent || '',
}));

const openLightbox = index => {
  currentGalleryIndex = index;
  const data = galleryData[index];
  if (!data || !lightbox) return;
  lightboxImg.src = data.src;
  lightboxImg.alt = data.alt;
  lightboxCaption.textContent = data.caption;
  lightbox.removeAttribute('hidden');
  document.body.style.overflow = 'hidden';
  lightboxClose.focus();
};

const closeLightbox = () => {
  if (!lightbox) return;
  lightbox.setAttribute('hidden', '');
  document.body.style.overflow = '';
};

const navigateLightbox = dir => {
  currentGalleryIndex = (currentGalleryIndex + dir + galleryData.length) % galleryData.length;
  openLightbox(currentGalleryIndex);
};

galleryItems.forEach((item, i) => {
  on(item, 'click', () => openLightbox(i));
  on(item, 'keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(i); } });
  item.setAttribute('tabindex', '0');
  item.setAttribute('role', 'button');
  item.setAttribute('aria-label', `View ${galleryData[i]?.caption || 'image'} in fullscreen`);
});

on(lightboxClose, 'click', closeLightbox);
on(lightboxPrev, 'click', () => navigateLightbox(-1));
on(lightboxNext, 'click', () => navigateLightbox(1));
on(lightbox, 'click', e => { if (e.target === lightbox) closeLightbox(); });

on(document, 'keydown', e => {
  if (!lightbox || lightbox.hasAttribute('hidden')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') navigateLightbox(-1);
  if (e.key === 'ArrowRight') navigateLightbox(1);
});

/* ===== TESTIMONIALS SLIDER ===== */
const testimonialsSlider = $('#testimonialsSlider');
const cards = testimonialsSlider ? $$('.testimonial-card', testimonialsSlider) : [];
const dots = $$('.dot', $('#sliderDots'));
const testimonialPrev = $('#testimonialPrev');
const testimonialNext = $('#testimonialNext');
let currentSlide = 0;
let autoSlideTimer;

const goToSlide = index => {
  cards[currentSlide]?.classList.remove('active');
  dots[currentSlide]?.classList.remove('active');
  dots[currentSlide]?.setAttribute('aria-selected', 'false');

  currentSlide = (index + cards.length) % cards.length;

  cards[currentSlide]?.classList.add('active');
  dots[currentSlide]?.classList.add('active');
  dots[currentSlide]?.setAttribute('aria-selected', 'true');
};

const startAutoSlide = () => {
  clearInterval(autoSlideTimer);
  autoSlideTimer = setInterval(() => goToSlide(currentSlide + 1), 5000);
};

on(testimonialPrev, 'click', () => { goToSlide(currentSlide - 1); startAutoSlide(); });
on(testimonialNext, 'click', () => { goToSlide(currentSlide + 1); startAutoSlide(); });

dots.forEach((dot, i) => {
  on(dot, 'click', () => { goToSlide(i); startAutoSlide(); });
});

// Initialize first card
if (cards.length) {
  cards[0].classList.add('active');
  startAutoSlide();
}

// Pause on hover
if (testimonialsSlider) {
  on(testimonialsSlider.closest('.testimonials-wrapper'), 'mouseenter', () => clearInterval(autoSlideTimer));
  on(testimonialsSlider.closest('.testimonials-wrapper'), 'mouseleave', startAutoSlide);
}

/* ===== FAQ ACCORDION ===== */
const faqButtons = $$('.faq-question');

faqButtons.forEach(btn => {
  on(btn, 'click', () => {
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    const answerId = btn.getAttribute('aria-controls');
    const answer = $('#' + answerId);

    // Close all others
    faqButtons.forEach(b => {
      if (b !== btn) {
        b.setAttribute('aria-expanded', 'false');
        const otherId = b.getAttribute('aria-controls');
        const other = $('#' + otherId);
        if (other) other.hidden = true;
      }
    });

    // Toggle current
    btn.setAttribute('aria-expanded', !expanded);
    if (answer) answer.hidden = expanded;
  });
});

/* ===== CONTACT FORM ===== */
const contactForm = $('#contactForm');
const formSuccess = $('#formSuccess');
const submitBtn = $('#contactSubmit');

const validateField = (input, errorId, rules) => {
  const error = $('#' + errorId);
  if (!input || !error) return true;
  for (const rule of rules) {
    if (!rule.test(input.value.trim())) {
      error.textContent = rule.message;
      input.style.borderColor = '#ef4444';
      return false;
    }
  }
  error.textContent = '';
  input.style.borderColor = '';
  return true;
};

const validators = {
  name: () => validateField($('#contactName'), 'nameError', [
    { test: v => v.length > 0, message: 'Name is required.' },
    { test: v => v.length >= 2, message: 'Name must be at least 2 characters.' },
  ]),
  phone: () => validateField($('#contactPhone'), 'phoneError', [
    { test: v => v.length > 0, message: 'Phone number is required.' },
    { test: v => /^[\d\s\+\-]{8,15}$/.test(v), message: 'Please enter a valid phone number.' },
  ]),
  email: () => {
    const val = $('#contactEmail')?.value.trim();
    if (!val) return true; // optional
    return validateField($('#contactEmail'), 'emailError', [
      { test: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), message: 'Please enter a valid email.' },
    ]);
  },
  message: () => validateField($('#contactMessage'), 'messageError', [
    { test: v => v.length > 0, message: 'Message is required.' },
    { test: v => v.length >= 10, message: 'Please write at least 10 characters.' },
  ]),
};

// Live validation
['#contactName', '#contactPhone', '#contactEmail', '#contactMessage'].forEach(sel => {
  const el = $(sel);
  on(el, 'blur', () => {
    const key = sel.replace('#contact', '').toLowerCase();
    validators[key]?.();
  });
});

on(contactForm, 'submit', async e => {
  e.preventDefault();

  const nameOk = validators.name();
  const phoneOk = validators.phone();
  const emailOk = validators.email();
  const msgOk = validators.message();

  if (!nameOk || !phoneOk || !emailOk || !msgOk) return;

  // Simulate form submission (replace with actual endpoint)
  const btnText = submitBtn.querySelector('.btn-text');
  const btnLoading = submitBtn.querySelector('.btn-loading');

  submitBtn.disabled = true;
  btnText.hidden = true;
  btnLoading.hidden = false;

  // Build WhatsApp message as fallback
  const name = $('#contactName').value.trim();
  const phone = $('#contactPhone').value.trim();
  const service = $('#contactService').value;
  const message = $('#contactMessage').value.trim();

  const waMsg = encodeURIComponent(
    `*New Booking Request*\n\nName: ${name}\nPhone: ${phone}\nService: ${service || 'Not specified'}\n\nMessage: ${message}`
  );
  const waUrl = `https://api.whatsapp.com/send?phone=918273658385&text=${waMsg}`;

  await new Promise(resolve => setTimeout(resolve, 1500));

  submitBtn.disabled = false;
  btnText.hidden = false;
  btnLoading.hidden = true;

  if (formSuccess) formSuccess.removeAttribute('hidden');
  contactForm.reset();

  // Open WhatsApp
  setTimeout(() => window.open(waUrl, '_blank'), 800);

  // Hide success after 6 seconds
  setTimeout(() => { if (formSuccess) formSuccess.setAttribute('hidden', ''); }, 6000);
});

/* ===== HERO PARTICLES ===== */
const heroParticles = $('#heroParticles');
if (heroParticles) {
  const particleCount = window.innerWidth < 768 ? 12 : 24;
  for (let i = 0; i < particleCount; i++) {
    const p = document.createElement('div');
    p.style.cssText = `
      position: absolute;
      width: ${Math.random() * 3 + 1}px;
      height: ${Math.random() * 3 + 1}px;
      background: rgba(201,168,76,${Math.random() * 0.5 + 0.1});
      border-radius: 50%;
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 100}%;
      animation: particleFloat ${Math.random() * 8 + 6}s ease-in-out ${Math.random() * 4}s infinite alternate;
    `;
    heroParticles.appendChild(p);
  }

  const style = document.createElement('style');
  style.textContent = `
    @keyframes particleFloat {
      0% { transform: translate(0, 0) scale(1); opacity: 0.4; }
      50% { opacity: 0.9; }
      100% { transform: translate(${Math.random() * 60 - 30}px, ${Math.random() * 60 - 30}px) scale(1.5); opacity: 0.2; }
    }
  `;
  document.head.appendChild(style);
}

/* ===== SMOOTH SCROLL WITH OFFSET ===== */
$$('a[href^="#"]').forEach(anchor => {
  on(anchor, 'click', e => {
    const href = anchor.getAttribute('href');
    if (href === '#') return;
    const target = $(href);
    if (!target) return;
    e.preventDefault();
    const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 76;
    window.scrollTo({
      top: target.offsetTop - offset,
      behavior: 'smooth',
    });
  });
});

/* ===== BACK TO TOP ===== */
const backToTop = $('#backToTop');
on(backToTop, 'click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ===== FOOTER YEAR ===== */
const footerYear = $('#footerYear');
if (footerYear) footerYear.textContent = new Date().getFullYear();

/* ===== LAZY IMAGE OBSERVER ===== */
if ('IntersectionObserver' in window) {
  const imgObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        if (img.dataset.src) {
          img.src = img.dataset.src;
          delete img.dataset.src;
        }
        img.style.opacity = '1';
        imgObs.unobserve(img);
      }
    });
  }, { rootMargin: '200px' });

  $$('img[loading="lazy"]').forEach(img => {
    img.style.opacity = '0';
    img.style.transition = 'opacity 0.4s ease';
    imgObs.observe(img);
  });
}

/* ===== SERVICE CARD MICRO-INTERACTION ===== */
$$('.service-card').forEach(card => {
  on(card, 'mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -8;
    card.style.transform = `translateY(-8px) rotateX(${y}deg) rotateY(${x}deg)`;
    card.style.perspective = '600px';
  });
  on(card, 'mouseleave', () => {
    card.style.transform = '';
  });
});

/* ===== WHATSAPP FLOAT – SHOW AFTER DELAY ===== */
const waFloat = $('.whatsapp-float');
if (waFloat) {
  waFloat.style.opacity = '0';
  waFloat.style.transform = 'scale(0.8)';
  waFloat.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
  setTimeout(() => {
    waFloat.style.opacity = '1';
    waFloat.style.transform = 'scale(1)';
  }, 2500);
}

/* ===== CONSOLE BRANDING ===== */
console.log(
  '%c🌿 AMENJ SPA & SALON %c\n%cPremium Website | Dehradun, Uttarakhand',
  'font-size:1.4rem;font-weight:700;color:#c9a84c;',
  '',
  'color:#786f60;font-size:0.85rem;'
);
