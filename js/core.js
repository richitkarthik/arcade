// Corner Arcade core. Game cabinets register on Arcade.games in js/games/*.js.
// Loaded as plain scripts (no modules) so the page also works from file://.
(function () {
  const W = 480;
  const H = 640;
  const MOVE4 = ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
  const HORIZ = ["KeyA", "KeyD", "ArrowLeft", "ArrowRight"];
  const STORE_KEY = "corner-arcade-v1";

  const Arcade = window.Arcade;
  Arcade.W = W;
  Arcade.H = H;
  Arcade.input = { down: new Set(), pressed: new Set() };
  Arcade.MOVE4 = MOVE4;
  Arcade.HORIZ = HORIZ;
  Arcade.soundOn = true;
  Arcade.screen = "menu";
  Arcade.active = null;

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const menuEl = document.getElementById("menu");
  const playEl = document.getElementById("play");
  const hudTitle = document.getElementById("hud-title");
  const hudScore = document.getElementById("hud-score");
  const hudBest = document.getElementById("hud-best");
  const wrongEl = document.getElementById("wrong-key");
  const floorEl = document.getElementById("floor-record");
  const howto = document.getElementById("howto");
  const howtoTitle = document.getElementById("howto-title");
  const howtoKeys = document.getElementById("howto-keys");
  const howtoSteps = document.getElementById("howto-steps");

  const input = Arcade.input;
  let screen = Arcade.screen;
  let active = null;
  let raf = 0;
  let last = 0;
  let wrongTimer = 0;
  let paused = false;
  let scores = loadScores();

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  function loadScores() {
    try {
      return JSON.parse(localStorage.getItem(STORE_KEY)) || {};
    } catch (err) {
      return {};
    }
  }

  function saveScores() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(scores));
    } catch (err) { /* private mode */ }
  }

  function saveScore(id, score) {
    const prev = scores[id] || 0;
    if (score > prev) {
      scores[id] = score;
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify(scores));
      } catch (err) { /* private mode */ }
      return true;
    }
    return false;
  }

  // ── Sound ──────────────────────────────────────────────────────────────
  // Named effects layered on top of the raw beep() the cabinets call.
  // Volume is user-controlled (persisted); sound also mutes itself while
  // the tab is hidden so a background game never bleeds noise.
  let audioCtx = null;
  let volume = 0.6;
  try {
    const v = parseFloat(localStorage.getItem("corner-arcade-volume"));
    if (v >= 0 && v <= 1) volume = v;
  } catch (err) { /* default */ }
  let tabHidden = false;

  function beep(freq, dur, type) {
    if (!Arcade.soundOn || tabHidden || volume <= 0) return;
    try {
      if (!audioCtx) audioCtx = new AudioContext();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type || "square";
      osc.frequency.value = freq;
      gain.gain.value = 0.04 * volume;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      osc.stop(audioCtx.currentTime + dur);
    } catch (err) { /* audio optional */ }
  }

  // sfx(name): "score" ticks up in pitch with a streak, "eat" chomps,
  // "die" falls, "win" and "trophy" fanfare, "flap" is a soft puff.
  let scoreStreak = 0;
  function sfx(name) {
    if (name === "score") {
      beep(520 + Math.min(scoreStreak, 12) * 45, 0.05, "square");
      scoreStreak += 1;
      return;
    }
    scoreStreak = 0;
    switch (name) {
      case "eat": beep(300, 0.05, "triangle"); setTimeout(() => beep(420, 0.05, "triangle"), 45); break;
      case "flap": beep(680, 0.04, "sine"); break;
      case "hit": beep(180, 0.09, "sawtooth"); break;
      case "die": beep(220, 0.16, "sawtooth"); setTimeout(() => beep(140, 0.2, "sawtooth"), 110); setTimeout(() => beep(90, 0.3, "sawtooth"), 260); break;
      case "win": [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.12, "square"), i * 90)); break;
      case "trophy": [880, 1174].forEach((f, i) => setTimeout(() => beep(f, 0.1, "sine"), i * 110)); break;
      case "start": beep(440, 0.06, "square"); setTimeout(() => beep(660, 0.08, "square"), 70); break;
      default: beep(600, 0.05);
    }
  }
  Arcade.sfx = sfx;

  // Daily challenge. One cabinet per day, chosen deterministically from the
  // date; the cabinet gets a seeded RNG so the run layout is identical for
  // every player that day. Arcade.rng is the active stream (or Math.random
  // in free play); games must draw their layout randomness from it.
  Arcade.rng = Math.random;
  let dailyKey = "";
  function dailyGameId() {
    const key = Arcade.todayKey();
    const ids = Arcade.catalog.map((g) => g.id);
    // FNV-1a over the date, same hash the seeded RNG uses.
    let h = 0x811c9dc5;
    for (let i = 0; i < key.length; i++) {
      h ^= key.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return ids[(h >>> 0) % ids.length];
  }
  function setDaily(on) {
    dailyKey = Arcade.todayKey();
    if (on) {
      const id = dailyGameId();
      Arcade.rng = Arcade.rngFor(dailyKey + ":" + id);
      return id;
    }
    Arcade.rng = Math.random;
    return null;
  }

  function noteWrong(text) {
    wrongEl.textContent = text;
    wrongEl.classList.remove("nudge");
    void wrongEl.offsetWidth;
    wrongEl.classList.add("nudge");
    wrongTimer = 1.4;
  }

  function openGuide(id) {
    const guide = Arcade.guides[id];
    if (!guide) return;
    howtoTitle.textContent = guide.title;
    howtoKeys.innerHTML = guide.keys.map((key) => `<kbd>${key}</kbd>`).join("");
    howtoSteps.replaceChildren(...guide.steps.map((step) => {
      const li = document.createElement("li");
      li.textContent = step;
      return li;
    }));
    if (!howto.open) howto.showModal();
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }

  function banner(title, sub) {
    ctx.fillStyle = "rgba(8, 4, 16, 0.72)";
    roundRect(56, H / 2 - 78, W - 112, 150, 16);
    ctx.fill();
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff8ea";
    ctx.font = "700 36px 'Avenir Next', 'Segoe UI', sans-serif";
    ctx.fillText(title, W / 2, H / 2 - 16);
    ctx.fillStyle = "#e4d8c4";
    ctx.font = "18px 'Avenir Next', 'Segoe UI', sans-serif";
    ctx.fillText(sub, W / 2, H / 2 + 22);
  }

  function paintBests() {
    let leader = null;
    let total = 0;
    Arcade.catalog.forEach((game) => {
      const best = scores[game.id] || 0;
      const el = document.getElementById("best-" + game.id);
      if (el) el.textContent = String(best);
      total += best;
      if (best > 0 && (!leader || best > leader.best)) leader = { name: game.name, best: best };
    });
    floorEl.textContent = leader
      ? leader.name + " leads at " + leader.best + " · " + total + " across the floor"
      : "No scores yet.";
  }

  const CONTROL_TAGS = {
    flappy: "Space", reaction: "Space", stacks: "Space", orbit: "Space", darts: "Space", dash: "Space",
    snake: "WASD / Arrows", memory: "WASD / Arrows", simon: "WASD / Arrows",
    frog: "WASD / Arrows", mines: "WASD / Arrows", slide: "WASD / Arrows",
    pong: "Up / Down",
    invader: "Move + Fire",
    mole: "Number keys",
    bricks: "Left / Right", dodge: "Left / Right", catcher: "Left / Right",
    wall: "Left / Right", racer: "Left / Right", pong2: "Left / Right",
    sorter: "Left / Right", climber: "Left / Right", ski: "Left / Right", balance: "Left / Right",
    drop: "WASD / Arrows", golf: "Aim + Space"
  };

  const TROPHIES = [
    { id: "first-play", name: "Open for business", detail: "Play your first game.", test: (s) => s.plays >= 1 },
    { id: "first-score", name: "Put a number on it", detail: "Score 1 or more in any game.", test: (s) => s.bestTotal >= 1 },
    { id: "polyglot", name: "Floor generalist", detail: "Play 5 different cabinets.", test: (s) => s.playedIds.length >= 5 },
    { id: "regular", name: "Regular", detail: "Play 10 different cabinets.", test: (s) => s.playedIds.length >= 10 },
    { id: "completionist", name: "Completionist", detail: "Play every cabinet on the floor.", test: (s) => s.playedIds.length >= Arcade.catalog.length },
    { id: "high-five", name: "High five", detail: "Score 5 or more in any game.", test: (s) => s.bestMax >= 5 },
    { id: "high-twenty", name: "Name's on the cabinet", detail: "Score 20 or more in any game.", test: (s) => s.bestMax >= 20 },
    { id: "floor-total", name: "Full house", detail: "Collect 100 points across all bests.", test: (s) => s.bestTotal >= 100 },
  ];

  let trophies = loadTrophies();
  let filterText = "";
  let filterTag = "";
  let difficulty = "medium";
  try {
    difficulty = localStorage.getItem("corner-arcade-difficulty") || "medium";
  } catch (err) { /* default */ }
  if (!["easy", "medium", "hard"].includes(difficulty)) difficulty = "medium";

  // Multipliers every cabinet can read for its pacing and leniency.
  // Arcade.mods always resolves to the ACTIVE difficulty's values, so the
  // games' `Arcade.mods.speed` reads see real numbers and difficulty swaps
  // take effect immediately without each game re-reading anything.
  Arcade.difficulty = difficulty;
  const DIFFICULTY_TABLE = {
    easy: { speed: 0.72, lives: 5, spawn: 1.35, cpu: 0.7, bonus: 1, label: "Easy" },
    medium: { speed: 1, lives: 3, spawn: 1, cpu: 1, bonus: 2, label: "Medium" },
    hard: { speed: 1.28, lives: 2, spawn: 0.72, cpu: 1.25, bonus: 3, label: "Hard" },
  };
  Object.defineProperty(Arcade, "difficultyTable", { value: DIFFICULTY_TABLE, enumerable: true });
  Object.defineProperty(Arcade, "mods", {
    get() { return DIFFICULTY_TABLE[difficulty]; },
    enumerable: true,
    configurable: true,
  });

  function loadTrophies() {
    try {
      return JSON.parse(localStorage.getItem("corner-arcade-trophies")) || {};
    } catch (err) {
      return {};
    }
  }

  function saveTrophies() {
    try {
      localStorage.setItem("corner-arcade-trophies", JSON.stringify(trophies));
    } catch (err) { /* private mode */ }
  }

  function playedIds() {
    return Object.keys(scores).filter((id) => (scores[id] || 0) >= 0 && Arcade.games[id]);
  }

  function trophyStats() {
    const bests = Arcade.catalog.map((g) => scores[g.id] || 0);
    return {
      plays: Object.values(scores).length ? Object.keys(scores).length : 0,
      playedIds: Object.keys(scores).filter((id) => Arcade.games[id]),
      bestMax: bests.length ? Math.max.apply(null, bests.concat([0])) : 0,
      bestTotal: bests.reduce((a, b) => a + b, 0),
    };
  }

  let toastTimer = 0;
  function showToast(text) {
    const toast = document.getElementById("toast");
    toast.textContent = text;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 2600);
  }

  function checkTrophies() {
    const stats = trophyStats();
    TROPHIES.forEach((trophy) => {
      if (trophies[trophy.id] || !trophy.test(stats)) return;
      trophies[trophy.id] = Date.now();
      saveTrophies();
      showToast("Trophy unlocked: " + trophy.name);
      sfx("trophy");
    });
    paintTrophyCount();
  }

  function paintTrophyCount() {
    const earned = TROPHIES.filter((t) => trophies[t.id]).length;
    document.getElementById("trophies-btn").textContent = "Trophies " + earned + "/" + TROPHIES.length;
  }

  function openTrophies() {
    const list = document.getElementById("trophy-list");
    const stats = trophyStats();
    list.replaceChildren(...TROPHIES.map((trophy) => {
      const li = document.createElement("li");
      const got = !!trophies[trophy.id];
      li.className = got ? "earned" : "";
      li.innerHTML = `<strong>${got ? "🏆" : "🔒"} ${trophy.name}</strong><span>${trophy.detail}</span>`;
      return li;
    }));
    const dialog = document.getElementById("trophies");
    if (!dialog.open) dialog.showModal();
  }

  function matches(game) {
    const tag = CONTROL_TAGS[game.id] || "";
    if (filterTag && tag !== filterTag) return false;
    if (!filterText) return true;
    const q = filterText.toLowerCase();
    return game.name.toLowerCase().includes(q) || game.blurb.toLowerCase().includes(q) || tag.toLowerCase().includes(q);
  }

  function applyFilter() {
    let visible = 0;
    document.querySelectorAll("#cards .card").forEach((card) => {
      const game = Arcade.catalog.find((g) => g.id === card.querySelector("[data-game]").dataset.game);
      const show = game ? matches(game) : false;
      card.hidden = !show;
      if (show) visible += 1;
    });
    document.getElementById("menu-empty").hidden = visible > 0;
  }

  function buildMenu() {
    const root = document.getElementById("cards");
    Arcade.catalog.forEach((game) => {
      const article = document.createElement("article");
      article.className = "card";
      article.style.setProperty("--accent", game.hue);
      const tag = CONTROL_TAGS[game.id] || "Keyboard";
      article.innerHTML =
        `<div class="card-body">
          <div class="preview" aria-hidden="true">${Arcade.previews[game.id]}</div>
          <h2>${game.name}</h2>
          <p>${game.blurb}</p>
          <p class="tagline">${tag}</p>
          <p class="best">Best <strong id="best-${game.id}">0</strong></p>
        </div>
        <div class="card-actions">
          <button class="play" type="button" data-game="${game.id}">Play</button>
          <button class="howto" type="button" data-guide="${game.id}" aria-label="How to play ${game.name}">?</button>
        </div>`;
      root.appendChild(article);
    });
    root.querySelectorAll("[data-game]").forEach((btn) => {
      btn.addEventListener("click", () => start(btn.dataset.game));
    });
    root.querySelectorAll("[data-guide]").forEach((btn) => {
      btn.addEventListener("click", () => openGuide(btn.dataset.guide));
    });

    const input = document.getElementById("game-filter");
    input.addEventListener("input", () => {
      filterText = input.value.trim();
      applyFilter();
    });

    const chips = document.getElementById("filter-chips");
    const tags = ["", "Space", "WASD / Arrows", "Left / Right", "Up / Down", "Move + Fire", "Aim + Space", "Number keys"];
    tags.forEach((tag, i) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip" + (i === 0 ? " on" : "");
      chip.textContent = tag || "All";
      chip.addEventListener("click", () => {
        filterTag = tag;
        chips.querySelectorAll(".chip").forEach((c) => c.classList.toggle("on", c === chip));
        applyFilter();
      });
      chips.appendChild(chip);
    });

    document.getElementById("trophies-btn").addEventListener("click", openTrophies);
    document.getElementById("trophies-close").addEventListener("click", () => document.getElementById("trophies").close());

    // Daily challenge card: shows today's cabinet, its preview, and the best.
    const dailyId = dailyGameId();
    const dailyGame = Arcade.catalog.find((g) => g.id === dailyId);
    const dailyCard = document.getElementById("daily-card");
    if (dailyGame) {
      dailyCard.style.setProperty("--accent", dailyGame.hue);
      document.getElementById("daily-preview").innerHTML = Arcade.previews[dailyId] || "";
      document.getElementById("daily-desc").textContent = dailyGame.blurb + " Same layout for everyone today.";
      document.getElementById("daily-tag").textContent = "Today · " + dailyGame.name;
      document.getElementById("daily-best").textContent = String(loadDailyBest());
      document.getElementById("daily-play").addEventListener("click", () => {
        start(dailyId, true);
        // The run may have ended before the lobby was ever shown; refresh
        // the card in case a daily best landed since the page loaded.
        document.getElementById("daily-best").textContent = String(loadDailyBest());
      });
    } else {
      dailyCard.hidden = true;
    }
  }

  function shuffle() {
    const menuGames = Arcade.catalog.filter((game) => Arcade.games[game.id]);
    const pick = menuGames[Math.floor(Math.random() * menuGames.length)];
    if (pick) start(pick.id);
  }

  function setPaused(next) {
    paused = next;
    const btn = document.getElementById("pause-btn");
    btn.setAttribute("aria-pressed", String(paused));
    btn.setAttribute("aria-label", paused ? "Resume" : "Pause");
    btn.classList.toggle("playing", paused);
    canvas.classList.toggle("paused", paused);
    const veil = document.getElementById("pause-veil");
    veil.hidden = !paused;
    if (!paused) last = performance.now();
  }

  function setSound(on) {
    Arcade.soundOn = on;
    const btn = document.getElementById("sound-btn");
    btn.textContent = on ? "Sound on" : "Sound off";
    btn.setAttribute("aria-pressed", String(!on));
    const slider = document.getElementById("volume");
    if (slider) slider.disabled = !on;
    try {
      localStorage.setItem("corner-arcade-sound", on ? "1" : "0");
    } catch (err) { /* private mode */ }
  }

  function setVolume(v) {
    volume = Math.max(0, Math.min(1, v));
    const slider = document.getElementById("volume");
    if (slider) slider.value = String(Math.round(volume * 100));
    const label = document.getElementById("volume-label");
    if (label) label.textContent = Math.round(volume * 100) + "%";
    try {
      localStorage.setItem("corner-arcade-volume", String(volume));
    } catch (err) { /* private mode */ }
  }

  let dailyMode = false;
  function start(id, daily) {
    const factory = Arcade.games[id];
    if (!factory) return;
    // A daily run always plays the day's cabinet, whatever id was passed.
    if (daily) id = dailyGameId();
    dailyMode = !!daily;
    cancelAnimationFrame(raf);
    input.down.clear();
    input.pressed.clear();
    setPaused(false);
    screen = "play";
    Arcade.screen = screen;
    menuEl.hidden = true;
    playEl.hidden = false;
    // Daily runs draw their layout from the day's seeded stream.
    setDaily(dailyMode);
    active = factory();
    active.id = id;
    Arcade.active = active;
    hudTitle.textContent = (dailyMode ? "Daily · " : "") + active.name;
    wrongEl.textContent = "";
    hudScore.textContent = "0";
    const best = dailyMode ? loadDailyBest() : (scores[id] || 0);
    hudBest.textContent = String(best);
    scores[id] = scores[id] || 0;
    saveScores();
    checkTrophies();
    const accent = (Arcade.catalog.find((g) => g.id === id) || {}).hue || "#67f6ff";
    playEl.style.setProperty("--accent", accent);
    canvas.focus();
    last = performance.now();
    raf = requestAnimationFrame(loop);
  }

  // Canvas clicks become a board point in game coordinates, plus an action
  // press. Cabinets that only listened for Enter never saw a click or the
  // on-screen action button, which sends Space.
  Arcade.pointer = null;
  canvas.addEventListener("pointerdown", (e) => {
    if (screen !== "play" || howto.open) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    Arcade.pointer = {
      x: (e.clientX - rect.left) * (W / rect.width),
      y: (e.clientY - rect.top) * (H / rect.height),
    };
    input.down.add("Space");
    input.pressed.add("Space");
    canvas.focus();
  });

  // Daily bests live in their own store so free-play records stay untouched.
  const DAILY_KEY = "corner-arcade-daily";
  function loadDaily() {
    try {
      return JSON.parse(localStorage.getItem(DAILY_KEY)) || {};
    } catch (err) {
      return {};
    }
  }
  function loadDailyBest() {
    const store = loadDaily();
    const entry = store[Arcade.todayKey()];
    return entry && entry.id === dailyGameId() ? entry.score : 0;
  }
  function saveDailyBest(id, score) {
    const key = Arcade.todayKey();
    const store = loadDaily();
    const prev = store[key];
    if (prev && prev.id === id && prev.score >= score) return false;
    store[key] = { id: id, score: score };
    try {
      localStorage.setItem(DAILY_KEY, JSON.stringify(store));
    } catch (err) { /* private mode */ }
    return true;
  }

  function backToMenu() {
    cancelAnimationFrame(raf);
    raf = 0;
    active = null;
    Arcade.active = null;
    const wasDaily = dailyMode;
    dailyMode = false;
    setDaily(false);
    screen = "menu";
    Arcade.screen = screen;
    setPaused(false);
    input.down.clear();
    input.pressed.clear();
    playEl.hidden = true;
    menuEl.hidden = false;
    paintBests();
    if (wasDaily) {
      const bestEl = document.getElementById("daily-best");
      if (bestEl) bestEl.textContent = String(loadDailyBest());
    }
  }

  function loop(now) {
    const dt = Math.min(0.033, (now - last) / 1000) || 0.016;
    last = now;
    pollGamepad();
    const frozen = paused || howto.open;
    if (active && !document.hidden && !frozen) active.update(dt);
    Arcade.pointer = null;
    if (active) active.draw();
    if (wrongTimer > 0) {
      wrongTimer -= dt;
      if (wrongTimer <= 0) wrongEl.textContent = "";
    }
    input.pressed.clear();
    raf = requestAnimationFrame(loop);
  }

  // Gamepad support: standard d-pad and face buttons map onto the same
  // keyboard codes the games already listen for.
  const GAMEPAD_MAP = {
    0: "Space",   // A / cross
    1: "KeyS",    // B
    2: "KeyW",    // X
    3: "KeyD",    // Y
    12: "ArrowUp", 13: "ArrowDown", 14: "ArrowLeft", 15: "ArrowRight",
    9: "Escape",
  };
  let padPrev = {};
  function pollGamepad() {
    let pads = [];
    try {
      pads = navigator.getGamepads ? navigator.getGamepads() : [];
    } catch (err) { /* no gamepad access */ }
    const pad = pads.find((p) => p && p.connected);
    if (!pad) {
      Object.keys(padPrev).forEach((code) => {
        if (code !== "__") input.down.delete(code);
        padPrev[code] = false;
      });
      return;
    }
    const frame = {};
    pad.buttons.forEach((btn, i) => {
      const code = GAMEPAD_MAP[i];
      if (!code) return;
      frame[code] = btn.pressed;
    });
    const ax = pad.axes[0] || 0;
    const ay = pad.axes[1] || 0;
    if (ax < -0.4) frame.ArrowLeft = true;
    if (ax > 0.4) frame.ArrowRight = true;
    if (ay < -0.4) frame.ArrowUp = true;
    if (ay > 0.4) frame.ArrowDown = true;
    Object.keys(GAMEPAD_MAP).concat(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"]).forEach((code) => {
      if (!(code in frame)) frame[code] = false;
    });
    Object.keys(frame).forEach((code) => {
      const on = frame[code];
      if (on && !padPrev[code] && screen === "play") {
        input.down.add(code);
        input.pressed.add(code);
      }
      if (!on) input.down.delete(code);
      padPrev[code] = on;
    });
  }

  function onKeyDown(e) {
    if (howto.open) return;
    if (screen === "menu") {
      if (e.code === "Space" && e.target.tagName !== "BUTTON") e.preventDefault();
      return;
    }
    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
      e.preventDefault();
    }
    if (e.code === "Escape") {
      backToMenu();
      return;
    }
    if (e.code === "KeyP" && !e.repeat) {
      setPaused(!paused);
      return;
    }
    if (e.code === "KeyM" && !e.repeat) {
      setSound(!Arcade.soundOn);
      return;
    }
    input.down.add(e.code);
    if (!e.repeat) input.pressed.add(e.code);
  }

  function onKeyDownCapture(e) {
    // Menu key routing happens before the menu's own buttons can swallow keys.
    if (screen === "menu" && !howto.open && ["Digit1", "Digit2", "Digit3"].includes(e.code)) {
      const pick = { Digit1: "flappy", Digit2: "snake", Digit3: "bricks" }[e.code];
      start(pick);
    }
  }

  function bindUi() {
    document.getElementById("lobby").addEventListener("click", backToMenu);
    document.getElementById("howto-play").addEventListener("click", () => {
      if (active) openGuide(active.id);
    });
    document.getElementById("howto-close").addEventListener("click", () => howto.close());
    howto.addEventListener("close", () => canvas.focus());
    document.getElementById("pause-btn").addEventListener("click", () => setPaused(!paused));
    document.getElementById("sound-btn").addEventListener("click", () => setSound(!Arcade.soundOn));
    const volSlider = document.getElementById("volume");
    if (volSlider) {
      volSlider.addEventListener("input", () => setVolume(parseFloat(volSlider.value) / 100));
      setVolume(volume);
    }
    document.getElementById("shuffle-btn").addEventListener("click", shuffle);
    document.querySelectorAll("[data-diff]").forEach((btn) => {
      btn.addEventListener("click", () => {
        difficulty = btn.dataset.diff;
        Arcade.difficulty = difficulty;
        try {
          localStorage.setItem("corner-arcade-difficulty", difficulty);
        } catch (err) { /* private mode */ }
        document.querySelectorAll("[data-diff]").forEach((b) => b.classList.toggle("on", b === btn));
        // Restart the current cabinet so the new pacing applies at once.
        if (active) start(active.id, dailyMode);
      });
    });
    document.querySelectorAll("[data-diff]").forEach((b) => b.classList.toggle("on", b.dataset.diff === difficulty));
    document.querySelectorAll("[data-guide]").forEach((btn) => {
      btn.addEventListener("click", () => openGuide(btn.dataset.guide));
    });

    // Touch controls feed the same input sets the keyboard writes.
    document.querySelectorAll("[data-touch]").forEach((btn) => {
      const code = btn.dataset.touch;
      const press = (e) => {
        e.preventDefault();
        input.down.add(code);
        input.pressed.add(code);
      };
      const release = (e) => {
        e.preventDefault();
        input.down.delete(code);
      };
      btn.addEventListener("pointerdown", press);
      btn.addEventListener("pointerup", release);
      btn.addEventListener("pointercancel", release);
      btn.addEventListener("pointerleave", release);
    });

    window.addEventListener("keydown", onKeyDownCapture, true);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", (e) => input.down.delete(e.code));
    window.addEventListener("blur", () => input.down.clear());
    document.addEventListener("visibilitychange", () => {
      tabHidden = document.hidden;
      if (document.hidden && screen === "play" && !paused) setPaused(true);
    });

    try {
      if (matchMedia("(hover: none) and (pointer: coarse)").matches) {
        document.body.classList.add("touch");
      }
    } catch (err) { /* no matchMedia */ }
  }

  // Shared helpers the game files call.
  Arcade.api = {
    get screen() { return screen; },
    hudScore, hudBest,
    get active() { return active; },
    ctx, W, H, roundRect, banner, beep, sfx, noteWrong, circleHits, scores,
    axisX, axisY, rejectSpace, rejectMove,
    endRun: function (id, score, saved) {
      if (saved.done) return;
      saved.done = true;
      sfx("die");
      if (dailyMode) {
        if (saveDailyBest(id, score)) hudBest.textContent = String(score);
        return;
      }
      if (saveScore(id, score)) hudBest.textContent = String(scores[id]);
      checkTrophies();
    },
    saveScore,
    get mods() { return Arcade.mods; },
    start, backToMenu, openGuide, shuffle,
    dailyGameId, loadDailyBest,
    // Exposed for the test harness; the game loop itself does not use these.
    _getScore: () => hudScore.textContent,
    _isPaused: () => paused,
    _active: () => active,
    _state: () => ({ screen, paused }),
  };

  function circleHits(cx, cy, r, rect) {
    const x = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
    const y = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
    const dx = cx - x;
    const dy = cy - y;
    return dx * dx + dy * dy < r * r;
  }

  function axisY() {
    return (input.down.has("KeyW") || input.down.has("ArrowUp") ? -1 : 0)
      + (input.down.has("KeyS") || input.down.has("ArrowDown") ? 1 : 0);
  }
  function axisX() {
    return (input.down.has("KeyA") || input.down.has("ArrowLeft") ? -1 : 0)
      + (input.down.has("KeyD") || input.down.has("ArrowRight") ? 1 : 0);
  }
  function rejectSpace() {
    if (input.pressed.has("Space")) noteWrong("Space is the Flappy Bird button on this floor.");
  }
  function rejectMove() {
    if (MOVE4.some((k) => input.pressed.has(k))) noteWrong("This cabinet ignores WASD and the arrows. Check How to play.");
  }

  try {
    setSound(localStorage.getItem("corner-arcade-sound") !== "0");
  } catch (err) { /* default on */ }

  buildMenu();
  bindUi();
  paintBests();
  paintTrophyCount();
  checkTrophies();
  setSound(Arcade.soundOn);
})();