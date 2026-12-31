/* =====================================================================
   Interactive Logic — Divine 3-2-1 Opening, Confetti, 365 Nicknames,
   Photo Previews, Cute Toasts & Secret Surprise Unwrap
   ===================================================================== */

(() => {
  const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  // Build exact 365 day entries for 2027
  const ALL_DAYS = [];
  let cursor = 0;
  for (let m = 0; m < 12; m++) {
    for (let d = 1; d <= DAYS_IN_MONTH[m]; d++) {
      const name = NICKNAMES_2027[cursor] || "Yashna";
      const key = `${m}-${d}`;
      const noteTemplate = SPECIAL_DAY_NOTES[key] || LOVE_NOTES[cursor % LOVE_NOTES.length];
      ALL_DAYS.push({
        index: cursor,
        dayNumber: cursor + 1,
        month: m,
        day: d,
        shortDate: `${MONTH_SHORT[m]} ${d}`,
        fullDate: `${MONTHS[m]} ${d}, 2027`,
        name,
        note: noteTemplate.replaceAll("{name}", name)
      });
      cursor++;
    }
  }

  // ---- Gentle Web Audio Chime (no external audio files needed) ----
  let soundEnabled = false;
  let audioCtx = null;

  function ensureAudio() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) audioCtx = new AudioContext();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  }

  function playBell(freq = 523.25, duration = 1.2, volume = 0.08) {
    if (!soundEnabled) return;
    ensureAudio();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc2.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2.0, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }

  function playCelebrationChord() {
    playBell(523.25, 1.5, 0.07);
    setTimeout(() => playBell(659.25, 1.5, 0.06), 120);
    setTimeout(() => playBell(783.99, 1.6, 0.06), 240);
    setTimeout(() => playBell(1046.5, 2.0, 0.07), 380);
  }

  const soundToggle = document.getElementById("sound-toggle");
  const soundIcon = document.getElementById("sound-icon");
  soundToggle.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundIcon.textContent = soundEnabled ? "🔊" : "🔇";
    if (soundEnabled) playBell(659.25, 0.9, 0.08);
  });

  // ---- Fireworks / Confetti / Heart Burst Canvas ----
  const canvas = document.getElementById("fx-canvas");
  const ctx = canvas.getContext("2d");
  let particles = [];
  let animId = null;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function spawnBurst(x, y, count = 70, palette = ["#ffe57f", "#f5c147", "#ff8ab4", "#ffffff", "#ffb3d1"]) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.random() * 6.8;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (1.5 + Math.random() * 2),
        size: 3 + Math.random() * 5,
        color: palette[Math.floor(Math.random() * palette.length)],
        life: 1,
        decay: 0.011 + Math.random() * 0.012,
        gravity: 0.1 + Math.random() * 0.06,
        shape: Math.random() < 0.35 ? "heart" : Math.random() < 0.7 ? "circle" : "rect",
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.2
      });
    }
    if (!animId) tickParticles();
  }

  function drawHeart(x, y, size) {
    ctx.beginPath();
    const s = size * 0.55;
    ctx.moveTo(x, y + s * 0.6);
    ctx.bezierCurveTo(x - s * 1.4, y - s * 0.6, x - s * 0.8, y - s * 1.7, x, y - s * 0.6);
    ctx.bezierCurveTo(x + s * 0.8, y - s * 1.7, x + s * 1.4, y - s * 0.6, x, y + s * 0.6);
    ctx.fill();
  }

  function tickParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter((p) => p.life > 0);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.99;
      p.rot += p.vrot;
      p.life -= p.decay;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      if (p.shape === "heart") {
        drawHeart(p.x, p.y, p.size * 1.8);
      } else if (p.shape === "rect") {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillRect(-p.size, -p.size * 0.5, p.size * 2, p.size);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    if (particles.length > 0) {
      animId = requestAnimationFrame(tickParticles);
    } else {
      animId = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  function launchGoldenCelebration() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    spawnBurst(w * 0.5, h * 0.42, 95, ["#fff3b0", "#f6c445", "#ffdd66", "#ff9ec2", "#ffffff"]);
    setTimeout(() => spawnBurst(w * 0.22, h * 0.32, 60, ["#ffe580", "#ffd04d", "#ff9ec2"]), 220);
    setTimeout(() => spawnBurst(w * 0.78, h * 0.32, 60, ["#ffe580", "#ffd04d", "#ffc2dc"]), 400);
    setTimeout(() => spawnBurst(w * 0.5, h * 0.22, 70, ["#fff8cc", "#f5c147", "#ff7aa8"]), 680);
  }

  // ---- Background floating particles ----
  function populateDivineParticles() {
    const wrap = document.getElementById("divine-particles");
    wrap.innerHTML = "";
    for (let i = 0; i < 32; i++) {
      const s = document.createElement("span");
      s.className = "gold-speck";
      const size = 3 + Math.random() * 6;
      s.style.width = `${size}px`;
      s.style.height = `${size}px`;
      s.style.left = `${Math.random() * 100}%`;
      s.style.animationDuration = `${6 + Math.random() * 8}s`;
      s.style.animationDelay = `${Math.random() * 8}s`;
      wrap.appendChild(s);
    }
  }

  function populateCuteFloatingBg() {
    const wrap = document.getElementById("floating-bg");
    if (wrap.children.length > 0) return;
    const emojis = ["💗", "✨", "💛", "🌸", "💕", "⭐", "🌷"];
    for (let i = 0; i < 20; i++) {
      const el = document.createElement("span");
      el.className = "bg-float";
      el.textContent = emojis[i % emojis.length];
      el.style.left = `${Math.random() * 100}%`;
      el.style.fontSize = `${14 + Math.random() * 14}px`;
      el.style.animationDuration = `${11 + Math.random() * 12}s`;
      el.style.animationDelay = `${Math.random() * 10}s`;
      wrap.appendChild(el);
    }
  }

  // ---- Deity image graceful fallback ----
  const deityImg = document.getElementById("deity-img");
  const deityWrap = deityImg.closest(".deity-image-wrap");
  deityImg.addEventListener("error", () => deityWrap.classList.add("img-error"));
  if (deityImg.complete && deityImg.naturalWidth === 0) {
    deityWrap.classList.add("img-error");
  }

  // ---- Stage 1: Divine Opening + 3-2-1 Countdown ----
  const divineScreen = document.getElementById("divine-opening");
  const mainSite = document.getElementById("main-content");
  const countdownPrompt = document.getElementById("countdown-prompt");
  const countdownNumber = document.getElementById("countdown-number");
  const countdownStage = document.getElementById("countdown-stage");
  const openingReveal = document.getElementById("opening-reveal");
  const divineControls = document.getElementById("divine-controls");
  const enterBtn = document.getElementById("enter-btn");
  const startNowBtn = document.getElementById("start-now-btn");
  const skipBtn = document.getElementById("skip-btn");

  let seqTimers = [];
  let countdownRunning = false;

  function clearSeqTimers() {
    seqTimers.forEach((t) => clearTimeout(t));
    seqTimers = [];
  }

  function runCountdownSequence(initialDelay = 2400) {
    clearSeqTimers();
    countdownRunning = true;
    divineScreen.classList.remove("revealed");
    openingReveal.classList.add("hidden");
    countdownStage.classList.remove("hidden");
    countdownPrompt.classList.remove("hidden");
    countdownNumber.classList.add("hidden");
    divineControls.classList.remove("hidden");

    const steps = ["3", "2", "1"];
    seqTimers.push(setTimeout(() => {
      countdownPrompt.classList.add("hidden");
      countdownNumber.classList.remove("hidden");

      steps.forEach((num, idx) => {
        seqTimers.push(setTimeout(() => {
          countdownNumber.textContent = num;
          countdownNumber.classList.remove("pop");
          void countdownNumber.offsetWidth;
          countdownNumber.classList.add("pop");
          playBell(num === "1" ? 783.99 : num === "2" ? 659.25 : 523.25, 0.9, 0.08);
          spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.62, 24, ["#fff2b0", "#f6c445"]);
        }, idx * 1050));
      });

      seqTimers.push(setTimeout(() => {
        countdownStage.classList.add("hidden");
        divineControls.classList.add("hidden");
        divineScreen.classList.add("revealed");
        openingReveal.classList.remove("hidden");
        countdownRunning = false;
        playCelebrationChord();
        launchGoldenCelebration();
      }, steps.length * 1050 + 220));
    }, initialDelay));
  }

  function enterMainSite() {
    clearSeqTimers();
    populateCuteFloatingBg();
    divineScreen.classList.add("fade-out");
    mainSite.classList.remove("hidden");
    document.body.classList.remove("locked");
    setTimeout(() => {
      divineScreen.classList.add("hidden");
      divineScreen.classList.remove("fade-out");
      spawnBurst(window.innerWidth * 0.5, 160, 50, ["#ff8ab4", "#ffe082", "#ffc2dc", "#fff"]);
    }, 820);
  }

  function replayDivineOpening() {
    window.scrollTo({ top: 0, behavior: "instant" });
    document.body.classList.add("locked");
    divineScreen.classList.remove("hidden", "fade-out");
    runCountdownSequence(1800);
  }

  startNowBtn.addEventListener("click", () => {
    if (countdownRunning) runCountdownSequence(100);
  });
  skipBtn.addEventListener("click", enterMainSite);
  enterBtn.addEventListener("click", enterMainSite);
  document.getElementById("replay-btn").addEventListener("click", replayDivineOpening);
  document.getElementById("footer-replay-btn").addEventListener("click", replayDivineOpening);

  populateDivineParticles();
  runCountdownSequence(2400);

  // ---- Cute Nickname Pairing Chips ----
  const chipToast = document.getElementById("chip-toast");
  document.querySelectorAll(".nick-chip").forEach((chip) => {
    chip.addEventListener("click", (e) => {
      chipToast.textContent = chip.dataset.note;
      const rect = e.target.getBoundingClientRect();
      spawnBurst(rect.left + rect.width / 2, rect.top, 22, ["#ff79a8", "#ffd55d", "#ffc2dc"]);
    });
  });

  // ---- 365 Nicknames Explorer ----
  let currentDayIdx = 0; // Jan 1, 2027 ("Yashna") by default
  const now = new Date();
  if (now.getFullYear() === 2027) {
    const startOfYear = new Date(2027, 0, 1);
    const diff = Math.floor((now - startOfYear) / 86400000);
    if (diff >= 0 && diff < ALL_DAYS.length) currentDayIdx = diff;
  }

  let activeMonth = 0; // Default to January so Jan 1 = Yashna shines immediately!
  let searchQuery = "";

  const spotDayBadge = document.getElementById("spot-day-badge");
  const spotDate = document.getElementById("spot-date");
  const spotNickname = document.getElementById("spot-nickname");
  const spotNote = document.getElementById("spot-note");
  const monthTabs = document.getElementById("month-tabs");
  const nickSearch = document.getElementById("nick-search");
  const nickCountInfo = document.getElementById("nick-count-info");
  const nicknamesGrid = document.getElementById("nicknames-grid");

  function renderSpotlight(idx) {
    currentDayIdx = (idx + ALL_DAYS.length) % ALL_DAYS.length;
    const item = ALL_DAYS[currentDayIdx];
    spotDayBadge.textContent = `Day ${item.dayNumber} of 365`;
    spotDate.textContent = item.fullDate;
    spotNickname.textContent = item.name;
    spotNote.textContent = item.note;
  }

  function renderMonthTabs() {
    monthTabs.innerHTML = "";
    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = `month-tab ${activeMonth === -1 ? "active" : ""}`;
    allBtn.textContent = "All 365";
    allBtn.addEventListener("click", () => {
      activeMonth = -1;
      renderMonthTabs();
      renderGrid();
    });
    monthTabs.appendChild(allBtn);

    MONTH_SHORT.forEach((m, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `month-tab ${activeMonth === idx ? "active" : ""}`;
      btn.textContent = m;
      btn.addEventListener("click", () => {
        activeMonth = idx;
        renderMonthTabs();
        renderGrid();
      });
      monthTabs.appendChild(btn);
    });
  }

  function renderGrid() {
    const q = searchQuery.trim().toLowerCase();
    const filtered = ALL_DAYS.filter((item) => {
      const matchMonth = q ? true : activeMonth === -1 ? true : item.month === activeMonth;
      const matchQuery = !q ||
        item.name.toLowerCase().includes(q) ||
        item.shortDate.toLowerCase().includes(q) ||
        item.fullDate.toLowerCase().includes(q);
      return matchMonth && matchQuery;
    });

    if (q) {
      nickCountInfo.textContent = `Found ${filtered.length} matching nickname${filtered.length === 1 ? "" : "s"} for "${searchQuery}"`;
    } else if (activeMonth === -1) {
      nickCountInfo.textContent = `Showing all 365 adorable nicknames for 2027 ✨`;
    } else {
      nickCountInfo.textContent = `Showing ${filtered.length} nicknames in ${MONTHS[activeMonth]} 2027`;
    }

    nicknamesGrid.innerHTML = "";
    if (filtered.length === 0) {
      const empty = document.createElement("p");
      empty.style.gridColumn = "1 / -1";
      empty.style.textAlign = "center";
      empty.style.padding = "20px";
      empty.textContent = "No nickname matched that search — try 'Yashna', 'Boo Boo', 'Laddu', or 'Cupcake'! 💕";
      nicknamesGrid.appendChild(empty);
      return;
    }

    const frag = document.createDocumentFragment();
    filtered.forEach((item) => {
      const card = document.createElement("button");
      card.type = "button";
      const classes = ["nick-card"];
      if (item.index === 0) classes.push("is-jan1");
      if (item.index === currentDayIdx) classes.push("is-selected");
      card.className = classes.join(" ");
      card.innerHTML = `
        ${item.index === 0 ? '<span class="nick-card-badge" title="New Year Day!">👑</span>' : ""}
        <div class="nick-card-date">${item.shortDate}</div>
        <div class="nick-card-name">${item.name}</div>
      `;
      card.addEventListener("click", () => {
        renderSpotlight(item.index);
        openNickModal(item);
      });
      frag.appendChild(card);
    });
    nicknamesGrid.appendChild(frag);
  }

  document.getElementById("prev-day-btn").addEventListener("click", () => renderSpotlight(currentDayIdx - 1));
  document.getElementById("next-day-btn").addEventListener("click", () => renderSpotlight(currentDayIdx + 1));
  document.getElementById("jan1-btn").addEventListener("click", () => {
    renderSpotlight(0);
    spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.45, 28, ["#ffe082", "#ff8ab4"]);
  });
  document.getElementById("random-day-btn").addEventListener("click", () => {
    const r = Math.floor(Math.random() * ALL_DAYS.length);
    renderSpotlight(r);
    spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.45, 26, ["#ff8ab4", "#ffd55d", "#ffc2dc"]);
  });

  nickSearch.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderGrid();
  });

  renderSpotlight(currentDayIdx);
  renderMonthTabs();
  renderGrid();

  // ---- Nickname Modal ----
  const nickModal = document.getElementById("nick-modal");
  const modalDayPill = document.getElementById("modal-day-pill");
  const modalDate = document.getElementById("modal-date");
  const modalNickname = document.getElementById("modal-nickname");
  const modalNote = document.getElementById("modal-note");

  function openNickModal(item) {
    modalDayPill.textContent = `Day ${item.dayNumber} of 365`;
    modalDate.textContent = item.fullDate;
    modalNickname.textContent = item.name;
    modalNote.textContent = item.note;
    nickModal.classList.remove("hidden");
    spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.45, 30, ["#ff8ab4", "#ffe082"]);
  }

  function closeNickModal() {
    nickModal.classList.add("hidden");
  }

  document.getElementById("modal-close").addEventListener("click", closeNickModal);
  document.getElementById("modal-backdrop").addEventListener("click", closeNickModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeNickModal();
  });

  // ---- Photo Frames (loads photos/photo1.jpg..photo6.jpg or cute preview picker) ----
  document.querySelectorAll(".polaroid").forEach((polaroid) => {
    const inner = polaroid.querySelector(".photo-frame-inner");
    const img = polaroid.querySelector(".user-photo");
    const input = polaroid.querySelector(".photo-input");
    if (!inner || !img) return;

    const markEmpty = () => inner.classList.add("is-empty");
    const markFilled = () => inner.classList.remove("is-empty");

    img.addEventListener("error", markEmpty);
    img.addEventListener("load", markFilled);
    if (img.complete && img.naturalWidth === 0) markEmpty();

    if (input) {
      input.addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          img.src = ev.target.result;
          markFilled();
          spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.4, 24, ["#ff8ab4", "#ffe082"]);
        };
        reader.readAsDataURL(file);
      });
    }
  });

  // ---- Secret Surprise Gift Unwrap ----
  const giftClosed = document.getElementById("gift-closed");
  const giftOpened = document.getElementById("gift-opened");
  const unwrapBtn = document.getElementById("unwrap-btn");

  function openGift() {
    giftClosed.classList.add("hidden");
    giftOpened.classList.remove("hidden");
    playCelebrationChord();
    const rect = giftOpened.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = Math.max(180, rect.top + 120);
    spawnBurst(cx, cy, 90, ["#ffe580", "#f5c147", "#ff79a8", "#ffc2dc", "#ffffff"]);
    setTimeout(() => spawnBurst(cx - 120, cy + 40, 45, ["#ffe580", "#ff9ec2"]), 220);
    setTimeout(() => spawnBurst(cx + 120, cy + 40, 45, ["#ffe580", "#ffc2dc"]), 360);
  }

  unwrapBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    openGift();
  });
  giftClosed.addEventListener("click", openGift);
  giftClosed.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openGift();
    }
  });

  // ---- Copy Credentials & Password Visibility ----
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(value);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = value;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      const prev = btn.textContent;
      btn.textContent = "Copied! ✓";
      btn.classList.add("copied");
      setTimeout(() => {
        btn.textContent = prev;
        btn.classList.remove("copied");
      }, 1800);
    });
  });

  const pwEl = document.getElementById("cred-pw");
  const pwToggle = document.getElementById("pw-toggle");
  const actualPw = pwEl.textContent;
  let pwVisible = true;
  pwToggle.addEventListener("click", () => {
    pwVisible = !pwVisible;
    pwEl.textContent = pwVisible ? actualPw : "•".repeat(actualPw.length);
    pwToggle.textContent = pwVisible ? "🙈" : "👁️";
    pwToggle.setAttribute("aria-label", pwVisible ? "Hide password" : "Show password");
  });
})();
