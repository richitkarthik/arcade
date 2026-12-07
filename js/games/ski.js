// ski cabinet. Registers itself on Arcade.games for the core to start.
Arcade.games["ski"] = function () {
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
  function createSki() {
    let x = W / 2;
    let gates = [{ y: 180, gap: 200 }, { y: 20, gap: 280 }];
    let score = 0;
    let lives = Arcade.mods.lives;
    let speed = 150;
    let state = "ready";
    let saved = { done: false };
    function update(dt) {
      rejectSpace();
      if (input.pressed.has("KeyW") || input.pressed.has("KeyS") || input.pressed.has("ArrowUp") || input.pressed.has("ArrowDown")) {
        noteWrong("Ski only steers sideways. Use A/D or the left and right arrows.");
      }
      if (state === "dead" && input.pressed.has("Enter")) {
        x = W / 2; gates = [{ y: 180, gap: 200 }, { y: 20, gap: 280 }];
        score = 0; lives = Arcade.mods.lives; speed = 150; state = "ready"; saved = { done: false };
        hudScore.textContent = "0";
        return;
      }
      const slide = axisX();
      if (state === "ready" && slide) state = "play";
      if (state !== "play") return;
      x = Math.max(40, Math.min(W - 40, x + slide * 280 * dt));
      speed = Math.min(320, (150 + score * 6) * Arcade.mods.speed);
      gates.forEach((gate) => { gate.y += speed * dt; });
      gates = gates.filter((gate) => gate.y < H + 40);
      if (gates.length && gates[gates.length - 1].y > 140) {
        const prev = gates[gates.length - 1].gap;
        gates.push({ y: gates[gates.length - 1].y - 170, gap: Math.max(70, Math.min(W - 70, prev + (Arcade.rng() * 120 - 60))) });
      }
      gates.forEach((gate) => {
        if (gate.scored || gate.y < 500) return;
        gate.scored = true;
        if (Math.abs(x - gate.gap) < 54 * Arcade.mods.speed) {
          score += 1;
          hudScore.textContent = String(score);
          sfx("score");
        } else {
          lives -= 1;
          sfx("hit");
        }
      });
      gates = gates.filter((gate) => gate.y < H + 40);
      if (lives <= 0) { state = "dead"; endRun("ski", score, saved); }
    }
    function draw() {
      ctx.fillStyle = "#d7eef8";
      ctx.fillRect(0, 0, W, H);
      gates.forEach((gate) => {
        ctx.fillStyle = "#f6f0e6";
        ctx.fillRect(gate.gap - 58, gate.y, 4, 34);
        ctx.fillRect(gate.gap + 54, gate.y, 4, 34);
        ctx.fillStyle = "#ff4dcd";
        ctx.fillRect(gate.gap - 54, gate.y, 14, 8);
        ctx.fillStyle = "#67f6ff";
        ctx.fillRect(gate.gap + 44, gate.y, 14, 8);
      });
      ctx.fillStyle = "#1a1020";
      ctx.beginPath();
      ctx.moveTo(x, 500);
      ctx.lineTo(x - 12, 532);
      ctx.lineTo(x + 12, 532);
      ctx.fill();
      ctx.fillStyle = "#1a1020";
      for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = i < lives ? 1 : 0.25;
        ctx.fillRect(20 + i * 16, 24, 10, 10);
      }
      ctx.globalAlpha = 1;
      if (state === "ready") banner("Ski", "A/D or ← →");
      if (state === "dead") banner("Missed a gate", "Enter to retry");
    }
    return { name: "Ski", update, draw };
  }
  return createSki();
};
