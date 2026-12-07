// dash cabinet. Registers itself on Arcade.games for the core to start.
Arcade.games["dash"] = function () {
  const { ctx, W, H, roundRect, banner, sfx } = Arcade.api;
  const noteWrong = Arcade.api.noteWrong;
  const rejectMove = Arcade.api.rejectMove;
  const input = Arcade.input;
  const hudScore = Arcade.api.hudScore;
  const endRun = Arcade.api.endRun;
  function createDash() {
    const LANES = [150, 320];
    let lane = 0;
    let gates = [];
    let spawn = 0.6;
    let speed = 180;
    let score = 0;
    let state = "ready";
    let saved = { done: false };
    function update(dt) {
      rejectMove();
      if (state === "dead" && input.pressed.has("Space")) {
        lane = 0; gates = []; spawn = 0.6; speed = 180; score = 0;
        state = "ready"; saved = { done: false };
        hudScore.textContent = "0";
        return;
      }
      if (state === "ready" && input.pressed.has("Space")) state = "play";
      if (input.pressed.has("Space") && state === "play") {
        lane = 1 - lane;
        sfx("flap");
      }
      if (state !== "play") return;
      speed = Math.min(420, (180 + score * 8) * Arcade.mods.speed);
      spawn -= dt;
      if (spawn <= 0) {
        gates.push({ y: -30, lane: Arcade.rng() < 0.5 ? 0 : 1, scored: false });
        spawn = Math.max(0.42, (1.05 - score * 0.03) * Arcade.mods.spawn);
      }
      gates.forEach((gate) => {
        gate.y += speed * dt;
        if (!gate.scored && gate.y > 500) {
          gate.scored = true;
          if (gate.lane === lane) {
            score += 1;
            hudScore.textContent = String(score);
            sfx("score");
          } else {
            state = "dead";
            endRun("dash", score, saved);
          }
        }
      });
      gates = gates.filter((gate) => gate.y < H + 40);
    }
    function draw() {
      ctx.fillStyle = "#12081c";
      ctx.fillRect(0, 0, W, H);
      LANES.forEach((x, i) => {
        ctx.fillStyle = i === lane ? "#2a1840" : "#1a1028";
        roundRect(x - 54, 40, 108, H - 80, 18);
        ctx.fill();
      });
      gates.forEach((gate) => {
        ctx.fillStyle = "#67f6ff";
        roundRect(LANES[gate.lane] - 36, gate.y, 72, 18, 6);
        ctx.fill();
      });
      ctx.fillStyle = "#ffc857";
      roundRect(LANES[lane] - 16, 500, 32, 32, 8);
      ctx.fill();
      if (state === "ready") banner("Dash", "Space switches lanes");
      if (state === "dead") banner("Missed the gate", "Space to retry");
    }
    return { name: "Dash", update, draw };
  }
  return createDash();
};
