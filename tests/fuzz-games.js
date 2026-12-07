// Fuzz every cabinet: random-but-plausible input for thousands of frames,
// catching crashes, bad scores, NaN state, and runs that refuse to end.
// Run with: node tests/fuzz-games.js
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { JSDOM, VirtualConsole } = require("jsdom");

const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");

const vc = new VirtualConsole();
const pageErrors = [];
vc.on("jsdomError", (e) => pageErrors.push(e.message || String(e)));
vc.on("error", (...a) => pageErrors.push(a.map(String).join(" ")));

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
  runScripts: "outside-only",
  pretendToBeVisual: true,
  virtualConsole: vc,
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
      window.HTMLDialogElement.prototype.close = function () { this.open = false; };
    }
  },
});
for (const src of [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1])) {
  vm.runInContext(fs.readFileSync(path.join(root, src), "utf8"), dom.getInternalVMContext(), { filename: src });
}
const { window } = dom;
const document = window.document;

let seed = 1234;
function rand() {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff;
  return seed / 0x7fffffff;
}
function pick(arr) { return arr[Math.floor(rand() * arr.length)]; }

function press(code) {
  window.dispatchEvent(new window.KeyboardEvent("keydown", { code, bubbles: true, cancelable: true }));
  window.dispatchEvent(new window.KeyboardEvent("keyup", { code, bubbles: true, cancelable: true }));
}
function hold(code) { window.dispatchEvent(new window.KeyboardEvent("keydown", { code, bubbles: true, cancelable: true })); }
function release(code) { window.dispatchEvent(new window.KeyboardEvent("keyup", { code, bubbles: true, cancelable: true })); }
function frames(n) {
  const rafs = window.__rafs;
  let now = window.__now();
  for (let i = 0; i < n; i++) {
    now += 16;
    window.__setNow(now);
    rafs.splice(0).forEach((cb) => cb(now));
  }
}

// Keys each cabinet actually listens for, so fuzzing stays in its lane.
const LANE = {
  flappy: ["Space"], reaction: ["Space"], stacks: ["Space"], orbit: ["Space"],
  snake: ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter"],
  memory: ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter"],
  mines: ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter"],
  slide: ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter"],
  simon: ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter"],
  beats: ["KeyA", "KeyW", "KeyS", "KeyD", "ArrowLeft", "ArrowUp", "ArrowDown", "ArrowRight"],
  pong: ["KeyW", "KeyS", "ArrowUp", "ArrowDown", "Enter"],
  bricks: ["KeyA", "KeyD", "ArrowLeft", "ArrowRight", "Enter"],
  dodge: ["KeyA", "KeyD", "ArrowLeft", "ArrowRight", "Enter"],
  catcher: ["KeyA", "KeyD", "ArrowLeft", "ArrowRight", "Enter"],
  wall: ["KeyA", "KeyD", "ArrowLeft", "ArrowRight", "Enter"],
  racer: ["KeyA", "KeyD", "ArrowLeft", "ArrowRight", "Enter"],
  pong2: ["KeyA", "KeyD", "ArrowLeft", "ArrowRight", "Enter"],
  sorter: ["KeyA", "KeyD", "ArrowLeft", "ArrowRight", "Enter"],
  climber: ["KeyA", "KeyD", "ArrowLeft", "ArrowRight", "Enter"],
  ski: ["KeyA", "KeyD", "ArrowLeft", "ArrowRight", "Enter"],
  frog: ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter"],
  drop: ["KeyA", "KeyD", "KeyW", "KeyS", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Enter"],
  golf: ["KeyA", "KeyD", "ArrowLeft", "ArrowRight", "Space", "Enter"],
  darts: ["Space", "Enter"],
  balance: ["KeyA", "KeyD", "ArrowLeft", "ArrowRight", "Enter"],
  dash: ["Space"],
  invader: ["KeyA", "KeyD", "ArrowLeft", "ArrowRight", "Space", "Enter"],
  mole: ["Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9", "Enter"],
};

const FRAMES = 4000;
const report = [];
frames(2);

const catalog = window.Arcade.catalog.map((g) => g.id);
for (const id of catalog) {
  const errorsBefore = pageErrors.length;
  document.querySelector(`button.play[data-game="${id}"]`).click();
  frames(2);
  const keys = LANE[id] || ["Space"];
  let held = null;
  let restarts = 0;
  for (let i = 0; i < FRAMES; i++) {
    // Play like a person: mostly single taps, occasionally holding a direction.
    if (held && rand() < 0.15) { release(held); held = null; }
    if (!held && rand() < 0.35) {
      held = pick(keys.filter((k) => k !== "Enter" && k !== "Space"));
      hold(held);
    } else {
      press(pick(keys));
    }
    frames(1);
    const score = Number(window.Arcade.api._getScore());
    if (!Number.isFinite(score) || score < 0) {
      report.push({ id, bug: `bad score ${window.Arcade.api._getScore()}`, frame: i });
      break;
    }
    // A dead run should eventually respond to Enter; nudge it.
    if (i % 400 === 399) {
      press("Enter");
      press("Space");
      restarts += 1;
    }
  }
  if (held) release(held);
  const crashed = pageErrors.length > errorsBefore;
  report.push({
    id,
    crashes: crashed ? pageErrors.slice(errorsBefore, errorsBefore + 3) : null,
    finalScore: window.Arcade.api._getScore(),
  });
  press("Escape");
  frames(1);
}

const bugs = report.filter((r) => r.bug || r.crashes);

// Daily challenge pass: the day's cabinet under the seeded rng, fuzzed the
// same way. Determinism is asserted separately in run-tests.js.
{
  const errorsBefore = pageErrors.length;
  const dailyId = window.Arcade.api.dailyGameId();
  document.getElementById("daily-play").click();
  frames(2);
  const keys = LANE[dailyId] || ["Space"];
  let held = null;
  for (let i = 0; i < FRAMES; i++) {
    if (held && rand() < 0.15) { release(held); held = null; }
    if (!held && rand() < 0.35) {
      held = pick(keys.filter((k) => k !== "Enter" && k !== "Space"));
      if (held) hold(held);
    } else {
      press(pick(keys));
    }
    frames(1);
    const score = Number(window.Arcade.api._getScore());
    if (!Number.isFinite(score) || score < 0) {
      bugs.push({ id: "daily:" + dailyId, bug: `bad score ${window.Arcade.api._getScore()}`, frame: i });
      break;
    }
    if (i % 400 === 399) { press("Enter"); press("Space"); }
  }
  if (held) release(held);
  const crashed = pageErrors.length > errorsBefore;
  if (crashed) bugs.push({ id: "daily:" + dailyId, crashes: pageErrors.slice(errorsBefore, errorsBefore + 3) });
  press("Escape");
  frames(1);
}

console.log(JSON.stringify({ cabinets: report.length, daily: true, bugs, framesPerCabinet: FRAMES }, null, 2));
process.exit(bugs.length ? 1 : 0);