/* ==========================================================================
   VINTAGE JAWA 02 FOTO — SOFIA JUANITA & FAHMI
   Matches all interactive components of invite.leafitation.com/vintage-jawa-02-foto
   ========================================================================== */

(() => {
  'use strict';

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
    const scannerGuestInput = document.getElementById('scannerGuestName');
    if (scannerGuestInput) scannerGuestInput.value = cleanName;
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
     9. QR CODE KEHADIRAN DI LOKASI (1 QR CHECK-IN & VALIDASI SHEET "undangan")
  ------------------------------------------------------------------------ */
  const VENUE_QR_CODE = 'SOFIA-FAHMI-2027-CHECKIN';
  const btnOpenScanner = document.getElementById('btnOpenScanner');
  const qrModal = document.getElementById('qrScannerModal');
  const qrModalClose = document.getElementById('qrModalClose');
  const btnStopScanner = document.getElementById('btnStopScanner');
  const btnRestartScanner = document.getElementById('btnRestartScanner');
  const qrScanResult = document.getElementById('qrScanResult');
  const scannerGuestInput = document.getElementById('scannerGuestName');

  const checkinPopup = document.getElementById('checkinPopup');
  const checkinPopupIcon = document.getElementById('checkinPopupIcon');
  const checkinPopupTitle = document.getElementById('checkinPopupTitle');
  const checkinPopupMsg = document.getElementById('checkinPopupMsg');
  const checkinPopupClose = document.getElementById('checkinPopupClose');

  let html5QrScanner = null;
  let isScannerRunning = false;

  function showCheckinPopup(type, title, message) {
    if (!checkinPopup) return;
    checkinPopupIcon.className = `checkin-popup-icon ${type}`;
    checkinPopupIcon.innerHTML = type === 'ok'
      ? '<i class="fas fa-check-circle" aria-hidden="true"></i>'
      : type === 'warn'
        ? '<i class="fas fa-exclamation-circle" aria-hidden="true"></i>'
        : '<i class="fas fa-times-circle" aria-hidden="true"></i>';
    checkinPopupTitle.textContent = title;
    checkinPopupMsg.textContent = message;
    checkinPopup.classList.remove('hidden');
  }

  if (checkinPopupClose) {
    checkinPopupClose.addEventListener('click', () => checkinPopup.classList.add('hidden'));
  }
  if (checkinPopup) {
    checkinPopup.addEventListener('click', (e) => {
      if (e.target === checkinPopup) checkinPopup.classList.add('hidden');
    });
  }

  function showScanResult(isValid, title, detail) {
    qrScanResult.classList.remove('hidden', 'valid', 'invalid');
    qrScanResult.classList.add(isValid ? 'valid' : 'invalid');
    qrScanResult.innerHTML = `<strong>${escapeHtml(title)}</strong><br/><span>${escapeHtml(detail)}</span>`;
  }

  async function verifyAndCheckinGuest(guestName) {
    try {
      const res = await fetch(
        `${WISHES_API_URL}?action=checkin&name=${encodeURIComponent(guestName)}`,
        { cache: 'no-store' }
      );
      const data = await res.json();
      if (data && typeof data.ok === 'boolean') {
        return data;
      }
      return {
        ok: false,
        reason: 'api_error',
        message: 'Respons API Spreadsheet tidak valid. Pastikan Google Apps Script sudah diperbarui dan di-deploy ulang.',
      };
    } catch {
      return {
        ok: false,
        reason: 'network_error',
        message: 'Gagal terhubung ke Google Spreadsheet. Periksa koneksi internet Anda.',
      };
    }
  }

  async function stopQrCamera() {
    if (html5QrScanner && isScannerRunning) {
      try {
        await html5QrScanner.stop();
      } catch {
        // ignore stop errors
      }
      isScannerRunning = false;
    }
  }

  async function startQrCamera() {
    if (typeof Html5Qrcode === 'undefined') {
      showScanResult(false, 'Scanner Tidak Tersedia', 'Library kamera gagal dimuat. Pastikan koneksi internet aktif.');
      return;
    }

    qrScanResult.classList.add('hidden');
    btnRestartScanner.classList.add('hidden');

    if (!html5QrScanner) {
      html5QrScanner = new Html5Qrcode('qrReader');
    }

    await stopQrCamera();
    try {
      await html5QrScanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        async (decodedText) => {
          await stopQrCamera();
          btnRestartScanner.classList.remove('hidden');

          const code = String(decodedText || '').trim();
          if (code !== VENUE_QR_CODE) {
            showScanResult(false, 'QR Code Tidak Valid', 'Pastikan Anda memindai QR Code Check-In resmi di lokasi acara.');
            showCheckinPopup('err', 'Check-In Ditolak', 'QR Code yang dipindai bukan QR Code Check-In resmi lokasi acara.');
            return;
          }

          const guestName = scannerGuestInput ? scannerGuestInput.value.trim() : '';
          if (!guestName) {
            showScanResult(false, 'Nama Tamu Belum Diisi', 'Silakan isi Nama Tamu sesuai undangan lalu klik Scan Ulang.');
            showCheckinPopup('warn', 'Nama Belum Diisi', 'Silakan masukkan nama lengkap Anda sesuai undangan terlebih dahulu.');
            return;
          }

          const result = await verifyAndCheckinGuest(guestName);
          if (result.ok) {
            showScanResult(true, 'Confirmed', result.message);
            showCheckinPopup('ok', 'Confirmed', `${result.message} Status Anda di daftar undangan telah diperbarui menjadi scanned.`);
            showToast('Check-in berhasil');
          } else if (result.reason === 'already_scanned') {
            showScanResult(false, 'Sudah Check-In', result.message);
            showCheckinPopup('warn', 'Anda Sudah Check In', `Nama "${result.name || guestName}" sudah berstatus scanned dan tidak dapat melakukan scan ulang.`);
            showToast('Anda sudah check in');
          } else {
            showScanResult(false, 'Check-In Ditolak', result.message);
            showCheckinPopup('err', 'Check-In Ditolak', result.message);
            showToast('Check-in ditolak');
          }
        },
        () => {
          // ignore per-frame scan errors
        }
      );
      isScannerRunning = true;
    } catch {
      showScanResult(
        false,
        'Kamera Tidak Dapat Diaktifkan',
        'Mohon izinkan akses kamera pada browser dan pastikan situs dibuka melalui HTTPS atau localhost.'
      );
    }
  }

  async function closeQrModal() {
    await stopQrCamera();
    qrModal.classList.add('hidden');
  }

  if (btnOpenScanner) {
    btnOpenScanner.addEventListener('click', async () => {
      qrModal.classList.remove('hidden');
      await startQrCamera();
    });
  }

  if (btnRestartScanner) {
    btnRestartScanner.addEventListener('click', startQrCamera);
  }
  if (btnStopScanner) {
    btnStopScanner.addEventListener('click', closeQrModal);
  }
  if (qrModalClose) {
    qrModalClose.addEventListener('click', closeQrModal);
  }
  if (qrModal) {
    qrModal.addEventListener('click', (e) => {
      if (e.target === qrModal) closeQrModal();
    });
  }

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
})();
