// dodge cabinet. Registers itself on Arcade.games for the core to start.
Arcade.games["dodge"] = function () {
  const { ctx, W, H, roundRect, banner, beep, circleHits, axisX, axisY } = Arcade.api;
  const noteWrong = Arcade.api.noteWrong;
  const rejectSpace = Arcade.api.rejectSpace;
  const rejectMove = Arcade.api.rejectMove;
  const input = Arcade.input;
  const hudScore = Arcade.api.hudScore;
  const hudBest = Arcade.api.hudBest;
  const endRun = Arcade.api.endRun;
  const MOVE4 = Arcade.MOVE4;
  const HORIZ = Arcade.HORIZ;
  function createDodge() {
    const lanes = [120, 240, 360];
    let lane = 1;
    let blocks = [];
    let spawn = 0.4;
    let speed = 220;
    let score = 0;
    let state = "ready";
    let saved = { done: false };
    function update(dt) {
      rejectSpace();
      if (input.pressed.has("KeyW") || input.pressed.has("KeyS") || input.pressed.has("ArrowUp") || input.pressed.has("ArrowDown")) {
        noteWrong("Lane Dodge only steps sideways. Use A/D or the left and right arrows.");
      }
      if (state === "dead" && input.pressed.has("Enter")) {
        lane = 1; blocks = []; score = 0; speed = 220; state = "ready"; saved = { done: false };
        hudScore.textContent = "0";
        return;
      }
      if (state === "ready" && (input.pressed.has("KeyA") || input.pressed.has("KeyD") || input.pressed.has("ArrowLeft") || input.pressed.has("ArrowRight"))) {
        state = "play";
      }
      if (input.pressed.has("ArrowLeft") || input.pressed.has("KeyA")) lane = Math.max(0, lane - 1);
      if (input.pressed.has("ArrowRight") || input.pressed.has("KeyD")) lane = Math.min(2, lane + 1);
      if (state !== "play") return;
      speed = Math.min(520, speed * Arcade.mods.speed + dt * 8);
      spawn -= dt;
      if (spawn <= 0) {
        blocks.push({ lane: Math.floor(Math.random() * 3), y: -30, scored: false });
        spawn = Math.max(0.38, (1.05 - score * 0.02) * Arcade.mods.spawn);
      }
      blocks.forEach((b) => {
        b.y += speed * dt;
        if (!b.scored && b.y > 520) {
          b.scored = true;
          if (b.lane !== lane) {
            score += 1;
            hudScore.textContent = String(score);
          }
        }
        if (b.lane === lane && b.y > 480 && b.y < 540) {
          state = "dead";
          endRun("dodge", score, saved);
        }
      });
      blocks = blocks.filter((b) => b.y < H + 40);
    }
    function draw() {
      ctx.fillStyle = "#12081c";
      ctx.fillRect(0, 0, W, H);
      lanes.forEach((x) => {
        ctx.fillStyle = "#241433";
        roundRect(x - 36, 40, 72, H - 80, 16);
        ctx.fill();
      });
      blocks.forEach((b) => {
        ctx.fillStyle = "#ff4dcd";
        roundRect(lanes[b.lane] - 22, b.y, 44, 28, 6);
        ctx.fill();
      });
      ctx.fillStyle = "#ffc857";
      roundRect(lanes[lane] - 18, 500, 36, 36, 8);
      ctx.fill();
      if (state === "ready") banner("Lane Dodge", "A/D or ← →");
      if (state === "dead") banner("Clipped", "Enter to retry");
    }
    return { name: "Lane Dodge", update, draw };
  }
  return createDodge();
};
