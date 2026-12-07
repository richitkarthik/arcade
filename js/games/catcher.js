// catcher cabinet. Registers itself on Arcade.games for the core to start.
Arcade.games["catcher"] = function () {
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
  function createCatcher() {
    let x = W / 2;
    let drops = [];
    let spawn = 0.2;
    let score = 0;
    let lives = Arcade.mods.lives;
    let state = "ready";
    let saved = { done: false };
    function update(dt) {
      rejectSpace();
      if (state !== "play" && input.pressed.has("Enter")) {
        x = W / 2; drops = []; score = 0; lives = Arcade.mods.lives; state = "ready"; saved = { done: false };
        hudScore.textContent = "0";
        return;
      }
      const slide = axisX();
      if (state === "ready" && slide) state = "play";
      if (state !== "play") return;
      x = Math.max(40, Math.min(W - 40, x + slide * 380 * dt));
      spawn -= dt;
      if (spawn <= 0) {
        drops.push({ x: 40 + Arcade.rng() * (W - 80), y: -10, bad: Arcade.rng() < 0.28, vy: (160 + score * 6) * Arcade.mods.speed });
        spawn = Math.max(0.35, (0.9 - score * 0.02) * Arcade.mods.spawn);
      }
      drops.forEach((d) => {
        d.y += d.vy * dt;
        if (d.y > 560 && d.y < 600 && Math.abs(d.x - x) < 42) {
          d.y = 999;
          if (d.bad) {
            lives -= 1;
            sfx("hit");
          } else {
            score += 1;
            hudScore.textContent = String(score);
            sfx("score");
          }
        } else if (d.y > 620 && !d.bad) {
          lives -= 1;
          d.y = 999;
        }
      });
      drops = drops.filter((d) => d.y < 700);
      if (lives <= 0) { state = "dead"; endRun("catcher", score, saved); }
    }
    function draw() {
      ctx.fillStyle = "#1a1208";
      ctx.fillRect(0, 0, W, H);
      drops.forEach((d) => {
        ctx.fillStyle = d.bad ? "#b388ff" : "#ffc857";
        ctx.beginPath();
        ctx.arc(d.x, d.y, 10, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = "#5dff9a";
      roundRect(x - 40, 568, 80, 16, 8);
      ctx.fill();
      ctx.fillStyle = "#f6f0e6";
      for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = i < lives ? 1 : 0.25;
        ctx.beginPath();
        ctx.arc(24 + i * 16, 28, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (state === "ready") banner("Catch", "A/D or ← →");
      if (state === "dead") banner("Spilled", "Enter to retry");
    }
    return { name: "Catch", update, draw };
  }
  return createCatcher();
};
