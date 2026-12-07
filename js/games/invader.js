// invader cabinet. Registers itself on Arcade.games for the core to start.
Arcade.games["invader"] = function () {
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
  function createInvader() {
    let ship = W / 2;
    let bullets = [];
    let aliens = [];
    let dir = 1;
    let drop = 0;
    let score = 0;
    let lives = Arcade.mods.lives;
    let cool = 0;
    let state = "ready";
    let saved = { done: false };
    function form() {
      aliens = [];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 8; c++) aliens.push({ x: 48 + c * 48, y: 70 + r * 36, alive: true });
      }
    }
    form();
    function update(dt) {
      if (input.pressed.has("KeyW") || input.pressed.has("KeyS") || input.pressed.has("ArrowUp") || input.pressed.has("ArrowDown")) {
        noteWrong("Invaders moves sideways and fires with Space.");
      }
      if ((state === "dead" || state === "win") && input.pressed.has("Enter")) {
        ship = W / 2; bullets = []; score = 0; lives = Arcade.mods.lives; state = "ready"; saved = { done: false };
        hudScore.textContent = "0";
        form();
        return;
      }
      const slide = axisX();
      if (state === "ready" && (slide || input.pressed.has("Space"))) state = "play";
      if (state !== "play") return;
      ship = Math.max(24, Math.min(W - 24, ship + slide * 320 * dt));
      cool -= dt;
      if (input.pressed.has("Space") && cool <= 0) {
        bullets.push({ x: ship, y: 560 });
        cool = 0.28;
        sfx("hit");
      }
      bullets.forEach((b) => { b.y -= 460 * dt; });
      const alive = aliens.filter((a) => a.alive);
      const edge = alive.some((a) => a.x < 20 || a.x > W - 20);
      if (edge) dir *= -1;
      alive.forEach((a) => {
        a.x += dir * (36 + score) * Arcade.mods.speed * dt;
        if (edge) a.y += 16;
        bullets.forEach((b) => {
          if (b.y < 0) return;
          if (Math.abs(b.x - a.x) < 16 && Math.abs(b.y - a.y) < 14) {
            a.alive = false;
            b.y = -20;
            score += 10;
            hudScore.textContent = String(score);
            sfx("score");
          }
        });
        if (a.y > 540) { state = "dead"; endRun("invader", score, saved); }
      });
      bullets = bullets.filter((b) => b.y > 0);
      if (alive.length && alive.every((a) => !a.alive)) { state = "win"; endRun("invader", score, saved); }
      if (!aliens.some((a) => a.alive)) { state = "win"; endRun("invader", score, saved); }
    }
    function draw() {
      ctx.fillStyle = "#071410";
      ctx.fillRect(0, 0, W, H);
      aliens.forEach((a) => {
        if (!a.alive) return;
        ctx.fillStyle = "#5dff9a";
        roundRect(a.x - 14, a.y - 10, 28, 18, 4);
        ctx.fill();
      });
      ctx.fillStyle = "#ffc857";
      bullets.forEach((b) => ctx.fillRect(b.x - 2, b.y, 4, 12));
      ctx.fillStyle = "#f6f0e6";
      ctx.beginPath();
      ctx.moveTo(ship, 548);
      ctx.lineTo(ship - 16, 578);
      ctx.lineTo(ship + 16, 578);
      ctx.fill();
      if (state === "ready") banner("Invaders", "A/D move · Space fires");
      if (state === "dead") banner("Overrun", "Enter to retry");
      if (state === "win") banner("Cleared", "Enter to play again");
    }
    return { name: "Invaders", update, draw };
  }
  return createInvader();
};
