// darts cabinet. Registers itself on Arcade.games for the core to start.
Arcade.games["darts"] = function () {
  const { ctx, W, H, roundRect, banner, sfx } = Arcade.api;
  const noteWrong = Arcade.api.noteWrong;
  const input = Arcade.input;
  const hudScore = Arcade.api.hudScore;
  const endRun = Arcade.api.endRun;
  function createDarts() {
    let aim = -1.1;
    let aimDir = 1;
    let dart = null;
    let target = { x: W / 2, y: 150, r: 46 };
    let score = 0;
    let lives = Arcade.mods.lives;
    let state = "ready";
    let saved = { done: false };
    function placeTarget() {
      target = {
        x: 90 + Arcade.rng() * (W - 180),
        y: 90 + Arcade.rng() * 80,
        r: Math.max(28, 50 - score * 1.4),
      };
    }
    placeTarget();
    function update(dt) {
      if (input.pressed.has("KeyW") || input.pressed.has("KeyS") || input.pressed.has("ArrowUp") || input.pressed.has("ArrowDown")) {
        noteWrong("Darts aims sideways and throws with Space.");
      }
      if (state === "dead" && input.pressed.has("Enter")) {
        score = 0; lives = Arcade.mods.lives; state = "ready"; saved = { done: false };
        dart = null; aim = -1.1; aimDir = 1;
        hudScore.textContent = "0";
        placeTarget();
        return;
      }
      aim += aimDir * 1.5 * Arcade.mods.speed * dt;
      if (aim > 1.1 || aim < -1.1) aimDir *= -1;
      if (state === "ready" && input.pressed.has("Space")) state = "play";
      if (state !== "play") return;
      if (!dart && input.pressed.has("Space")) {
        const ang = -Math.PI / 2 + aim * 0.7;
        const power = 520;
        dart = { x: W / 2, y: 540, vx: Math.cos(ang) * power, vy: Math.sin(ang) * power };
        sfx("flap");
      }
      if (!dart) return;
      dart.vy += 420 * dt;
      dart.x += dart.vx * dt;
      dart.y += dart.vy * dt;
      const dx = dart.x - target.x;
      const dy = dart.y - target.y;
      if (dx * dx + dy * dy < (target.r + 6) * (target.r + 6)) {
        score += 1;
        hudScore.textContent = String(score);
        sfx("score");
        dart = null;
        placeTarget();
        return;
      }
      if (dart.y > H + 20 || dart.x < -20 || dart.x > W + 20) {
        lives -= 1;
        dart = null;
        sfx("hit");
        if (lives <= 0) { state = "dead"; endRun("darts", score, saved); }
      }
    }
    function draw() {
      ctx.fillStyle = "#1a1018";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#3a1828";
      ctx.beginPath();
      ctx.arc(target.x, target.y, target.r + 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ff5d8f";
      ctx.beginPath();
      ctx.arc(target.x, target.y, target.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff8ea";
      ctx.beginPath();
      ctx.arc(target.x, target.y, target.r * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1a1020";
      ctx.beginPath();
      ctx.arc(target.x, target.y, 6, 0, Math.PI * 2);
      ctx.fill();
      const ox = W / 2;
      const oy = 540;
      ctx.strokeStyle = "#ffc857";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox + Math.sin(aim) * 70, oy - 90);
      ctx.stroke();
      ctx.lineWidth = 1;
      const ball = dart || { x: ox, y: oy };
      ctx.fillStyle = "#f6f0e6";
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f6f0e6";
      for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = i < lives ? 1 : 0.25;
        ctx.fillRect(20 + i * 16, 24, 10, 10);
      }
      ctx.globalAlpha = 1;
      if (state === "ready") banner("Darts", "Space throws");
      if (state === "dead") banner("Board missed", "Enter to retry");
    }
    return { name: "Darts", update, draw };
  }
  return createDarts();
};
