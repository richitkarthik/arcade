// pong2 cabinet. Registers itself on Arcade.games for the core to start.
Arcade.games["pong2"] = function () {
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
  function createKeepUp() {
    const paddle = { x: W / 2 - 48, w: 96 };
    const ball = { x: W / 2, y: 300, vx: 160, vy: 220, r: 8 };
    let score = 0;
    let state = "ready";
    let saved = { done: false };
    function update(dt) {
      rejectSpace();
      if (state === "dead" && input.pressed.has("Enter")) {
        score = 0; state = "ready"; saved = { done: false };
        ball.x = W / 2; ball.y = 300; ball.vy = 220;
        hudScore.textContent = "0";
        return;
      }
      const slide = axisX();
      if (state === "ready" && slide) state = "play";
      paddle.x = Math.max(10, Math.min(W - paddle.w - 10, paddle.x + slide * 460 * dt));
      if (state !== "play") return;
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      if (ball.x < ball.r || ball.x > W - ball.r) ball.vx *= -1;
      if (ball.y < ball.r) ball.vy = Math.abs(ball.vy);
      if (ball.vy > 0 && ball.y > 575 && ball.x > paddle.x && ball.x < paddle.x + paddle.w) {
        const rel = (ball.x - paddle.x) / paddle.w - 0.5;
        const speed = Math.min(520 * Arcade.mods.speed, Math.hypot(ball.vx, ball.vy) + 12 * Arcade.mods.speed);
        ball.vx = rel * speed;
        ball.vy = -Math.abs(speed * 0.9);
        score += 1;
        hudScore.textContent = String(score);
        sfx("hit");
      }
      if (ball.y > H) { state = "dead"; endRun("pong2", score, saved); }
    }
    function draw() {
      ctx.fillStyle = "#10141e";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#f6f0e6";
      roundRect(paddle.x, 588, paddle.w, 14, 7);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
      ctx.fill();
      if (state === "ready") banner("Keep Up", "A/D or ← → to serve");
      if (state === "dead") banner("Dropped", "Enter to retry");
    }
    return { name: "Keep Up", update, draw };
  }
  return createKeepUp();
};
