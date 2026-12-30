/* ==========================================================================
   VINTAGE JAWA 02 FOTO — SOFIA JUANITA & FAHMI
   Matches all interactive components of invite.leafitation.com/vintage-jawa-02-foto
   ========================================================================== */

(() => {
  'use strict';

  if (window.location.pathname.endsWith('/index.html')) {
    window.history.replaceState(null, '', './' + window.location.search + window.location.hash);
  }

  const WEDDING_DATE = new Date('2027-01-30T17:00:00+07:00').getTime();
  const WISHES_KEY = 'sofia_fahmi_cui_wishes_v3';
  const RSVP_KEY = 'sofia_fahmi_rsvp_v3';
  // Opsional: isi URL Web App Google Apps Script jika ingin ucapan tersimpan permanen untuk semua tamu
  const WISHES_API_URL = 'https://script.google.com/macros/s/AKfycbwMgT_vcNERw1znN7pXhQYOdV34dnGSDL96omKgswfgSYXd51u6Z5q-k2hMqTnKHc7w/exec';

  const coverEl = document.getElementById('ajaib-cover');
  const openBtn = document.getElementById('ajaib-btnCover');
  const coverGuestName = document.getElementById('coverGuestName');

  const song = document.getElementById('song');
  const audioBtn = document.getElementById('mute-sound');
  const audioIcon = document.getElementById('audioIcon');

  const btnAmplop = document.getElementById('btnAmplop');
  const amplopBox = document.getElementById('amplop');
  const toastEl = document.getElementById('toast');

  let isAudioPlaying = false;
  let hasOpened = false;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toastEl.classList.remove('show'), 2500);
  }

  /* ------------------------------------------------------------------------
     1. PERSONALISASI NAMA TAMU (?to=Nama+Tamu)
  ------------------------------------------------------------------------ */
  const params = new URLSearchParams(window.location.search);
  const toParam = params.get('to');
  if (toParam && toParam.trim()) {
    const cleanName = toParam.trim();
    coverGuestName.textContent = cleanName;
    document.getElementById('rsvpName').value = cleanName;
    document.getElementById('wishName').value = cleanName;
  }

  /* ------------------------------------------------------------------------
     2. COVER & AUDIO PLAYER (#song + visibilitychange)
  ------------------------------------------------------------------------ */
  function playAudio() {
    if (!song) return;
    song.play().then(() => {
      isAudioPlaying = true;
      audioBtn.classList.add('spinning');
      audioIcon.className = 'fas fa-compact-disc';
    }).catch(() => {
      isAudioPlaying = false;
      audioBtn.classList.remove('spinning');
    });
  }

  function pauseAudio() {
    if (!song) return;
    song.pause();
    isAudioPlaying = false;
    audioBtn.classList.remove('spinning');
    audioIcon.className = 'far fa-stop-circle';
  }

  openBtn.addEventListener('click', () => {
    hasOpened = true;
    document.body.classList.remove('locked-scroll');
    window.scrollTo(0, 0);
    coverEl.style.opacity = '0';
    playAudio();

    const heroSection = document.getElementById('hero');
    const heroVideo = document.getElementById('heroMotionVideo');
    if (heroVideo) {
      heroVideo.currentTime = 0;
      heroVideo.play().catch(() => { });

      if (!heroVideo.dataset.loopBound) {
        heroVideo.dataset.loopBound = '1';
        heroVideo.addEventListener('timeupdate', () => {
          if (heroVideo.currentTime >= 19.5) {
            heroVideo.currentTime = 5.5;
            heroVideo.play().catch(() => { });
          }
        });
        heroVideo.addEventListener('ended', () => {
          heroVideo.currentTime = 5.5;
          heroVideo.play().catch(() => { });
        });
      }
    }
    if (heroSection) {
      heroSection.classList.add('hero-started');
    }

    setTimeout(() => {
      coverEl.classList.add('hidden');
      observeReveals();
    }, 500);
  });

  audioBtn.addEventListener('click', () => {
    if (isAudioPlaying) {
      pauseAudio();
      showToast('Musik dijeda');
    } else {
      playAudio();
      showToast('Musik diputar');
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (!hasOpened) return;
    if (document.visibilityState === 'visible') {
      playAudio();
    } else {
      pauseAudio();
    }
  });

  /* ------------------------------------------------------------------------
     3. HERO PARTICLES CANVAS (matching jltma-particle)
  ------------------------------------------------------------------------ */
  const canvas = document.getElementById('particlesCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const particles = Array.from({ length: 45 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 3 + 1,
      speed: Math.random() * 0.0012 + 0.0005,
      alpha: Math.random() * 0.5 + 0.2,
    }));

    function resizeCanvas() {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    function drawParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.y += p.speed;
        if (p.y > 1) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x * canvas.width, p.y * canvas.height, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
        ctx.fill();
      });
      requestAnimationFrame(drawParticles);
    }
    drawParticles();
  }

  /* ------------------------------------------------------------------------
     4. AUTO SLIDESHOWS (Quote, Bride, Groom, SaveDate, Story, Closing)
  ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-slideshow]').forEach((container) => {
    const slides = container.querySelectorAll('.slide');
    if (slides.length < 2) return;
    let idx = 0;
    setInterval(() => {
      slides[idx].classList.remove('active');
      idx = (idx + 1) % slides.length;
      slides[idx].classList.add('active');
    }, 3500);
  });

  /* ------------------------------------------------------------------------
     5. COUNTDOWN TIMER
  ------------------------------------------------------------------------ */
  function updateCountdown() {
    const diff = Math.max(0, WEDDING_DATE - Date.now());
    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / (1000 * 60)) % 60);
    const s = Math.floor((diff / 1000) % 60);

    document.getElementById('cdDays').textContent = String(d).padStart(2, '0');
    document.getElementById('cdHours').textContent = String(h).padStart(2, '0');
    document.getElementById('cdMinutes').textContent = String(m).padStart(2, '0');
    document.getElementById('cdSeconds').textContent = String(s).padStart(2, '0');
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ------------------------------------------------------------------------
     6. MEDIA CAROUSEL & LIGHTBOX GALLERY
  ------------------------------------------------------------------------ */
  const cSlides = document.querySelectorAll('.carousel-slide');
  const cThumbs = document.querySelectorAll('.thumb-item');
  let cIndex = 0;

  function setCarouselSlide(i) {
    cSlides.forEach((s) => s.classList.remove('active'));
    cThumbs.forEach((t) => t.classList.remove('active'));
    cIndex = i;
    if (cSlides[cIndex]) cSlides[cIndex].classList.add('active');
    if (cThumbs[cIndex]) cThumbs[cIndex].classList.add('active');
  }

  cThumbs.forEach((thumb) => {
    thumb.addEventListener('click', () => {
      setCarouselSlide(Number(thumb.dataset.index));
    });
  });

  if (cSlides.length > 1) {
    setInterval(() => setCarouselSlide((cIndex + 1) % cSlides.length), 4500);
  }

  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');

  function openLightboxFromBg(el) {
    const bg = getComputedStyle(el).backgroundImage;
    const match = bg.match(/url\(["']?([^"')]+)["']?\)/);
    if (match && match[1]) {
      lightboxImg.src = match[1];
      lightboxModal.classList.remove('hidden');
    }
  }

  document.querySelectorAll('.carousel-slide, .j-item').forEach((item) => {
    item.addEventListener('click', () => openLightboxFromBg(item));
  });

  lightboxClose.addEventListener('click', () => lightboxModal.classList.add('hidden'));
  lightboxModal.addEventListener('click', (e) => {
    if (e.target === lightboxModal) lightboxModal.classList.add('hidden');
  });

  /* ------------------------------------------------------------------------
     8. WEDDING GIFT TOGGLE (#btnAmplop) & COPY TEXT
  ------------------------------------------------------------------------ */
  btnAmplop.addEventListener('click', () => {
    amplopBox.classList.toggle('open');
  });

  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const val = btn.getAttribute('data-copy');
      try {
        await navigator.clipboard.writeText(val);
      } catch {
        // fallback ignored
      }
      const orig = btn.innerHTML;
      btn.textContent = 'berhasil disalin';
      showToast('Berhasil disalin');
      setTimeout(() => { btn.innerHTML = orig; }, 1200);
    });
  });

  /* ------------------------------------------------------------------------
     9. RSVP & BEST WISHES (CUI ATTENDANCE COUNTER)
  ------------------------------------------------------------------------ */
  document.getElementById('rsvpForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
      type: 'rsvp',
      name: document.getElementById('rsvpName').value.trim(),
      count: document.getElementById('rsvpCount').value,
      city: document.getElementById('rsvpCity').value.trim(),
      at: new Date().toISOString(),
    };
    try {
      const list = JSON.parse(localStorage.getItem(RSVP_KEY)) || [];
      list.unshift(data);
      localStorage.setItem(RSVP_KEY, JSON.stringify(list));
    } catch {
      // ignore storage errors
    }

    if (WISHES_API_URL) {
      try {
        await fetch(WISHES_API_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(data),
        });
      } catch {
        // ignore network errors
      }
    }

    e.target.reset();
    showToast('Terima kasih! Konfirmasi RSVP Anda telah terkirim.');
  });

  const DEFAULT_WISHES = [

  ];

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function loadWishes() {
    try {
      const saved = JSON.parse(localStorage.getItem(WISHES_KEY));
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch {
      // ignore
    }
    return DEFAULT_WISHES;
  }

  function renderWishes() {
    const wishes = loadWishes();
    let hadir = 0;
    let tidak = 0;
    let ragu = 0;

    wishes.forEach((w) => {
      if (w.status === 'Hadir') hadir += 1;
      else if (w.status === 'Tidak hadir') tidak += 1;
      else ragu += 1;
    });

    document.getElementById('totalCommentsCount').textContent = wishes.length;
    document.getElementById('countHadir').textContent = hadir;
    document.getElementById('countTidak').textContent = tidak;
    document.getElementById('countRagu').textContent = ragu;

    document.getElementById('wishesList').innerHTML = wishes
      .map(
        (w) => `
        <li class="cui-item">
          <div class="cui-item-head">
            <span class="cui-item-name">${escapeHtml(w.name)}</span>
            <span class="cui-item-badge">${escapeHtml(w.status)}</span>
          </div>
          <p class="cui-item-msg">${escapeHtml(w.message)}</p>
        </li>
      `
      )
      .join('');
  }

  async function syncWishesFromApi() {
    if (!WISHES_API_URL) return;
    try {
      const res = await fetch(WISHES_API_URL, { cache: 'no-store' });
      const data = await res.json();
      if (Array.isArray(data)) {
        localStorage.setItem(WISHES_KEY, JSON.stringify(data));
        renderWishes();
      }
    } catch {
      // ignore network errors
    }
  }

  document.getElementById('wishForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('wishName').value.trim();
    const message = document.getElementById('wishText').value.trim();
    const status = document.getElementById('wishStatus').value;
    if (!name || !message || !status) return;

    const newWish = { type: 'wish', name, status, message };
    const wishes = loadWishes();
    wishes.unshift(newWish);
    try {
      localStorage.setItem(WISHES_KEY, JSON.stringify(wishes));
    } catch {
      // ignore
    }

    if (WISHES_API_URL) {
      try {
        await fetch(WISHES_API_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(newWish),
        });
      } catch {
        // ignore network errors
      }
    }

    document.getElementById('wishText').value = '';
    renderWishes();
    showToast('Ucapan Anda berhasil dikirim!');
  });

  renderWishes();
  syncWishesFromApi();

  /* ------------------------------------------------------------------------
     9. QR CODE UNDANGAN TAMU (TAMPILKAN QR UNIK TAMU UNTUK DISCAN ADMIN)
  ------------------------------------------------------------------------ */
  async function initGuestQrCode() {
    const guestQrCard = document.getElementById('guestQrCard');
    const guestQrBox = document.getElementById('guestQrBox');
    const guestQrName = document.getElementById('guestQrName');
    const guestQrCodeText = document.getElementById('guestQrCodeText');
    const guestQrEmpty = document.getElementById('guestQrEmpty');
    if (!guestQrCard || !guestQrBox || typeof QRCode === 'undefined') return;

    const guestName = toParam ? toParam.trim() : '';
    let qrCodeVal = (params.get('code') || '').trim();

    if (!qrCodeVal && guestName && WISHES_API_URL) {
      try {
        const res = await fetch(`${WISHES_API_URL}?action=guests`, { cache: 'no-store' });
        const list = await res.json();
        if (Array.isArray(list)) {
          const norm = guestName.toLowerCase().replace(/\s+/g, ' ');
          const found = list.find((g) => String(g.name || '').trim().toLowerCase().replace(/\s+/g, ' ') === norm);
          if (found && found.code) qrCodeVal = found.code;
        }
      } catch {
        // ignore network error
      }
    }

    if (!qrCodeVal) return;

    guestQrBox.innerHTML = '';
    new QRCode(guestQrBox, {
      text: qrCodeVal,
      width: 180,
      height: 180,
      colorDark: '#1c1714',
      colorLight: '#ffffff',
      correctLevel: QRCode.CorrectLevel.H,
    });
    if (guestQrName) guestQrName.textContent = guestName || 'Tamu Undangan';
    if (guestQrCodeText) guestQrCodeText.textContent = `Kode: ${qrCodeVal}`;
    guestQrCard.classList.remove('hidden');
    if (guestQrEmpty) guestQrEmpty.classList.add('hidden');
  }

  initGuestQrCode();

  /* ------------------------------------------------------------------------
     10. SCROLL REVEAL
  ------------------------------------------------------------------------ */
  function observeReveals() {
    const els = document.querySelectorAll('[data-reveal]');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('revealed'));
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    els.forEach((el) => obs.observe(el));
  }

  /* Fallback otomatis jika ekstensi .JPG / .jpg berbeda casing di server Linux (GitHub Pages) */
  document.querySelectorAll('[style*="assets/photos/"]').forEach((el) => {
    const bg = el.style.backgroundImage;
    const match = bg && bg.match(/url\(["']?([^"')]+)["']?\)/);
    if (!match || !match[1]) return;
    const url = match[1];
    const altUrl = url.endsWith('.JPG')
      ? `${url.slice(0, -4)}.jpg`
      : url.endsWith('.jpg')
        ? `${url.slice(0, -4)}.JPG`
        : '';
    if (!altUrl) return;
    const probe = new Image();
    probe.onerror = () => {
      el.style.backgroundImage = `url('${altUrl}')`;
      if (el.dataset && el.dataset.full === url) el.dataset.full = altUrl;
    };
    probe.src = url;
  });
})();
