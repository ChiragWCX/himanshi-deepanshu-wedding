(() => {
  'use strict';

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReducedMotion) {
    document.documentElement.classList.add('anim-ready');
  }

  /* ========================================================================
     1. Grand Opening Ceremony Door (Closed by Default; Tap to Open + Music)
     ======================================================================== */
  const curtain = document.getElementById('openingCurtain');
  const openInviteBtn = document.getElementById('openInviteBtn');
  const replayBtn = document.getElementById('replayIntroBtn');
  let curtainTimer = null;
  let doorOpened = false;

  function showClosedDoor() {
    if (!curtain) return;
    clearTimeout(curtainTimer);
    doorOpened = false;
    document.body.classList.add('is-door-closed');
    curtain.classList.remove('is-done', 'is-opening');
    curtain.style.display = 'flex';
  }

  function openInvitationDoors(startMusic = true) {
    if (!curtain || doorOpened) return;
    doorOpened = true;
    clearTimeout(curtainTimer);
    document.body.classList.remove('is-door-closed');

    if (startMusic) {
      userMutedMusic = false;
      tryStartMusic();
    }

    curtain.classList.add('is-opening');
    const rect = curtain.getBoundingClientRect();
    spawnSparkleBurst(rect.width * 0.5, rect.height * 0.48, 30);

    const finishDelay = prefersReducedMotion ? 200 : 1120;
    curtainTimer = setTimeout(() => {
      curtain.classList.add('is-done');
    }, finishDelay);
  }

  if (curtain) {
    curtain.addEventListener('click', (e) => {
      e.stopPropagation();
      openInvitationDoors(true);
    });
  }

  if (openInviteBtn) {
    openInviteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openInvitationDoors(true);
    });
  }

  /* ========================================================================
     2. Live Wedding Countdown (21st - 23rd January 2027, IST)
     ======================================================================== */
  const FESTIVITIES_START = new Date('2027-01-21T09:00:00+05:30').getTime();
  const PHERAS_MIDNIGHT = new Date('2027-01-24T00:00:00+05:30').getTime();

  const elDays = document.getElementById('cdDays');
  const elHours = document.getElementById('cdHours');
  const elMins = document.getElementById('cdMins');
  const elSecs = document.getElementById('cdSecs');
  const elStatus = document.getElementById('countdownStatus');

  const prevValues = { days: '', hours: '', mins: '', secs: '' };

  function setDigit(el, key, value) {
    if (!el || prevValues[key] === value) return;
    prevValues[key] = value;
    el.textContent = value;
    if (!prefersReducedMotion && typeof el.animate === 'function') {
      el.animate(
        [
          { transform: 'translateY(-3px) scale(1.05)', opacity: 0.72 },
          { transform: 'none', opacity: 1 },
        ],
        {
          duration: 180,
          easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
        }
      );
    }
  }

  function pad2(num) {
    return String(Math.max(0, num)).padStart(2, '0');
  }

  function updateCountdown() {
    const now = Date.now();
    let target = FESTIVITIES_START;
    let statusText = '';

    if (now >= FESTIVITIES_START && now < PHERAS_MIDNIGHT) {
      target = PHERAS_MIDNIGHT;
      statusText = 'शुभ विवाह उत्सव प्रारंभ · फेरे';
    } else if (now >= PHERAS_MIDNIGHT) {
      setDigit(elDays, 'days', '00');
      setDigit(elHours, 'hours', '00');
      setDigit(elMins, 'mins', '00');
      setDigit(elSecs, 'secs', '00');
      if (elStatus) elStatus.textContent = 'शुभ विवाह संपन्न · #Deepinlovewithhimanshi';
      return;
    }

    const diff = Math.max(0, target - now);
    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    setDigit(elDays, 'days', pad2(days));
    setDigit(elHours, 'hours', pad2(hours));
    setDigit(elMins, 'mins', pad2(mins));
    setDigit(elSecs, 'secs', pad2(secs));

    if (elStatus) {
      elStatus.textContent = statusText;
    }
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ========================================================================
     3. Interactive Elephant Date-Reveal Cards (Click to Expand Events)
     ======================================================================== */
  const eventCards = Array.from(document.querySelectorAll('[data-event-card]'));

  eventCards.forEach((card) => {
    const trigger = card.querySelector('.date-trigger');
    const panel = card.querySelector('.event-panel');
    const label = card.querySelector('.tap-label');
    if (!trigger || !panel) return;

    trigger.addEventListener('click', (e) => {
      const willOpen = !card.classList.contains('is-open');
      card.classList.toggle('is-open', willOpen);
      trigger.setAttribute('aria-expanded', String(willOpen));
      panel.setAttribute('aria-hidden', String(!willOpen));
      if (label) {
        label.textContent = willOpen ? 'Hide Events' : 'Tap for Events';
      }

      if (willOpen && canvas) {
        const cRect = canvas.getBoundingClientRect();
        const tRect = trigger.getBoundingClientRect();
        const cx = (e.clientX || tRect.left + tRect.width / 2) - cRect.left;
        const cy = (e.clientY || tRect.top + tRect.height / 2) - cRect.top;
        spawnSparkleBurst(cx, cy, 18);
      }
    });
  });

  /* ========================================================================
     4. Scroll-Triggered Reveals & GPU-Composited Progress Thread
     ======================================================================== */
  const animatedEls = Array.from(document.querySelectorAll('[data-animate]'));
  const scrollThreadFill = document.getElementById('scrollThreadFill');
  const coupleParallax = document.getElementById('coupleParallax');
  const familiesSection = document.querySelector('.families-section');

  function revealVisibleImmediately() {
    const vh = window.innerHeight || 800;
    animatedEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 1.05) {
        el.classList.add('is-visible');
      }
    });
  }

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px 45px 0px',
        threshold: 0.06,
      }
    );

    animatedEls.forEach((el) => observer.observe(el));
    revealVisibleImmediately();
  } else {
    animatedEls.forEach((el) => el.classList.add('is-visible'));
  }

  let scrollTicking = false;

  function onScrollUpdate() {
    scrollTicking = false;
    const doc = document.documentElement;
    const scrollTop = window.scrollY || doc.scrollTop || 0;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));

    if (scrollThreadFill) {
      scrollThreadFill.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    if (!prefersReducedMotion && coupleParallax && familiesSection) {
      const rect = familiesSection.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      if (rect.bottom > 0 && rect.top < vh) {
        const progress = (vh - rect.top) / (vh + rect.height);
        const drift = (0.5 - progress) * 16;
        coupleParallax.style.transform = `translate3d(0, ${drift.toFixed(1)}px, 0)`;
      }
    }
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(onScrollUpdate);
      }
    },
    { passive: true }
  );
  onScrollUpdate();

  /* ========================================================================
     5. Ambient Gold Stardust, Drifting Petals & Tap Sparkle Bursts
     ======================================================================== */
  const canvas = document.getElementById('particlesCanvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  let canvasW = 0;
  let canvasH = 0;
  let dpr = 1;
  const ambientParticles = [];
  const burstParticles = [];
  let rafId = null;

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    canvasW = Math.max(1, rect.width);
    canvasH = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvasW * dpr);
    canvas.height = Math.round(canvasH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createAmbientParticle(randomY = false) {
    const isPetal = Math.random() < 0.24;
    return {
      type: isPetal ? 'petal' : 'mote',
      x: Math.random() * canvasW,
      y: randomY ? Math.random() * canvasH : isPetal ? -12 : canvasH + 12,
      r: isPetal ? 2.6 + Math.random() * 2.6 : 1 + Math.random() * 1.9,
      vx: (Math.random() - 0.5) * (isPetal ? 0.35 : 0.22),
      vy: isPetal ? 0.38 + Math.random() * 0.45 : -(0.22 + Math.random() * 0.38),
      alpha: isPetal ? 0.28 + Math.random() * 0.32 : 0.2 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
      spin: Math.random() * Math.PI * 2,
      spinSpeed: (Math.random() - 0.5) * 0.03,
    };
  }

  function initParticles() {
    if (!canvas || !ctx || prefersReducedMotion) return;
    resizeCanvas();
    ambientParticles.length = 0;
    const count = Math.min(34, Math.max(20, Math.round(canvasW / 14)));
    for (let i = 0; i < count; i++) {
      ambientParticles.push(createAmbientParticle(true));
    }
  }

  function spawnSparkleBurst(localX, localY, count = 16) {
    if (!canvas || !ctx || prefersReducedMotion) return;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = 0.9 + Math.random() * 2.9;
      burstParticles.push({
        x: localX,
        y: localY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.6,
        r: 1.4 + Math.random() * 2.3,
        life: 1,
        decay: 0.018 + Math.random() * 0.016,
        star: i % 3 === 0,
      });
    }
  }

  function drawStar(x, y, radius, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = `rgba(255, 240, 178, ${alpha})`;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2;
      ctx.lineTo(Math.cos(angle) * radius * 2.2, Math.sin(angle) * radius * 2.2);
      ctx.lineTo(
        Math.cos(angle + Math.PI / 4) * radius * 0.55,
        Math.sin(angle + Math.PI / 4) * radius * 0.55
      );
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function tickParticles(time) {
    if (!ctx || prefersReducedMotion) return;
    ctx.clearRect(0, 0, canvasW, canvasH);

    for (let i = 0; i < ambientParticles.length; i++) {
      const p = ambientParticles[i];
      p.x += p.vx + Math.sin(time * 0.001 + p.phase) * 0.16;
      p.y += p.vy;
      p.spin += p.spinSpeed;

      if (p.type === 'petal') {
        if (p.y > canvasH + 16 || p.x < -16 || p.x > canvasW + 16) {
          ambientParticles[i] = createAmbientParticle(false);
          continue;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.spin);
        ctx.fillStyle = `rgba(245, 203, 91, ${p.alpha})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        if (p.y < -14 || p.x < -14 || p.x > canvasW + 14) {
          ambientParticles[i] = createAmbientParticle(false);
          continue;
        }
        const twinkle = 0.55 + 0.45 * Math.sin(time * 0.0028 + p.phase);
        const a = p.alpha * twinkle;
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.5);
        grad.addColorStop(0, `rgba(255, 244, 194, ${a})`);
        grad.addColorStop(0.5, `rgba(245, 203, 91, ${a * 0.45})`);
        grad.addColorStop(1, 'rgba(245, 203, 91, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const b = burstParticles[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.04;
      b.vx *= 0.985;
      b.life -= b.decay;

      if (b.life <= 0) {
        burstParticles.splice(i, 1);
        continue;
      }

      if (b.star) {
        drawStar(b.x, b.y, b.r * 0.9, b.life);
      } else {
        ctx.fillStyle = `rgba(251, 232, 158, ${b.life})`;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    rafId = requestAnimationFrame(tickParticles);
  }

  function startParticles() {
    if (prefersReducedMotion || !canvas || !ctx || rafId !== null) return;
    rafId = requestAnimationFrame(tickParticles);
  }

  function stopParticles() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopParticles();
    } else {
      startParticles();
    }
  });

  window.addEventListener('resize', resizeCanvas);

  // Tap-anywhere subtle golden sparkle burst (stronger on Hero Crest)
  const shell = document.getElementById('invitationShell');
  const crestStage = document.getElementById('crestStage');

  if (shell && canvas) {
    shell.addEventListener('pointerdown', (e) => {
      const rect = canvas.getBoundingClientRect();
      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;
      if (lx >= 0 && lx <= rect.width && ly >= 0 && ly <= rect.height) {
        const isCrest = crestStage && crestStage.contains(e.target);
        spawnSparkleBurst(lx, ly, isCrest ? 24 : 10);
      }
    });
  }

  if (crestStage) {
    crestStage.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && canvas) {
        e.preventDefault();
        const cRect = canvas.getBoundingClientRect();
        const r = crestStage.getBoundingClientRect();
        spawnSparkleBurst(r.left + r.width / 2 - cRect.left, r.top + r.height / 2 - cRect.top, 24);
      }
    });
  }

  /* ========================================================================
     6. Save the Date (.ics), Share Invite & Replay Intro
     ======================================================================== */
  const saveDateBtn = document.getElementById('saveDateBtn');
  const shareInviteBtn = document.getElementById('shareInviteBtn');
  const shareToast = document.getElementById('shareToast');

  function showToast(msg) {
    if (!shareToast) return;
    shareToast.textContent = msg;
    shareToast.classList.add('is-shown');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => {
      shareToast.classList.remove('is-shown');
    }, 3200);
  }

  if (saveDateBtn) {
    saveDateBtn.addEventListener('click', () => {
      const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Deepanshu & Himanshi Wedding//EN',
        'BEGIN:VEVENT',
        'UID:deepanshu-himanshi-wedding-2027@invite',
        'DTSTAMP:20261221T090000Z',
        'DTSTART:20270121T033000Z',
        'DTEND:20270124T003000Z',
        'SUMMARY:Wedding: Deepanshu & Himanshi (#Deepinlovewithhimanshi)',
        'LOCATION:Hotel Shiv Vilas Palace, Saras Chauraha, NH-21, Agra Rd, Bharatpur, Rajasthan 321001',
        'DESCRIPTION:22 Jan: Haldi (11 AM), Lagan (6 PM), Sangeet (7 PM) | 23 Jan: Chak Pooja (10 AM), Gudchadi (5 PM), Baraat Procession (7 PM), Pheras (Midnight)',
        'END:VEVENT',
        'END:VCALENDAR',
      ].join('\r\n');

      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Deepanshu-Himanshi-Wedding.ics';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('Calendar invite downloaded!');
    });
  }

  if (shareInviteBtn) {
    shareInviteBtn.addEventListener('click', async () => {
      const shareData = {
        title: 'Deepanshu & Himanshi — Wedding Invitation',
        text: 'You are warmly invited to the wedding of Deepanshu & Himanshi (21st – 23rd January 2027) at Hotel Shiv Vilas Palace, Bharatpur. #Deepinlovewithhimanshi',
        url: window.location.href,
      };
      try {
        if (navigator.share) {
          await navigator.share(shareData);
          return;
        }
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(window.location.href);
          showToast('Invitation link copied!');
          return;
        }
      } catch (_) {
        // Fallback below
      }
      showToast('Copy the page link from your browser bar to share.');
    });
  }

  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      setTimeout(() => showClosedDoor(), 240);
    });
  }

  /* ========================================================================
     7. Background Wedding Song & Mobile Auto-Start
     ======================================================================== */
  const bgMusic = document.getElementById('bgMusic');
  const musicBtn = document.getElementById('musicToggleBtn');
  const musicLabel = document.getElementById('musicFabLabel');
  let userMutedMusic = false;
  let wasPlayingBeforeHide = false;

  function syncMusicUI(playing) {
    if (!musicBtn) return;
    musicBtn.classList.toggle('is-playing', playing);
    musicBtn.setAttribute('aria-pressed', String(playing));
    musicBtn.setAttribute('aria-label', playing ? 'Pause wedding music' : 'Play wedding music');
    if (musicLabel) {
      musicLabel.textContent = playing ? 'Playing' : 'Play Music';
    }
  }

  async function tryStartMusic() {
    if (!bgMusic || userMutedMusic || !bgMusic.paused) return;
    try {
      await bgMusic.play();
      syncMusicUI(true);
    } catch (_) {
      syncMusicUI(false);
    }
  }

  if (bgMusic && musicBtn) {
    bgMusic.volume = 0.75;

    musicBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      if (bgMusic.paused) {
        userMutedMusic = false;
        try {
          await bgMusic.play();
          syncMusicUI(true);
        } catch (_) {
          syncMusicUI(false);
        }
      } else {
        userMutedMusic = true;
        bgMusic.pause();
        syncMusicUI(false);
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        wasPlayingBeforeHide = !bgMusic.paused;
        if (wasPlayingBeforeHide) {
          bgMusic.pause();
          syncMusicUI(false);
        }
      } else if (wasPlayingBeforeHide && !userMutedMusic) {
        tryStartMusic();
      }
    });
  }

  /* ========================================================================
     Initialize
     ======================================================================== */
  initParticles();
  startParticles();
  showClosedDoor();
})();
