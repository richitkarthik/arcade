// orbit cabinet. Registers itself on Arcade.games for the core to start.
Arcade.games["orbit"] = function () {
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
  function createOrbit() {
    let angle = 0;
    let dir = 1;
    let radius = 90;
    let gate = Arcade.rng() * Math.PI * 2;
    let score = 0;
    let state = "ready";
    let saved = { done: false };
    let spin = 1.4;
    function update(dt) {
      rejectMove();
      if (state === "dead" && input.pressed.has("Space")) {
        angle = 0; dir = 1; radius = 90; score = 0; spin = 1.4; state = "ready"; saved = { done: false };
        gate = Arcade.rng() * Math.PI * 2;
        hudScore.textContent = "0";
        return;
      }
      if (state === "ready" && input.pressed.has("Space")) state = "play";
      if (input.pressed.has("Space") && state === "play") {
        dir *= -1;
        sfx("hit");
      }
      if (state !== "play") return;
      angle += dir * spin * dt;
      radius += 18 * dt;
      if (radius > 200) {
        const diff = Math.atan2(Math.sin(angle - gate), Math.cos(angle - gate));
        if (Math.abs(diff) < 0.55) {
          score += 1;
          hudScore.textContent = String(score);
          radius = 78;
          gate = Arcade.rng() * Math.PI * 2;
          spin = Math.min(3.2, (spin + 0.08) * Arcade.mods.speed);
          sfx("score");
        } else {
          state = "dead";
          endRun("orbit", score, saved);
        }
      }
    }
    function draw() {
      ctx.fillStyle = "#0c1424";
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "#67f6ff";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, 200, gate + 0.4, gate + Math.PI * 2 - 0.4);
      ctx.stroke();
      ctx.lineWidth = 1;
      ctx.fillStyle = "#ffc857";
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(W / 2 + Math.cos(angle) * radius, H / 2 + Math.sin(angle) * radius, 8, 0, Math.PI * 2);
      ctx.fill();
      if (state === "ready") banner("Orbit", "Space flips direction");
      if (state === "dead") banner("Hull hit", "Space to retry");
    }
    return { name: "Orbit", update, draw };
  }
  return createOrbit();
};
