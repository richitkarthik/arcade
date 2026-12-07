// flappy cabinet. Registers itself on Arcade.games for the core to start.
Arcade.games["flappy"] = function () {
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
  function createFlappy() {
    const GROUND = 560;
    const PIPE_W = 64;
    const GAP = 168;
    const bird = { x: 132, y: 280, vy: 0, r: 15 };
    let pipes = [];
    let score = 0;
    let state = "ready";
    let t = 0;
    let spawn = 0;
    let groundX = 0;
    let shake = 0;
    let saved = false;
    let wing = 0;
  
    function reset() {
      bird.y = 280;
      bird.vy = 0;
      pipes = [];
      score = 0;
      state = "ready";
      spawn = 0;
      saved = false;
      hudScore.textContent = "0";
    }
  
    function die() {
      if (state === "dead") return;
      state = "dead";
      shake = 10;
      sfx("die");
      if (!saved) {
        saved = true;
        if (saveScore("flappy", score)) hudBest.textContent = String(scores.flappy);
      }
    }
  
    function update(dt) {
      t += dt;
      wing = Math.max(0, wing - dt);
      if (MOVE4.some((k) => input.pressed.has(k))) {
        noteWrong("Those keys drive Snake and Brick Break. This cabinet is spacebar only.");
      }
      if (input.pressed.has("Space")) {
        if (state === "dead") {
          reset();
          return;
        }
        if (state === "ready") state = "play";
        bird.vy = -340 * Arcade.mods.speed;
        wing = 0.18;
        sfx("flap");
      }
      if (state === "ready") {
        bird.y = 280 + Math.sin(t * 3) * 8;
        groundX = (groundX - 40 * dt);
        return;
      }
      if (state === "dead") {
        shake = Math.max(0, shake - dt * 28);
        return;
      }
      bird.vy += 1450 * Arcade.mods.speed * dt;
      bird.y += bird.vy * dt;
      // The ceiling nudges the bird back into play instead of parking it:
      // holding climb keeps a small downward drift so Space always matters.
      if (bird.y - bird.r < 0) {
        bird.y = bird.r + 2;
        bird.vy = Math.max(bird.vy, 40);
      }
      groundX -= 170 * dt;
      spawn -= dt;
      if (spawn <= 0) {
        const gapY = 90 + Arcade.rng() * (GROUND - GAP - 170);
        pipes.push({ x: W + 20, gapY: gapY, scored: false });
        spawn = 1.55 * Arcade.mods.spawn;
      }
      pipes.forEach((p) => {
        p.x -= 170 * dt;
        if (!p.scored && p.x + PIPE_W < bird.x) {
          p.scored = true;
          score += 1;
          hudScore.textContent = String(score);
          sfx("score");
        }
        const rects = [
          { x: p.x, y: 0, w: PIPE_W, h: p.gapY },
          { x: p.x - 5, y: p.gapY - 20, w: PIPE_W + 10, h: 20 },
          { x: p.x, y: p.gapY + GAP, w: PIPE_W, h: GROUND - (p.gapY + GAP) },
          { x: p.x - 5, y: p.gapY + GAP, w: PIPE_W + 10, h: 20 }
        ];
        if (rects.some((r) => circleHits(bird.x, bird.y, bird.r, r))) die();
      });
      pipes = pipes.filter((p) => p.x > -90);
      if (bird.y + bird.r >= GROUND) {
        bird.y = GROUND - bird.r;
        die();
      }
    }
  
    function drawPipe(p) {
      const gapBot = p.gapY + GAP;
      ctx.fillStyle = "#168a62";
      ctx.fillRect(p.x, 0, PIPE_W, p.gapY - 20);
      ctx.fillRect(p.x, gapBot + 20, PIPE_W, GROUND - gapBot - 20);
      ctx.fillStyle = "#1fa37a";
      ctx.fillRect(p.x - 5, p.gapY - 22, PIPE_W + 10, 22);
      ctx.fillRect(p.x - 5, gapBot, PIPE_W + 10, 22);
      ctx.fillStyle = "rgba(255,255,255,0.18)";
      ctx.fillRect(p.x + 8, 0, 7, Math.max(0, p.gapY - 22));
      ctx.fillRect(p.x + 8, gapBot + 22, 7, Math.max(0, GROUND - gapBot - 22));
    }
  
    function draw() {
      ctx.save();
      if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      const sky = ctx.createLinearGradient(0, 0, 0, GROUND);
      sky.addColorStop(0, "#6eb6ff");
      sky.addColorStop(1, "#d7f1ff");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#ffe08a";
      ctx.beginPath();
      ctx.arc(380, 90, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      [[40, 80, 50], [180, 50, 36], [300, 120, 44]].forEach(([x, y, w], i) => {
        const cx = ((x - t * (12 + i * 6)) % (W + 120) + W + 120) % (W + 120) - 40;
        ctx.beginPath();
        ctx.ellipse(cx, y, w, 16, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 24, y + 6, w * 0.7, 14, 0, 0, Math.PI * 2);
        ctx.fill();
      });
      pipes.forEach(drawPipe);
      ctx.fillStyle = "#e0a84a";
      ctx.fillRect(0, GROUND, W, H - GROUND);
      ctx.fillStyle = "#c9842a";
      const shift = ((groundX % 32) + 32) % 32;
      for (let x = -32 + shift; x < W; x += 32) ctx.fillRect(x, GROUND, 16, H - GROUND);
      ctx.fillStyle = "#6dbf45";
      ctx.fillRect(0, GROUND, W, 10);
  
      ctx.save();
      ctx.translate(bird.x, bird.y);
      const rot = state === "play" ? Math.max(-0.6, Math.min(1.15, bird.vy / 520)) : Math.sin(t * 3) * 0.08;
      ctx.rotate(rot);
      ctx.fillStyle = "rgba(0,0,0,0.12)";
      ctx.beginPath();
      ctx.ellipse(2, 16, 14, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffd23f";
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f4a261";
      ctx.beginPath();
      ctx.ellipse(-6, 3 + (wing > 0 ? -6 : Math.sin(t * 14) * 3), 8, 5, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(7, -4, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1b1b1b";
      ctx.beginPath();
      ctx.arc(8.5, -4, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#e85d04";
      ctx.beginPath();
      ctx.moveTo(14, -1);
      ctx.lineTo(24, 3);
      ctx.lineTo(14, 7);
      ctx.fill();
      ctx.restore();
  
      ctx.fillStyle = "#1a1020";
      ctx.font = "700 42px 'Avenir Next', 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      if (state === "play") ctx.fillText(String(score), W / 2, 64);
      if (state === "ready") banner("Flappy Bird", "Press Space to flap");
      if (state === "dead") banner(score ? "Splat" : "Splat", "Space to try again");
      ctx.restore();
    }
  
    return {
      name: "Flappy Bird",
      update: update,
      draw: draw
    };
  }
  return createFlappy();
};
