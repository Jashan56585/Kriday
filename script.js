/* =========================================================
   KRIDAY'S 1ST BIRTHDAY — INTERACTIVE SCRIPT
   3D Perspective 12-Month Coverflow, Curtain Reveal,
   Scroll-Driven Fallbacks & Top-Layer Dialogs.
   ========================================================= */

const MONTH_PHOTOS = Array.from({ length: 12 }, (_, i) => ({
  src: `assets/months/m${String(i + 1).padStart(2, '0')}.jpg`,
  alt: `Kriday Month ${i + 1}`,
}));

const WISHES_STORAGE_KEY = 'kriday_birthday_wishes_v2';

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------------------------------------------------
   TOP-LAYER DIALOG EXIT FALLBACK (MODERN WEB GUIDANCE)
   --------------------------------------------------------- */
let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay();
}

async function closeTopLayer(dialog) {
  if (!dialog || !dialog.open) return;
  if (!supportsTopLayerExit()) {
    dialog.setAttribute('data-closing', '');
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 1500)),
      ]);
    }
    if (!dialog.hasAttribute('data-closing')) return;
    dialog.removeAttribute('data-closing');
  }
  dialog.close();
}

/* ---------------------------------------------------------
   1. ROYAL CURTAIN REVEAL
   --------------------------------------------------------- */
function initCurtains() {
  const overlay = document.getElementById('curtain-overlay');
  const openBtn = document.getElementById('open-curtain-btn');
  const replayBtn = document.getElementById('replay-curtains-btn');
  const sanctuary = document.getElementById('sanctuary-content');
  const header = document.getElementById('site-header');
  if (!overlay || !openBtn || !sanctuary || !header) return;

  let autoTimer = null;
  let doneTimer = null;

  const revealCurtains = () => {
    if (overlay.dataset.state === 'open' || overlay.dataset.state === 'done') return;
    clearTimeout(autoTimer);
    clearTimeout(doneTimer);

    overlay.dataset.state = 'open';
    sanctuary.classList.add('is-revealed');
    header.classList.add('is-visible');

    const waitMs = prefersReducedMotion() ? 400 : 1500;
    doneTimer = setTimeout(() => {
      if (overlay.dataset.state === 'open') {
        overlay.dataset.state = 'done';
      }
    }, waitMs);
  };

  const replayCurtains = () => {
    clearTimeout(autoTimer);
    clearTimeout(doneTimer);
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    sanctuary.classList.remove('is-revealed');
    overlay.dataset.state = 'closed';
    void overlay.offsetWidth;
    autoTimer = setTimeout(revealCurtains, 500);
  };

  openBtn.addEventListener('click', revealCurtains);
  if (replayBtn) replayBtn.addEventListener('click', replayCurtains);
  autoTimer = setTimeout(revealCurtains, prefersReducedMotion() ? 250 : 900);
}

/* ---------------------------------------------------------
   2. STARLIT CHAMPAGNE & GLACIER PARTICLES
   --------------------------------------------------------- */
function initAmbientCanvas() {
  const canvas = document.getElementById('ambient-canvas');
  if (!canvas || prefersReducedMotion()) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  const motes = [];

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });

  for (let i = 0; i < 36; i++) {
    motes.push({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.9 + Math.random() * 1.9,
      vy: -(0.1 + Math.random() * 0.24),
      vx: (Math.random() - 0.5) * 0.14,
      alpha: 0.2 + Math.random() * 0.45,
      gold: i % 2 === 0,
    });
  }

  let rafId = null;
  const tick = () => {
    ctx.clearRect(0, 0, width, height);
    for (const m of motes) {
      m.y += m.vy;
      m.x += m.vx;
      if (m.y < -10) m.y = height + 10;
      if (m.x < -10) m.x = width + 10;
      if (m.x > width + 10) m.x = -10;

      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = m.gold
        ? `rgba(229, 194, 113, ${m.alpha})`
        : `rgba(126, 196, 242, ${m.alpha})`;
      ctx.fill();
    }
    rafId = requestAnimationFrame(tick);
  };

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!document.hidden && !rafId) {
      rafId = requestAnimationFrame(tick);
    }
  });

  rafId = requestAnimationFrame(tick);
}

/* ---------------------------------------------------------
   3. COUNTDOWN TO FRIDAY, 1ST JANUARY 2027
   --------------------------------------------------------- */
function initCountdown() {
  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minsEl = document.getElementById('cd-mins');
  const secsEl = document.getElementById('cd-secs');
  if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

  const targetTime = new Date('2027-01-01T18:30:00+05:30').getTime();
  const pad = (n) => String(n).padStart(2, '0');

  const update = () => {
    const diff = Math.max(0, targetTime - Date.now());
    daysEl.textContent = String(Math.floor(diff / (1000 * 60 * 60 * 24)));
    hoursEl.textContent = pad(Math.floor((diff / (1000 * 60 * 60)) % 24));
    minsEl.textContent = pad(Math.floor((diff / (1000 * 60)) % 60));
    secsEl.textContent = pad(Math.floor((diff / 1000) % 60));
  };

  update();
  setInterval(update, 1000);
}

/* ---------------------------------------------------------
   4. 12-MONTH 3D COVERFLOW CAROUSEL & NUMBERED DIAL
   --------------------------------------------------------- */
function initCarousel() {
  const carousel = document.getElementById('journey');
  const track = document.getElementById('carousel-track');
  const markersNav = document.getElementById('carousel-markers');
  const statusEl = document.getElementById('carousel-status');
  const readoutEl = document.getElementById('active-month-readout');
  const prevBtn = carousel.querySelector('[data-direction="previous"]');
  const nextBtn = carousel.querySelector('[data-direction="next"]');
  const toggleBtn = document.getElementById('autoplay-toggle');
  const toggleLabel = document.getElementById('autoplay-label');
  const pauseIcon = toggleBtn.querySelector('.icon-pause');
  const playIcon = toggleBtn.querySelector('.icon-play');
  const progressBar = document.getElementById('glide-progress-bar');

  const originalSlides = Array.from(track.children);
  const totalSlides = originalSlides.length;

  // Clone slides seamlessly for continuous infinite auto-scrolling (marked aria-hidden for AT)
  const clonedSlides = originalSlides.map((slide) => {
    const clone = slide.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.removeAttribute('role');
    clone.removeAttribute('aria-roledescription');
    const btn = clone.querySelector('button');
    if (btn) btn.setAttribute('tabindex', '-1');
    track.appendChild(clone);
    return clone;
  });

  const allSlides = [...originalSlides, ...clonedSlides];

  // Build numbered 1..12 dial buttons
  const markerButtons = originalSlides.map((slide, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = String(idx + 1);
    btn.setAttribute('aria-label', slide.dataset.markerName || `Month ${idx + 1}`);
    markersNav.appendChild(btn);
    return btn;
  });

  const getSlideTargetScrollLeft = (slide) =>
    slide.offsetLeft + slide.offsetWidth / 2 - track.clientWidth / 2;

  const getNearestIndex = () => {
    const trackCenter = track.scrollLeft + track.clientWidth / 2;
    let bestIdx = 0;
    let bestDist = Infinity;
    allSlides.forEach((slide, idx) => {
      const center = slide.offsetLeft + slide.offsetWidth / 2;
      const dist = Math.abs(center - trackCenter);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx % totalSlides;
      }
    });
    return bestIdx;
  };

  let activeIdx = 0;
  let lastAnnouncedIdx = 0;
  let programmaticTimer = null;
  let resumeGlideTimer = null;
  let isProgrammatic = false;
  let interactionPause = false;

  const updateActiveUI = (idx) => {
    activeIdx = idx;
    readoutEl.textContent = `Month ${String(idx + 1).padStart(2, '0')} / ${totalSlides}`;
    progressBar.style.transform = `scaleX(${(idx + 1) / totalSlides})`;
    markerButtons.forEach((btn, i) => {
      if (i === idx) {
        btn.setAttribute('aria-current', 'true');
      } else {
        btn.removeAttribute('aria-current');
      }
    });
  };

  const goToSlide = (targetIdx, { announce = false, instant = false } = {}) => {
    const idx = ((targetIdx % totalSlides) + totalSlides) % totalSlides;
    const slide = originalSlides[idx];
    if (!slide) return;

    isProgrammatic = true;
    interactionPause = true;
    track.classList.remove('is-auto-gliding');
    clearTimeout(programmaticTimer);
    clearTimeout(resumeGlideTimer);
    updateActiveUI(idx);

    const targetLeft = getSlideTargetScrollLeft(slide);
    track.scrollTo({
      left: targetLeft,
      behavior: instant || prefersReducedMotion() ? 'auto' : 'smooth',
    });

    programmaticTimer = setTimeout(() => {
      isProgrammatic = false;
      if (announce && idx !== lastAnnouncedIdx) {
        lastAnnouncedIdx = idx;
        statusEl.textContent = `Month ${idx + 1} of ${totalSlides}`;
      }
    }, instant || prefersReducedMotion() ? 60 : 550);

    if (!instant) {
      resumeGlideTimer = setTimeout(() => {
        interactionPause = false;
      }, 2200);
    } else {
      interactionPause = false;
    }
  };

  prevBtn.addEventListener('click', () => {
    goToSlide(activeIdx - 1, { announce: true });
  });

  nextBtn.addEventListener('click', () => {
    goToSlide(activeIdx + 1, { announce: true });
  });

  markerButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      goToSlide(idx, { announce: true });
    });
  });

  // Live sync on scroll
  let scrollRaf = null;
  let settleTimer = null;
  const onSettled = () => {
    isProgrammatic = false;
    const nearest = getNearestIndex();
    updateActiveUI(nearest);
    if (nearest !== lastAnnouncedIdx) {
      lastAnnouncedIdx = nearest;
      statusEl.textContent = `Month ${nearest + 1} of ${totalSlides}`;
    }
  };

  track.addEventListener(
    'scroll',
    () => {
      if (!isProgrammatic && !scrollRaf) {
        scrollRaf = requestAnimationFrame(() => {
          scrollRaf = null;
          updateActiveUI(getNearestIndex());
        });
      }
      if (!('onscrollend' in window)) {
        clearTimeout(settleTimer);
        settleTimer = setTimeout(onSettled, 140);
      }
    },
    { passive: true }
  );

  if ('onscrollend' in window) {
    track.addEventListener('scrollend', onSettled);
  }

  // Center slide 0 on initial layout
  requestAnimationFrame(() => goToSlide(0, { instant: true }));

  /* 3D Coverflow WAAPI fallback when scroll-driven animations are unsupported */
  if (
    !CSS.supports('(animation-timeline: view()) and (animation-range: entry)') &&
    !prefersReducedMotion()
  ) {
    const anims = new Map();
    allSlides.forEach((slide) => {
      const anim = slide.animate(
        {
          transform: [
            'scale(0.84) rotateY(16deg)',
            'scale(1.04) rotateY(0deg)',
            'scale(0.84) rotateY(-16deg)',
          ],
          opacity: [0.55, 1, 0.55],
        },
        { duration: 1, fill: 'both' }
      );
      anim.pause();
      anims.set(slide, anim);
    });

    const tickSlideEffects = () => {
      const trackRect = track.getBoundingClientRect();
      allSlides.forEach((slide) => {
        const anim = anims.get(slide);
        if (!anim) return;
        const rect = slide.getBoundingClientRect();
        const progress = Math.min(
          1,
          Math.max(0, (rect.left + rect.width / 2 - trackRect.left) / trackRect.width)
        );
        anim.currentTime = progress;
      });
    };

    track.addEventListener('scroll', tickSlideEffects, { passive: true });
    window.addEventListener('resize', tickSlideEffects, { passive: true });
    tickSlideEffects();
  }

  /* Continuous silky auto-scrolling across all 12 months with sub-pixel accumulator & WCAG 2.2.2 Pause */
  let userPaused = false;
  let touchPaused = false;
  let virtualLeft = null;
  let lastTickTs = performance.now();
  const GLIDE_PX_PER_SEC = prefersReducedMotion() ? 24 : 68;

  const updateToggleUI = () => {
    if (userPaused) {
      toggleLabel.textContent = 'Play';
      toggleBtn.setAttribute('aria-label', 'Play automatic photo reel');
      pauseIcon.hidden = true;
      playIcon.hidden = false;
      track.classList.remove('is-auto-gliding');
    } else {
      toggleLabel.textContent = 'Pause';
      toggleBtn.setAttribute('aria-label', 'Pause automatic photo reel');
      pauseIcon.hidden = false;
      playIcon.hidden = true;
    }
  };

  toggleBtn.addEventListener('click', () => {
    userPaused = !userPaused;
    interactionPause = false;
    virtualLeft = track.scrollLeft;
    lastTickTs = performance.now();
    updateToggleUI();
  });

  let touchResumeTimer = null;
  const pauseForGesture = () => {
    touchPaused = true;
    virtualLeft = null;
    clearTimeout(touchResumeTimer);
    track.classList.remove('is-auto-gliding');
  };
  const resumeAfterGesture = () => {
    clearTimeout(touchResumeTimer);
    touchResumeTimer = setTimeout(() => {
      touchPaused = false;
      virtualLeft = track.scrollLeft;
      lastTickTs = performance.now();
    }, 1600);
  };

  track.addEventListener('touchstart', pauseForGesture, { passive: true });
  track.addEventListener('touchend', resumeAfterGesture, { passive: true });
  track.addEventListener('pointerdown', pauseForGesture, { passive: true });
  track.addEventListener('pointerup', resumeAfterGesture, { passive: true });

  const autoTick = (now) => {
    const dt = Math.min(64, Math.max(0, now - lastTickTs));
    lastTickTs = now;

    if (!userPaused && !touchPaused && !interactionPause && !isProgrammatic && !document.hidden) {
      track.classList.add('is-auto-gliding');
      const loopSpan = clonedSlides[0].offsetLeft - originalSlides[0].offsetLeft;
      if (loopSpan > 0) {
        if (virtualLeft === null || Math.abs(virtualLeft - track.scrollLeft) > 4) {
          virtualLeft = track.scrollLeft;
        }
        virtualLeft += (GLIDE_PX_PER_SEC * dt) / 1000;
        const wrapLimit = originalSlides[0].offsetLeft + loopSpan;
        if (virtualLeft >= wrapLimit) {
          virtualLeft -= loopSpan;
        }
        track.scrollLeft = virtualLeft;
      }
    } else {
      virtualLeft = null;
      track.classList.remove('is-auto-gliding');
    }
    requestAnimationFrame(autoTick);
  };

  // Start gliding immediately after initial center alignment
  setTimeout(() => {
    interactionPause = false;
    virtualLeft = track.scrollLeft;
  }, 350);

  updateToggleUI();
  requestAnimationFrame(autoTick);
}

/* ---------------------------------------------------------
   5. SHIMLA PARALLAX FALLBACK
   --------------------------------------------------------- */
function initShimlaParallax() {
  if (
    CSS.supports('(animation-timeline: view()) and (animation-range: entry)') ||
    prefersReducedMotion()
  ) {
    return;
  }

  const wrapper = document.querySelector('.parallax-wrapper');
  const layers = document.querySelectorAll('.parallax-layer');
  if (!wrapper || !layers.length) return;

  const onScroll = () => {
    const rect = wrapper.getBoundingClientRect();
    const vh = window.innerHeight;
    if (rect.bottom < 0 || rect.top > vh) return;

    const centered = (vh - rect.top) / (vh + rect.height) - 0.5;
    layers.forEach((layer) => {
      const speed = Number(layer.dataset.parallaxSpeed || 0);
      layer.style.transform = `translateY(${(centered * speed).toFixed(1)}px)`;
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          window.addEventListener('scroll', onScroll, { passive: true });
          onScroll();
        } else {
          window.removeEventListener('scroll', onScroll);
        }
      });
    },
    { threshold: 0 }
  );

  observer.observe(wrapper);
}

/* ---------------------------------------------------------
   6. LIGHTBOX & OPTIONAL RSVP DIALOG
   --------------------------------------------------------- */
function initDialogs() {
  const lightbox = document.getElementById('lightbox-dialog');
  const lbImg = document.getElementById('lightbox-img');
  const rsvpDialog = document.getElementById('rsvp-dialog');

  if (lightbox && lbImg) {
    document.querySelectorAll('[data-open-lightbox]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.openLightbox);
        const item = MONTH_PHOTOS[idx];
        if (!item) return;
        lbImg.src = item.src;
        lbImg.alt = item.alt;
        lightbox.showModal();
      });
    });

    document.querySelectorAll('[data-lightbox-src]').forEach((btn) => {
      btn.addEventListener('click', () => {
        lbImg.src = btn.dataset.lightboxSrc;
        lbImg.alt = btn.dataset.lightboxAlt || 'Family portrait';
        lightbox.showModal();
      });
    });
  }

  if (rsvpDialog) {
    ['open-rsvp-btn', 'open-rsvp-btn-2'].forEach((id) => {
      const trigger = document.getElementById(id);
      if (trigger) {
        trigger.addEventListener('click', () => rsvpDialog.showModal());
      }
    });
  }

  [lightbox, rsvpDialog].filter(Boolean).forEach((dialog) => {
    dialog.querySelectorAll('[data-close-dialog]').forEach((btn) => {
      btn.addEventListener('click', () => closeTopLayer(dialog));
    });
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) closeTopLayer(dialog);
    });
    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      closeTopLayer(dialog);
    });
  });
}

/* ---------------------------------------------------------
   7. CALENDAR (.ICS) & OPTIONAL RSVP WISHES
   --------------------------------------------------------- */
function initCalendarDownload() {
  const btn = document.getElementById('download-ics-btn');
  if (!btn) return;

  btn.addEventListener('click', () => {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Kriday First Birthday//Invitation//EN',
      'BEGIN:VEVENT',
      'UID:kriday-1st-birthday-20270101@shimla',
      'DTSTAMP:20261204T070000Z',
      'DTSTART:20270101T130000Z',
      'DTEND:20270101T170000Z',
      "SUMMARY:Kriday's 1st Birthday Celebration",
      'LOCATION:Shimla, Himachal Pradesh, India',
      'DESCRIPTION:Join Ankit Goyal & Anchal and Sanjeev Goyal & Anita to celebrate Kriday turning one on Friday, 1st January 2027 in Shimla.',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Kriday-1st-Birthday-Shimla.ics';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  });
}

function initRsvp() {
  const form = document.getElementById('rsvp-form');
  const feedback = document.getElementById('form-feedback');
  const wall = document.getElementById('wishes-wall');
  if (!form || !feedback || !wall) return;

  const loadWishes = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(WISHES_STORAGE_KEY) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  };

  const renderWishes = () => {
    const wishes = loadWishes().slice(0, 4);
    wall.innerHTML = '';
    wishes.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'wish-card';

      const head = document.createElement('div');
      head.className = 'wish-head';
      const strong = document.createElement('strong');
      strong.textContent = item.name;
      const badge = document.createElement('span');
      badge.className = 'wish-badge';
      badge.textContent = item.status;
      head.append(strong, badge);

      const text = document.createElement('p');
      text.textContent = item.wish;
      card.append(head, text);
      wall.appendChild(card);
    });
  };

  renderWishes();

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const fd = new FormData(form);
    const name = String(fd.get('name') || '').trim();
    const status = String(fd.get('status') || '').trim();
    const guests = String(fd.get('guests') || '1').trim();
    const wish = String(fd.get('wish') || '').trim();
    if (!name || !wish) return;

    const statusLabel = status === 'Joyfully Attending' ? `Attending (${guests})` : 'Blessings';
    const next = [{ name, status: statusLabel, wish }, ...loadWishes()];
    localStorage.setItem(WISHES_STORAGE_KEY, JSON.stringify(next));

    renderWishes();
    form.reset();
    feedback.textContent = `Thank you, ${name}! Your blessing for Kriday is saved.`;
  });
}

function loadOptionalWebFonts() {
  if (navigator.onLine === false) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href =
    'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Noto+Serif+Devanagari:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap';
  document.head.appendChild(link);
}

loadOptionalWebFonts();
initCurtains();
initAmbientCanvas();
initCountdown();
initCarousel();
initShimlaParallax();
initDialogs();
initCalendarDownload();
initRsvp();
