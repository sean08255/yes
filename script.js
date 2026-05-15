/* ═══════════════════════════════════
       CONFIG — edit this section
    ═══════════════════════════════════ */
    const CONFIG = {
      yourName: "Kenji",
      partnerName: "My Lady",
      anniversaryDate: "APR 10, 2026",
      pin: "160526",
      title: "Happy Anniversary, My Love",
      intro: "I made this little website because you deserve something soft, sweet, and made only for you.",
      collageCaption: "Tiny moments that became my favorite memories.",

      letter: `Even if the world calls you my girlfriend, in my heart, you're always much more than that. You're my partner, my safe place, my favorite person, and the one I see in my future no matter what life brings.

Every day with you feels like a blessing I never want to take for granted. You make my ordinary days feel special, and you make my heart feel at home.

Happy anniversary, my love. I hope this little surprise reminds you how deeply loved you are.`,

      photos: [
        { src: "pics/1.jpg", caption: "The day you made me smile" },
        { src: "pics/2.jpg", caption: "Our sweetest little memory" },
        { src: "pics/3.jpg", caption: "One of my favorite moments" },
        { src: "pics/4.jpg", caption: "This one still makes me happy" },
        { src: "pics/5.jpg", caption: "A memory I keep close" },
        { src: "pics/6.jpg", caption: "Forever one of my favorites" }
      ]
    };

    /* ═══════════════════════════════════
       MUSIC PLAYER
    ═══════════════════════════════════ */
    const TRACKS = [
      { name: "Only",            artist: "Lee Hi",          path: "music/only.mp3" },
      { name: "Day & Night",     artist: "Jung Seung Hwan", path: "music/day and night.mp3" },
      { name: "Love of My Life", artist: "Reyne",           path: "music/love of my life.mp3" },
      { name: "The Only One",    artist: "Reyne",           path: "music/the only one.mp3" },
    ];

    let trackIndex = 0;
    let isPlaying  = false;
    let playerOpen = false;

    const audio        = new Audio();
    audio.preload      = 'auto';
    audio.muted        = false;
    audio.volume       = 1;

    const widget       = document.getElementById('musicWidget');
    const musicCard    = document.getElementById('musicCard');
    const toggleBtn    = document.getElementById('musicToggle');
    const trackNameEl  = document.getElementById('trackName');
    const trackArtEl   = document.getElementById('trackArtist');
    const playBtn      = document.getElementById('playBtn');
    const prevBtn      = document.getElementById('prevBtn');
    const nextBtn      = document.getElementById('nextBtn');
    const progressFill = document.getElementById('progressFill');
    const progressTrack= document.getElementById('progressTrack');
    const trackDotsEl  = document.getElementById('trackDots');
    const volSlider    = document.getElementById('volSlider');
    const timeCurrentEl= document.getElementById('timeCurrentEl');
    const timeTotalEl  = document.getElementById('timeTotalEl');

    /* Encode each path segment so spaces / special chars in filenames are safe */
    function encodeTrackPath(p) {
      return p.split('/').map(encodeURIComponent).join('/');
    }

    function buildDots() {
      trackDotsEl.innerHTML = '';
      TRACKS.forEach((_, i) => {
        const dot = document.createElement('div');
        dot.className = 'music-dot' + (i === trackIndex ? ' active' : '');
        dot.setAttribute('role', 'button');
        dot.setAttribute('aria-label', `Play track ${i + 1}`);
        dot.addEventListener('click', () => {
          trackIndex = i;
          loadTrack(i);
          if (isPlaying) playTrack();
        });
        trackDotsEl.appendChild(dot);
      });
    }

    function updateDots() {
      Array.from(trackDotsEl.children).forEach((dot, i) => {
        dot.classList.toggle('active', i === trackIndex);
      });
    }

    function formatTime(sec) {
      if (!sec || isNaN(sec) || !isFinite(sec)) return '0:00';
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60).toString().padStart(2, '0');
      return `${m}:${s}`;
    }

    function loadTrack(index) {
      const t = TRACKS[index];
      audio.src = encodeTrackPath(t.path);
      trackNameEl.textContent = t.name;
      trackArtEl.textContent  = t.artist;
      progressFill.style.width = '0%';
      timeCurrentEl.textContent = '0:00';
      timeTotalEl.textContent   = '0:00';
      audio.load();
      updateDots();
    }

    function playTrack() {
      audio.volume = parseFloat(volSlider.value);
      audio.currentTime = audio.currentTime || 0;

      const p = audio.play();

      if (p && typeof p.catch === 'function') {
        p.catch(err => {
          console.warn('Audio play prevented:', err);
        });
      }
      isPlaying = true;
      playBtn.setAttribute('aria-label', 'Pause');
      widget.classList.add('playing');
    }

    function pauseTrack() {
      audio.pause();
      isPlaying = false;
      playBtn.setAttribute('aria-label', 'Play');
      widget.classList.remove('playing');
    }

    function nextTrack() {
      trackIndex = (trackIndex + 1) % TRACKS.length;
      loadTrack(trackIndex);
      if (isPlaying) playTrack();
    }

    function prevTrack() {
      /* If > 3 sec in, restart current; else go back */
      if (audio.currentTime > 3) {
        audio.currentTime = 0;
        return;
      }
      trackIndex = (trackIndex - 1 + TRACKS.length) % TRACKS.length;
      loadTrack(trackIndex);
      if (isPlaying) playTrack();
    }

    function togglePlayer() {
      playerOpen = !playerOpen;
      widget.classList.toggle('open', playerOpen);
      musicCard.setAttribute('aria-hidden', !playerOpen);
      toggleBtn.setAttribute('aria-label', playerOpen ? 'Close music player' : 'Open music player');
    }

    /* Progress & time */
    audio.addEventListener('ended', nextTrack);
    audio.addEventListener('timeupdate', () => {
      if (audio.duration) {
        const pct = (audio.currentTime / audio.duration) * 100;
        progressFill.style.width = pct + '%';
        timeCurrentEl.textContent = formatTime(audio.currentTime);
      }
    });
    function syncDuration() {
      if (!isNaN(audio.duration) && isFinite(audio.duration)) {
        timeTotalEl.textContent = formatTime(audio.duration);
      }
    }

    audio.addEventListener('loadedmetadata', syncDuration);
    audio.addEventListener('durationchange', syncDuration);
    audio.addEventListener('canplay', syncDuration);
    audio.addEventListener('error', () => {
      console.warn('Audio failed to load:', audio.src);
    });

    /* Seek on click */
    progressTrack.addEventListener('click', (e) => {
      if (!audio.duration) return;
      const rect = progressTrack.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      audio.currentTime = ratio * audio.duration;
    });

    /* Volume */
    volSlider.addEventListener('input', () => {
      audio.volume = parseFloat(volSlider.value);
    });

    /* Controls */
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePlayer();
    });
    playBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      isPlaying ? pauseTrack() : playTrack();
    });
    nextBtn.addEventListener('click', (e) => { e.stopPropagation(); nextTrack(); });
    prevBtn.addEventListener('click', (e) => { e.stopPropagation(); prevTrack(); });

    /* Close on outside click */
    document.addEventListener('click', (e) => {
      if (playerOpen && !widget.contains(e.target)) {
        playerOpen = false;
        widget.classList.remove('open');
        musicCard.setAttribute('aria-hidden', 'true');
        toggleBtn.setAttribute('aria-label', 'Open music player');
      }
    });

    buildDots();
    loadTrack(trackIndex);

    /* ═══════════════════════════════════
       APP LOGIC
    ═══════════════════════════════════ */
    const $ = (sel) => document.querySelector(sel);
    const $$ = (sel) => Array.from(document.querySelectorAll(sel));

    const loading        = $('#loading');
    const app            = $('#app');
    const volumeModal    = $('#volumeModal');
    const pinSection     = $('#pinSection');
    const envelopeSection= $('#envelopeSection');
    const letterSection  = $('#letterSection');
    const collageSection = $('#collageSection');
    const statusNote     = $('#statusNote');
    const pinWheels      = $('#pinWheels');
    let pinDigits = Array.from({ length: CONFIG.pin.length }, () => 0);

    function setupText() {
      $('#mainTitle').textContent   = CONFIG.title;
      $('#subtitle').textContent    = CONFIG.intro;
      $('#letterDate').textContent  = CONFIG.anniversaryDate;
      $('#dear').textContent        = `Dear ${CONFIG.partnerName},`;
      $('#letterText').textContent  = CONFIG.letter;
      $('#signature').textContent   = CONFIG.yourName;
      $('#collageCaption').textContent = CONFIG.collageCaption;
    }

    function buildPinWheels() {
      pinWheels.innerHTML = '';
      pinWheels.style.gridTemplateColumns = `repeat(${CONFIG.pin.length}, minmax(0, 1fr))`;

      pinDigits.forEach((digit, index) => {
        const wheel = document.createElement('div');
        wheel.className = 'pin-wheel';
        wheel.innerHTML = `
          <button class="wheel-btn" type="button" aria-label="Increase digit ${index + 1}">+</button>
          <div class="wheel-number" aria-live="polite">${digit}</div>
          <button class="wheel-btn" type="button" aria-label="Decrease digit ${index + 1}">−</button>
        `;

        const [up, down] = wheel.querySelectorAll('.wheel-btn');
        up.addEventListener('click', () => changeWheel(index, 1));
        down.addEventListener('click', () => changeWheel(index, -1));
        wheel.addEventListener('wheel', (e) => {
          e.preventDefault();
          changeWheel(index, e.deltaY < 0 ? 1 : -1);
        }, { passive: false });

        pinWheels.appendChild(wheel);
      });
    }

    function changeWheel(index, direction) {
      pinDigits[index] = (pinDigits[index] + direction + 10) % 10;
      const wheel  = pinWheels.children[index];
      const number = wheel.querySelector('.wheel-number');
      number.textContent = pinDigits[index];
      wheel.classList.remove('changed');
      void wheel.offsetWidth;
      wheel.classList.add('changed');
    }

    function showOnly(section) {
      [pinSection, envelopeSection, letterSection, collageSection].forEach(el => el.classList.add('hidden'));
      section.classList.remove('hidden');
      section.classList.remove('section-enter');
      void section.offsetWidth;
      section.classList.add('section-enter');
    }

    function beginExperience() {
      volumeModal.classList.add('hidden');
      statusNote.textContent = 'Set the combination to unlock your letter.';
      showOnly(pinSection);

      /* Auto-open music player and start playing */
      setTimeout(() => {
        if (!playerOpen) togglePlayer();
        playTrack();
      }, 600);

      if (navigator.vibrate) navigator.vibrate([60, 30, 60]);
    }

    function checkPin() {
      const entered = pinDigits.join('');
      const error   = $('#pinError');
      const lock    = $('#lock');

      if (entered === CONFIG.pin) {
        error.textContent = '';
        lock.classList.add('unlocked');
        statusNote.textContent = 'Unlocked! Your letter is opening...';
        if (navigator.vibrate) navigator.vibrate([70, 35, 100]);

        setTimeout(() => {
          statusNote.textContent = 'Unlocked! Tap the envelope.';
          showOnly(envelopeSection);
        }, 1100);
      } else {
        error.textContent = 'Wrong PIN — try your special date 💗';
        lock.style.animation = 'shake .45s ease';
        setTimeout(() => (lock.style.animation = ''), 470);
        if (navigator.vibrate) navigator.vibrate([80, 40, 80]);
      }
    }

    function openEnvelope() {
      const envelope = $('#envelope');
      if (envelope.classList.contains('open')) return;
      envelope.classList.add('open');
      statusNote.textContent = 'Your letter is opening...';
      if (navigator.vibrate) navigator.vibrate([40, 60, 40]);
      setTimeout(() => {
        showOnly(letterSection);
        statusNote.textContent = 'A letter written just for you.';
      }, 950);
    }

    function buildCollage() {
      const grid = $('#collageGrid');
      grid.innerHTML = '';
      const rotations = ['-3.5deg', '2.5deg', '-2deg', '3.5deg', '-2.5deg', '1.5deg'];

      CONFIG.photos.forEach((photo, i) => {
        const btn = document.createElement('button');
        btn.className = 'photo';
        btn.style.setProperty('--r', rotations[i % rotations.length]);
        btn.innerHTML = `<img src="${photo.src}" alt="${photo.caption}" loading="lazy"><span>${photo.caption}</span>`;
        btn.addEventListener('click', () => openPhoto(photo, i));
        grid.appendChild(btn);
      });
    }

    function openPhoto(photo, index) {
      $('#bigPhoto').src = photo.src;
      $('#bigPhoto').alt = photo.caption;
      $('#photoText').textContent = `${photo.caption} — ${index + 1} of ${CONFIG.photos.length}`;
      $('#photoModal').classList.remove('hidden');
    }

    function closePhoto() { $('#photoModal').classList.add('hidden'); }

    let heartCount = 0;
    const MAX_HEARTS  = 12;
    const heartChars  = ['♡', '♥', '✦', '❋', '·'];

    function createHeart() {
      if (heartCount >= MAX_HEARTS) return;
      heartCount++;
      const heart = document.createElement('div');
      heart.className = 'floating-heart';
      heart.textContent = heartChars[Math.floor(Math.random() * heartChars.length)];
      heart.style.left = Math.random() * 100 + 'vw';
      heart.style.fontSize = (12 + Math.random() * 18) + 'px';
      heart.style.animationDuration = (6 + Math.random() * 5) + 's';
      document.body.appendChild(heart);
      heart.addEventListener('animationend', () => { heart.remove(); heartCount--; });
    }

    function replay() {
      pinDigits = Array.from({ length: CONFIG.pin.length }, () => 0);
      buildPinWheels();
      $('#envelope').classList.remove('open');
      $('#lock').classList.remove('unlocked');
      $('#pinError').textContent = '';
      statusNote.textContent = 'Set the combination to unlock your letter.';
      showOnly(pinSection);
    }

    window.addEventListener('load', () => {
      setupText();
      buildPinWheels();
      buildCollage();
      setTimeout(() => {
        loading.classList.add('hidden');
        app.classList.remove('hidden');
        volumeModal.classList.remove('hidden');
      }, 1500);
      setInterval(createHeart, 1100);
    });

    $('#volumeReady').addEventListener('click', beginExperience);
    $('#enterPin').addEventListener('click', checkPin);
    $('#envelope').addEventListener('click', openEnvelope);
    $('#envelope').addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openEnvelope(); }
    });
    $('#toPhotos').addEventListener('click', () => {
      statusNote.textContent = 'Our favorite memories, together.';
      showOnly(collageSection);
    });
    $('#backToLetter').addEventListener('click', () => {
      statusNote.textContent = 'A letter written just for you.';
      showOnly(letterSection);
    });
    $('#replay').addEventListener('click', replay);
    $('#closePhoto').addEventListener('click', closePhoto);
    $('#photoModal').addEventListener('click', e => { if (e.target.id === 'photoModal') closePhoto(); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !$('#photoModal').classList.contains('hidden')) closePhoto();
    });