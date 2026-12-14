// mole cabinet. Registers itself on Arcade.games for the core to start.
Arcade.games["mole"] = function () {
  const { ctx, W, H, roundRect, banner, beep, sfx, circleHits, axisX, axisY } = Arcade.api;
  const noteWrong = Arcade.api.noteWrong;
  const rejectSpace = Arcade.api.rejectSpace;
  const rejectMove = Arcade.api.rejectMove;
  const input = Arcade.input;
  const hudScore = Arcade.api.hudScore;
  const hudBest = Arcade.api.hudBest;
  const endRun = Arcade.api.endRun;
  const MOVE4 = Arcade.MOVE4;
  const HORIZ = Arcade.HORIZ;
  function createMole() {
    const holes = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) holes.push({ x: 90 + c * 120, y: 140 + r * 140, up: 0 });
    let score = 0;
    let lives = Arcade.mods.lives;
    let state = "play";
    let saved = { done: false };
    let timer = 0.4;
    const keys = ["Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9"];
    function update(dt) {
      if (MOVE4.some((k) => input.pressed.has(k))) {
        noteWrong("Whack uses the number keys 1 through 9, or a click on a hole.");
      }
      if (state === "dead" && input.pressed.has("Enter")) {
        holes.forEach((h) => { h.up = 0; });
        score = 0; lives = Arcade.mods.lives; state = "play"; saved = { done: false };
        hudScore.textContent = "0";
        return;
      }
      if (state !== "play") return;
      timer -= dt;
      if (timer <= 0) {
        const quiet = holes.filter((h) => h.up <= 0);
        if (quiet.length) quiet[Math.floor(Math.random() * quiet.length)].up = 1.1;
        timer = Math.max(0.35, (0.9 - score * 0.03) * Arcade.mods.spawn);
      }
      const tap = Arcade.pointer;
      holes.forEach((h, i) => {
        if (h.up > 0) h.up -= dt;
        const clicked = tap && (tap.x - h.x) * (tap.x - h.x) + (tap.y - h.y) * (tap.y - h.y) < 46 * 46;
        if (input.pressed.has(keys[i]) || clicked) {
          if (h.up > 0) {
            h.up = 0;
            score += 1;
            hudScore.textContent = String(score);
            sfx("score");
          } else {
            lives -= 1;
            sfx("hit");
          }
        }
      });
      if (lives <= 0) { state = "dead"; endRun("mole", score, saved); }
    }
    function draw() {
      ctx.fillStyle = "#142010";
      ctx.fillRect(0, 0, W, H);
      holes.forEach((h, i) => {
        ctx.fillStyle = "#0c140c";
        ctx.beginPath();
        ctx.ellipse(h.x, h.y + 18, 36, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        if (h.up > 0) {
          ctx.fillStyle = "#c9842a";
          ctx.beginPath();
          ctx.arc(h.x, h.y, 22, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "#f6f0e6";
        ctx.font = "16px ui-monospace, Menlo, monospace";
        ctx.textAlign = "center";
        ctx.fillText(String(i + 1), h.x, h.y + 46);
      });
      if (state === "dead") banner("They got away", "Enter to retry");
    }
    return { name: "Whack", update, draw };
  }
  return createMole();
};
