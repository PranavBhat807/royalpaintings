/* ============================================================
   AURALEAF ARTISTRY — Celestial Atelier · script.js
   ============================================================ */

/* ============================================================
   1. PRODUCT DATA
   ============================================================ */
const PRODUCTS = [
  { id: 1, title: "Whispering Woods", category: "nature", price: 2499, image: "./paint1.png", alt: "Whispering Woods painting" },
  { id: 2, title: "Sunset Reverie", category: "landscape", price: 3299, image: "./paint2.jpg", alt: "Sunset Reverie painting" },
  { id: 3, title: "Blue Serenity", category: "abstract", price: 2799, image: "./paint3.jpg", alt: "Blue Serenity painting" },
  { id: 4, title: "Blooming Silence", category: "floral", price: 2199, image: "./paint4.jpg", alt: "Blooming Silence painting" },
  { id: 5, title: "Earth Tones I", category: "modern", price: 3599, image: "./paint5.jpg", alt: "Earth Tones painting" },
  { id: 6, title: "Ocean's Whisper", category: "abstract", price: 2999, image: "./paint6.jpg", alt: "Ocean's Whisper painting" },
  { id: 7, title: "Golden Meadow", category: "landscape", price: 2799, image: "./paint7.jpg", alt: "Golden Meadow painting" },
  { id: 8, title: "Wild Poppies", category: "floral", price: 1899, image: "./paint8.jpg", alt: "Wild Poppies painting" },
  { id: 9, title: "Misty Forest", category: "nature", price: 3399, image: "./paint9.jpg", alt: "Misty Forest painting" },
  { id: 10, title: "Modern Symphony", category: "modern", price: 4199, image: "./paint10.jpg", alt: "Modern Symphony painting" },
  { id: 11, title: "Autumn Embrace", category: "nature", price: 2599, image: "./paint11.jpg", alt: "Autumn Embrace painting" },
  { id: 12, title: "Crimson Bloom", category: "floral", price: 2399, image: "./paint12.jpg", alt: "Crimson Bloom painting" }
];

/* ============================================================
   2. HELPERS
   ============================================================ */
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const inr = n => '₹' + n.toLocaleString('en-IN');
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const heartSVG = () =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>`;

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouch = window.matchMedia('(pointer: coarse)').matches;

/* ============================================================
   3. PRELOADER
   ============================================================ */
function runPreloader() {
  const loader = $('#loader');
  if (!loader) return Promise.resolve();

  const counter = $('#loaderCount');
  const bar = $('#loaderBar');
  const leaf = $('.loader__leaf');
  const stem = $('.loader__stem');

  if (prefersReduced) {
    return new Promise(res => {
      gsap.to(loader, {
        opacity: 0, duration: .4, onComplete: () => {
          loader.style.display = 'none';
          res();
        }
      });
    });
  }

  return new Promise(resolve => {
    const tl = gsap.timeline({
      onComplete: () => {
        gsap.to(loader, {
          opacity: 0, duration: .5, delay: .15,
          onComplete: () => { loader.style.display = 'none'; resolve(); }
        });
      }
    });

    // Draw the mark
    tl.to(leaf, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' }, 0)
      .to(stem, { strokeDashoffset: 0, duration: .8, ease: 'power2.inOut' }, .3);

    // Count & bar
    const obj = { v: 0 };
    tl.to(obj, {
      v: 100, duration: 1.6, ease: 'power2.inOut',
      onUpdate: () => {
        const v = Math.round(obj.v);
        if (counter) counter.textContent = String(v).padStart(3, '0');
        if (bar) bar.style.width = v + '%';
      }
    }, 0);
  });
}

/* ============================================================
   4. CUSTOM CURSOR
   ============================================================ */
function initCursor() {
  if (isTouch) return;
  const cursor = $('#cursor');
  if (!cursor) return;

  const dot = $('.cursor__dot', cursor);
  const ring = $('.cursor__ring', cursor);

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let dotX = mouseX, dotY = mouseY;
  let ringX = mouseX, ringY = mouseY;

  window.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  const tick = () => {
    dotX += (mouseX - dotX) * 0.35;
    dotY += (mouseY - dotY) * 0.35;
    ringX += (mouseX - ringX) * 0.16;
    ringY += (mouseY - ringY) * 0.16;

    if (dot) dot.style.transform = `translate(${dotX}px, ${dotY}px) translate(-50%,-50%)`;
    if (ring) ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%,-50%)`;

    requestAnimationFrame(tick);
  };
  tick();

  // Hover state — links/buttons
  const hoverTargets = 'a, button, [data-cursor="link"]';
  document.addEventListener('mouseover', e => {
    const t = e.target.closest(hoverTargets);
    if (t && !t.dataset.cursor) cursor.classList.add('is-hover');
  });
  document.addEventListener('mouseout', e => {
    const t = e.target.closest(hoverTargets);
    if (t) cursor.classList.remove('is-hover');
  });

  // View state — artwork cards
  const viewTargets = '[data-cursor="view"]';
  document.addEventListener('mouseover', e => {
    const t = e.target.closest(viewTargets);
    if (t) {
      cursor.classList.add('is-view');
      cursor.classList.remove('is-hover');
    }
  });
  document.addEventListener('mouseout', e => {
    const t = e.target.closest(viewTargets);
    if (t) cursor.classList.remove('is-view');
  });
}

/* ============================================================
   5. MAGNETIC BUTTONS
   ============================================================ */
function initMagnetic() {
  if (isTouch || prefersReduced) return;
  $$('[data-magnetic]').forEach(el => {
    const strength = 0.35;
    const radius = 1.6; // in el-widths

    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect();
      const relX = (e.clientX - (r.left + r.width / 2)) / (r.width * radius);
      const relY = (e.clientY - (r.top + r.height / 2)) / (r.height * radius);
      gsap.to(el, {
        x: relX * r.width * strength,
        y: relY * r.height * strength,
        duration: .5,
        ease: 'power2.out'
      });
    });

    el.addEventListener('mouseleave', () => {
      gsap.to(el, { x: 0, y: 0, duration: .7, ease: 'elastic.out(1, 0.5)' });
    });
  });
}

/* ============================================================
   6. NAV — scrolled + burger
   ============================================================ */
const navbar = $('#nav');
const onScrollNav = () => navbar && navbar.classList.toggle('is-scrolled', window.scrollY > 40);
window.addEventListener('scroll', onScrollNav, { passive: true });
onScrollNav();

const burger = $('#navBurger');
const navMenu = $('#navMenu');
if (burger && navMenu) {
  burger.addEventListener('click', () => {
    const open = navMenu.classList.toggle('is-open');
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open);
  });
  navMenu.addEventListener('click', e => {
    if (e.target.tagName === 'A') {
      navMenu.classList.remove('is-open');
      burger.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    }
  });
}

/* ============================================================
   7. HERO TILT (mouse-driven 3D)
   ============================================================ */
function initTilt() {
  const scene = document.querySelector('[data-tilt-scene]');
  if (!scene || isTouch || prefersReduced) return;

  const layers = $$('[data-tilt-layer]', scene);
  let rect = scene.getBoundingClientRect();

  window.addEventListener('resize', () => { rect = scene.getBoundingClientRect(); });

  scene.addEventListener('mousemove', e => {
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2);   // -1..1
    const dy = (e.clientY - cy) / (rect.height / 2);  // -1..1
    const rotY = dx * 10;
    const rotX = -dy * 8;

    layers.forEach(layer => {
      const depth = parseFloat(layer.dataset.depth || 1);
      gsap.to(layer, {
        rotationY: rotY * depth,
        rotationX: rotX * depth,
        x: dx * 12 * depth,
        y: dy * 12 * depth,
        duration: 0.7,
        ease: 'power2.out',
        transformPerspective: 1200
      });
    });
  });

  scene.addEventListener('mouseleave', () => {
    layers.forEach(layer => {
      gsap.to(layer, {
        rotationX: 0, rotationY: 0, x: 0, y: 0,
        duration: 1.1, ease: 'elastic.out(1, 0.6)'
      });
    });
  });
}

/* ============================================================
   8. PARTICLE CANVAS (liquid gold dust)
   ============================================================ */
function initParticles() {
  const canvas = $('#particleCanvas');
  if (!canvas || prefersReduced) return;

  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);

  const particles = [];
  const COUNT = window.innerWidth < 768 ? 40 : 90;
  const mouse = { x: -9999, y: -9999 };

  function resize() {
    const r = canvas.getBoundingClientRect();
    W = r.width; H = r.height;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  function spawn() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.8 + 0.4,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      alpha: Math.random() * 0.6 + 0.2,
      phase: Math.random() * Math.PI * 2
    };
  }
  for (let i = 0; i < COUNT; i++) particles.push(spawn());

  canvas.parentElement.addEventListener('mousemove', e => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
  });
  canvas.parentElement.addEventListener('mouseleave', () => {
    mouse.x = -9999; mouse.y = -9999;
  });

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // particle dots
    particles.forEach(p => {
      p.phase += 0.008;
      p.x += p.vx;
      p.y += p.vy;

      // mouse attraction
      const dx = mouse.x - p.x;
      const dy = mouse.y - p.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < 160 * 160) {
        const f = (1 - d2 / (160 * 160)) * 0.5;
        p.x += dx * f * 0.02;
        p.y += dy * f * 0.02;
      }

      // wrap
      if (p.x < -20) p.x = W + 20;
      if (p.x > W + 20) p.x = -20;
      if (p.y < -20) p.y = H + 20;
      if (p.y > H + 20) p.y = -20;

      const twinkle = 0.6 + 0.4 * Math.sin(p.phase * 6);

      // glow
      const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
      grd.addColorStop(0, `rgba(241,217,163,${p.alpha * twinkle})`);
      grd.addColorStop(0.4, `rgba(212,175,106,${p.alpha * twinkle * 0.5})`);
      grd.addColorStop(1, 'rgba(212,175,106,0)');
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 5, 0, Math.PI * 2);
      ctx.fill();

      // core
      ctx.fillStyle = `rgba(245,239,226,${p.alpha * twinkle})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // constellation lines (nearby pairs)
    ctx.lineWidth = 0.4;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i], b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d2 = dx * dx + dy * dy;
        const max = 110 * 110;
        if (d2 < max) {
          const alpha = (1 - d2 / max) * 0.15;
          ctx.strokeStyle = `rgba(212,175,106,${alpha})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(draw);
  }
  draw();
}

/* ============================================================
   9. HERO METRIC COUNTERS
   ============================================================ */
function initCounters() {
  $$('.metric__value[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix || '';
    const obj = { v: 0 };

    ScrollTrigger.create({
      trigger: el,
      start: 'top 92%',
      once: true,
      onEnter: () => {
        gsap.to(obj, {
          v: target, duration: 1.8, ease: 'power2.out',
          onUpdate: () => {
            el.textContent = Math.round(obj.v).toLocaleString('en-IN') + suffix;
          }
        });
      }
    });
  });
}

/* ============================================================
   10. SHOP — render, filter, sort
   ============================================================ */
const mosaic = $('#mosaic');
const pillsBox = $('#pills');
const sortSel = $('#sort');
const shopMeta = $('#shopMeta');
const shopEmpty = $('#shopEmpty');

let activeCat = 'all';
let activeSort = 'default';

function renderShop() {
  if (!mosaic) return;

  let list = activeCat === 'all'
    ? [...PRODUCTS]
    : PRODUCTS.filter(p => p.category === activeCat);

  if (activeSort === 'low') list.sort((a, b) => a.price - b.price);
  if (activeSort === 'high') list.sort((a, b) => b.price - a.price);

  if (shopMeta) {
    const label = activeCat === 'all' ? 'all works' : `“${cap(activeCat)}” works`;
    shopMeta.textContent = `Showing ${label} · ${list.length} piece${list.length === 1 ? '' : 's'}`;
  }

  if (!list.length) {
    mosaic.innerHTML = '';
    if (shopEmpty) shopEmpty.hidden = false;
    return;
  }
  if (shopEmpty) shopEmpty.hidden = true;

  mosaic.innerHTML = list.map(p => `
    <article class="tile" data-cursor="view">
      <div class="tile__media">
        <img src="${p.image}" alt="${p.alt}" loading="lazy">
        <span class="tile__cat">${cap(p.category)}</span>
        <button class="tile__heart" aria-label="Add ${p.title} to wishlist">${heartSVG()}</button>
      </div>
      <div class="tile__meta">
        <h3 class="tile__title">${p.title}</h3>
        <p class="tile__price">${inr(p.price)}</p>
        <a href="#" class="tile__cta">View Details</a>
      </div>
    </article>
  `).join('');

  bindHearts();
  initCursor();

  if (typeof gsap !== 'undefined') {
    gsap.fromTo('.mosaic .tile',
      { opacity: 0, y: 40, scale: 0.97 },
      { opacity: 1, y: 0, scale: 1, duration: 0.7, stagger: 0.06, ease: 'power3.out' }
    );
  }
}

function bindHearts() {
  $$('.artwork__heart, .tile__heart').forEach(btn => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = '1';
    btn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      btn.classList.toggle('is-active');
      if (typeof gsap !== 'undefined') {
        gsap.fromTo(btn, { scale: 0.85 }, { scale: 1, duration: 0.4, ease: 'back.out(2)' });
      }
    });
  });
}

if (pillsBox) {
  pillsBox.addEventListener('click', e => {
    const btn = e.target.closest('.pill');
    if (!btn) return;
    $$('.pill', pillsBox).forEach(b => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    activeCat = btn.dataset.cat;
    renderShop();
  });
}

if (sortSel) {
  sortSel.addEventListener('change', e => {
    activeSort = e.target.value;
    renderShop();
  });
}

if (mosaic) {
  renderShop();
  bindHearts();
}

/* ============================================================
   11. CONTACT FORM
   ============================================================ */
const contactForm = $('#contactForm');
if (contactForm) {
  const F = {
    name: $('#cName'),
    email: $('#cEmail'),
    subject: $('#cSubject'),
    message: $('#cMessage')
  };
  const E = {
    name: $('#errName'),
    email: $('#errEmail'),
    subject: $('#errSubject'),
    message: $('#errMessage')
  };
  const ok = $('#formOk');
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const setErr = (k, msg) => {
    if (E[k]) E[k].textContent = msg || '';
    if (F[k]) F[k].classList.toggle('is-error', !!msg);
  };
  const clearErr = k => setErr(k, '');

  Object.keys(F).forEach(k => F[k]?.addEventListener('input', () => clearErr(k)));

  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;

    if (!F.name.value.trim()) { setErr('name', 'Please enter your name.'); valid = false; }
    if (!F.email.value.trim()) { setErr('email', 'Please enter your email.'); valid = false; }
    else if (!emailRe.test(F.email.value.trim())) { setErr('email', 'Please enter a valid email address.'); valid = false; }
    if (!F.subject.value.trim()) { setErr('subject', 'Please enter a subject.'); valid = false; }
    if (!F.message.value.trim()) { setErr('message', 'Please enter your message.'); valid = false; }

    if (!valid) return;

    ok.classList.add('is-shown');
    contactForm.reset();

    if (typeof gsap !== 'undefined') {
      gsap.fromTo(ok, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' });
    }
    setTimeout(() => ok.classList.remove('is-shown'), 6000);
  });
}

/* ============================================================
   12. NEWSLETTER
   ============================================================ */
const newsForm = $('#newsletterForm');
if (newsForm) {
  newsForm.addEventListener('submit', e => {
    e.preventDefault();
    const input = newsForm.querySelector('input');
    if (input && input.value.trim()) {
      input.value = '';
      input.placeholder = "Welcome to the list.";
      setTimeout(() => { input.placeholder = 'your@email.com'; }, 3000);
    }
  });
}

/* ============================================================
   13. BACK TO TOP
   ============================================================ */
const toTop = $('#toTop');
if (toTop) {
  const syncTop = () => toTop.classList.toggle('is-visible', window.scrollY > 600);
  window.addEventListener('scroll', syncTop, { passive: true });
  syncTop();
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ============================================================
   14. GSAP ANIMATIONS
   ============================================================ */
function initGSAP() {
  if (typeof gsap === 'undefined') return;
  if (typeof ScrollTrigger !== 'undefined') gsap.registerPlugin(ScrollTrigger);
  if (prefersReduced) return;

  /* 14.1 Hero title — split-line reveal */
  const heroLines = $$('.hero__word');
  if (heroLines.length) {
    gsap.fromTo(heroLines,
      { yPercent: 118, rotate: 3 },
      { yPercent: 0, rotate: 0, duration: 1.3, stagger: 0.07, ease: 'power4.out', delay: .3 }
    );
  }

  /* 14.2 Hero supporting content */
  gsap.fromTo('.hero__eyebrow, .hero__lede, .hero__actions > *, .hero__metrics',
    { opacity: 0, y: 24 },
    { opacity: 1, y: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out', delay: .8 }
  );

  /* 14.3 Hero canvas stack — orchestrated entrance */
  if ($('.canvas-stack')) {
    gsap.fromTo('.canvas-stack',
      { opacity: 0, y: 60, scale: 0.9, rotateY: -18 },
      { opacity: 1, y: 0, scale: 1, rotateY: -6, duration: 1.6, ease: 'power3.out', delay: .5 }
    );
  }
  if ($('.hero__badge')) {
    gsap.fromTo('.hero__badge',
      { opacity: 0, scale: 0.6, rotate: -20 },
      { opacity: 1, scale: 1, rotate: 0, duration: 1.2, delay: 1.1, ease: 'back.out(1.4)' }
    );
  }
  if ($('.hero__orbit')) {
    gsap.fromTo('.hero__orbit',
      { opacity: 0, scale: 0.7 },
      { opacity: 1, scale: 1, duration: 2, stagger: 0.15, delay: .9, ease: 'power3.out' }
    );
    // Slow rotation loops
    gsap.to('.hero__orbit--a', { rotate: 360, duration: 60, repeat: -1, ease: 'none' });
    gsap.to('.hero__orbit--b', { rotate: -360, duration: 90, repeat: -1, ease: 'none' });
  }

  /* 14.4 Aurora blobs — already CSS animated */

  /* 14.5 Generic reveal — data-reveal */
  $$('[data-reveal]').forEach(el => {
    gsap.fromTo(el,
      { opacity: 0, y: 40 },
      {
        opacity: 1, y: 0, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%', once: true }
      }
    );
  });

  /* 14.6 Marquee — slight skew on scroll */
  if ($('.marquee')) {
    gsap.to('.marquee__track', {
      x: -60,
      ease: 'none',
      scrollTrigger: { trigger: '.marquee', start: 'top bottom', end: 'bottom top', scrub: 1 }
    });
  }

  /* 14.7 Featured — pinned horizontal rail */
  const stage = $('#featuredStage');
  const rail = $('#featuredRail');
  if (stage && rail && window.innerWidth > 820) {
    const getAmount = () => rail.scrollWidth - stage.clientWidth + 40;
    gsap.to(rail, {
      x: () => -getAmount(),
      ease: 'none',
      scrollTrigger: {
        trigger: '.featured',
        start: 'top top',
        end: () => '+=' + getAmount(),
        pin: true,
        scrub: 1,
        invalidateOnRefresh: true,
        anticipatePin: 1
      }
    });
  }

  /* 14.8 Pillars — stagger pop */
  const pillars = $$('.pillar');
  if (pillars.length) {
    gsap.fromTo(pillars,
      { opacity: 0, y: 50, rotate: 1.5 },
      {
        opacity: 1, y: 0, rotate: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out',
        scrollTrigger: { trigger: '.pillars__grid', start: 'top 82%', once: true }
      }
    );
  }

  /* 14.9 Mission cards */
  const missionCards = $$('.mission__card');
  if (missionCards.length) {
    gsap.fromTo(missionCards,
      { opacity: 0, y: 50 },
      {
        opacity: 1, y: 0, duration: 0.85, stagger: 0.12, ease: 'power3.out',
        scrollTrigger: { trigger: '.mission__grid', start: 'top 82%', once: true }
      }
    );
  }

  /* 14.10 Story frame — depth parallax */
  if ($('.story__frame img')) {
    gsap.fromTo('.story__frame img',
      { yPercent: -8, scale: 1.08 },
      {
        yPercent: 8, scale: 1, ease: 'none',
        scrollTrigger: { trigger: '.story', start: 'top bottom', end: 'bottom top', scrub: true }
      }
    );
  }

  /* 14.11 Process steps */
  const processSteps = $$('.process__step');
  if (processSteps.length) {
    gsap.fromTo(processSteps,
      { opacity: 0, y: 40 },
      {
        opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: '.process__list', start: 'top 82%', once: true }
      }
    );
  }

  /* 14.12 FAQ items */
  const fqs = $$('.fq');
  if (fqs.length) {
    gsap.fromTo(fqs,
      { opacity: 0, y: 24 },
      {
        opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: 'power2.out',
        scrollTrigger: { trigger: '.faq__list', start: 'top 85%', once: true }
      }
    );
  }

  /* 14.13 Contact info list */
  const infoItems = $$('.info li');
  if (infoItems.length) {
    gsap.fromTo(infoItems,
      { opacity: 0, x: -20 },
      {
        opacity: 1, x: 0, duration: 0.7, stagger: 0.08, ease: 'power2.out',
        scrollTrigger: { trigger: '.info', start: 'top 82%', once: true }
      }
    );
  }

  /* 14.14 Contact collage images */
  const collage = $$('.contact__collage img');
  if (collage.length) {
    gsap.fromTo(collage,
      { opacity: 0, y: 30, scale: 0.95 },
      {
        opacity: 1, y: 0, scale: 1, duration: 0.9, stagger: 0.15, ease: 'power3.out',
        scrollTrigger: { trigger: '.contact__collage', start: 'top 85%', once: true }
      }
    );
  }

  /* 14.15 Page hero (inner pages) */
  if (!$('.hero__word')) {
    const bits = $$('.page-hero__inner [data-reveal]');
    if (bits.length) {
      gsap.fromTo(bits,
        { opacity: 0, y: 34 },
        { opacity: 1, y: 0, duration: 1, stagger: 0.12, ease: 'power3.out', delay: .2 }
      );
    }
    if ($('.page-hero__title')) {
      gsap.fromTo('.page-hero__title',
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out', delay: .35 }
      );
    }
  }

  /* 14.16 Closer block */
  if ($('.closer__star')) {
    gsap.fromTo('.closer__star',
      { opacity: 0, scale: 0.5 },
      {
        opacity: 1, scale: 1, duration: 0.9, ease: 'back.out(1.6)',
        scrollTrigger: { trigger: '.closer', start: 'top 80%', once: true }
      }
    );
  }
}

/* ============================================================
   15. BOOT — preload, then animate
   ============================================================ */
(async function boot() {
  initCursor();
  initParticles();
  initMagnetic();
  initTilt();
  initCounters();
  bindHearts();

  // Hide body content until preloader done
  document.body.style.opacity = '1';

  await runPreloader();

  // Wait one frame so GSAP sees final layout
  requestAnimationFrame(() => {
    initGSAP();
  });
})();

// Refresh ScrollTrigger on images loading
window.addEventListener('load', () => {
  if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
});