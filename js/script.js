/* ================================================================
   GTG Perfumes – Interactive Logic
   ================================================================ */

(function () {
  'use strict';

  /* ── Helpers ─────────────────────────────────────────────── */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ── DOM Ready ──────────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', init);

  function init() {
    setupHeader();
    setupMobileMenu();
    setupGallery();
    setupRadioOptions();
    setupExpandables();
    setupAddToCart();
    setupStatsObserver();
    setupScrollReveal();
    setupRipple();
  }

  /* ================================================================
     1  STICKY HEADER  (blur on scroll)
     ================================================================ */
  function setupHeader() {
    const header = $('#header');
    if (!header) return;

    const onScroll = () => {
      header.classList.toggle('scrolled', window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ================================================================
     2  MOBILE MENU
     ================================================================ */
  function setupMobileMenu() {
    const btn = $('#hamburger');
    const menu = $('#mobileMenu');
    const overlay = $('#mobileOverlay');
    if (!btn || !menu) return;

    const toggle = () => {
      btn.classList.toggle('active');
      menu.classList.toggle('open');
      overlay.classList.toggle('active');
      document.body.style.overflow = menu.classList.contains('open') ? 'hidden' : '';
    };

    btn.addEventListener('click', toggle);
    overlay.addEventListener('click', toggle);

    // close on link click
    $$('a', menu).forEach(a => a.addEventListener('click', () => {
      if (menu.classList.contains('open')) toggle();
    }));
  }

  /* ================================================================
     3  IMAGE GALLERY
     ================================================================ */
  function setupGallery() {
    const images = [
      'images/perfume1.png',
      'images/perfume2.png',
      'images/perfume3.png',
      'images/perfume4.png',
    ];
    let current = 0;

    const mainImg = $('#galleryImage');
    const thumbs = $$('.gallery-thumb');
    const dots = $$('.gallery-dot');
    const leftBtn = $('#arrowLeft');
    const rightBtn = $('#arrowRight');

    if (!mainImg) return;

    function goTo(index) {
      if (index < 0) index = images.length - 1;
      if (index >= images.length) index = 0;
      current = index;

      // Fade out
      mainImg.classList.add('fade-out');

      setTimeout(() => {
        mainImg.src = images[current];
        mainImg.classList.remove('fade-out');
      }, 300);

      // Update thumbs
      thumbs.forEach((t, i) => t.classList.toggle('active', i === current));
      dots.forEach((d, i) => d.classList.toggle('active', i === current));
    }

    thumbs.forEach(t => t.addEventListener('click', () => goTo(+t.dataset.index)));
    dots.forEach(d => d.addEventListener('click', () => goTo(+d.dataset.index)));
    if (leftBtn) leftBtn.addEventListener('click', () => goTo(current - 1));
    if (rightBtn) rightBtn.addEventListener('click', () => goTo(current + 1));
  }

  /* ================================================================
     4  RADIO OPTIONS  → URL UPDATE
     ================================================================ */
  function setupRadioOptions() {
    const radios = $$('input[type="radio"]');

    function updateURL() {
      const fragrance = ($('input[name="fragrance"]:checked') || {}).value || 'rose';
      const plan = ($('input[name="plan"]:checked') || {}).value || 'single';

      const url = new URL(window.location);
      url.searchParams.set('fragrance', fragrance);
      url.searchParams.set('plan', plan);
      window.history.replaceState({}, '', url);

      // 🔥 ONLY ADD THIS PART (price logic)
      const priceEl = document.getElementById("price");
      if (priceEl) {
        let price = "$129";

        if (plan === "subscription") price = "$109";
        if (plan === "double") price = "$96";

        priceEl.textContent = price;
      }
    }

    radios.forEach(r => r.addEventListener('change', updateURL));
    updateURL();
  }

  /* ================================================================
     5  EXPANDABLE SECTIONS
     ================================================================ */
  function setupExpandables() {
    $$('.expandable-header').forEach(header => {
      header.addEventListener('click', () => {
        const parent = header.closest('.expandable');
        parent.classList.toggle('open');
      });
    });
  }

  /* ================================================================
     6  ADD TO CART  (updates URL + feedback)
     ================================================================ */
  function setupAddToCart() {
    const btn = $('#addToCart');
    if (!btn) return;

    btn.addEventListener('click', () => {
      const fragrance = ($('input[name="fragrance"]:checked') || {}).value || 'rose';
      const plan = ($('input[name="plan"]:checked') || {}).value || 'single';

      const url = new URL(window.location);
      url.searchParams.set('fragrance', fragrance);
      url.searchParams.set('plan', plan);
      url.searchParams.set('action', 'add_to_cart');
      window.history.replaceState({}, '', url);

      // visual feedback
      const original = btn.innerHTML;
      btn.innerHTML = '✓ Added!';
      btn.style.pointerEvents = 'none';
      setTimeout(() => {
        btn.innerHTML = original;
        btn.style.pointerEvents = '';
      }, 1500);
    });
  }

  /* ================================================================
     7  STAT COUNTER ANIMATION  (Intersection Observer)
     ================================================================ */
  function setupStatsObserver() {
    const rings = $$('.progress-ring');
    if (!rings.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animateRing(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );

    rings.forEach(r => observer.observe(r));
  }

  function animateRing(ring) {
    const target = +ring.dataset.target;
    const valueEl = ring.querySelector('.stat-value');
    const duration = 1400; // ms
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // ease-out quad
      const eased = 1 - (1 - progress) * (1 - progress);
      const current = Math.round(eased * target);

      valueEl.textContent = current + '%';

      // conic-gradient
      const deg = eased * target * 3.6; // 360 / 100
      ring.style.background = `conic-gradient(
        #8b5cf6 0deg,
        #d946ef ${deg}deg,
        rgba(255,255,255,0.05) ${deg}deg
      )`;

      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }

    requestAnimationFrame(step);
  }

  /* ================================================================
     8  SCROLL REVEAL  (Intersection Observer)
     ================================================================ */
  function setupScrollReveal() {
    const elements = $$('.reveal');
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    elements.forEach(el => observer.observe(el));
  }

  /* ================================================================
     9  RIPPLE EFFECT  (on .btn-primary)
     ================================================================ */
  function setupRipple() {
    $$('.btn-primary').forEach(btn => {
      btn.addEventListener('click', function (e) {
        const circle = document.createElement('span');
        circle.classList.add('ripple');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        circle.style.width = circle.style.height = size + 'px';
        circle.style.left = (e.clientX - rect.left - size / 2) + 'px';
        circle.style.top = (e.clientY - rect.top - size / 2) + 'px';
        this.appendChild(circle);
        setTimeout(() => circle.remove(), 600);
      });
    });
  }

})();
