// racer cabinet. Registers itself on Arcade.games for the core to start.
Arcade.games["racer"] = function () {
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
  function createRacer() {
    let x = W / 2;
    let road = 0;
    let curve = 0;
    let nextCurve = 0;
    let score = 0;
    let lives = Arcade.mods.lives;
    let off = 0;
    let state = "ready";
    let saved = { done: false };
    function update(dt) {
      rejectSpace();
      if (state === "dead" && input.pressed.has("Enter")) {
        x = W / 2; road = 0; score = 0; lives = Arcade.mods.lives; off = 0; state = "ready"; saved = { done: false };
        hudScore.textContent = "0";
        return;
      }
      const slide = axisX();
      if (state === "ready" && slide) state = "play";
      if (state !== "play") return;
      nextCurve -= dt;
      if (nextCurve <= 0) {
        curve = (Math.random() * 2 - 1) * 90 * Arcade.mods.speed;
        nextCurve = 1.4;
      }
      road += (curve - road) * dt;
      x += slide * 280 * dt - road * dt;
      const left = 90 + road;
      const right = W - 90 + road;
      const onRoad = x > left && x < right;
      if (!onRoad) {
        off += dt;
        if (off > 0.45) {
          lives -= 1;
          off = 0;
          sfx("hit");
          x = W / 2;
        }
      } else off = Math.max(0, off - dt);
      score += dt * 10;
      hudScore.textContent = String(Math.floor(score));
      if (lives <= 0) { state = "dead"; endRun("racer", Math.floor(score), saved); }
    }
    function draw() {
      ctx.fillStyle = "#14301a";
      ctx.fillRect(0, 0, W, H);
      const left = 90 + road;
      ctx.fillStyle = "#2a2a32";
      ctx.beginPath();
      ctx.moveTo(left, 0);
      ctx.lineTo(left + 40, H);
      ctx.lineTo(W - 90 + road - 40, H);
      ctx.lineTo(W - 90 + road, 0);
      ctx.fill();
      ctx.fillStyle = "#ffc857";
      ctx.fillRect(x - 12, 500, 24, 40);
      ctx.fillStyle = "#f6f0e6";
      for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = i < lives ? 1 : 0.25;
        ctx.fillRect(20 + i * 16, 24, 10, 10);
      }
      ctx.globalAlpha = 1;
      if (state === "ready") banner("Racer", "A/D or ← →");
      if (state === "dead") banner("Off road", "Enter to retry");
    }
    return { name: "Racer", update, draw };
  }
  return createRacer();
};
