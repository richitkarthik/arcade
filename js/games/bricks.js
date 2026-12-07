// bricks cabinet. Registers itself on Arcade.games for the core to start.
Arcade.games["bricks"] = function () {
  const { ctx, W, H, roundRect, banner, beep, sfx, circleHits, axisX, axisY } = Arcade.api;
  const noteWrong = Arcade.api.noteWrong;
  const rejectSpace = Arcade.api.rejectSpace;
  const rejectMove = Arcade.api.rejectMove;
  const input = Arcade.input;
  const hudScore = Arcade.api.hudScore;
  const hudBest = Arcade.api.hudBest;
  const endRun = Arcade.api.endRun;
  const saveScore = Arcade.api.saveScore;
  const scores = Arcade.api.scores;
  const MOVE4 = Arcade.MOVE4;
  const HORIZ = Arcade.HORIZ;
  function createBricks() {
    const colors = ["#ff5d8f", "#ffc857", "#67f6ff", "#5dff9a", "#b388ff"];
    let bricks, paddle, ball, score, lives, state, saved, particles;
  
    function layout() {
      bricks = [];
      const cols = 8;
      const bw = 52;
      const bh = 18;
      const gap = 6;
      const total = cols * bw + (cols - 1) * gap;
      const x0 = (W - total) / 2;
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < cols; c++) {
          bricks.push({
            x: x0 + c * (bw + gap),
            y: 78 + r * (bh + gap),
            w: bw,
            h: bh,
            color: colors[r],
            alive: true
          });
        }
      }
    }
  
    function stick() {
      ball.x = paddle.x + paddle.w / 2;
      ball.y = paddle.y - ball.r - 1;
      ball.vx = 0;
      ball.vy = 0;
    }
  
    function reset(full) {
      paddle = { x: W / 2 - 48, y: 590, w: 96, h: 14 };
      ball = { x: 0, y: 0, vx: 0, vy: 0, r: 7 };
      particles = [];
      if (full) {
        layout();
        score = 0;
        lives = Arcade.mods.lives;
        saved = false;
        hudScore.textContent = "0";
      }
      state = "ready";
      stick();
    }
  
    reset(true);
  
    function burst(x, y, color) {
      for (let i = 0; i < 7; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 50 + Math.random() * 140;
        particles.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.35, color: color });
      }
    }
  
    function finish(kind) {
      state = kind;
      sfx(kind === "win" ? "win" : "die");
      if (!saved) {
        saved = true;
        if (saveScore("bricks", score)) hudBest.textContent = String(scores.bricks);
      }
    }
  
    function update(dt) {
      if (input.pressed.has("Space") || input.pressed.has("KeyW") || input.pressed.has("KeyS") || input.pressed.has("ArrowUp") || input.pressed.has("ArrowDown")) {
        noteWrong("This paddle only slides sideways. Use A/D or the left and right arrows. Space is for Flappy Bird.");
      }
      if ((state === "dead" || state === "win") && input.pressed.has("Enter")) {
        reset(true);
        return;
      }
      let slide = 0;
      if (input.down.has("ArrowLeft") || input.down.has("KeyA")) slide -= 1;
      if (input.down.has("ArrowRight") || input.down.has("KeyD")) slide += 1;
      if (state === "ready" || state === "play") {
        paddle.x = Math.max(10, Math.min(W - paddle.w - 10, paddle.x + slide * 440 * dt));
      }
      if (state === "ready") {
        stick();
        if (HORIZ.some((k) => input.pressed.has(k))) {
          state = "play";
          const speed = 300;
          ball.vx = slide === 0 ? 140 : slide * 170;
          ball.vy = -Math.sqrt(Math.max(80, speed * speed - ball.vx * ball.vx));
          sfx("hit");
        }
        return;
      }
      if (state !== "play") {
        particles.forEach((p) => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; });
        particles = particles.filter((p) => p.life > 0);
        return;
      }
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      if (ball.x < ball.r) { ball.x = ball.r; ball.vx = Math.abs(ball.vx); }
      if (ball.x > W - ball.r) { ball.x = W - ball.r; ball.vx = -Math.abs(ball.vx); }
      if (ball.y < ball.r) { ball.y = ball.r; ball.vy = Math.abs(ball.vy); }
      const pad = { x: paddle.x, y: paddle.y, w: paddle.w, h: paddle.h };
      if (ball.vy > 0 && circleHits(ball.x, ball.y, ball.r, pad)) {
        const rel = (ball.x - paddle.x) / paddle.w - 0.5;
        const speed = Math.min(460 * Arcade.mods.speed, Math.hypot(ball.vx, ball.vy) * (1 + 0.02 * Arcade.mods.speed));
        ball.vx = Math.sin(rel * 1.35) * speed;
        ball.vy = -Math.abs(Math.cos(rel * 1.1) * speed);
        if (Math.abs(ball.vx) < 50) ball.vx = ball.vx < 0 ? -50 : 50;
        ball.y = paddle.y - ball.r - 1;
        sfx("hit");
      }
      let bounced = false;
      bricks.forEach((b) => {
        if (!b.alive) return;
        if (!circleHits(ball.x, ball.y, ball.r, b)) return;
        b.alive = false;
        score += 10;
        hudScore.textContent = String(score);
        burst(b.x + b.w / 2, b.y + b.h / 2, b.color);
        sfx("score");
        bounced = true;
      });
      if (bounced) ball.vy *= -1;
      if (!bricks.some((b) => b.alive)) {
        score += lives * 50;
        hudScore.textContent = String(score);
        finish("win");
        return;
      }
      if (ball.y - ball.r > H) {
        lives -= 1;
        sfx("hit");
        if (lives <= 0) finish("dead");
        else {
          state = "ready";
          stick();
        }
      }
      particles.forEach((p) => {
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      });
      particles = particles.filter((p) => p.life > 0);
    }
  
    function draw() {
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#161226");
      bg.addColorStop(1, "#2a1744");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      bricks.forEach((b) => {
        if (!b.alive) return;
        ctx.fillStyle = b.color;
        roundRect(b.x, b.y, b.w, b.h, 3);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.28)";
        ctx.fillRect(b.x + 2, b.y + 2, b.w - 4, 3);
      });
      particles.forEach((p) => {
        ctx.globalAlpha = Math.max(0, p.life / 0.35);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, 4, 4);
        ctx.globalAlpha = 1;
      });
      ctx.fillStyle = "#f6f0e6";
      roundRect(paddle.x, paddle.y, paddle.w, paddle.h, 7);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "16px 'Avenir Next', 'Segoe UI', sans-serif";
      ctx.textAlign = "left";
      ctx.fillStyle = "#f6f0e6";
      for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = i < lives ? 1 : 0.25;
        ctx.beginPath();
        ctx.arc(24 + i * 18, 28, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (state === "ready") banner("Brick Break", "A/D or ← → to serve");
      if (state === "dead") banner("Dropped", "Enter to retry");
      if (state === "win") banner("Cleared", "Enter to play again");
    }
  
    return {
      name: "Brick Break",
      update: update,
      draw: draw
    };
  }
  return createBricks();
};
