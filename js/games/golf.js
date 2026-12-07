// golf cabinet. Registers itself on Arcade.games for the core to start.
Arcade.games["golf"] = function () {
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
  function createGolf() {
    let ball = { x: W / 2, y: 500, vx: 0, vy: 0 };
    let hole = { x: W / 2, y: 140 };
    let aim = 0;
    let power = 0;
    let meter = 0;
    let strokes = 0;
    let lives = Arcade.mods.lives;
    let score = 0;
    let state = "ready";
    let saved = { done: false };
    function placeHole() {
      hole = { x: 80 + Math.random() * (W - 160), y: 90 + Math.random() * 80 };
      ball = { x: W / 2, y: 520, vx: 0, vy: 0 };
      strokes = 0;
    }
    placeHole();
    function update(dt) {
      if (input.pressed.has("KeyW") || input.pressed.has("KeyS") || input.pressed.has("ArrowUp") || input.pressed.has("ArrowDown")) {
        noteWrong("Golf aims sideways and putts with Space.");
      }
      if (state === "dead" && input.pressed.has("Enter")) {
        score = 0; lives = Arcade.mods.lives; state = "ready"; saved = { done: false };
        hudScore.textContent = "0";
        placeHole();
        return;
      }
      aim = Math.max(-1.1, Math.min(1.1, aim + axisX() * 1.4 * dt));
      meter += dt * 1.6 * Arcade.mods.speed;
      power = (Math.sin(meter * 3) + 1) / 2;
      const rolling = Math.hypot(ball.vx, ball.vy) > 8;
      if (state === "ready" && (axisX() || input.pressed.has("Space"))) state = "play";
      if (state === "play" && input.pressed.has("Space") && !rolling) {
        const speed = 180 + power * 420;
        ball.vx = Math.sin(aim) * speed;
        ball.vy = -Math.cos(aim) * speed;
        strokes += 1;
        sfx("hit");
      }
      if (state !== "play") return;
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      ball.vx *= Math.pow(0.18, dt);
      ball.vy *= Math.pow(0.18, dt);
      if (Math.hypot(ball.x - hole.x, ball.y - hole.y) < 16 && Math.hypot(ball.vx, ball.vy) < 220) {
        score += 1;
        hudScore.textContent = String(score);
        sfx("score");
        placeHole();
        return;
      }
      const off = ball.x < 28 || ball.x > W - 28 || ball.y < 36 || ball.y > H - 24;
      if (off || strokes >= 4 && !rolling) {
        lives -= 1;
        sfx("hit");
        if (lives <= 0) { state = "dead"; endRun("golf", score, saved); }
        else placeHole();
      }
    }
    function draw() {
      ctx.fillStyle = "#0e2416";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#1f6b3a";
      roundRect(24, 48, W - 48, H - 80, 28);
      ctx.fill();
      ctx.fillStyle = "#0c1a10";
      ctx.beginPath();
      ctx.arc(hole.x, hole.y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffc857";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      const reach = 60 + power * 70;
      ctx.beginPath();
      ctx.moveTo(ball.x, ball.y);
      ctx.lineTo(ball.x + Math.sin(aim) * reach, ball.y - Math.cos(aim) * reach);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineWidth = 1;
      ctx.fillStyle = "#241433";
      roundRect(W - 36, 80, 12, 160, 6);
      ctx.fill();
      ctx.fillStyle = "#ffc857";
      ctx.fillRect(W - 34, 80 + (1 - power) * 150, 8, 10);
      if (state === "ready") banner("Golf", "Aim, then Space");
      if (state === "dead") banner("In the rough", "Enter to retry");
    }
    return { name: "Golf", update, draw };
  }
  return createGolf();
};
