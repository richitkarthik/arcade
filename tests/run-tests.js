// Corner Arcade regression suite.
// Run with: node tests/run-tests.js
// Loads index.html in jsdom, stubs canvas 2d, drives the page the way a
// player would, and asserts every cabinet starts, responds to its keys,
// opens its guide, and returns to the lobby.
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");

const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");

const vc = new VirtualConsole();
const errors = [];
vc.on("jsdomError", (e) => errors.push(e.message || String(e)));
vc.on("error", (...a) => errors.push(a.map(String).join(" ")));

const ctxStub = new Proxy({}, {
  get(t, prop) {
    if (prop === "createLinearGradient") return () => ({ addColorStop() {} });
    if (typeof prop === "string") return () => {};
    return undefined;
  },
  set() { return true; },
});

const dom = new JSDOM(html, {
  url: "http://127.0.0.1:8765/",
  runScripts: "dangerously",
  pretendToBeVisual: true,
  virtualConsole: vc,
  resources: "usable",
  beforeParse(window) {
    window.HTMLCanvasElement.prototype.getContext = () => ctxStub;
    window.HTMLCanvasElement.prototype.focus = function () {};
    let now = 0;
    window.__now = () => now;
    window.__setNow = (n) => { now = n; };
    window.performance.now = () => now;
    const rafs = [];
    window.__rafs = rafs;
    window.requestAnimationFrame = (cb) => { rafs.push(cb); return rafs.length; };
    window.cancelAnimationFrame = () => {};
    if (!window.HTMLDialogElement.prototype.showModal) {
      window.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
      window.HTMLDialogElement.prototype.close = function () { this.open = false; this.dispatchEvent(new window.Event("close")); };
    }
  },
});

const { window } = dom;
const document = window.document;

function loadScripts() {
  // jsdom would fetch the files itself; run them inline in document order instead.
  const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
  const vm = require("vm");
  for (const src of scripts) {
    const code = fs.readFileSync(path.join(root, src), "utf8");
    vm.runInContext(code, dom.getInternalVMContext(), { filename: src });
  }
}
loadScripts();

function press(code) {
  window.dispatchEvent(new window.KeyboardEvent("keydown", { code, bubbles: true, cancelable: true }));
  window.dispatchEvent(new window.KeyboardEvent("keyup", { code, bubbles: true, cancelable: true }));
}
function hold(code) { window.dispatchEvent(new window.KeyboardEvent("keydown", { code, bubbles: true, cancelable: true })); }
function release(code) { window.dispatchEvent(new window.KeyboardEvent("keyup", { code, bubbles: true, cancelable: true })); }
function frames(n, dt = 16) {
  const rafs = window.__rafs;
  let now = window.__now();
  for (let i = 0; i < n; i++) {
    now += dt;
    window.__setNow(now);
    rafs.splice(0).forEach((cb) => cb(now));
  }
}

const results = [];
function check(name, ok, detail) {
  results.push({ name, ok: !!ok, detail: detail == null ? "" : String(detail) });
}

frames(2);

const plays = [...document.querySelectorAll("button.play")].filter((b) => b.id !== "daily-play");
check("28 cabinets listed", plays.length === 28, plays.length);
check("shuffle button", !!document.getElementById("shuffle-btn"));
check("sound button", !!document.getElementById("sound-btn"));
check("pause button", !!document.getElementById("pause-btn"));
check("pause veil hidden", document.getElementById("pause-veil").hidden === true);
check("touchpad hidden on desktop", !document.body.classList.contains("touch"));
check("cards have accents", [...document.querySelectorAll(".card")].every((c) => c.style.getPropertyValue("--accent")));

const dialog = document.getElementById("howto");
document.querySelector('[data-guide="snake"]').click();
check("guide opens without starting game", dialog.open && document.getElementById("howto-title").textContent === "Snake");
check("guide lists keys", document.getElementById("howto-keys").textContent.includes("W"));
document.getElementById("howto-close").click();
check("guide closes", !dialog.open);
check("still in lobby after guide", document.getElementById("play").hidden === true);

const drives = {
  flappy: () => { press("Space"); frames(20); },
  snake: () => { press("KeyD"); frames(20); press("KeyS"); frames(10); },
  bricks: () => { press("KeyD"); frames(30); },
  pong: () => { hold("KeyW"); frames(25); release("KeyW"); },
  dodge: () => { press("ArrowRight"); frames(40); press("ArrowLeft"); frames(20); },
  catcher: () => { hold("KeyA"); frames(40); release("KeyA"); },
  stacks: () => { frames(20); press("Space"); frames(15); press("Space"); },
  memory: () => { press("KeyD"); press("Enter"); frames(5); press("KeyS"); press("Enter"); frames(8); },
  mole: () => { press("Digit5"); frames(30); press("Digit1"); },
  simon: () => { frames(40); press("KeyW"); },
  reaction: () => { frames(80); press("Space"); frames(10); },
  wall: () => { press("KeyD"); frames(30); press("KeyA"); frames(20); },
  orbit: () => { press("Space"); frames(40); press("Space"); },
  invader: () => { hold("KeyA"); press("Space"); frames(25); release("KeyA"); },
  racer: () => { hold("KeyD"); frames(30); release("KeyD"); },
  pong2: () => { hold("ArrowRight"); frames(40); release("ArrowRight"); },
  sorter: () => { press("KeyA"); frames(50); press("KeyD"); frames(20); },
  climber: () => { press("KeyD"); frames(40); press("KeyA"); frames(20); },
  frog: () => { press("KeyW"); frames(8); press("KeyW"); frames(12); press("KeyA"); },
  mines: () => { press("Enter"); frames(4); press("KeyD"); press("Enter"); frames(4); },
  beats: () => { press("KeyA"); frames(30); press("KeyW"); frames(10); },
  slide: () => { press("KeyA"); frames(3); press("KeyS"); frames(3); press("KeyD"); },
  ski: () => { hold("KeyD"); frames(40); release("KeyD"); },
  drop: () => { press("KeyD"); frames(8); press("KeyW"); frames(20); hold("KeyS"); frames(15); release("KeyS"); },
  golf: () => { hold("KeyA"); frames(10); release("KeyA"); press("Space"); frames(30); },
  darts: () => { frames(12); press("Space"); frames(40); },
  balance: () => { hold("KeyA"); frames(20); release("KeyA"); hold("KeyD"); frames(20); release("KeyD"); },
  dash: () => { press("Space"); frames(30); press("Space"); frames(20); },
};

const seenTitles = new Set();
plays.forEach((btn) => {
  const id = btn.dataset.game;
  const before = errors.length;
  btn.click();
  frames(2);
  const title = document.getElementById("hud-title").textContent;
  seenTitles.add(title);
  check(`${id} starts`, document.getElementById("play").hidden === false && title.length > 0, title);
  try { drives[id](); } catch (e) { errors.push(`${id} drive ${e.message}`); }
  document.getElementById("howto-play").click();
  check(`${id} in-game guide`, dialog.open && document.getElementById("howto-title").textContent === title);
  document.getElementById("howto-close").click();

  // Pause and sound keys work in play.
  press("KeyP");
  frames(2);
  check(`${id} pause freezes`, document.getElementById("pause-veil").hidden === false);
  press("KeyP");
  frames(2);
  check(`${id} pause resumes`, document.getElementById("pause-veil").hidden === true);
  press("KeyM");
  const pressed = document.getElementById("sound-btn").getAttribute("aria-pressed");
  check(`${id} sound toggles`, pressed === "true", pressed);
  press("KeyM");

  if (errors.length > before) check(`${id} no runtime errors`, false, errors.slice(before).join(" | "));
  press("Escape");
  frames(1);
  check(`${id} esc to lobby`, document.getElementById("menu").hidden === false);
});

check("28 unique titles", seenTitles.size === 28, seenTitles.size);

// Shuffle starts a game from the lobby.
document.getElementById("shuffle-btn").click();
frames(2);
check("shuffle starts a game", document.getElementById("play").hidden === false);
press("Escape");
frames(1);

// ── Sound design pass ───────────────────────────────────────────────────
check("volume slider present", !!document.getElementById("volume"));
check("sfx exposed on api", typeof window.Arcade.api.sfx === "function");
check("sfx exposed on namespace", typeof window.Arcade.sfx === "function");
let sfxThrew = false;
try { ["score", "eat", "die", "win", "trophy", "flap", "hit", "start"].forEach((n) => window.Arcade.sfx(n)); }
catch (e) { sfxThrew = true; }
check("all sfx names run", !sfxThrew);
const volSlider = document.getElementById("volume");
volSlider.value = "25";
volSlider.dispatchEvent(new window.Event("input", { bubbles: true }));
check("volume persists", window.localStorage.getItem("corner-arcade-volume") === "0.25", window.localStorage.getItem("corner-arcade-volume"));
check("volume label updates", document.getElementById("volume-label").textContent === "25%");
document.getElementById("sound-btn").click();
check("sound off disables slider", volSlider.disabled === true);
document.getElementById("sound-btn").click();
check("sound on re-enables slider", volSlider.disabled === false);

// ── PWA plumbing ────────────────────────────────────────────────────────
check("manifest linked", !!document.querySelector('link[rel="manifest"]'));
check("theme color set", !!document.querySelector('meta[name="theme-color"]'));
check("apple touch icon", !!document.querySelector('link[rel="apple-touch-icon"]'));
check("sw registration guarded to http", document.documentElement.innerHTML.includes('location.protocol.startsWith("http")'));

// ── Daily challenge ─────────────────────────────────────────────────────
const dailyCard = document.getElementById("daily-card");
check("daily card visible", dailyCard && dailyCard.hidden === false);
const dailyId = window.Arcade.api.dailyGameId();
check("daily cabinet in catalog", window.Arcade.catalog.some((g) => g.id === dailyId), dailyId);
check("daily tag shows cabinet", document.getElementById("daily-tag").textContent.includes(window.Arcade.catalog.find((g) => g.id === dailyId).name));
check("daily preview rendered", document.getElementById("daily-preview").innerHTML.length > 0);
// Determinism: same date -> same stream, different date -> different stream.
const a = window.Arcade.rngFor("2030-05-05:x");
const b = window.Arcade.rngFor("2030-05-05:x");
const c = window.Arcade.rngFor("2030-05-06:x");
check("seeded streams deterministic", a() === b() && a() === b());
check("different day differs", a() !== c());
// Daily run uses the seeded rng and records its own best.
document.getElementById("daily-play").click();
frames(3);
check("daily title prefixed", document.getElementById("hud-title").textContent.startsWith("Daily ·"));
check("daily uses seeded rng", window.Arcade.rng !== window.Math.random);
press("Escape");
frames(2);
check("esc from daily restores free rng", window.Arcade.rng === window.Math.random);
check("daily best stored or zero", typeof window.Arcade.api.loadDailyBest() === "number");

const failed = results.filter((r) => !r.ok);
const report = { failed: failed.length, errors: errors.slice(0, 8), failedItems: failed.slice(0, 15), passed: results.length - failed.length };
console.log(JSON.stringify(report, null, 2));
process.exit(failed.length || errors.length ? 1 : 0);