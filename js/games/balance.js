// balance cabinet. Registers itself on Arcade.games for the core to start.
Arcade.games["balance"] = function () {
  const { ctx, W, H, banner, sfx } = Arcade.api;
  const noteWrong = Arcade.api.noteWrong;
  const axisX = Arcade.api.axisX;
  const input = Arcade.input;
  const hudScore = Arcade.api.hudScore;
  const endRun = Arcade.api.endRun;
  function createBalance() {
    const CX = W / 2;
    const CY = 360;
    let tilt = 0;
    let ball = 0;
    let ballV = 0;
    let score = 0;
    let wind = 0;
    let nextWind = 1.6;
    let state = "ready";
    let saved = { done: false };
    function update(dt) {
      if (input.pressed.has("Space")) noteWrong("Balance tips with A/D or the left and right arrows.");
      if (input.pressed.has("KeyW") || input.pressed.has("KeyS") || input.pressed.has("ArrowUp") || input.pressed.has("ArrowDown")) {
        noteWrong("Balance only tips sideways.");
      }
      if (state === "dead" && input.pressed.has("Enter")) {
        tilt = 0; ball = 0; ballV = 0; score = 0; wind = 0; nextWind = 1.6;
        state = "ready"; saved = { done: false };
        hudScore.textContent = "0";
        return;
      }
      const slide = axisX();
      if (state === "ready" && slide) state = "play";
      if (state !== "play") return;
      nextWind -= dt;
      if (nextWind <= 0) {
        wind = (Arcade.rng() * 2 - 1) * 70 * Arcade.mods.speed;
        nextWind = 1.2 + Arcade.rng() * 1.4;
      }
      tilt += slide * 1.6 * dt;
      tilt += (wind / 400) * dt;
      tilt = Math.max(-0.7, Math.min(0.7, tilt * (1 - dt * 0.4)));
      ballV += Math.sin(tilt) * 520 * Arcade.mods.speed * dt;
      ballV *= 1 - dt * 0.35;
      ball += ballV * dt;
      if (Math.abs(ball) < 118) {
        score += dt * 4;
        hudScore.textContent = String(Math.floor(score));
      }
      if (Math.abs(ball) > 150) {
        state = "dead";
        endRun("balance", Math.floor(score), saved);
        sfx("hit");
      }
    }
    function draw() {
      ctx.fillStyle = "#10141c";
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.translate(CX, CY);
      ctx.rotate(tilt);
      ctx.fillStyle = "#c9842a";
      ctx.fillRect(-150, -8, 300, 16);
      ctx.fillStyle = "#ffc857";
      ctx.beginPath();
      ctx.arc(ball, -18, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = "#3a2458";
      ctx.beginPath();
      ctx.moveTo(CX, CY + 8);
      ctx.lineTo(CX - 16, CY + 70);
      ctx.lineTo(CX + 16, CY + 70);
      ctx.fill();
      ctx.fillStyle = wind > 8 ? "#67f6ff" : wind < -8 ? "#ff5d8f" : "#2a1b3d";
      ctx.fillRect(W / 2 - 30, 80, 60, 8);
      if (state === "ready") banner("Balance", "A/D or ← →");
      if (state === "dead") banner("Dropped", "Enter to retry");
    }
    return { name: "Balance", update, draw };
  }
  return createBalance();
};
