/* =========================================
   HAPPY BIRTHDAY UNDIRR - PERSONALISED JS
   ========================================= */

(function () {
  "use strict";

  // -----------------------------------------
  // 1. WEB AUDIO SYNTHESIZER (OFF by default)
  // -----------------------------------------
  const AudioManager = {
    enabled: false,
    ctx: null,

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume();
      }
    },

    toggle() {
      this.enabled = !this.enabled;
      if (this.enabled) {
        this.init();
        this.playPop();
      }
      return this.enabled;
    },

    playTone(freq, duration, type = "sine", volume = 0.13, delay = 0) {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    },

    playClick() {
      this.playTone(580, 0.08, "triangle", 0.12);
    },

    playPop() {
      this.playTone(420, 0.08, "sine", 0.12, 0);
      this.playTone(680, 0.1, "sine", 0.12, 0.05);
    },

    playWrong() {
      this.playTone(220, 0.16, "sawtooth", 0.09, 0);
      this.playTone(165, 0.22, "sawtooth", 0.09, 0.12);
    },

    playCricket() {
      this.playTone(520, 0.07, "square", 0.07, 0);
      this.playTone(780, 0.14, "triangle", 0.12, 0.08);
    },

    playSpell() {
      const notes = [523, 659, 784, 987, 1174];
      notes.forEach((n, i) => this.playTone(n, 0.12, "sine", 0.09, i * 0.05));
    },

    playRoast() {
      const notes = [330, 294, 262, 196];
      notes.forEach((n, i) => this.playTone(n, 0.11, "square", 0.07, i * 0.07));
    },

    playConfetti() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => this.playTone(n, 0.16, "triangle", 0.12, i * 0.06));
    },

    playBirthdayCheer() {
      const melody = [
        [523.25, 0],
        [523.25, 0.16],
        [587.33, 0.32],
        [523.25, 0.52],
        [698.46, 0.72],
        [659.25, 0.94],
      ];
      melody.forEach(([freq, delay]) => this.playTone(freq, 0.18, "triangle", 0.14, delay));
    },
  };

  // -----------------------------------------
  // 2. CONFETTI CANVAS ENGINE (Sprite-cached)
  // -----------------------------------------
  const ConfettiEngine = {
    canvas: document.getElementById("confetti-canvas"),
    ctx: null,
    heartSprite: null,
    particles: [],
    rafId: null,
    maxParticles: 140,
    colors: ["#ff3e8a", "#9d4edd", "#ffd166", "#06d6a0", "#ff85b3", "#ffffff"],

    init() {
      this.ctx = this.canvas.getContext("2d");
      this.buildHeartSprite();
      this.resize();
      window.addEventListener("resize", () => this.resize(), { passive: true });
    },

    buildHeartSprite() {
      const sprite = document.createElement("canvas");
      sprite.width = 32;
      sprite.height = 32;
      const sctx = sprite.getContext("2d");
      sctx.font = "22px sans-serif";
      sctx.textAlign = "center";
      sctx.textBaseline = "middle";
      sctx.fillText("💖", 16, 16);
      this.heartSprite = sprite;
    },

    resize() {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    },

    burst(count = 65, heartsOnly = false) {
      const allowed = Math.min(count, Math.max(0, this.maxParticles - this.particles.length));
      if (allowed <= 0) return;

      const originX = this.canvas.width / 2;
      const originY = this.canvas.height * 0.45;
      for (let i = 0; i < allowed; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 4 + Math.random() * 8.5;
        this.particles.push({
          x: originX + (Math.random() - 0.5) * 110,
          y: originY + (Math.random() - 0.5) * 50,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 4,
          size: 7 + Math.random() * 7,
          color: this.colors[Math.floor(Math.random() * this.colors.length)],
          rotRad: Math.random() * Math.PI * 2,
          rotSpeedRad: (Math.random() - 0.5) * 0.2,
          gravity: 0.25,
          alpha: 1,
          isHeart: heartsOnly || Math.random() < 0.2,
        });
      }
      if (!this.rafId) this.animate();
    },

    animate() {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      const next = [];
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.99;
        p.rotRad += p.rotSpeedRad;
        p.alpha -= 0.01;
        if (p.alpha <= 0.03 || p.y >= this.canvas.height + 40) continue;
        next.push(p);

        this.ctx.save();
        this.ctx.globalAlpha = p.alpha;
        this.ctx.translate(p.x, p.y);
        this.ctx.rotate(p.rotRad);
        if (p.isHeart && this.heartSprite) {
          const drawSize = p.size * 1.9;
          this.ctx.drawImage(this.heartSprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
        } else {
          this.ctx.fillStyle = p.color;
          this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        }
        this.ctx.restore();
      }
      this.particles = next;
      if (this.particles.length > 0) {
        this.rafId = requestAnimationFrame(() => this.animate());
      } else {
        this.rafId = null;
      }
    },
  };

  // -----------------------------------------
  // 3. PROGRESS TRACKER
  // -----------------------------------------
  const ProgressTracker = {
    milestones: new Set(["entered"]),
    weights: {
      entered: 10,
      hero: 10,
      cricket: 10,
      kitkat: 10,
      runaway: 15,
      hogwarts: 10,
      roast: 10,
      compliment: 10,
      cake: 10,
      final: 5,
    },
    bar: document.getElementById("hud-progress-bar"),
    label: document.getElementById("progress-percent"),

    complete(key) {
      if (!this.weights[key] || this.milestones.has(key)) return;
      this.milestones.add(key);
      let total = 0;
      this.milestones.forEach((m) => {
        total += this.weights[m] || 0;
      });
      const pct = Math.min(100, total);
      this.bar.style.width = `${pct}%`;
      this.label.textContent = `${pct}% COMPLETED`;
    },
  };

  // -----------------------------------------
  // 4. SCREEN SHAKE & TAP SPARKLES
  // -----------------------------------------
  function triggerScreenShake() {
    const target = document.getElementById("main-content") || document.body;
    target.classList.remove("shake-screen");
    void target.offsetWidth;
    target.classList.add("shake-screen");
    setTimeout(() => target.classList.remove("shake-screen"), 480);
  }

  function spawnTapSparkle(x, y) {
    const emojis = ["✨", "💖", "⭐", "🏏", "🍫", "⚡"];
    const el = document.createElement("span");
    el.className = "tap-sparkle";
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.setProperty("--dx", `${(Math.random() - 0.5) * 56}px`);
    el.style.setProperty("--dy", `${-24 - Math.random() * 38}px`);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 750);
  }

  // -----------------------------------------
  // 5. FLOATING BACKGROUND EMOJIS
  // -----------------------------------------
  function initFloatingBackground() {
    const container = document.getElementById("floating-bg");
    const icons = ["💗", "😂", "🏏", "🍫", "⭐", "⚡", "🎂", "✨"];
    for (let i = 0; i < icons.length; i++) {
      const span = document.createElement("span");
      span.className = "float-emoji";
      span.textContent = icons[i];
      span.style.left = `${(i * 12 + 4) % 94}%`;
      span.style.animationDuration = `${11 + Math.random() * 8}s`;
      span.style.animationDelay = `${-Math.random() * 12}s`;
      span.style.fontSize = `${1.15 + Math.random() * 0.65}rem`;
      container.appendChild(span);
    }
  }

  // -----------------------------------------
  // 6. FAKE NOTIFICATIONS (TOASTS)
  // -----------------------------------------
  const ToastManager = {
    container: document.getElementById("toast-container"),
    messages: [
      "🚨 Undirr has been reported for excessive drama.",
      "🏏 Dhoni is disappointed in your running speed.",
      "🍫 KitKat supply has been exhausted.",
      "⚡ Hogwarts has sent another warning.",
      "💭 Someone is thinking about you. Unfortunately, it's this website.",
    ],
    idx: 0,

    show(customText) {
      const text = customText || this.messages[this.idx++ % this.messages.length];
      const item = document.createElement("div");
      item.className = "toast-item";
      item.textContent = text;
      this.container.appendChild(item);
      setTimeout(() => {
        item.style.opacity = "0";
        item.style.transition = "opacity 0.3s ease";
        setTimeout(() => item.remove(), 300);
      }, 3600);
    },
  };

  // -----------------------------------------
  // 7. ANNOYING POPUP ATTACK SYSTEM
  // -----------------------------------------
  const PopupManager = {
    modal: document.getElementById("prank-popup"),
    emojiEl: document.getElementById("prank-popup-emoji"),
    titleEl: document.getElementById("prank-popup-title"),
    bodyEl: document.getElementById("prank-popup-body"),
    closeBtn: document.getElementById("prank-popup-close"),
    lastShownAt: 0,
    chainCount: 0,

    popups: [
      { emoji: "👀", title: "UNDIRR, ARE YOU STILL HERE?", body: "Your dedication to getting roasted is truly Olympic-level.", btn: "SHUT UP." },
      { emoji: "📢", title: "WE NEED TO TALK ABOUT YOUR ATTITUDE.", body: "Sources confirm it has not improved since last year.", btn: "OKAY MOM." },
      { emoji: "🗞️", title: "BREAKING NEWS: YOU ARE STILL ANNOYING.", body: "Experts confirm this condition is permanent.", btn: "I HATE THIS WEBSITE." },
      { emoji: "🏏", title: "DHONI HAS REQUESTED A BREAK FROM YOUR DRAMA.", body: "Even Captain Cool needs a timeout after reading your group chat messages.", btn: "FINE." },
      { emoji: "🍫", title: "KITKAT HAS FILED A COMPLAINT.", body: "Reason: Undirr refuses to share a single finger of chocolate.", btn: "CONTINUE MY SUFFERING." },
      { emoji: "⚡", title: "HOGWARTS IS RECONSIDERING YOUR ADMISSION.", body: "The Sorting Hat asked for hazard pay.", btn: "OKAY MOM." },
      { emoji: "🏃‍♀️", title: "YOUR RUNNING SPEED HAS BEEN DISQUALIFIED.", body: "Suspiciously fast when escaping responsibility, slow everywhere else.", btn: "SHUT UP." },
      { emoji: "🎂", title: "YOUR BIRTHDAY IS APPROVED. YOUR PERSONALITY IS NOT.", body: "Please contact support for a software update.", btn: "CONTINUE MY SUFFERING." },
    ],

    openCustom({ emoji, title, body, btn }) {
      this.emojiEl.textContent = emoji;
      this.titleEl.textContent = title;
      this.bodyEl.textContent = body;
      this.closeBtn.textContent = btn;
      this.modal.classList.remove("hidden");
      AudioManager.playWrong();
      this.lastShownAt = Date.now();
    },

    openRandom(force = false) {
      if (!force && Date.now() - this.lastShownAt < 14000) return;
      if (!this.modal.classList.contains("hidden")) return;
      const item = this.popups[Math.floor(Math.random() * this.popups.length)];
      this.openCustom(item);
    },

    init() {
      this.closeBtn.addEventListener("click", () => {
        AudioManager.playClick();
        this.modal.classList.add("hidden");
        if (this.chainCount === 0 && Math.random() < 0.35) {
          this.chainCount = 1;
          setTimeout(() => {
            const item = this.popups[Math.floor(Math.random() * this.popups.length)];
            this.openCustom(item);
          }, 250);
        } else {
          this.chainCount = 0;
        }
      });
    },
  };

  // -----------------------------------------
  // 8. WELCOME PRANK OVERLAY
  // -----------------------------------------
  function initWelcomePrank() {
    const overlay = document.getElementById("welcome-overlay");
    const loaderArea = document.getElementById("loader-area");
    const progressBar = document.getElementById("welcome-progress-bar");
    const statusMsg = document.getElementById("welcome-status-msg");
    const welcomePopup = document.getElementById("welcome-popup");
    const enterBtn = document.getElementById("enter-site-btn");
    const topHud = document.getElementById("top-hud");
    const mainContent = document.getElementById("main-content");

    const steps = [
      { pct: 12, msg: "Preparing your birthday celebration..." },
      { pct: 25, msg: "Checking your cricket knowledge... Dhoni approved." },
      { pct: 38, msg: "Searching for your maturity... NOT FOUND." },
      { pct: 52, msg: "Detecting chocolate addiction... KITKAT LEVEL: DANGEROUS." },
      { pct: 65, msg: "Checking running speed... Buffering..." },
      { pct: 78, msg: "Searching for Hogwarts records... Suspicious activity detected." },
      { pct: 90, msg: "Downloading common sense... Connection failed." },
      { pct: 100, msg: "Even the server is getting annoyed." },
    ];

    let stepIndex = 0;
    const timer = setInterval(() => {
      if (stepIndex < steps.length) {
        progressBar.style.width = `${steps[stepIndex].pct}%`;
        statusMsg.textContent = steps[stepIndex].msg;
        stepIndex++;
      } else {
        clearInterval(timer);
        setTimeout(() => {
          loaderArea.classList.add("hidden");
          welcomePopup.classList.remove("hidden");
        }, 420);
      }
    }, 780);

    enterBtn.addEventListener("click", () => {
      overlay.classList.add("hidden");
      topHud.classList.remove("hidden");
      mainContent.classList.remove("hidden");
      window.dispatchEvent(new Event("resize"));
      ConfettiEngine.burst(60);
      setTimeout(() => ToastManager.show("🚨 Undirr has entered the chaos zone."), 1800);
    });
  }

  // -----------------------------------------
  // 9. MAIN HERO BUTTONS
  // -----------------------------------------
  function initHeroButtons() {
    const btnGirl = document.getElementById("btn-birthday-girl");
    const btnAngel = document.getElementById("btn-angel");
    const responseBox = document.getElementById("hero-response");

    btnGirl.addEventListener("click", () => {
      AudioManager.playConfetti();
      ConfettiEngine.burst(80);
      responseBox.classList.remove("hidden");
      responseBox.textContent = "👑 BOW DOWN EVERYONE! The Birthday Queen (and full-time menace) has arrived!";
      ProgressTracker.complete("hero");
    });

    btnAngel.addEventListener("click", () => {
      AudioManager.playWrong();
      triggerScreenShake();
      responseBox.classList.remove("hidden");
      responseBox.textContent = "ANGEL? GIRL, EVEN HOGWARTS CAN'T CONFIRM THAT.";
      ProgressTracker.complete("hero");

      setTimeout(() => {
        PopupManager.openCustom({
          emoji: "😇❌",
          title: "FACT-CHECK ALERT!",
          body: "We asked CSK fans and Hogwarts professors if Undirr is an angel. Everyone laughed.",
          btn: "I HATE THIS WEBSITE.",
        });
      }, 420);
    });
  }

  // -----------------------------------------
  // 10. DHONI & CRICKET CORNER
  // -----------------------------------------
  function initCricketCorner() {
    const commentaryBtn = document.getElementById("commentary-btn");
    const dhoniBtn = document.getElementById("dhoni-btn");
    const output = document.getElementById("cricket-output");

    const commentaries = [
      "🎙️ And here comes Undirr! She's approaching the cake... OH NO! She dropped her maturity again!",
      "🎙️ Dhoni finishes matches. Undirr finishes everyone's patience!",
      "🎙️ What a delivery! Undirr has been bowled by basic common sense!",
      "🎙️ The crowd goes silent as Undirr attempts to make a sensible decision!",
      "🎙️ She is running between the wickets faster than she runs away from responsibility!",
      "🎙️ The umpire has declared her permanently OUT of common sense!",
      "🎙️ Massive appeal from the Chennai Headaches XI — Undirr is guilty of excessive drama!",
    ];

    const dhoniReactions = [
      "🧤 Fictional Captain's Take: Dhoni would remain calm. Even he cannot explain your behaviour.",
      "🧤 Fictional Captain's Take: Captain Cool has requested a timeout after dealing with you.",
      "🧤 Fictional Captain's Take: Your helicopter shot is missing. Your helicopter itself is missing.",
      "🧤 Fictional Captain's Take: Lightning-fast stumping behind the stumps, yet Undirr still misses the point.",
    ];

    let commIdx = 0;
    let dhoniIdx = 0;

    commentaryBtn.addEventListener("click", () => {
      AudioManager.playCricket();
      output.classList.remove("hidden");
      output.textContent = commentaries[commIdx++ % commentaries.length];
      ProgressTracker.complete("cricket");
    });

    dhoniBtn.addEventListener("click", () => {
      AudioManager.playPop();
      output.classList.remove("hidden");
      output.textContent = dhoniReactions[dhoniIdx++ % dhoniReactions.length];
      ProgressTracker.complete("cricket");
    });
  }

  // -----------------------------------------
  // 11. KITKAT CHOCOLATE ZONE
  // -----------------------------------------
  function initKitKatZone() {
    const heroBar = document.getElementById("kitkat-hero-bar");
    const claimBtn = document.getElementById("claim-kitkat-btn");
    const rewardBox = document.getElementById("kitkat-reward-box");
    const miniBars = document.querySelectorAll(".mini-kitkat");
    const counterEl = document.getElementById("kitkat-counter");
    const fiveMsg = document.getElementById("kitkat-five-msg");

    const rewardMessages = [
      "Congratulations! Your KitKat has been eaten by the developer. 😋",
      "KitKat called. They want a break from your drama.",
      "Your chocolate addiction has reached legendary status.",
      "Warning: Do not disturb Undirr while eating chocolate.",
      "You deserve a break. Unfortunately, this website doesn't.",
    ];

    let claimClicks = 0;
    let collected = 0;

    claimBtn.addEventListener("click", () => {
      heroBar.classList.add("opened");
      AudioManager.playWrong();
      rewardBox.classList.remove("hidden");
      const msg = rewardMessages[claimClicks % rewardMessages.length];
      claimClicks++;
      rewardBox.innerHTML = `<h3>🍫 WRAPPER OPENED!</h3><p>${msg}</p>`;
      ProgressTracker.complete("kitkat");
    });

    miniBars.forEach((bar) => {
      bar.addEventListener("click", () => {
        if (bar.classList.contains("collected")) return;
        bar.classList.add("collected");
        bar.textContent = "✅";
        collected++;
        counterEl.textContent = `Collected: ${collected} / 5`;
        AudioManager.playPop();
        ProgressTracker.complete("kitkat");

        if (collected === 5) {
          AudioManager.playConfetti();
          ConfettiEngine.burst(65);
          fiveMsg.classList.remove("hidden");
        }
      });
    });
  }

  // -----------------------------------------
  // 12. RUNAWAY BUTTON CHALLENGE (GPU translate3d)
  // -----------------------------------------
  function initRunawayChallenge() {
    const arena = document.getElementById("runaway-arena");
    const btn = document.getElementById("runaway-btn");
    const tauntEl = document.getElementById("runaway-taunt");
    const attemptsEl = document.getElementById("runaway-attempts");
    const successBox = document.getElementById("runaway-success");

    const labels = [
      "TOO SLOW!",
      "CATCH ME, ATHLETE!",
      "EVEN DHONI IS FASTER.",
      "NOT TODAY, UNDIRR.",
      "HAHAHAHA!",
      "YOU CALL THAT RUNNING?",
      "TRY AGAIN, OLYMPIC HOPE.",
    ];

    const taunts = [
      "You're an athlete, right? Prove it.",
      "Even a tortoise would have caught this button by now.",
      "Your running speed has been officially questioned.",
      "Dhoni would have caught this by now.",
    ];

    let attempts = 0;
    let catchable = false;
    let caught = false;
    let curX = 0;
    let curY = 0;
    const MAX_EVADES = 7;

    function centerButton() {
      const arenaW = arena.clientWidth;
      const arenaH = arena.clientHeight;
      const btnW = btn.offsetWidth;
      const btnH = btn.offsetHeight;
      curX = Math.max(12, Math.round((arenaW - btnW) / 2));
      curY = Math.max(12, Math.round((arenaH - btnH) / 2));
      btn.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
    }

    centerButton();
    window.addEventListener("resize", () => {
      if (attempts === 0) centerButton();
    }, { passive: true });

    function moveButton(oppositeSide = false) {
      if (caught || catchable) return;
      attempts++;
      attemptsEl.textContent = `Failed attempts: ${attempts}`;
      AudioManager.playWrong();

      if (attempts >= MAX_EVADES) {
        catchable = true;
        btn.classList.add("catchable");
        btn.textContent = "OKAY FINE, CATCH ME 🙄";
        tauntEl.textContent = "The button got exhausted watching you sprint. Tap it now!";
        const maxX = Math.max(12, arena.clientWidth - btn.offsetWidth - 12);
        curX = Math.min(curX, maxX);
        btn.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
        return;
      }

      btn.textContent = labels[(attempts - 1) % labels.length];
      tauntEl.textContent = taunts[attempts % taunts.length];

      const arenaW = arena.clientWidth;
      const arenaH = arena.clientHeight;
      const btnW = btn.offsetWidth;
      const btnH = btn.offsetHeight;
      const pad = 12;
      const maxX = Math.max(pad, arenaW - btnW - pad);
      const maxY = Math.max(pad, arenaH - btnH - pad);

      let nextX;
      let nextY;

      if (oppositeSide) {
        nextX = curX > arenaW / 2 ? pad + Math.random() * Math.min(40, maxX - pad) : maxX - Math.random() * Math.min(40, maxX - pad);
        nextY = pad + Math.random() * Math.max(0, maxY - pad);
      } else {
        nextX = pad + Math.random() * Math.max(0, maxX - pad);
        nextY = pad + Math.random() * Math.max(0, maxY - pad);
      }

      curX = Math.round(Math.max(pad, Math.min(maxX, nextX)));
      curY = Math.round(Math.max(pad, Math.min(maxY, nextY)));
      btn.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
    }

    btn.addEventListener("mouseenter", () => {
      if (!catchable && !caught) moveButton(attempts % 3 === 0);
    });

    btn.addEventListener(
      "touchstart",
      (e) => {
        if (!catchable && !caught) {
          e.preventDefault();
          moveButton(attempts % 2 === 0);
        }
      },
      { passive: false }
    );

    btn.addEventListener("click", () => {
      if (!catchable && !caught) {
        moveButton(true);
        return;
      }
      if (caught) return;

      caught = true;
      AudioManager.playConfetti();
      ConfettiEngine.burst(110);
      btn.textContent = "CAUGHT! 🎁";
      btn.disabled = true;
      successBox.classList.remove("hidden");
      ProgressTracker.complete("runaway");
    });
  }

  // -----------------------------------------
  // 13. HOGWARTS ADMISSION LETTER
  // -----------------------------------------
  function initHogwartsLetter() {
    const openBtn = document.getElementById("open-letter-btn");
    const envelopeBox = document.getElementById("envelope-box");
    const parchment = document.getElementById("parchment-letter");
    const houseBtns = document.querySelectorAll(".house-btn");
    const sortRandomBtn = document.getElementById("sort-random-btn");
    const sortingResult = document.getElementById("sorting-result");
    const castSpellBtn = document.getElementById("cast-spell-btn");
    const spellResult = document.getElementById("spell-result");

    const houses = {
      gryffindor: "🦁 GRYFFINDOR: Brave enough to annoy everyone without fear.",
      slytherin: "🐍 SLYTHERIN: Ambitious, dramatic and probably planning something suspicious.",
      ravenclaw: "🦅 RAVENCLAW: Intelligent... according to your own imagination.",
      hufflepuff: "🦡 HUFFLEPUFF: Kind-hearted, but still a professional headache.",
    };

    const jokeSpells = [
      "✨ Annoyus Maximus — Fictional spell that makes everyone around Undirr lose patience.",
      "🍫 Chocolatus Accio — Fictional spell that summons KitKat from anywhere.",
      "🎭 Dramaticus Foreverus — Fictional spell that increases drama by 500%.",
      "🧠 Maturityus Missingus — Fictional spell explaining her current condition.",
      "🏃 Runawayus Buttonus — Fictional spell that makes buttons escape from her.",
      "🏏 Helicopterus Whiffus — Fictional spell that misses every sensible decision.",
    ];

    let spellIdx = 0;

    openBtn.addEventListener("click", () => {
      AudioManager.playSpell();
      envelopeBox.classList.add("hidden");
      parchment.classList.remove("hidden");
      ProgressTracker.complete("hogwarts");
    });

    function showHouse(key) {
      AudioManager.playSpell();
      sortingResult.classList.remove("hidden");
      sortingResult.textContent = houses[key];
      ProgressTracker.complete("hogwarts");
    }

    houseBtns.forEach((btn) => {
      btn.addEventListener("click", () => showHouse(btn.dataset.house));
    });

    sortRandomBtn.addEventListener("click", () => {
      const keys = Object.keys(houses);
      const randomKey = keys[Math.floor(Math.random() * keys.length)];
      showHouse(randomKey);
    });

    castSpellBtn.addEventListener("click", () => {
      AudioManager.playSpell();
      spellResult.classList.remove("hidden");
      spellResult.textContent = jokeSpells[spellIdx++ % jokeSpells.length];
      ProgressTracker.complete("hogwarts");
    });
  }

  // -----------------------------------------
  // 14. PERSONAL ROAST GENERATOR (30+ unique roasts)
  // -----------------------------------------
  function initRoastMachine() {
    const roasts = [
      { emoji: "🤕", text: "You're not getting older. You're becoming a bigger headache." },
      { emoji: "💻", text: "Your brain has too many tabs open and none of them are responding." },
      { emoji: "💸", text: "If drama were money, you'd be a billionaire." },
      { emoji: "📱", text: "You're the human version of 99+ notifications." },
      { emoji: "🏖️", text: "Your common sense is currently on vacation." },
      { emoji: "🏏", text: "Dhoni can finish a match, but nobody can finish your drama." },
      { emoji: "🍫", text: "Your KitKat consumption needs a government investigation." },
      { emoji: "🏃‍♀️", text: "You run fast, but your responsibilities are still catching you." },
      { emoji: "🎩", text: "Even the Sorting Hat needs extra time to understand you." },
      { emoji: "🦉", text: "Hogwarts rejected your maturity application." },
      { emoji: "🔄", text: "You don't need a birthday cake. You need a software update." },
      { emoji: "🪫", text: "Your brain runs on 1% battery and refuses to charge." },
      { emoji: "🧠", text: "If overthinking were a profession, you'd own the company." },
      { emoji: "🕊️", text: "You bring peace to a room... when you leave it." },
      { emoji: "⌨️", text: "Even autocorrect has given up on you." },
      { emoji: "🌪️", text: "You're proof that chaos can walk and talk." },
      { emoji: "🏆", text: "Your talent for irritating people deserves an Olympic gold medal." },
      { emoji: "📚", text: "You are not difficult. You're an entire final-year engineering project." },
      { emoji: "⏳", text: "Your patience is shorter than your attention span." },
      { emoji: "🍔", text: "You have two moods: hungry for KitKat and unnecessarily dramatic." },
      { emoji: "💛", text: "Even CSK fans have more chill in a final-over thriller than you." },
      { emoji: "👟", text: "You sprint faster toward chocolate than toward good decisions." },
      { emoji: "⚡", text: "Your Patronus is probably a dramatic sigh." },
      { emoji: "📶", text: "Your decision-making skills have weaker signal than basement Wi-Fi." },
      { emoji: "🚨", text: "You're the reason group chats have a mute button." },
      { emoji: "💅", text: "You act like the main character even when nobody asked for a sequel." },
      { emoji: "⏰", text: "Your definition of '5 minutes away' should be studied by NASA." },
      { emoji: "🤡", text: "You don't jump to conclusions, you pole-vault over logic." },
      { emoji: "🍿", text: "Every conversation with you comes with free emotional damage." },
      { emoji: "🔮", text: "Your vibe is 50% sunshine and 50% pure menace." },
      { emoji: "🧤", text: "Dhoni's stumping speed is 0.08 seconds. Your reply speed when caught lying: 0.00 seconds." },
    ];

    const btn = document.getElementById("roast-btn");
    const screen = document.getElementById("roast-screen");
    const emojiEl = document.getElementById("roast-emoji");
    const textEl = document.getElementById("roast-text");
    const counterEl = document.getElementById("roast-counter");

    let deck = [];
    let lastText = "";
    let count = 0;

    function nextRoast() {
      if (deck.length === 0) {
        deck = [...roasts].sort(() => Math.random() - 0.5);
        if (deck[0].text === lastText && deck.length > 1) {
          deck.push(deck.shift());
        }
      }
      const item = deck.shift();
      lastText = item.text;
      return item;
    }

    btn.addEventListener("click", () => {
      const roast = nextRoast();
      count++;
      emojiEl.textContent = roast.emoji;
      textEl.textContent = roast.text;
      counterEl.textContent = `Roasts served: ${count}`;

      screen.classList.remove("roast-pop");
      void screen.offsetWidth;
      screen.classList.add("roast-pop");

      AudioManager.playRoast();
      if (count % 3 === 0) triggerScreenShake();
      if (count === 4) setTimeout(() => ToastManager.show("🔥 Roast Machine overheating from Undirr's chaos!"), 500);
      if (count === 5) setTimeout(() => PopupManager.openRandom(), 600);
      ProgressTracker.complete("roast");
    });
  }

  // -----------------------------------------
  // 15. FAKE COMPLIMENT GENERATOR
  // -----------------------------------------
  function initComplimentGenerator() {
    const fakeCompliments = [
      "You're almost as smart as you think you are. 🙂",
      "Your face is... definitely recognisable. 👀",
      "You have a unique personality. Nobody else wants it. 💀",
      "Even the Sorting Hat is confused by you. ⚡",
    ];
    const sweetCompliment = "Jokes aside, you're genuinely one of the most special people in my life. ❤️";

    const btn = document.getElementById("compliment-btn");
    const box = document.getElementById("compliment-box");
    const textEl = document.getElementById("compliment-text");
    let clicks = 0;

    btn.addEventListener("click", () => {
      clicks++;
      if (clicks <= fakeCompliments.length) {
        AudioManager.playWrong();
        box.classList.remove("sweet");
        textEl.textContent = fakeCompliments[clicks - 1];
      } else {
        AudioManager.playConfetti();
        ConfettiEngine.burst(60, true);
        box.classList.add("sweet");
        textEl.textContent = sweetCompliment;
        btn.textContent = "OKAY, THAT WAS ACTUALLY SWEET 🥹";
        ProgressTracker.complete("compliment");
      }
    });
  }

  // -----------------------------------------
  // 16. INTERACTIVE BIRTHDAY CAKE
  // -----------------------------------------
  function initBirthdayCake() {
    const cake = document.getElementById("interactive-cake");
    const blowBtn = document.getElementById("blow-candles-btn");
    const resultBox = document.getElementById("cake-result");
    let blownOut = false;

    function toggleCandles() {
      if (!blownOut) {
        blownOut = true;
        cake.classList.add("blown-out");
        cake.setAttribute("aria-label", "Birthday cake with blown-out candles. Tap to relight.");
        blowBtn.textContent = "RELIGHT CANDLES 🕯️";
        resultBox.classList.remove("hidden");
        AudioManager.playBirthdayCheer();
        ConfettiEngine.burst(85);
        ProgressTracker.complete("cake");
      } else {
        blownOut = false;
        cake.classList.remove("blown-out");
        cake.setAttribute("aria-label", "Birthday cake with lit candles. Tap to blow them out.");
        blowBtn.textContent = "BLOW OUT CANDLES 🌬️";
        resultBox.classList.add("hidden");
        AudioManager.playPop();
      }
    }

    cake.addEventListener("click", toggleCandles);
    cake.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleCandles();
      }
    });
    blowBtn.addEventListener("click", toggleCandles);
  }

  // -----------------------------------------
  // 17. FINAL BIRTHDAY SURPRISE
  // -----------------------------------------
  function initFinalSurprise() {
    const btn = document.getElementById("final-surprise-btn");
    const box = document.getElementById("final-surprise-box");

    btn.addEventListener("click", () => {
      AudioManager.playBirthdayCheer();
      ConfettiEngine.burst(110, true);
      setTimeout(() => ConfettiEngine.burst(70), 350);
      box.classList.remove("hidden");
      btn.textContent = "HAPPY BIRTHDAY UNDIRR! 💖";
      ProgressTracker.complete("final");
    });
  }

  // -----------------------------------------
  // 18. INITIALIZE EVERYTHING
  // -----------------------------------------
  document.addEventListener("DOMContentLoaded", () => {
    ConfettiEngine.init();
    initFloatingBackground();
    PopupManager.init();
    initWelcomePrank();
    initHeroButtons();
    initCricketCorner();
    initKitKatZone();
    initRunawayChallenge();
    initHogwartsLetter();
    initRoastMachine();
    initComplimentGenerator();
    initBirthdayCake();
    initFinalSurprise();

    const soundBtn = document.getElementById("sound-toggle-btn");
    const soundIcon = document.getElementById("sound-icon");
    const soundText = document.getElementById("sound-text");
    soundBtn.addEventListener("click", () => {
      const isOn = AudioManager.toggle();
      soundBtn.setAttribute("aria-pressed", String(isOn));
      soundIcon.textContent = isOn ? "🔊" : "🔇";
      soundText.textContent = isOn ? "ON" : "OFF";
    });

    document.addEventListener("pointerdown", (e) => {
      if (e.target.closest("#runaway-btn")) return;
      spawnTapSparkle(e.clientX, e.clientY);
    });

    setInterval(() => {
      const mainVisible = !document.getElementById("main-content").classList.contains("hidden");
      if (mainVisible && Math.random() < 0.45) {
        ToastManager.show();
      }
    }, 15000);

    let scrollPopupFired = false;
    window.addEventListener(
      "scroll",
      () => {
        if (scrollPopupFired) return;
        const scrollRatio = window.scrollY / (document.body.scrollHeight - window.innerHeight || 1);
        if (scrollRatio > 0.45) {
          scrollPopupFired = true;
          PopupManager.openRandom(true);
        }
      },
      { passive: true }
    );
  });
})();
